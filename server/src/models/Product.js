/**
 * Product.js
 * ─────────────────────────────────────────────────────────────────────────────
 * The central model of ShopSync. Every product that comes through the Telegram
 * channel ends up as a document in this collection.
 *
 * Status lifecycle:
 *   active         → visible on the storefront, image is good
 *   pending_review → saved but needs admin attention (image failed, or flagged
 *                    as a possible duplicate that hasn't been resolved yet)
 *   archived       → removed from storefront but kept in DB for history
 *
 * Source of truth for which fields the parser, imageHandler, and
 * categoryClassifier are expected to produce — if you add a field here,
 * update those services too.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

// ── Sub-schema: price ─────────────────────────────────────────────────────────
// Stored as separate fields (amount + symbol) instead of a single string so
// the storefront can format it per locale and filter/sort by numeric value.
const priceSchema = new Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    currencySymbol: { type: String, required: true, trim: true, maxlength: 5 },
  },
  { _id: false },
);

// ── Sub-schema: image ─────────────────────────────────────────────────────────
const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    hash: { type: String, default: null }, // 16-char hex pHash, null if hash failed
    isFailed: { type: Boolean, default: false }, // true = placeholder is shown, admin must fix
  },
  { _id: false },
);

// ── Sub-schema: telegram origin ───────────────────────────────────────────────
// Keeps a breadcrumb back to the exact Telegram message that created/last
// updated this product. Needed for edit-event handling.
const telegramOriginSchema = new Schema(
  {
    messageId: { type: Number, required: true }, // Telegram message_id
    channelId: { type: String, required: true }, // chat.id (string — can be negative)
    postedAt: { type: Date, required: true }, // message.date (Unix → Date)
    editedAt: { type: Date, default: null }, // message.edit_date if ever edited
  },
  { _id: false },
);

// ── Main schema ───────────────────────────────────────────────────────────────
const productSchema = new Schema(
  {
    // ── Core product fields ───────────────────────────────────────────────────
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Product name must be 200 characters or fewer"],
    },

    slug: {
      // URL-safe version of the name, auto-generated in pre-save hook below.
      // Used in storefront URLs: /products/:slug
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },

    price: { type: priceSchema, required: true },
    image: { type: imageSchema, required: true },

    // ── Classification ────────────────────────────────────────────────────────
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null, // null = Uncategorized (classifier didn't match anything)
    },

    category_auto: {
      // true  = category was assigned automatically by categoryClassifier
      // false = admin manually set or changed the category
      type: Boolean,
      default: true,
    },

    tags: {
      // Lowercased tag words extracted from the caption (without the # prefix).
      // '#product' trigger tag is included — lets us reproduce the original caption.
      type: [String],
      default: [],
    },

    // ── Status & visibility ───────────────────────────────────────────────────
    status: {
      type: String,
      enum: ["active", "pending_review", "archived"],
      default: "active",
    },

    // ── Telegram origin ───────────────────────────────────────────────────────
    telegramOrigin: { type: telegramOriginSchema, required: true },

    // ── Admin notes ───────────────────────────────────────────────────────────
    adminNotes: {
      // Free-text field for the admin dashboard. Never shown on the storefront.
      type: String,
      default: "",
    },
  },
  {
    timestamps: true, // adds createdAt + updatedAt automatically
    collection: "products",
  },
);

// ── Indexes ───────────────────────────────────────────────────────────────────
productSchema.index({ slug: 1 });
productSchema.index({ status: 1 });
productSchema.index({ category: 1 });
productSchema.index({ tags: 1 });
productSchema.index(
  { "telegramOrigin.messageId": 1, "telegramOrigin.channelId": 1 },
  { unique: true },
);
productSchema.index({ "image.hash": 1 }, { sparse: true }); // sparse: docs with null hash are excluded
productSchema.index({ createdAt: -1 }); // default sort for product listings

// ── Pre-save: auto-generate slug ─────────────────────────────────────────────
productSchema.pre("save", async function (next) {
  if (!this.isModified("name") && this.slug) return next();

  let baseSlug = this.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // strip special chars
    .trim()
    .replace(/\s+/g, "-") // spaces → hyphens
    .replace(/-+/g, "-") // collapse multiple hyphens
    .slice(0, 80); // max 80 chars before suffix

  // Ensure uniqueness by appending a counter if the slug already exists
  let slug = baseSlug;
  let counter = 1;
  while (
    await mongoose.models.Product.exists({ slug, _id: { $ne: this._id } })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  this.slug = slug;
  next();
});

// ── Virtuals ──────────────────────────────────────────────────────────────────

// Formatted price string for convenience: "$49.99" or "ETB 850.00"
productSchema.virtual("priceFormatted").get(function () {
  const { amount, currencySymbol } = this.price;
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  // Multi-char symbols get a space: "ETB 49.99"; single-char don't: "$49.99"
  return currencySymbol.length > 1
    ? `${currencySymbol} ${formatted}`
    : `${currencySymbol}${formatted}`;
});

// ── Instance method: mark image as failed ─────────────────────────────────────
productSchema.methods.markImageFailed = function (placeholderUrl) {
  this.image.url = placeholderUrl;
  this.image.hash = null;
  this.image.isFailed = true;
  this.status = "pending_review";
};

// ── Static: find by Telegram message ─────────────────────────────────────────
// Used by webhook.controller to detect if this message was already processed
// (e.g. bot restart replaying old messages) or to find the product to update
// when a Telegram edit event comes in.
productSchema.statics.findByTelegramMessage = function (messageId, channelId) {
  return this.findOne({
    "telegramOrigin.messageId": messageId,
    "telegramOrigin.channelId": String(channelId),
  });
};

// ── Export ────────────────────────────────────────────────────────────────────
module.exports = mongoose.model("Product", productSchema);
