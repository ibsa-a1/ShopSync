/**
 * logger.service.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Writes AdminLog documents to the database for every significant event.
 * This is the single place that calls AdminLog.create() — no other file
 * should write to the admin_logs collection directly.
 *
 * Every function here is fire-and-forget safe: DB errors are caught and
 * logged to console rather than thrown, so a logging failure never crashes
 * the webhook pipeline or an API handler.
 *
 * Two outputs per event:
 *   1. AdminLog document in MongoDB  (for the dashboard SyncLog page)
 *   2. console.log / console.error   (for server logs / Railway dashboard)
 *
 * Called by: webhook.controller.js, products.controller.js,
 *            admin.controller.js, auth.controller.js
 * Depends on: models/AdminLog.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const AdminLog = require("../models/AdminLog");

// ── Bot event loggers ─────────────────────────────────────────────────────────

/**
 * logProductAdded({ product, telegramPost })
 * Called after a new product is saved with status 'active'.
 */
async function logProductAdded({ product, telegramPost }) {
  const message = `Product added: ${product.name} (${_price(product)})`;
  console.log(`[logger] ✅ ${message}`);
  await _write({
    actor: "bot",
    action: "product_added",
    message,
    productRef: product._id,
    telegramPostRef: telegramPost?._id,
    meta: {
      price: product.price?.amount,
      currencySymbol: product.price?.currencySymbol,
      category: product.category || null,
    },
  });
}

/**
 * logProductUpdated({ product, telegramPost, changes })
 * Called when an existing product is updated from a Telegram edit event.
 *
 * @param {string[]} changes - Field names that changed, e.g. ['price', 'description']
 */
async function logProductUpdated({ product, telegramPost, changes = [] }) {
  const message = `Product updated: ${product.name} — changed: ${changes.join(", ") || "unknown"}`;
  console.log(`[logger] ✏️  ${message}`);
  await _write({
    actor: "bot",
    action: "product_updated",
    message,
    productRef: product._id,
    telegramPostRef: telegramPost?._id,
    meta: { changes },
  });
}

/**
 * logProductPending({ product, telegramPost, reason })
 * Called when a product is saved as 'pending_review' (typically image failure).
 */
async function logProductPending({ product, telegramPost, reason }) {
  const message = `Product pending review: ${product.name} — ${reason}`;
  console.warn(`[logger] ⚠️  ${message}`);
  await _write({
    actor: "bot",
    action: "product_pending",
    message,
    productRef: product._id,
    telegramPostRef: telegramPost?._id,
    meta: { reason },
  });
}

/**
 * logImageFailed({ product, telegramPost, reason })
 * Called specifically when the image pipeline fails.
 */
async function logImageFailed({ product, telegramPost, reason }) {
  const message = `Image failed for: ${product.name} — ${reason}`;
  console.warn(`[logger] 🖼️  ${message}`);
  await _write({
    actor: "bot",
    action: "image_failed",
    message,
    productRef: product._id,
    telegramPostRef: telegramPost?._id,
    meta: { reason },
  });
}

/**
 * logDuplicateFlagged({ product, duplicateFlag, telegramPost, matchCount })
 * Called when the duplicate detector creates a DuplicateFlag.
 */
async function logDuplicateFlagged({
  product,
  duplicateFlag,
  telegramPost,
  matchCount,
}) {
  const message = `Duplicate flagged: ${product.name} matches ${matchCount} existing product${matchCount > 1 ? "s" : ""}`;
  console.warn(`[logger] ⚠️  ${message}`);
  await _write({
    actor: "bot",
    action: "duplicate_flagged",
    message,
    productRef: product._id,
    duplicateFlagRef: duplicateFlag?._id,
    telegramPostRef: telegramPost?._id,
    meta: { matchCount },
  });
}

/**
 * logParseError({ telegramPost, errorCode, errorMessage })
 * Called when caption validation fails.
 */
async function logParseError({ telegramPost, errorCode, errorMessage }) {
  const message = `Parse error: ${errorCode} — ${errorMessage}`;
  console.warn(`[logger] ✗  ${message}`);
  await _write({
    actor: "bot",
    action: "parse_error",
    message,
    telegramPostRef: telegramPost?._id,
    meta: { errorCode, errorMessage },
  });
}

/**
 * logPostIgnored({ messageId, reason })
 * Called when a post is intentionally skipped (no trigger tag, no photo).
 * Logged to console only — no DB write, to keep admin_logs clean.
 */
function logPostIgnored({ messageId, reason }) {
  console.log(`[logger] — Post ${messageId} ignored: ${reason}`);
  // Intentionally not writing to DB — ignored posts are noise in the SyncLog
}

// ── Admin action loggers ──────────────────────────────────────────────────────

/**
 * logProductEdited({ product, adminName, changes })
 * Called when an admin manually edits a product from the dashboard.
 */
async function logProductEdited({ product, adminName, changes = [] }) {
  const message = `Admin edited: ${product.name} — changed: ${changes.join(", ") || "unknown"}`;
  console.log(`[logger] ✏️  ${message} (by ${adminName})`);
  await _write({
    actor: "admin",
    actorName: adminName,
    action: "product_edited",
    message,
    productRef: product._id,
    meta: { changes },
  });
}

/**
 * logProductArchived({ product, adminName })
 */
async function logProductArchived({ product, adminName }) {
  const message = `Admin archived: ${product.name}`;
  console.log(`[logger] 🗄️  ${message} (by ${adminName})`);
  await _write({
    actor: "admin",
    actorName: adminName,
    action: "product_archived",
    message,
    productRef: product._id,
  });
}

/**
 * logProductActivated({ product, adminName })
 */
async function logProductActivated({ product, adminName }) {
  const message = `Admin activated: ${product.name}`;
  console.log(`[logger] ✅ ${message} (by ${adminName})`);
  await _write({
    actor: "admin",
    actorName: adminName,
    action: "product_activated",
    message,
    productRef: product._id,
  });
}

/**
 * logDuplicateResolved({ duplicateFlag, adminName, resolution })
 */
async function logDuplicateResolved({ duplicateFlag, adminName, resolution }) {
  const message = `Duplicate resolved: ${resolution} (by ${adminName})`;
  console.log(`[logger] ✅ ${message}`);
  await _write({
    actor: "admin",
    actorName: adminName,
    action: "duplicate_resolved",
    message,
    duplicateFlagRef: duplicateFlag._id,
    meta: { resolution },
  });
}

/**
 * logCategoryUpdated({ category, adminName, action })
 *
 * @param {string} action - 'category_created' | 'category_updated'
 */
async function logCategoryUpdated({
  category,
  adminName,
  action = "category_updated",
}) {
  const message = `Category ${action === "category_created" ? "created" : "updated"}: ${category.name}`;
  console.log(`[logger] 🏷️  ${message} (by ${adminName})`);
  await _write({
    actor: "admin",
    actorName: adminName,
    action,
    message,
    categoryRef: category._id,
  });
}

/**
 * logImageReuploaded({ product, adminName })
 */
async function logImageReuploaded({ product, adminName }) {
  const message = `Image re-uploaded for: ${product.name}`;
  console.log(`[logger] 🖼️  ${message} (by ${adminName})`);
  await _write({
    actor: "admin",
    actorName: adminName,
    action: "image_reuploaded",
    message,
    productRef: product._id,
  });
}

// ── Internal helpers ──────────────────────────────────────────────────────────

/**
 * _write(logData)
 * Creates an AdminLog document. Never throws — catches and logs to console.
 */
async function _write(logData) {
  try {
    await AdminLog.create(logData);
  } catch (err) {
    // Logging failure must never crash a pipeline or API handler
    console.error("[logger] Failed to write AdminLog:", err.message);
  }
}

/**
 * _price(product)
 * Formats price for log messages: "$49.99"
 */
function _price(product) {
  if (!product?.price) return "";
  const { amount, currencySymbol } = product.price;
  const formatted = Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currencySymbol.length > 1
    ? `${currencySymbol} ${formatted}`
    : `${currencySymbol}${formatted}`;
}

// ── Exports ───────────────────────────────────────────────────────────────────
module.exports = {
  // Bot events
  logProductAdded,
  logProductUpdated,
  logProductPending,
  logImageFailed,
  logDuplicateFlagged,
  logParseError,
  logPostIgnored,

  // Admin actions
  logProductEdited,
  logProductArchived,
  logProductActivated,
  logDuplicateResolved,
  logCategoryUpdated,
  logImageReuploaded,
};
