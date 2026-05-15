/**
 * TelegramPost.js
 * ─────────────────────────────────────────────────────────────────────────────
 * A raw, immutable log of every Telegram post that hits the webhook.
 * Written BEFORE any processing begins, so we have a record even if everything
 * downstream fails.
 *
 * This collection serves three purposes:
 *   1. Audit trail — what exactly did the bot receive, and what did it do?
 *   2. Replay — if a service had a bug, raw posts can be reprocessed
 *   3. Debugging — admin can see why a post was rejected (processingStatus + error)
 *
 * Documents here are never deleted automatically. Archive old ones via a
 * scheduled job once the corresponding product is stable.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

const telegramPostSchema = new Schema(
  {
    // ── Telegram identifiers ──────────────────────────────────────────────────
    messageId: {
      type: Number,
      required: true,
    },

    channelId: {
      type: String, // stored as string — Telegram channel IDs can be large negatives
      required: true,
    },

    // ── Raw content ───────────────────────────────────────────────────────────
    caption: {
      type: String,
      default: null, // null if the post had a photo with no caption
    },

    // file_id of the largest photo size in the message.
    // Stored so we can re-download the image if needed without re-parsing.
    photoFileId: {
      type: String,
      default: null,
    },

    // Full raw Telegram message object, stored as mixed for maximum flexibility.
    // Lets us recover any field we didn't think to extract at the time.
    rawMessage: {
      type: Schema.Types.Mixed,
    },

    // ── Timestamps from Telegram (separate from Mongoose timestamps) ──────────
    postedAt: {
      type: Date,
      required: true, // converted from message.date (Unix seconds)
    },

    isEdit: {
      type: Boolean,
      default: false, // true if this was a message edit event
    },

    // ── Processing outcome ────────────────────────────────────────────────────
    processingStatus: {
      type: String,
      enum: [
        "success", // product saved as active
        "pending_review", // product saved but needs admin attention (image fail, etc.)
        "duplicate", // flagged as possible duplicate — admin must resolve
        "parse_error", // caption didn't match the schema
        "ignored", // no trigger tag / no photo — intentionally skipped
        "error", // unexpected server error during processing
      ],
      required: true,
    },

    // Human-readable summary of what happened — mirrors the admin DM message.
    // Examples: "Product added: Blue Sneakers", "Parse error: INVALID_PRICE"
    processingNote: {
      type: String,
      default: "",
    },

    // If processingStatus === 'error', the error message goes here.
    errorMessage: {
      type: String,
      default: null,
    },

    // Reference to the Product document that was created/updated, if any.
    productRef: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },

    // Reference to the DuplicateFlag document, if a duplicate was detected.
    duplicateFlagRef: {
      type: Schema.Types.ObjectId,
      ref: "DuplicateFlag",
      default: null,
    },
  },
  {
    timestamps: true, // createdAt = when our server received it
    collection: "telegram_posts",
  },
);

// ── Indexes ───────────────────────────────────────────────────────────────────
telegramPostSchema.index({ messageId: 1, channelId: 1 }, { unique: true });
telegramPostSchema.index({ processingStatus: 1 });
telegramPostSchema.index({ productRef: 1 }, { sparse: true });
telegramPostSchema.index({ createdAt: -1 });

// ── Static: find by Telegram message (used to detect replayed events) ─────────
telegramPostSchema.statics.findByMessage = function (messageId, channelId) {
  return this.findOne({ messageId, channelId: String(channelId) });
};

module.exports = mongoose.model("TelegramPost", telegramPostSchema);
