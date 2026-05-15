/**
 * parser.service.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Turns a raw Telegram caption string into a clean, structured product object.
 *
 * This service:
 *   1. Validates the caption against the 4-segment schema
 *   2. Extracts name, price (symbol + amount), description, and tags
 *   3. Returns a structured ParseResult — never throws into the caller
 *
 * It does NOT:
 *   - Make any database calls
 *   - Touch images
 *   - Know about categories (that's categoryClassifier.service.js)
 *   - Know about duplicates (that's duplicateDetector.service.js)
 *
 * Called by: webhook.controller.js
 * Depends on: utils/captionSchema.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const {
  validateCaption,
  parsePrice,
  extractTags,
  ParseErrorCode,
} = require("../utils/captionSchema");

// The trigger tag is read from brand config / env at call time, not at module
// load, so that tests can override it without monkey-patching the module.
const brandConfig = require("../config/brand.config");

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * parseCaption(caption)
 *
 * Main entry point. Takes the raw caption string from a Telegram message
 * and returns a ParseResult.
 *
 * @param {string} caption - Raw caption from Telegram message object
 * @returns {ParseResult}
 *
 * ParseResult shape:
 * {
 *   success:     boolean,
 *   errorCode:   string | null,       // ParseErrorCode value
 *   errorMessage: string | null,      // Human-readable, used verbatim in admin DM
 *   data: {
 *     name:            string,        // Trimmed product name
 *     price:           number,        // Numeric price, e.g. 49.99
 *     currencySymbol:  string,        // e.g. '$', 'ETB'
 *     description:     string,        // Trimmed description, full length preserved
 *     tags:            string[],      // Lowercase tag words WITHOUT the # prefix
 *     rawCaption:      string,        // Original unmodified caption — stored in TelegramPost
 *   } | null
 * }
 */
function parseCaption(caption) {
  const triggerTag = brandConfig.productTriggerTag || "#product";

  // ── Step 1: Validate structure ─────────────────────────────────────────────
  const validation = validateCaption(caption, triggerTag);

  if (!validation.valid) {
    return {
      success: false,
      errorCode: validation.errorCode,
      errorMessage: validation.errorMessage,
      data: null,
    };
  }

  // ── Step 2: Extract data from validated segments ───────────────────────────
  // validateCaption guarantees segments is a 4-element array if valid === true
  const [rawName, rawPrice, rawDescription, rawTags] = validation.segments;

  // Price — symbol + amount
  let priceData;
  try {
    priceData = parsePrice(rawPrice);
  } catch (err) {
    // Should never happen after validation passed — safety net
    return {
      success: false,
      errorCode: ParseErrorCode.INVALID_PRICE,
      errorMessage: `Unexpected price parse failure: ${err.message}`,
      data: null,
    };
  }

  // Tags — all hashtag words, lowercased, # stripped
  const tags = extractTags(rawTags);

  // ── Step 3: Build and return the clean product data object ─────────────────
  return {
    success: true,
    errorCode: null,
    errorMessage: null,
    data: {
      name: rawName.trim(),
      price: priceData.amount,
      currencySymbol: priceData.symbol,
      description: rawDescription.trim(),
      tags, // e.g. ['product', 'footwear', 'new']
      rawCaption: caption, // stored verbatim in telegram_posts collection
    },
  };
}

// ── Exports ───────────────────────────────────────────────────────────────────

module.exports = { parseCaption };
