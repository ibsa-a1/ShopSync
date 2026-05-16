"use strict";

/**
 * webhook.controller.js — Phase 5 complete
 *
 * Change from Phase 4 version:
 *   - Import checkForDuplicate from duplicateDetector.service.js
 *   - In handlePost: run duplicate check BEFORE Product.create()
 *   - If duplicate found: set status to 'pending_review', link flagId
 *   - After Product.create(): update the DuplicateFlag with product_b (new product _id)
 *
 * Phase 6 (notifier) comment markers are kept so you know exactly
 * where to wire in the DM calls next phase.
 */

const TelegramPost = require("../models/TelegramPost");
const Product = require("../models/Product");
const DuplicateFlag = require("../models/DuplicateFlag");
const { parseCaption } = require("../services/parser.service");
const { classifyProduct } = require("../services/categoryClassifier.service");
const {
  handleImage,
  PLACEHOLDER_URL,
} = require("../services/imageHandler.service");
const { checkForDuplicate } = require("../services/duplicateDetector.service");
const { hasTriggerTag } = require("../utils/captionSchema");

function getTriggerTag() {
  return process.env.PRODUCT_TRIGGER_TAG || "#product";
}

function isAllowedChannel(channelId) {
  const configuredChannelId = process.env.TELEGRAM_CHANNEL_ID;
  return !configuredChannelId || String(configuredChannelId) === String(channelId);
}

// ── handleUpdate — unchanged ──────────────────────────────────────
async function handleUpdate(req, res) {
  res.status(200).json({ ok: true });

  try {
    const update = req.body || {};

    if (update.channel_post) {
      await handlePost(update.channel_post, "new", update);
      return;
    }

    if (update.edited_channel_post) {
      await handleEditedPost(update.edited_channel_post, update);
      return;
    }

    console.log(
      "[webhook] Ignored update type:",
      Object.keys(update).join(", "),
    );
  } catch (err) {
    console.error("[webhook] Unhandled error processing update:", err);
  }
}

// ── handlePost — Phase 5 integrated ──────────────────────────────
async function handlePost(post, eventType = "new", rawUpdate = post) {
  const messageId = post.message_id;
  const channelId = String(post.chat?.id || "");
  const caption = post.caption || "";
  const photo = Array.isArray(post.photo) ? post.photo : [];
  const largestPhoto = photo[photo.length - 1] || null;

  if (!messageId || !channelId) {
    console.warn("[webhook] Ignored malformed Telegram post");
    return;
  }

  if (!isAllowedChannel(channelId)) {
    console.warn(`[webhook] Ignored post from unconfigured channel: ${channelId}`);
    return;
  }

  if (eventType === "new") {
    const existingProduct = await Product.findByTelegramMessage(
      messageId,
      channelId,
    );
    if (existingProduct) {
      console.log(
        `[webhook] Product for post ${messageId} already exists — skipping`,
      );
      return;
    }
  }

  if (photo.length === 0) {
    await saveTelegramPost({
      messageId,
      channelId,
      caption,
      photoFileId: null,
      eventType,
      parseStatus: "ignored",
      errorMessage: "No photo attached",
      rawUpdate,
    });
    return;
  }

  if (!hasTriggerTag(caption, getTriggerTag())) {
    await saveTelegramPost({
      messageId,
      channelId,
      caption,
      photoFileId: largestPhoto.file_id,
      eventType,
      parseStatus: "ignored",
      errorMessage: `Missing trigger tag ${getTriggerTag()}`,
      rawUpdate,
    });
    return;
  }

  const telegramPost = await saveTelegramPost({
    messageId,
    channelId,
    caption,
    photoFileId: largestPhoto.file_id,
    eventType,
    parseStatus: "pending_review",
    rawUpdate,
  });

  // Parse
  const parseResult = parseCaption(caption);
  if (!parseResult.success) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `${parseResult.errorCode}: ${parseResult.errorMessage}`,
    });
    console.warn(
      `[webhook] Parse error on post ${messageId}: ${parseResult.errorCode}`,
    );
    // Phase 6: notifier — parse failed DM
    return;
  }

  const { name, price, currencySymbol, description, tags } = parseResult.data;

  // Phase 3: Classify
  let categoryId = null;
  let categoryUnmatched = false;
  try {
    const classification = await classifyProduct({ name, description });
    categoryId = classification.categoryId;
    categoryUnmatched = classification.unmatched;
  } catch (err) {
    console.error("[webhook] Classification error (non-fatal):", err.message);
    categoryUnmatched = true;
  }

  // Phase 4: Image pipeline
  const imageResult = await handleImage(largestPhoto.file_id, name);
  const { imageUrl, imageHash, imageFailed, failureReason } = imageResult;

  if (imageFailed) {
    console.warn(`[webhook] Image failed for "${name}": ${failureReason}`);
    // Phase 6: notifier — image failed DM
  }

  // ── Phase 5: Duplicate detection ─────────────────────────────
  // Runs BEFORE Product.create() so we can set status correctly
  let isDuplicate = false;
  let matchType = null;
  let matchedProduct = null;
  let duplicateSimilarity = null;

  try {
    const dupResult = await checkForDuplicate({ name, imageHash });
    isDuplicate = dupResult.isDuplicate;
    matchType = dupResult.matchType;
    matchedProduct = dupResult.matchedProduct;
    duplicateSimilarity = dupResult.similarity;

    if (isDuplicate) {
      console.warn(
        `[webhook] ⚠ Duplicate detected for "${name}" — type: ${matchType}`,
      );
      // Phase 6: notifier — duplicate alert DM with inline buttons
    }
  } catch (err) {
    // Duplicate detection failure is non-fatal — product saves as normal
    console.error(
      "[webhook] Duplicate detection error (non-fatal):",
      err.message,
    );
  }

  // ── Determine final status ────────────────────────────────────
  // Duplicate OR category unmatched OR image failed → pending_review
  const productStatus =
    isDuplicate || categoryUnmatched || imageFailed ? "pending_review" : "live";

  // ── Save Product ──────────────────────────────────────────────
  try {
    const product = await Product.create({
      name,
      price,
      currency_symbol: currencySymbol,
      description,
      tags,
      category: categoryId,
      category_auto: true,
      images: [imageUrl],
      image_hash: imageHash,
      status: productStatus,
      telegram_message_id: messageId,
      telegram_channel_id: channelId,
      telegram_post_url: buildTelegramPostUrl(post),
      // If duplicate, link to the original product for easy reference
      duplicate_of: isDuplicate && matchedProduct ? matchedProduct._id : null,
    });

    // Update TelegramPost log
    await updateTelegramPost(telegramPost, {
      parse_status: "success",
      product_id: product._id,
    });

    if (isDuplicate && matchedProduct) {
      await DuplicateFlag.create({
        product_a: matchedProduct._id,
        product_b: product._id,
        similarity: duplicateSimilarity,
        match_type: matchType,
        status: "pending",
      }).catch((err) =>
        console.error(
          "[webhook] Failed to create DuplicateFlag:",
          err.message,
        ),
      );
    }

    const statusLabel = isDuplicate
      ? `pending_review (duplicate — ${matchType} match)`
      : productStatus;

    console.log(
      `[webhook] ✅ Product saved: "${name}" (${currencySymbol}${price}) | status: ${statusLabel}`,
    );

    // Phase 6: notifier — success DM / duplicate alert DM wires in here
  } catch (err) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `Product save failed: ${err.message}`,
    });
    console.error(
      `[webhook] Failed to save Product for post ${messageId}:`,
      err.message,
    );
  }
}

// ── handleEditedPost — unchanged from Phase 4 ────────────────────
async function handleEditedPost(post, rawUpdate = post) {
  const messageId = post.message_id;
  const channelId = String(post.chat?.id || "");
  const caption = post.caption || "";
  const photo = Array.isArray(post.photo) ? post.photo : [];
  const largestPhoto = photo[photo.length - 1] || null;

  console.log(`[webhook] Edit event received for post ${messageId}`);

  const existingProduct = await Product.findByTelegramMessage(
    messageId,
    channelId,
  );

  if (!existingProduct) {
    await handlePost(post, "edit", rawUpdate);
    return;
  }

  const telegramPost = await saveTelegramPost({
    messageId,
    channelId,
    caption,
    photoFileId: largestPhoto?.file_id || null,
    eventType: "edit",
    parseStatus: "pending_review",
    rawUpdate,
  });

  if (photo.length === 0 || !hasTriggerTag(caption, getTriggerTag())) {
    await updateTelegramPost(telegramPost, {
      parse_status: "ignored",
      error_message: "Edited post no longer qualifies as a product",
    });
    return;
  }

  const parseResult = parseCaption(caption);
  if (!parseResult.success) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `${parseResult.errorCode}: ${parseResult.errorMessage}`,
    });
    return;
  }

  const { name, price, currencySymbol, description, tags } = parseResult.data;
  const changes = [];

  if (existingProduct.name !== name) {
    existingProduct.name = name;
    changes.push("name");
  }
  if (existingProduct.price !== price) {
    existingProduct.price = price;
    changes.push("price");
  }
  if (existingProduct.currency_symbol !== currencySymbol) {
    existingProduct.currency_symbol = currencySymbol;
    changes.push("currency_symbol");
  }
  if (existingProduct.description !== description) {
    existingProduct.description = description;
    changes.push("description");
  }
  if (JSON.stringify(existingProduct.tags) !== JSON.stringify(tags)) {
    existingProduct.tags = tags;
    changes.push("tags");
  }

  if (changes.includes("name") || changes.includes("description")) {
    try {
      const classification = await classifyProduct({ name, description });
      if (!classification.unmatched) {
        existingProduct.category = classification.categoryId;
        existingProduct.category_auto = true;
        changes.push("category");
      }
    } catch (err) {
      console.error(
        "[webhook] Re-classification error (non-fatal):",
        err.message,
      );
    }
  }

  const currentImageIsPlaceholder =
    !existingProduct.image_hash ||
    existingProduct.images[0] === PLACEHOLDER_URL;

  if (largestPhoto && currentImageIsPlaceholder) {
    const imageResult = await handleImage(largestPhoto.file_id, name);
    if (!imageResult.imageFailed) {
      existingProduct.images = [imageResult.imageUrl];
      existingProduct.image_hash = imageResult.imageHash;
      changes.push("image");
    }
  }

  if (changes.length === 0) {
    await updateTelegramPost(telegramPost, { parse_status: "ignored" });
    return;
  }

  try {
    await existingProduct.save();
    await updateTelegramPost(telegramPost, {
      parse_status: "success",
      product_id: existingProduct._id,
    });
    console.log(
      `[webhook] ✅ Product updated: "${name}" — changed: ${changes.join(", ")}`,
    );
    // Phase 6: notifier — update DM
  } catch (err) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `Product update failed: ${err.message}`,
    });
    console.error(
      `[webhook] Failed to update product for edit ${messageId}:`,
      err.message,
    );
  }
}

// ── Helpers — unchanged ───────────────────────────────────────────
async function saveTelegramPost({
  messageId,
  channelId,
  caption,
  photoFileId,
  eventType,
  parseStatus,
  errorMessage = null,
  rawUpdate,
}) {
  try {
    return await TelegramPost.create({
      message_id: messageId,
      channel_id: channelId,
      raw_caption: caption,
      photo_file_id: photoFileId,
      event_type: eventType,
      parse_status: parseStatus,
      error_message: errorMessage,
      raw_update: rawUpdate,
    });
  } catch (err) {
    if (err.code === 11000) {
      return TelegramPost.findOne({
        message_id: messageId,
        channel_id: channelId,
        event_type: eventType,
      });
    }
    throw err;
  }
}

async function updateTelegramPost(doc, fields) {
  if (!doc) return;
  try {
    Object.assign(doc, fields);
    await doc.save();
  } catch (err) {
    console.error("[webhook] Failed to update TelegramPost:", err.message);
  }
}

function buildTelegramPostUrl(post) {
  const username = post.chat?.username;
  if (username && post.message_id) {
    return `https://t.me/${username}/${post.message_id}`;
  }
  return "";
}

module.exports = { handleUpdate };
