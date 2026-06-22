/**
 * notifier.service.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Sends Telegram DMs to ADMIN_CHAT_ID using the shared Telegraf bot instance.
 *
 * All outgoing message strings are built here — no other file constructs
 * admin notification text. This keeps every admin-facing message consistent
 * and easy to update in one place.
 *
 * Exported functions:
 *   notifyProductAdded(product, category)
 *   notifyProductUpdated(product, changes)
 *   notifyProductDeleted(product)
 *   notifyDuplicate(newProduct, existingProduct, flagId, similarity, matchType)
 *   notifyParseError(errorMessage, rawCaption)
 *   notifyImageFailed(productName)
 *   notifyUncategorized(product)
 *
 * Each function is fully safe — wrapped in try/catch so a Telegram API failure
 * never crashes the main webhook processing flow.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const bot = require("../config/telegram");
const brand = require("../config/brand.config");

const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;

// ── Internal helper: send a plain text DM ────────────────────────────────────
async function _send(text) {
  if (!bot || !ADMIN_CHAT_ID) {
    console.warn("[Notifier] Bot or ADMIN_CHAT_ID not configured — skipping DM.");
    return;
  }
  try {
    await bot.telegram.sendMessage(ADMIN_CHAT_ID, text, {
      parse_mode: "HTML",
    });
  } catch (err) {
    // Log but never throw — a notification failure must not break product flow
    console.error("[Notifier] Failed to send admin DM:", err.message);
  }
}

function _escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ── Internal helper: send a DM with inline keyboard buttons ──────────────────
async function _sendWithButtons(text, inlineKeyboard) {
  if (!bot || !ADMIN_CHAT_ID) {
    console.warn("[Notifier] Bot or ADMIN_CHAT_ID not configured — skipping DM.");
    return;
  }
  try {
    await bot.telegram.sendMessage(ADMIN_CHAT_ID, text, {
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: inlineKeyboard,
      },
    });
  } catch (err) {
    console.error(
      "[Notifier] Failed to send admin DM with buttons:",
      err.message,
    );
  }
}

// ── Format currency ───────────────────────────────────────────────────────────
function _formatPrice(price) {
  const symbol = brand.currencySymbol || "$";
  return `${symbol}${Number(price).toFixed(2)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Public functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * notifyProductAdded
 * Sent after a new product is successfully saved to MongoDB.
 *
 * @param {object} product  - Mongoose Product document
 * @param {object} category - Mongoose Category document (populated)
 */
async function notifyProductAdded(product, category) {
  const categoryName = _escapeHtml(category?.name || "Uncategorized");
  const price = _formatPrice(product.price);
  const text =
    `✅ <b>Product Added</b>\n\n` +
    `<b>Name:</b> ${_escapeHtml(product.name)}\n` +
    `<b>Price:</b> ${price}\n` +
    `<b>Category:</b> ${categoryName}\n` +
    `<b>Status:</b> ${product.status}\n` +
    `<b>Tags:</b> ${product.tags.map((t) => `#${_escapeHtml(t)}`).join(" ") || "none"}`;

  await _send(text);
}

/**
 * notifyProductUpdated
 * Sent after a Telegram post edit triggers a product update.
 *
 * @param {object} product - Updated Mongoose Product document
 * @param {string[]} changes - Human-readable list of what changed e.g. ['price changed to $34.99']
 */
async function notifyProductUpdated(product, changes = []) {
  const changeList =
    changes.length > 0
      ? changes.map((c) => `  • ${_escapeHtml(c)}`).join("\n")
      : "  • (fields updated)";

  const text =
    `✏️ <b>Product Updated</b>\n\n` +
    `<b>Name:</b> ${_escapeHtml(product.name)}\n` +
    `<b>Changes:</b>\n${changeList}`;

  await _send(text);
}

/**
 * notifyProductDeleted
 * Sent when a Telegram channel post deletion marks a product inactive.
 *
 * @param {object} product - The product that was marked inactive
 */
async function notifyProductDeleted(product) {
  const text =
    `🗑️ <b>Product Marked Inactive</b>\n\n` +
    `<b>Name:</b> ${_escapeHtml(product.name)}\n` +
    `<b>Reason:</b> Original Telegram post was deleted.`;

  await _send(text);
}

/**
 * notifyDuplicate
 * Sent when the duplicate detector flags a potential duplicate.
 * Includes inline keyboard buttons for Merge / Keep Both / Delete New.
 *
 * The callback_data strings are handled by webhook.controller's
 * bot.action() listeners.
 *
 * Format: "resolve:{flagId}:{action}"
 *
 * @param {object} newProduct      - The newly posted product (pending_review)
 * @param {object} existingProduct - The existing product it matched against
 * @param {string} flagId          - DuplicateFlag _id (string)
 * @param {number} similarity      - 0-1 confidence score
 * @param {string} matchType       - 'name' | 'image' | 'both'
 */
async function notifyDuplicate(
  newProduct,
  existingProduct,
  flagId,
  similarity,
  matchType,
) {
  const pct = Math.round(similarity * 100);
  const text =
    `⚠️ <b>Duplicate Detected</b>\n\n` +
    `<b>New post:</b> ${_escapeHtml(newProduct.name)} — ${_formatPrice(newProduct.price)}\n` +
    `<b>Matches:</b> ${_escapeHtml(existingProduct.name)} — ${_formatPrice(existingProduct.price)}\n` +
    `<b>Match type:</b> ${matchType} | <b>Confidence:</b> ${pct}%\n\n` +
    `The new product is saved as <b>pending_review</b>.\n` +
    `Choose an action:`;

  const inlineKeyboard = [
    [
      {
        text: "🔀 Merge (keep existing)",
        callback_data: `resolve:${flagId}:merge`,
      },
      {
        text: "📋 Keep Both",
        callback_data: `resolve:${flagId}:keep_both`,
      },
    ],
    [
      {
        text: "🗑️ Delete New",
        callback_data: `resolve:${flagId}:delete`,
      },
    ],
  ];

  await _sendWithButtons(text, inlineKeyboard);
}

/**
 * notifyParseError
 * Sent when a #product post arrives but the caption fails validation.
 *
 * @param {string} errorMessage - Human-readable parse error from captionSchema.js
 * @param {string} rawCaption   - The original caption text so admin can see what was posted
 */
async function notifyParseError(errorMessage, rawCaption) {
  const preview =
    rawCaption && rawCaption.length > 200
      ? rawCaption.substring(0, 200) + "…"
      : rawCaption || "(no caption)";

  const text =
    `✗ <b>Parse Error</b>\n\n` +
    `<b>Problem:</b> ${_escapeHtml(errorMessage)}\n\n` +
    `<b>Caption received:</b>\n<code>${_escapeHtml(preview)}</code>\n\n` +
    `<i>Check caption format: Name | Price | Description | #product #tags</i>`;

  await _send(text);
}

/**
 * notifyImageFailed
 * Sent when Cloudinary upload fails and a placeholder URL is used instead.
 *
 * @param {string} productName - Name of the product that was still saved
 */
async function notifyImageFailed(productName) {
  const text =
    `🖼️ <b>Image Upload Failed</b>\n\n` +
    `Product <b>${_escapeHtml(productName)}</b> was saved with a placeholder image.\n` +
    `Please update the image manually from the admin dashboard.`;

  await _send(text);
}

/**
 * notifyUncategorized
 * Sent when no category keyword matched the product and it falls back
 * to 'Uncategorized'. Prompts admin to either re-assign or add keywords.
 *
 * @param {object} product - The saved product document
 */
async function notifyUncategorized(product) {
  const text =
    `🏷️ <b>Category Unmatched</b>\n\n` +
    `<b>Product:</b> ${_escapeHtml(product.name)}\n` +
    `No category keywords matched this product.\n` +
    `It has been saved as <b>Uncategorized</b>.\n\n` +
    `<i>Tip: add keywords to a category from the admin dashboard to auto-classify future posts.</i>`;

  await _send(text);
}

// ── Exports ───────────────────────────────────────────────────────────────────

module.exports = {
  notifyProductAdded,
  notifyProductUpdated,
  notifyProductDeleted,
  notifyDuplicate,
  notifyParseError,
  notifyImageFailed,
  notifyUncategorized,
};
