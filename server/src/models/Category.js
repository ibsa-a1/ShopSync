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
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },
    keywords: {
      type: [String],
      default: [],
      set: (keywords) => [
        ...new Set(
          (keywords || [])
            .map((keyword) => String(keyword).trim().toLowerCase())
            .filter(Boolean),
        ),
      ],
    },
    icon: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 999,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    collection: "categories",
  },
);

categorySchema.index({ active: 1, order: 1 });
categorySchema.index({ keywords: 1 });

categorySchema.pre("save", function (next) {
  if (!this.isModified("name") && this.slug) return next();

  this.slug =
    this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60) || "category";

  next();
});

categorySchema.statics.getActive = function () {
  return this.find({ active: true }).sort({ order: 1, name: 1 });
};

module.exports = mongoose.model("Category", categorySchema);
