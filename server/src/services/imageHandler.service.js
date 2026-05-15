/**
 * imageHandler.service.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Handles the full image pipeline for every product post:
 *   1. Get the file path from Telegram's servers (via bot.telegram.getFile)
 *   2. Stream-download the file using the bot token URL
 *   3. Compute a perceptual hash (for duplicate detection)
 *   4. Upload the stream to Cloudinary
 *   5. Return the permanent Cloudinary URL + the hash
 *
 * ── Failure strategy (decided) ────────────────────────────────────────────────
 * If ANY step fails (Telegram download error, Cloudinary upload error,
 * network timeout, file too large):
 *   - Return { imageUrl: PLACEHOLDER_URL, imageHash: null, imageFailed: true }
 *   - Do NOT throw — the caller (webhook.controller.js) reads imageFailed and:
 *       • Sets product status to 'pending_review'
 *       • Fires the warning DM: "⚠ Product saved but image failed"
 *   - The product is saved with valid name/price/description — not thrown away.
 *
 * ── Telegram file size limit ─────────────────────────────────────────────────
 * Telegram Bot API only serves files up to 20MB. Files larger than this have
 * no file_path in the getFile response. We check for this explicitly and treat
 * it as an image failure (same graceful path as above).
 *
 * Called by: webhook.controller.js
 * Depends on: config/telegram.js (bot instance), config/cloudinary.js,
 *             utils/imageHash.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const https = require("https");
const { PassThrough } = require("stream");

const cloudinary = require("../config/cloudinary");
const bot = require("../config/telegram");
const { computeHash } = require("../utils/imageHash");

// ── Constants ─────────────────────────────────────────────────────────────────

const TELEGRAM_FILE_BASE = "https://api.telegram.org/file/bot";
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB — Telegram Bot API hard limit

// Placeholder shown on storefront for products whose image failed.
// Uses a simple grey tile with text. Replace with your own hosted asset if desired.
const PLACEHOLDER_URL =
  "https://res.cloudinary.com/shopsync/image/upload/v1/placeholders/image-pending.png";

// Cloudinary folder where all product images are stored.
// Per-client, this could be scoped to a subfolder — kept generic here.
const CLOUDINARY_FOLDER = "shopsync/products";

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * handleImage(fileId, productName)
 *
 * Runs the full image pipeline for one product post.
 * Always resolves — never rejects. Failure is communicated via imageFailed flag.
 *
 * @param {string} fileId      - Telegram file_id from the message photo array
 *                               (use the largest size: message.photo.at(-1).file_id)
 * @param {string} productName - Used to build a readable Cloudinary public_id
 *
 * @returns {Promise<ImageResult>}
 *
 * ImageResult shape:
 * {
 *   imageUrl:    string,       // Cloudinary secure URL, or PLACEHOLDER_URL on failure
 *   imageHash:   string|null,  // Perceptual hash string, or null on failure
 *   imageFailed: boolean,      // true = something went wrong, admin must fix manually
 *   failureReason: string|null // Short reason string for the admin DM, null on success
 * }
 */
async function handleImage(fileId, productName) {
  if (!bot) {
    return _failure("Telegram bot is not configured. Set BOT_TOKEN before processing images.");
  }

  // ── Step 1: Get download URL from Telegram ──────────────────────────────────
  let telegramFilePath;
  try {
    const fileInfo = await bot.telegram.getFile(fileId);

    // Telegram omits file_path for files over 20MB
    if (!fileInfo.file_path) {
      return _failure(
        "Image exceeds Telegram's 20MB download limit. Upload manually via the admin dashboard.",
      );
    }

    // Check file_size if Telegram provides it (it usually does)
    if (fileInfo.file_size && fileInfo.file_size > MAX_FILE_SIZE_BYTES) {
      return _failure(
        `Image is ${_formatBytes(fileInfo.file_size)} — exceeds Telegram's 20MB limit.`,
      );
    }

    telegramFilePath = fileInfo.file_path;
  } catch (err) {
    return _failure(`Telegram getFile failed: ${err.message}`);
  }

  // ── Step 2: Download image stream from Telegram CDN ────────────────────────
  const downloadUrl = `${TELEGRAM_FILE_BASE}${process.env.BOT_TOKEN}/${telegramFilePath}`;

  let imageBuffer;
  try {
    imageBuffer = await _downloadToBuffer(downloadUrl);
  } catch (err) {
    return _failure(`Image download from Telegram failed: ${err.message}`);
  }

  // ── Step 3: Compute perceptual hash (before upload — uses the same buffer) ──
  let imageHash = null;
  try {
    imageHash = await computeHash(imageBuffer);
  } catch (err) {
    // Hash failure is non-fatal — duplicate detection will just skip image comparison
    // for this product. Log it but continue to upload.
    console.warn(
      "[imageHandler] Hash computation failed (non-fatal):",
      err.message,
    );
  }

  // ── Step 4: Upload to Cloudinary ────────────────────────────────────────────
  let cloudinaryUrl;
  try {
    cloudinaryUrl = await _uploadToCloudinary(imageBuffer, productName);
  } catch (err) {
    return _failure(`Cloudinary upload failed: ${err.message}`);
  }

  // ── All steps succeeded ─────────────────────────────────────────────────────
  return {
    imageUrl: cloudinaryUrl,
    imageHash,
    imageFailed: false,
    failureReason: null,
  };
}

// ── Internal helpers ──────────────────────────────────────────────────────────

/**
 * _downloadToBuffer(url)
 * Downloads a URL via HTTPS and returns the full response as a Buffer.
 * Rejects if the HTTP status is not 200 or if the connection times out.
 */
function _downloadToBuffer(url) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { timeout: 15_000 }, (res) => {
      if (res.statusCode !== 200) {
        // Drain the response to free the socket before rejecting
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode} from Telegram CDN`));
      }

      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve(Buffer.concat(chunks)));
      res.on("error", reject);
    });

    request.on("timeout", () => {
      request.destroy();
      reject(new Error("Download timed out after 15s"));
    });

    request.on("error", reject);
  });
}

/**
 * _uploadToCloudinary(buffer, productName)
 * Uploads a Buffer to Cloudinary using upload_stream.
 * Returns the secure_url of the uploaded asset.
 */
function _uploadToCloudinary(buffer, productName) {
  return new Promise((resolve, reject) => {
    // Build a readable public_id from the product name + timestamp
    // e.g. "shopsync/products/blue-leather-sneakers-1746950400000"
    const safeSlug = productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
    const publicId = `${CLOUDINARY_FOLDER}/${safeSlug}-${Date.now()}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        folder: CLOUDINARY_FOLDER,
        resource_type: "image",
        transformation: [
          // Resize to a maximum of 1200px on the longest side, keep aspect ratio,
          // convert to webp for smaller file sizes without quality loss.
          {
            width: 1200,
            height: 1200,
            crop: "limit",
            quality: "auto",
            fetch_format: "webp",
          },
        ],
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      },
    );

    // Pipe the buffer into the upload stream
    const passThrough = new PassThrough();
    passThrough.end(buffer);
    passThrough.pipe(uploadStream);
  });
}

/**
 * _failure(reason)
 * Builds the standard failure result object.
 */
function _failure(reason) {
  console.error("[imageHandler] Image pipeline failed:", reason);
  return {
    imageUrl: PLACEHOLDER_URL,
    imageHash: null,
    imageFailed: true,
    failureReason: reason,
  };
}

/**
 * _formatBytes(bytes)
 * Converts a byte count to a human-readable string, e.g. "23.4 MB".
 */
function _formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── Exports ───────────────────────────────────────────────────────────────────

module.exports = {
  handleImage,
  PLACEHOLDER_URL, // exported so webhook.controller can reference it in log messages
};
