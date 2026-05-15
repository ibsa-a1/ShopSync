/**
 * AdminLog.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Immutable audit trail of every action taken by an admin in the dashboard.
 *
 * Written by logger.service.js after every significant event — both bot
 * actions (product added, duplicate flagged) and human actions (product
 * edited, duplicate resolved, category updated).
 *
 * These documents are NEVER updated or deleted. They are append-only.
 * The admin dashboard's SyncLog page reads from this collection.
 *
 * Called by: logger.service.js
 * Read by:   admin.controller.js (SyncLog page, stats)
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

const adminLogSchema = new Schema(
  {
    // ── Who did it ─────────────────────────────────────────────────────────────
    actor: {
      type: String,
      enum: ["bot", "admin"],
      required: true,
    },

    // Username of the admin who acted, or 'bot' for automated actions.
    actorName: {
      type: String,
      default: "bot",
    },

    // ── What happened ──────────────────────────────────────────────────────────
    action: {
      type: String,
      enum: [
        // Bot actions
        "product_added", // new product saved as active
        "product_updated", // existing product updated from Telegram edit
        "product_pending", // product saved as pending_review (image failed)
        "duplicate_flagged", // possible duplicate detected
        "parse_error", // caption failed validation
        "post_ignored", // no trigger tag / no photo
        "image_failed", // image pipeline failed, placeholder used

        // Admin actions
        "product_edited", // admin manually edited product fields
        "product_archived", // admin archived a product
        "product_activated", // admin set product back to active
        "duplicate_resolved", // admin resolved a duplicate flag
        "category_created", // admin created a new category
        "category_updated", // admin updated category keywords or details
        "image_reuploaded", // admin fixed a failed image manually
      ],
      required: true,
    },

    // Human-readable summary — shown in the SyncLog page UI
    // Example: "Product added: Blue Leather Sneakers ($49.99)"
    message: {
      type: String,
      required: true,
      trim: true,
    },

    // ── What it affected ──────────────────────────────────────────────────────
    // At least one of these should be set for meaningful log entries
    productRef: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    categoryRef: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    duplicateFlagRef: {
      type: Schema.Types.ObjectId,
      ref: "DuplicateFlag",
      default: null,
    },

    telegramPostRef: {
      type: Schema.Types.ObjectId,
      ref: "TelegramPost",
      default: null,
    },

    // ── Extra detail ──────────────────────────────────────────────────────────
    // Freeform metadata — anything the caller wants to record.
    // Examples: { errorCode: 'INVALID_PRICE' }, { resolution: 'merged' },
    //           { oldPrice: 49.99, newPrice: 59.99 }
    meta: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    // No updatedAt — this collection is append-only
    timestamps: { createdAt: true, updatedAt: false },
    collection: "admin_logs",
  },
);

// ── Indexes ───────────────────────────────────────────────────────────────────
adminLogSchema.index({ action: 1 });
adminLogSchema.index({ actor: 1 });
adminLogSchema.index({ productRef: 1 }, { sparse: true });
adminLogSchema.index({ createdAt: -1 }); // default sort: newest first

// ── Static: get recent logs (for SyncLog page) ────────────────────────────────
adminLogSchema.statics.getRecent = function (limit = 50) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("productRef", "name slug status")
    .populate("categoryRef", "name")
    .populate("duplicateFlagRef", "status resolution");
};

// ── Static: get stats summary (for admin dashboard stats cards) ───────────────
adminLogSchema.statics.getStats = async function () {
  const [totals] = await this.aggregate([
    {
      $group: {
        _id: null,
        totalAdded: {
          $sum: { $cond: [{ $eq: ["$action", "product_added"] }, 1, 0] },
        },
        totalPending: {
          $sum: { $cond: [{ $eq: ["$action", "product_pending"] }, 1, 0] },
        },
        totalDuplicates: {
          $sum: { $cond: [{ $eq: ["$action", "duplicate_flagged"] }, 1, 0] },
        },
        totalErrors: {
          $sum: { $cond: [{ $eq: ["$action", "parse_error"] }, 1, 0] },
        },
      },
    },
  ]);
  return (
    totals || {
      totalAdded: 0,
      totalPending: 0,
      totalDuplicates: 0,
      totalErrors: 0,
    }
  );
};

module.exports = mongoose.model("AdminLog", adminLogSchema);
