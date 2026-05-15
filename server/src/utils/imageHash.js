/**
 * imageHash.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Generates a perceptual hash (pHash) from an image buffer using sharp.
 *
 * Algorithm:
 *   1. Resize to 8×8 pixels, greyscale, remove alpha
 *   2. Read the 64 raw pixel values (0–255)
 *   3. Compute the mean of all 64 pixels
 *   4. For each pixel: 1 if above mean, 0 if below
 *   5. Pack bits into a hex string → 16 hex chars (64 bits)
 *
 * The result is a 16-character hex string, e.g. "f8e4c2b1a0987654"
 *
 * Comparison in duplicateDetector.service.js uses Hamming distance —
 * two hashes within 10 differing bits (out of 64) are considered the same image.
 *
 * Called by: imageHandler.service.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const sharp = require("sharp");

/**
 * computeHash(imageBuffer)
 *
 * @param {Buffer} imageBuffer - Raw image bytes (jpeg, png, webp — sharp handles all)
 * @returns {Promise<string>}  - 16-char hex string
 * @throws {Error}             - If sharp fails to process the buffer
 */
async function computeHash(imageBuffer) {
  // Resize to 8×8, greyscale, flatten alpha (replace transparent with white)
  const { data } = await sharp(imageBuffer)
    .resize(8, 8, { fit: "fill" }) // exact 8×8, no aspect ratio preservation
    .greyscale()
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .raw()
    .toBuffer({ resolveWithObject: true });

  // data is a Buffer of 64 bytes (one byte per pixel, 0–255)
  const pixels = Array.from(data);

  // Mean pixel value
  const mean = pixels.reduce((sum, v) => sum + v, 0) / pixels.length;

  // Build bit string: '1' if pixel >= mean, '0' otherwise
  const bits = pixels.map((v) => (v >= mean ? "1" : "0")).join("");

  // Pack every 4 bits into one hex character → 16 hex chars total
  let hex = "";
  for (let i = 0; i < bits.length; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }

  return hex; // always exactly 16 characters
}

/**
 * hammingDistance(hashA, hashB)
 *
 * Counts the number of differing bits between two 16-char hex hash strings.
 * Used by duplicateDetector.service.js.
 *
 * @param {string} hashA
 * @param {string} hashB
 * @returns {number} - 0 (identical) to 64 (completely different)
 */
function hammingDistance(hashA, hashB) {
  if (!hashA || !hashB || hashA.length !== hashB.length) return Infinity;

  let distance = 0;
  for (let i = 0; i < hashA.length; i++) {
    // XOR the two nibbles and count set bits
    const xor = parseInt(hashA[i], 16) ^ parseInt(hashB[i], 16);
    distance += _popcount4(xor);
  }
  return distance;
}

/**
 * _popcount4(n)
 * Counts set bits in a 4-bit value (0–15). Lookup table for speed.
 */
const _POPCOUNT_TABLE = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];
function _popcount4(n) {
  return _POPCOUNT_TABLE[n & 0xf];
}

module.exports = { computeHash, hammingDistance };
