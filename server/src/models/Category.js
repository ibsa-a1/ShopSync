/**
 * Category.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Product categories. These are seeded at startup via scripts/seedCategories.js
 * and can be managed from the admin dashboard.
 *
 * The categoryClassifier.service.js reads the `keywords` array from each
 * category document and scores incoming product tags + descriptions against
 * them to auto-assign a category.
 *
 * Design decision: categories are pre-defined, not dynamic. The shop owner
 * doesn't create categories — they emerge from the keywords the admin sets up.
 * This keeps the bot's classification deterministic and auditable.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      unique: true,
      maxlength: [80, "Category name must be 80 characters or fewer"],
    },

    slug: {
      // URL-safe name, used in storefront filter URLs: /products?category=footwear
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    // ── Keywords for auto-classification ──────────────────────────────────────
    // Array of lowercase keyword strings. The categoryClassifier scores each
    // product by counting how many of its tags + description words appear here.
    // Example: ['shoe', 'sneaker', 'boot', 'sandal', 'footwear', 'heel']
    keywords: {
      type: [String],
      default: [],
    },

    // ── Display ───────────────────────────────────────────────────────────────
    displayOrder: {
      // Lower number = shown earlier in category menus on the storefront.
      type: Number,
      default: 999,
    },

    isActive: {
      // Inactive categories are hidden from the storefront but kept in DB.
      // Products already assigned to an inactive category retain their assignment.
      type: Boolean,
      default: true,
    },

    // Optional emoji or icon identifier for the storefront UI
    icon: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "categories",
  },
);

// ── Indexes ───────────────────────────────────────────────────────────────────
categorySchema.index({ slug: 1 });
categorySchema.index({ isActive: 1, displayOrder: 1 });
categorySchema.index({ keywords: 1 });

// ── Pre-save: auto-generate slug ─────────────────────────────────────────────
categorySchema.pre("save", function (next) {
  if (!this.isModified("name") && this.slug) return next();

  this.slug = this.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);

  next();
});

// ── Static: get all active categories (used by classifier + storefront) ───────
categorySchema.statics.getActive = function () {
  return this.find({ isActive: true }).sort({ displayOrder: 1, name: 1 });
};

module.exports = mongoose.model("Category", categorySchema);
