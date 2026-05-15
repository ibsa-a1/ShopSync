"use strict";

const TelegramPost = require("../models/TelegramPost");
const Product = require("../models/Product");
const { parseCaption } = require("../services/parser.service");
const { hasTriggerTag } = require("../utils/captionSchema");

const PLACEHOLDER_IMAGE_URL =
  "https://res.cloudinary.com/shopsync/image/upload/v1/placeholders/image-pending.png";

function getTriggerTag() {
  return process.env.PRODUCT_TRIGGER_TAG || "#product";
}

async function handleUpdate(req, res) {
  res.status(200).json({ ok: true });

  try {
    const update = req.body || {};

    if (update.channel_post) {
      await handlePost(update.channel_post, "new", update);
      return;
    }

    if (update.edited_channel_post) {
      await handleEditedPost(update.edited_channel_post, update);
      return;
    }

    console.log("[webhook] Ignored update type:", Object.keys(update).join(", "));
  } catch (err) {
    console.error("[webhook] Unhandled error processing update:", err);
  }
}

async function handlePost(post, eventType = "new", rawUpdate = post) {
  const messageId = post.message_id;
  const channelId = String(post.chat?.id || "");
  const caption = post.caption || "";
  const photo = Array.isArray(post.photo) ? post.photo : [];
  const largestPhoto = photo[photo.length - 1] || null;

  if (!messageId || !channelId) {
    console.warn("[webhook] Ignored malformed Telegram post");
    return;
  }

  if (eventType === "new") {
    const existingProduct = await Product.findByTelegramMessage(messageId, channelId);
    if (existingProduct) {
      console.log(`[webhook] Product for post ${messageId} already exists — skipping`);
      return;
    }
  }

  if (photo.length === 0) {
    await saveTelegramPost({
      messageId,
      channelId,
      caption,
      photoFileId: null,
      eventType,
      parseStatus: "ignored",
      errorMessage: "No photo attached",
      rawUpdate,
    });
    console.log(`[webhook] Post ${messageId} ignored — no photo`);
    return;
  }

  if (!hasTriggerTag(caption, getTriggerTag())) {
    await saveTelegramPost({
      messageId,
      channelId,
      caption,
      photoFileId: largestPhoto.file_id,
      eventType,
      parseStatus: "ignored",
      errorMessage: `Missing trigger tag ${getTriggerTag()}`,
      rawUpdate,
    });
    console.log(`[webhook] Post ${messageId} ignored — no trigger tag`);
    return;
  }

  const telegramPost = await saveTelegramPost({
    messageId,
    channelId,
    caption,
    photoFileId: largestPhoto.file_id,
    eventType,
    parseStatus: "pending_review",
    rawUpdate,
  });

  const parseResult = parseCaption(caption);

  if (!parseResult.success) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `${parseResult.errorCode}: ${parseResult.errorMessage}`,
    });
    console.warn(`[webhook] Parse error on post ${messageId}: ${parseResult.errorCode}`);
    return;
  }

  const { name, price, currencySymbol, description, tags } = parseResult.data;

  try {
    const product = await Product.create({
      name,
      price,
      currency_symbol: currencySymbol,
      description,
      tags,
      category: null,
      category_auto: true,
      images: [PLACEHOLDER_IMAGE_URL],
      status: "pending_review",
      telegram_message_id: messageId,
      telegram_channel_id: channelId,
      telegram_post_url: buildTelegramPostUrl(post),
      image_hash: null,
      duplicate_of: null,
    });

    await updateTelegramPost(telegramPost, {
      parse_status: "success",
      product_id: product._id,
    });

    console.log(`[webhook] Product saved: "${name}" (${currencySymbol}${price})`);
  } catch (err) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `Product save failed: ${err.message}`,
    });
    console.error(`[webhook] Failed to save Product for post ${messageId}:`, err.message);
  }
}

async function handleEditedPost(post, rawUpdate = post) {
  const messageId = post.message_id;
  const channelId = String(post.chat?.id || "");
  const caption = post.caption || "";
  const photo = Array.isArray(post.photo) ? post.photo : [];
  const largestPhoto = photo[photo.length - 1] || null;

  console.log(`[webhook] Edit event received for post ${messageId}`);

  const existingProduct = await Product.findByTelegramMessage(messageId, channelId);

  if (!existingProduct) {
    await handlePost(post, "edit", rawUpdate);
    return;
  }

  const telegramPost = await saveTelegramPost({
    messageId,
    channelId,
    caption,
    photoFileId: largestPhoto?.file_id || null,
    eventType: "edit",
    parseStatus: "pending_review",
    rawUpdate,
  });

  if (photo.length === 0 || !hasTriggerTag(caption, getTriggerTag())) {
    await updateTelegramPost(telegramPost, {
      parse_status: "ignored",
      error_message: "Edited post no longer qualifies as a product",
    });
    console.log(`[webhook] Edit ${messageId} no longer qualifies as product — ignoring`);
    return;
  }

  const parseResult = parseCaption(caption);

  if (!parseResult.success) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `${parseResult.errorCode}: ${parseResult.errorMessage}`,
    });
    console.warn(`[webhook] Edit parse error on post ${messageId}: ${parseResult.errorCode}`);
    return;
  }

  const { name, price, currencySymbol, description, tags } = parseResult.data;
  const changes = [];

  if (existingProduct.name !== name) {
    existingProduct.name = name;
    changes.push("name");
  }

  if (existingProduct.price !== price) {
    existingProduct.price = price;
    changes.push("price");
  }

  if (existingProduct.currency_symbol !== currencySymbol) {
    existingProduct.currency_symbol = currencySymbol;
    changes.push("currency_symbol");
  }

  if (existingProduct.description !== description) {
    existingProduct.description = description;
    changes.push("description");
  }

  const oldTags = JSON.stringify(existingProduct.tags || []);
  const newTags = JSON.stringify(tags || []);
  if (oldTags !== newTags) {
    existingProduct.tags = tags;
    changes.push("tags");
  }

  if (changes.length === 0) {
    console.log(`[webhook] Edit ${messageId} — no changes detected`);
    return;
  }

  try {
    await existingProduct.save();
    await updateTelegramPost(telegramPost, {
      parse_status: "success",
      product_id: existingProduct._id,
    });
    console.log(`[webhook] Product updated: "${name}" — changed: ${changes.join(", ")}`);
  } catch (err) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `Product update failed: ${err.message}`,
    });
    console.error(`[webhook] Failed to update product for edit ${messageId}:`, err.message);
  }
}

async function saveTelegramPost({
  messageId,
  channelId,
  caption,
  photoFileId,
  eventType,
  parseStatus,
  errorMessage = null,
  rawUpdate,
}) {
  try {
    return await TelegramPost.create({
      message_id: messageId,
      channel_id: channelId,
      raw_caption: caption,
      photo_file_id: photoFileId,
      event_type: eventType,
      parse_status: parseStatus,
      error_message: errorMessage,
      raw_update: rawUpdate,
    });
  } catch (err) {
    if (err.code === 11000) {
      return TelegramPost.findOne({
        message_id: messageId,
        channel_id: channelId,
        event_type: eventType,
      });
    }
    throw err;
  }
}

async function updateTelegramPost(doc, fields) {
  if (!doc) return;

  try {
    Object.assign(doc, fields);
    await doc.save();
  } catch (err) {
    console.error("[webhook] Failed to update TelegramPost:", err.message);
  }
}

function buildTelegramPostUrl(post) {
  const username = post.chat?.username;
  if (username && post.message_id) {
    return `https://t.me/${username}/${post.message_id}`;
  }
  return "";
}

module.exports = { handleUpdate };
