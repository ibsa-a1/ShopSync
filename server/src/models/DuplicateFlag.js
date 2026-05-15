"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

const duplicateFlagSchema = new Schema(
  {
    product_a: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    product_b: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    similarity: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    match_type: {
      type: String,
      enum: ["name", "image", "both"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "merged", "kept_both", "deleted"],
      default: "pending",
    },
    resolved_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    collection: "duplicate_flags",
  },
);

duplicateFlagSchema.index({ status: 1 });
duplicateFlagSchema.index({ product_a: 1 });
duplicateFlagSchema.index({ product_b: 1 });
duplicateFlagSchema.index({ created_at: -1 });

duplicateFlagSchema.methods.resolve = function (status) {
  this.status = status;
  this.resolved_at = new Date();
  return this.save();
};

duplicateFlagSchema.statics.getPending = function () {
  return this.find({ status: "pending" })
    .populate("product_a")
    .populate("product_b")
    .sort({ created_at: -1 });
};

module.exports = mongoose.model("DuplicateFlag", duplicateFlagSchema);
