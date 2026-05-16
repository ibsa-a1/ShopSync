"use strict";

const Fuse = require("fuse.js");
const Product = require("../models/Product");
const DuplicateFlag = require("../models/DuplicateFlag");
const { hammingDistance } = require("../utils/imageHash");

/**
 * duplicateDetector.service.js
 *
 * Runs two independent checks against all existing live/pending products:
 *
 *   Check A — Fuzzy name match (fuse.js)
 *     Searches existing product names for similarity to the new product name.
 *     Threshold: 0.2 (fuse score — lower = more similar, 0 = exact match).
 *     Returns the closest match if score <= 0.2.
 *
 *   Check B — Image hash comparison (Hamming distance)
 *     Compares the new product's perceptual hash against all stored hashes.
 *     Threshold: 10 differing bits out of 64 (images look the same to the eye).
 *     Only runs if both the new product and existing products have image hashes.
 *
 * If either check hits → creates a DuplicateFlag document and returns the flag.
 * If neither hits → returns null (no duplicate found).
 *
 * Called by: webhook.controller.js before Product.create()
 */

// ── Thresholds ────────────────────────────────────────────────────
const FUSE_SCORE_THRESHOLD = 0.2; // 0 = exact, 1 = completely different
const HAMMING_THRESHOLD = 10; // bits different out of 64

/**
 * checkForDuplicate({ name, imageHash, excludeId })
 *
 * @param {object} params
 * @param {string}      params.name       New product name (from parser)
 * @param {string|null} params.imageHash  New product image hash (from imageHandler)
 * @param {string|null} params.excludeId  Product ObjectId to exclude (for edit re-checks)
 *
 * @returns {Promise<DuplicateCheckResult>}
 *
 * DuplicateCheckResult:
 * {
 *   isDuplicate:    boolean,
 *   matchedProduct: ProductDoc | null,
 *   matchType:      'name' | 'image' | 'both' | null,
 *   similarity:     number | null,   // 0–1, higher = more similar
 *   flagId:         ObjectId | null, // the created DuplicateFlag _id
 * }
 */
async function checkForDuplicate({ name, imageHash = null, excludeId = null }) {
  // Load all existing products that could be duplicates
  // Only check live and pending_review — ignore inactive (deleted) products
  const query = { status: { $in: ["live", "pending_review"] } };
  if (excludeId) query._id = { $ne: excludeId };

  const existingProducts = await Product.find(query)
    .select("_id name image_hash")
    .lean();

  if (existingProducts.length === 0) {
    return _noMatch();
  }

  let nameMatch = null;
  let imageMatch = null;

  // ── Check A: Fuzzy name match ─────────────────────────────────
  const fuse = new Fuse(existingProducts, {
    keys: ["name"],
    includeScore: true,
    threshold: FUSE_SCORE_THRESHOLD,
    // These options make matching more accurate for product names
    ignoreLocation: true,
    minMatchCharLength: 3,
  });

  const fuseResults = fuse.search(name);

  if (fuseResults.length > 0) {
    // fuse.js returns results sorted by score ascending (best match first)
    const best = fuseResults[0];
    if (best.score <= FUSE_SCORE_THRESHOLD) {
      nameMatch = {
        product: best.item,
        similarity: +(1 - best.score).toFixed(3), // convert to 0–1 where 1 = identical
      };
    }
  }

  // ── Check B: Image hash comparison ───────────────────────────
  if (imageHash) {
    // Only compare against products that have a stored hash
    const productsWithHash = existingProducts.filter((p) => p.image_hash);

    for (const candidate of productsWithHash) {
      const distance = hammingDistance(imageHash, candidate.image_hash);

      if (distance <= HAMMING_THRESHOLD) {
        // Convert distance to a 0–1 similarity score
        const similarity = +((64 - distance) / 64).toFixed(3);

        // Keep the closest image match found
        if (!imageMatch || similarity > imageMatch.similarity) {
          imageMatch = { product: candidate, similarity, distance };
        }
      }
    }
  }

  // ── Determine result ──────────────────────────────────────────
  if (!nameMatch && !imageMatch) {
    return _noMatch();
  }

  // Determine match type and pick the best matched product to flag
  let matchType;
  let matchedProduct;
  let similarity;

  if (nameMatch && imageMatch) {
    matchType = "both";
    // If both hit, prefer the image match (more reliable signal)
    // unless they point to different products — then use whichever scores higher
    if (String(nameMatch.product._id) === String(imageMatch.product._id)) {
      matchedProduct = nameMatch.product;
      similarity = Math.max(nameMatch.similarity, imageMatch.similarity);
    } else {
      // Different products matched — go with the higher similarity score
      matchedProduct =
        imageMatch.similarity >= nameMatch.similarity
          ? imageMatch.product
          : nameMatch.product;
      similarity = Math.max(nameMatch.similarity, imageMatch.similarity);
    }
  } else if (nameMatch) {
    matchType = "name";
    matchedProduct = nameMatch.product;
    similarity = nameMatch.similarity;
  } else {
    matchType = "image";
    matchedProduct = imageMatch.product;
    similarity = imageMatch.similarity;
  }

  // ── Create DuplicateFlag ──────────────────────────────────────
  // product_a = the existing product (the "original")
  // product_b = the new product being processed (set by caller after Product.create())
  // We create the flag here with product_b = null and the caller fills it in
  const flag = await DuplicateFlag.create({
    product_a: matchedProduct._id,
    product_b: null, // caller fills this after saving the new product
    similarity,
    match_type: matchType,
    status: "pending",
  }).catch((err) => {
    console.error(
      "[duplicateDetector] Failed to create DuplicateFlag:",
      err.message,
    );
    return null;
  });

  console.log(
    `[duplicateDetector] ⚠ Duplicate detected — type: ${matchType}, similarity: ${similarity}, flagId: ${flag?._id}`,
  );

  return {
    isDuplicate: true,
    matchedProduct,
    matchType,
    similarity,
    flagId: flag?._id || null,
  };
}

// ── Internal helper ───────────────────────────────────────────────
function _noMatch() {
  return {
    isDuplicate: false,
    matchedProduct: null,
    matchType: null,
    similarity: null,
    flagId: null,
  };
}

module.exports = { checkForDuplicate };
