"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

const adminLogSchema = new Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["success", "warning", "error"],
      required: true,
    },
    meta: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
    collection: "admin_logs",
  },
);

adminLogSchema.index({ action: 1 });
adminLogSchema.index({ status: 1 });
adminLogSchema.index({ product_id: 1 }, { sparse: true });
adminLogSchema.index({ created_at: -1 });

adminLogSchema.statics.getRecent = function (limit = 50) {
  return this.find().sort({ created_at: -1 }).limit(limit).populate("product_id", "name slug status");
};

module.exports = mongoose.model("AdminLog", adminLogSchema);
