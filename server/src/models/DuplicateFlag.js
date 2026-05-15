/**
 * DuplicateFlag.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Tracks potential duplicate products detected by duplicateDetector.service.js.
 *
 * When a possible duplicate is detected, we do NOT auto-reject the new product.
 * Instead we:
 *   1. Save the incoming product with status 'pending_review'
 *   2. Create a DuplicateFlag linking the new product to the existing one(s)
 *   3. DM the admin with both product names and a resolution prompt
 *   4. The admin resolves via the dashboard — merge, keep both, or discard new
 *
 * A DuplicateFlag has a clear lifecycle: pending → resolved (or auto-resolved).
 * Resolved flags are kept for audit purposes, never deleted.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

// ── Sub-schema: match detail ──────────────────────────────────────────────────
// Each DuplicateFlag can match against multiple existing products (rare but
// possible if two similar products already exist). This sub-doc captures how
// strong each individual match is.
const matchDetailSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Which detection method triggered this match
    matchType: {
      type: String,
      enum: ["name_fuzzy", "image_hash", "both"],
      required: true,
    },

    // Fuzzy name match score (0–1, from fuse.js). null if name didn't match.
    nameScore: {
      type: Number,
      default: null,
      min: 0,
      max: 1,
    },

    // Hamming distance between image hashes (0–64). null if image didn't match
    // or one of the products has no hash.
    imageHammingDistance: {
      type: Number,
      default: null,
      min: 0,
      max: 64,
    },
  },
  { _id: false },
);

// ── Main schema ───────────────────────────────────────────────────────────────
const duplicateFlagSchema = new Schema(
  {
    // The newly arrived product (status: 'pending_review')
    incomingProduct: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // The existing product(s) it may be a duplicate of
    matches: {
      type: [matchDetailSchema],
      required: true,
      validate: {
        validator: (v) => v.length > 0,
        message: "DuplicateFlag must have at least one match",
      },
    },

    // ── Resolution ────────────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ["pending", "resolved"],
      default: "pending",
    },

    resolution: {
      type: String,
      enum: [
        null,
        "merged", // incoming merged into existing; incoming product archived
        "kept_both", // both products made active; admin confirmed they're different
        "discarded_new", // incoming discarded; existing product kept as-is
        "discarded_old", // existing archived; incoming activated as the replacement
      ],
      default: null,
    },

    // Which admin user resolved this (future-proofing for multi-admin setups)
    resolvedBy: {
      type: String,
      default: null,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    // Optional note the admin left when resolving
    resolutionNote: {
      type: String,
      default: "",
    },

    // Reference back to the TelegramPost that triggered this flag
    telegramPostRef: {
      type: Schema.Types.ObjectId,
      ref: "TelegramPost",
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "duplicate_flags",
  },
);

// ── Indexes ───────────────────────────────────────────────────────────────────
duplicateFlagSchema.index({ status: 1 });
duplicateFlagSchema.index({ incomingProduct: 1 });
duplicateFlagSchema.index({ "matches.product": 1 });
duplicateFlagSchema.index({ createdAt: -1 });

// ── Instance method: resolve ──────────────────────────────────────────────────
duplicateFlagSchema.methods.resolve = function (
  resolution,
  resolvedBy,
  note = "",
) {
  this.status = "resolved";
  this.resolution = resolution;
  this.resolvedBy = resolvedBy || "admin";
  this.resolvedAt = new Date();
  this.resolutionNote = note;
  return this.save();
};

// ── Static: get all pending flags (for admin dashboard) ───────────────────────
duplicateFlagSchema.statics.getPending = function () {
  return this.find({ status: "pending" })
    .populate("incomingProduct")
    .populate("matches.product")
    .sort({ createdAt: -1 });
};

module.exports = mongoose.model("DuplicateFlag", duplicateFlagSchema);
