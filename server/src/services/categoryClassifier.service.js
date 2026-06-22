const Category = require("../models/Category");

/**
 * categoryClassifier.service.js
 *
 * Loads all active categories and their keyword arrays from MongoDB.
 * Scores each category by counting how many of its keywords appear
 * in the product's name + description (case-insensitive).
 * Returns the ObjectId of the best-scoring category.
 *
 * Fallback behaviour (documented decision):
 *   If no category scores above 0, the product is assigned to the
 *   special "Uncategorized" category and flagged for admin review
 *   by returning { categoryId, unmatched: true }.
 *
 * Called by: webhook.controller.js after parser.service.js
 */

/**
 * Score a single category against a product's text content.
 * Each keyword found in the text adds 1 to the score.
 *
 * @param {string[]} keywords - The category's keyword array
 * @param {string}   text     - Lowercased product name + description
 * @returns {number} score
 */
function scoreCategory(keywords, text) {
  if (!keywords || keywords.length === 0) return 0;

  return keywords.reduce((score, keyword) => {
    // Use word-boundary-aware matching to avoid false positives
    // e.g. "shoe" should not match "horseshoe"
    const escaped = keyword
      .toLowerCase()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "i");
    return regex.test(text) ? score + 1 : score;
  }, 0);
}

/**
 * Classify a product into a category based on keyword matching.
 *
 * @param {object} parsedProduct
 * @param {string} parsedProduct.name        - Product name from caption parser
 * @param {string} parsedProduct.description - Product description from caption parser
 *
 * @returns {Promise<{ categoryId: ObjectId, unmatched: boolean }>}
 *   categoryId — the matched category's _id (or Uncategorized _id)
 *   unmatched  — true if no keywords matched (admin review flag)
 */
async function classifyProduct({ name = "", description = "" }) {
  // Combine name and description into one searchable string
  const searchText = `${name} ${description}`.toLowerCase();

  // Load all active categories with their keywords from DB
  // We always re-query so that category keyword changes take effect immediately
  const categories = await Category.find({ active: true })
    .select("name slug keywords")
    .lean();

  if (categories.length === 0) {
    // No categories seeded yet — return unmatched so admin can assign manually
    return { categoryId: null, unmatched: true };
  }

  // Score every category against the product text
  let bestScore = 0;
  let bestCategory = null;

  for (const category of categories) {
    // Skip the Uncategorized fallback category from scoring
    if (category.slug === "uncategorized") continue;

    const score = scoreCategory(category.keywords, searchText);

    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  // If a real category was matched, return it
  if (bestCategory && bestScore > 0) {
    return { categoryId: bestCategory._id, unmatched: false };
  }

  // Fallback: find the Uncategorized category
  const uncategorized = categories.find((c) => c.slug === "uncategorized");

  if (uncategorized) {
    return { categoryId: uncategorized._id, unmatched: true };
  }

  // Edge case: Uncategorized doesn't exist yet either (seed not run)
  return { categoryId: null, unmatched: true };
}

module.exports = { classifyProduct, scoreCategory };
