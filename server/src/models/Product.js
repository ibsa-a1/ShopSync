"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Product name must be 200 characters or fewer"],
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Product price cannot be negative"],
    },
    currency_symbol: {
      type: String,
      default: process.env.CURRENCY_SYMBOL || "$",
      trim: true,
      maxlength: 5,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
      set: (tags) => [...new Set((tags || []).map((tag) => String(tag).toLowerCase()))],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    category_auto: {
      type: Boolean,
      default: true,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["live", "pending_review", "inactive"],
      default: "live",
      index: true,
    },
    telegram_message_id: {
      type: Number,
      required: true,
    },
    telegram_channel_id: {
      type: String,
      required: true,
    },
    telegram_post_url: {
      type: String,
      default: "",
      trim: true,
    },
    image_hash: {
      type: String,
      default: null,
      index: true,
    },
    duplicate_of: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    source: {
      type: String,
      enum: ["telegram", "manual"],
      default: "telegram",
      index: true,
    },
    review_reason: {
      type: String,
      enum: ["", "duplicate", "image_failed", "category_unmatched", "multiple"],
      default: "",
      index: true,
    },
    admin_notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    collection: "products",
  },
);

productSchema.index({ category: 1 });
productSchema.index({ tags: 1 });
productSchema.index(
  { telegram_message_id: 1, telegram_channel_id: 1 },
  { unique: true },
);
productSchema.index({ created_at: -1 });

productSchema.pre("save", async function () {
  if (!this.isModified("name") && this.slug) return;

  const baseSlug =
    this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80) || "product";

  let slug = baseSlug;
  let counter = 1;
  while (await mongoose.models.Product.exists({ slug, _id: { $ne: this._id } })) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  this.slug = slug;
});

productSchema.virtual("priceFormatted").get(function () {
  const formatted = this.price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return this.currency_symbol.length > 1
    ? `${this.currency_symbol} ${formatted}`
    : `${this.currency_symbol}${formatted}`;
});

productSchema.methods.markImageFailed = function (placeholderUrl) {
  this.images = placeholderUrl ? [placeholderUrl] : [];
  this.image_hash = null;
  this.status = "pending_review";
};

productSchema.statics.findByTelegramMessage = function (messageId, channelId) {
  return this.findOne({
    telegram_message_id: messageId,
    telegram_channel_id: String(channelId),
  });
};

module.exports = mongoose.model("Product", productSchema);
