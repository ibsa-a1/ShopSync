/**
 * logger.service.js — writes AdminLog documents (never throws)
 */

"use strict";

const AdminLog = require("../models/AdminLog");

async function _write({ action, message, status, productId = null, meta = {} }) {
  try {
    await AdminLog.create({
      action,
      message,
      status,
      product_id: productId,
      meta,
    });
  } catch (err) {
    console.error("[logger] Failed to write AdminLog:", err.message);
  }
}

async function logProductAdded({ product }) {
  const message = `Product added: ${product.name}`;
  console.log(`[logger] ✅ ${message}`);
  await _write({
    action: "product_added",
    message,
    status: "success",
    productId: product._id,
  });
}

async function logProductUpdated({ product, changes = [] }) {
  const message = `Product updated: ${product.name} — ${changes.join(", ") || "fields changed"}`;
  console.log(`[logger] ✏️ ${message}`);
  await _write({
    action: "product_updated",
    message,
    status: "success",
    productId: product._id,
    meta: { changes },
  });
}

async function logProductPending({ product, reason }) {
  const message = `Product pending review: ${product.name} — ${reason}`;
  console.warn(`[logger] ⚠️ ${message}`);
  await _write({
    action: "product_pending",
    message,
    status: "warning",
    productId: product._id,
    meta: { reason },
  });
}

async function logImageFailed({ product, reason }) {
  const message = `Image failed: ${product.name} — ${reason}`;
  console.warn(`[logger] 🖼️ ${message}`);
  await _write({
    action: "image_failed",
    message,
    status: "warning",
    productId: product._id,
    meta: { reason },
  });
}

async function logDuplicateFlagged({ product, matchType, similarity }) {
  const message = `Duplicate flagged: ${product.name} (${matchType}, ${Math.round(similarity * 100)}%)`;
  console.warn(`[logger] ⚠️ ${message}`);
  await _write({
    action: "duplicate_flagged",
    message,
    status: "warning",
    productId: product._id,
    meta: { matchType, similarity },
  });
}

async function logParseError({ errorCode, errorMessage, caption }) {
  const message = `Parse error: ${errorCode} — ${errorMessage}`;
  console.warn(`[logger] ✗ ${message}`);
  await _write({
    action: "parse_error",
    message,
    status: "error",
    meta: { errorCode, errorMessage, caption: caption?.slice(0, 200) },
  });
}

async function logProductDeleted({ product }) {
  const message = `Product marked inactive: ${product.name}`;
  console.log(`[logger] 🗑️ ${message}`);
  await _write({
    action: "product_deleted",
    message,
    status: "warning",
    productId: product._id,
  });
}

async function logDuplicateResolved({ flagId, action }) {
  const message = `Duplicate resolved via Telegram: ${action}`;
  console.log(`[logger] ✅ ${message}`);
  await _write({
    action: "duplicate_resolved",
    message,
    status: "success",
    meta: { flagId, action },
  });
}

module.exports = {
  logProductAdded,
  logProductUpdated,
  logProductPending,
  logImageFailed,
  logDuplicateFlagged,
  logParseError,
  logProductDeleted,
  logDuplicateResolved,
};
