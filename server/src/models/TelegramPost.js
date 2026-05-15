"use strict";

const mongoose = require("mongoose");
const { Schema } = mongoose;

const telegramPostSchema = new Schema(
  {
    message_id: {
      type: Number,
      required: true,
    },
    channel_id: {
      type: String,
      required: true,
    },
    raw_caption: {
      type: String,
      default: "",
    },
    photo_file_id: {
      type: String,
      default: null,
    },
    event_type: {
      type: String,
      enum: ["new", "edit", "delete", "callback"],
      required: true,
    },
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    parse_status: {
      type: String,
      enum: ["success", "failed", "duplicate", "ignored", "pending_review"],
      required: true,
    },
    error_message: {
      type: String,
      default: null,
    },
    raw_update: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "received_at", updatedAt: false },
    collection: "telegram_posts",
  },
);

telegramPostSchema.index({ message_id: 1, channel_id: 1, event_type: 1 });
telegramPostSchema.index({ parse_status: 1 });
telegramPostSchema.index({ product_id: 1 }, { sparse: true });
telegramPostSchema.index({ received_at: -1 });

telegramPostSchema.statics.findByMessage = function (messageId, channelId) {
  return this.findOne({ message_id: messageId, channel_id: String(channelId) });
};

module.exports = mongoose.model("TelegramPost", telegramPostSchema);
