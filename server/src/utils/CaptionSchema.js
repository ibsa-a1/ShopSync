/**
 * captionSchema.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for the ShopSync caption format.
 *
 * Expected format (4 pipe-separated segments):
 *   Product Name | $Price | Description | #product #tag1 #tag2
 *
 * Example:
 *   Blue Leather Sneakers | $49.99 | Premium quality, all sizes | #product #footwear #new
 *
 * Rules enforced here:
 *   - Exactly 4 segments separated by |
 *   - Segment 2 must contain a recognised currency symbol + number
 *   - Segment 4 must contain the PRODUCT_TRIGGER_TAG (default: #product)
 *   - The calling code (webhook.controller) must also confirm a photo is present
 *     before calling any of these functions — caption alone is never enough.
 *
 * Nothing in this file makes DB calls or imports other services.
 * The parser.service.js imports this file and uses its exports.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

// ── Supported currency symbols ────────────────────────────────────────────────
// Add more here as clients are onboarded. Order matters for the regex —
// multi-char symbols (ETB) must come before single-char overlaps.
const CURRENCY_SYMBOLS = ["ETB", "USD", "GBP", "EUR", "$", "£", "€", "€"];

// Escape any regex-special characters in a currency symbol string
const escapedSymbols = CURRENCY_SYMBOLS.map((s) =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
);

// Matches: optional whitespace, then currency symbol, then a number like 49 / 49.99 / 1,200.00
// Capture group 1 = symbol, capture group 2 = numeric value (with optional comma separators)
const PRICE_REGEX = new RegExp(
  `^\\s*(${escapedSymbols.join("|")})\\s*([\\d,]+(?:\\.\\d{1,2})?)\\s*$`,
  "i",
);

// Matches a single hashtag word: # followed by one or more word characters
const HASHTAG_REGEX = /#(\w+)/g;

// The separator between caption segments — a pipe, with optional surrounding whitespace
const SEGMENT_SEPARATOR = /\s*\|\s*/;

// Number of segments we expect after splitting
const EXPECTED_SEGMENT_COUNT = 4;

// ── Error codes (used by parser.service.js and notifier.service.js) ───────────
const ParseErrorCode = Object.freeze({
  NO_CAPTION: "NO_CAPTION",
  WRONG_SEGMENT_COUNT: "WRONG_SEGMENT_COUNT",
  EMPTY_NAME: "EMPTY_NAME",
  INVALID_PRICE: "INVALID_PRICE",
  EMPTY_DESCRIPTION: "EMPTY_DESCRIPTION",
  MISSING_TRIGGER_TAG: "MISSING_TRIGGER_TAG",
});

// Human-readable messages for each error code — used verbatim in admin DMs
const PARSE_ERROR_MESSAGES = {
  [ParseErrorCode.NO_CAPTION]:
    "Post has no caption. Format: Name | Price | Description | #product #tags",
  [ParseErrorCode.WRONG_SEGMENT_COUNT]:
    "Caption must have exactly 4 segments separated by |.\nFormat: Name | Price | Description | #product #tags",
  [ParseErrorCode.EMPTY_NAME]: "Segment 1 (product name) is empty.",
  [ParseErrorCode.INVALID_PRICE]:
    "Segment 2 (price) is not a valid price. Use a currency symbol + number, e.g. $49.99 or ETB 850.",
  [ParseErrorCode.EMPTY_DESCRIPTION]: "Segment 3 (description) is empty.",
  [ParseErrorCode.MISSING_TRIGGER_TAG]: `Segment 4 (tags) must include the trigger tag. Add it to the post.`,
};

// ── Core validation function ──────────────────────────────────────────────────

/**
 * validateCaption(caption, triggerTag)
 *
 * Splits the raw caption string into its 4 segments and validates each one.
 * Returns a result object — never throws.
 *
 * @param {string} caption     - Raw caption text from the Telegram message
 * @param {string} triggerTag  - The configured trigger tag, e.g. '#product'
 *
 * @returns {{ valid: boolean, errorCode: string|null, errorMessage: string|null,
 *             segments: string[]|null }}
 */
function validateCaption(caption, triggerTag) {
  const tag = (triggerTag || "#product").toLowerCase();

  // Guard: no caption at all
  if (!caption || !caption.trim()) {
    return _invalid(ParseErrorCode.NO_CAPTION);
  }

  // Split on pipe separator
  const segments = caption.split(SEGMENT_SEPARATOR);

  // Guard: must have exactly 4 segments
  if (segments.length !== EXPECTED_SEGMENT_COUNT) {
    return _invalid(ParseErrorCode.WRONG_SEGMENT_COUNT);
  }

  const [rawName, rawPrice, rawDescription, rawTags] = segments;

  // Segment 1 — name must not be blank
  if (!rawName.trim()) {
    return _invalid(ParseErrorCode.EMPTY_NAME);
  }

  // Segment 2 — price must match the price pattern
  if (!PRICE_REGEX.test(rawPrice.trim())) {
    return _invalid(ParseErrorCode.INVALID_PRICE);
  }

  // Segment 3 — description must not be blank
  if (!rawDescription.trim()) {
    return _invalid(ParseErrorCode.EMPTY_DESCRIPTION);
  }

  // Segment 4 — must contain the trigger tag
  if (!rawTags.toLowerCase().includes(tag)) {
    return _invalid(ParseErrorCode.MISSING_TRIGGER_TAG);
  }

  return { valid: true, errorCode: null, errorMessage: null, segments };
}

// ── Price parser helper ───────────────────────────────────────────────────────

/**
 * parsePrice(rawPrice)
 *
 * Extracts the currency symbol and numeric value from a raw price segment.
 * Assumes validateCaption has already confirmed the segment is valid.
 *
 * @param {string} rawPrice - e.g. '$49.99', 'ETB 850', '£1,200.00'
 * @returns {{ symbol: string, amount: number }} - e.g. { symbol: '$', amount: 49.99 }
 */
function parsePrice(rawPrice) {
  const match = rawPrice.trim().match(PRICE_REGEX);
  if (!match) {
    // Should never reach here if validateCaption passed — safety guard
    throw new Error(`parsePrice called on invalid price string: "${rawPrice}"`);
  }
  const symbol = match[1].toUpperCase();
  // Remove comma thousands separators before converting to float
  const amount = parseFloat(match[2].replace(/,/g, ""));
  return { symbol, amount };
}

// ── Hashtag extractor helper ──────────────────────────────────────────────────

/**
 * extractTags(rawTags, triggerTag)
 *
 * Extracts all hashtag words from the tags segment.
 * Returns them as lowercase strings WITHOUT the # prefix.
 * The trigger tag is included in the returned array — callers can filter it out
 * if they don't want it stored (we keep it so the original post is reproducible).
 *
 * @param {string} rawTags   - e.g. '#product #footwear #new'
 * @param {string} triggerTag - e.g. '#product'
 * @returns {string[]}        - e.g. ['product', 'footwear', 'new']
 */
function extractTags(rawTags) {
  const matches = [];
  let match;
  // Reset lastIndex in case the regex was used before (stateful global regex)
  HASHTAG_REGEX.lastIndex = 0;
  while ((match = HASHTAG_REGEX.exec(rawTags)) !== null) {
    matches.push(match[1].toLowerCase());
  }
  return matches;
}

// ── Trigger tag check (used by webhook.controller before full parse) ──────────

/**
 * hasTriggerTag(caption, triggerTag)
 *
 * Quick pre-check: does this caption even contain the trigger tag?
 * This runs before the full validateCaption so we can silently ignore
 * non-product posts (general announcements, etc.) without logging a parse error.
 *
 * Note: the webhook.controller must ALSO confirm a photo is present.
 * Both conditions must be true before the full parse pipeline runs.
 *
 * @param {string} caption
 * @param {string} triggerTag - e.g. '#product'
 * @returns {boolean}
 */
function hasTriggerTag(caption, triggerTag) {
  if (!caption) return false;
  const tag = (triggerTag || "#product").toLowerCase();
  return caption.toLowerCase().includes(tag);
}

// ── Internal helper ───────────────────────────────────────────────────────────

function _invalid(errorCode) {
  return {
    valid: false,
    errorCode,
    errorMessage: PARSE_ERROR_MESSAGES[errorCode] || "Unknown parse error.",
    segments: null,
  };
}

// ── Exports ───────────────────────────────────────────────────────────────────

module.exports = {
  validateCaption,
  parsePrice,
  extractTags,
  hasTriggerTag,
  ParseErrorCode,
  PARSE_ERROR_MESSAGES,
  PRICE_REGEX, // exported for unit tests
  HASHTAG_REGEX, // exported for unit tests
  CURRENCY_SYMBOLS, // exported so imageHash.js / other utils can reference
};
