"use strict";

const TelegramPost = require("../models/TelegramPost");
const Product = require("../models/Product");
const Category = require("../models/Category");
const DuplicateFlag = require("../models/DuplicateFlag");
const { parseCaption } = require("../services/parser.service");
const { classifyProduct } = require("../services/categoryClassifier.service");
const {
  handleImage,
  PLACEHOLDER_URL,
} = require("../services/imageHandler.service");
const { checkForDuplicate } = require("../services/duplicateDetector.service");
const { applyDuplicateResolution } = require("../services/duplicateResolution.service");
const { hasTriggerTag } = require("../utils/captionSchema");
const notifier = require("../services/notifier.service");
const logger = require("../services/logger.service");
const bot = require("../config/telegram");

function getTriggerTag() {
  return process.env.PRODUCT_TRIGGER_TAG || "#product";
}

function isAllowedChannel(channelId) {
  const configuredChannelId = process.env.TELEGRAM_CHANNEL_ID;
  return (
    !configuredChannelId || String(configuredChannelId) === String(channelId)
  );
}

async function handleUpdate(req, res) {
  res.status(200).json({ ok: true });

  try {
    const update = req.body || {};

    if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
      return;
    }

    if (update.channel_post) {
      await handlePost(update.channel_post, "new", update);
      return;
    }

    if (update.edited_channel_post) {
      await handleEditedPost(update.edited_channel_post, update);
      return;
    }

    if (update.deleted_channel_post) {
      await handleDeletedPost(update.deleted_channel_post);
      return;
    }

    console.log(
      "[webhook] Ignored update type:",
      Object.keys(update).join(", "),
    );
  } catch (err) {
    console.error("[webhook] Unhandled error processing update:", err);
  }
}

async function handleCallbackQuery(query) {
  const data = query.data || "";
  const match = data.match(/^resolve:([a-f\d]{24}):(merge|keep_both|delete)$/i);

  if (!match) {
    return;
  }

  const [, flagId, action] = match;

  try {
    await applyDuplicateResolution(flagId, action);
    await logger.logDuplicateResolved({ flagId, action });

    if (bot && query.id) {
      await bot.telegram.answerCallbackQuery(query.id, {
        text: `Resolved: ${action.replace("_", " ")}`,
      });
    }
  } catch (err) {
    console.error("[webhook] Callback resolve failed:", err.message);
    if (bot && query.id) {
      await bot.telegram
        .answerCallbackQuery(query.id, { text: err.message, show_alert: true })
        .catch(() => {});
    }
  }
}

async function handleDeletedPost(post) {
  const messageId = post.message_id;
  const channelId = String(post.chat?.id || "");

  if (!messageId || !channelId || !isAllowedChannel(channelId)) {
    return;
  }

  const product = await Product.findByTelegramMessage(messageId, channelId);
  if (!product || product.status === "inactive") {
    return;
  }

  product.status = "inactive";
  await product.save();

  await logger.logProductDeleted({ product });
  await notifier.notifyProductDeleted(product);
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

  if (!isAllowedChannel(channelId)) {
    console.warn(
      `[webhook] Ignored post from unconfigured channel: ${channelId}`,
    );
    return;
  }

  if (eventType === "new") {
    const existingProduct = await Product.findByTelegramMessage(
      messageId,
      channelId,
    );
    if (existingProduct) {
      console.log(
        `[webhook] Product for post ${messageId} already exists — skipping`,
      );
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
    await logger.logParseError({
      errorCode: parseResult.errorCode,
      errorMessage: parseResult.errorMessage,
      caption,
    });
    await notifier.notifyParseError(
      parseResult.errorMessage,
      caption,
    );
    return;
  }

  const { name, price, currencySymbol, description, tags } = parseResult.data;

  let categoryId = null;
  let categoryUnmatched = false;
  try {
    const classification = await classifyProduct({ name, description });
    categoryId = classification.categoryId;
    categoryUnmatched = classification.unmatched;
  } catch (err) {
    console.error("[webhook] Classification error (non-fatal):", err.message);
    categoryUnmatched = true;
  }

  const imageResult = await handleImage(largestPhoto.file_id, name);
  const { imageUrl, imageHash, imageFailed, failureReason } = imageResult;

  if (imageFailed) {
    console.warn(`[webhook] Image failed for "${name}": ${failureReason}`);
  }

  let isDuplicate = false;
  let matchType = null;
  let matchedProduct = null;
  let duplicateSimilarity = null;

  try {
    const dupResult = await checkForDuplicate({ name, imageHash });
    isDuplicate = dupResult.isDuplicate;
    matchType = dupResult.matchType;
    matchedProduct = dupResult.matchedProduct;
    duplicateSimilarity = dupResult.similarity;
  } catch (err) {
    console.error(
      "[webhook] Duplicate detection error (non-fatal):",
      err.message,
    );
  }

  const productStatus =
    isDuplicate || categoryUnmatched || imageFailed ? "pending_review" : "live";
  const reviewReasons = [
    isDuplicate ? "duplicate" : null,
    imageFailed ? "image_failed" : null,
    categoryUnmatched ? "category_unmatched" : null,
  ].filter(Boolean);
  const reviewReason =
    reviewReasons.length > 1 ? "multiple" : reviewReasons[0] || "";

  try {
    const product = await Product.create({
      name,
      price,
      currency_symbol: currencySymbol,
      description,
      tags,
      category: categoryId,
      category_auto: true,
      images: [imageUrl],
      image_hash: imageHash,
      status: productStatus,
      source: "telegram",
      review_reason: reviewReason,
      telegram_message_id: messageId,
      telegram_channel_id: channelId,
      telegram_post_url: buildTelegramPostUrl(post),
      duplicate_of: isDuplicate && matchedProduct ? matchedProduct._id : null,
    });

    await updateTelegramPost(telegramPost, {
      parse_status: "success",
      product_id: product._id,
    });

    const category = categoryId
      ? await Category.findById(categoryId).lean()
      : null;

    let duplicateFlag = null;
    if (isDuplicate && matchedProduct) {
      duplicateFlag = await DuplicateFlag.create({
        product_a: matchedProduct._id,
        product_b: product._id,
        similarity: duplicateSimilarity,
        match_type: matchType,
        status: "pending",
      }).catch((err) => {
        console.error(
          "[webhook] Failed to create DuplicateFlag:",
          err.message,
        );
        return null;
      });

      if (duplicateFlag) {
        await logger.logDuplicateFlagged({
          product,
          matchType,
          similarity: duplicateSimilarity,
        });
        await notifier.notifyDuplicate(
          product,
          matchedProduct,
          duplicateFlag._id.toString(),
          duplicateSimilarity,
          matchType,
        );
      }
    }

    if (imageFailed) {
      await logger.logImageFailed({ product, reason: failureReason });
      await notifier.notifyImageFailed(name);
    }

    if (categoryUnmatched) {
      await notifier.notifyUncategorized(product);
    }

    if (productStatus === "pending_review" && !isDuplicate) {
      const reason = imageFailed
        ? "image upload failed"
        : "category unmatched";
      await logger.logProductPending({ product, reason });
    } else if (productStatus === "live") {
      await logger.logProductAdded({ product });
      await notifier.notifyProductAdded(product, category);
    }

    console.log(
      `[webhook] ✅ Product saved: "${name}" | status: ${productStatus}`,
    );
  } catch (err) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `Product save failed: ${err.message}`,
    });
    console.error(
      `[webhook] Failed to save Product for post ${messageId}:`,
      err.message,
    );
  }
}

async function handleEditedPost(post, rawUpdate = post) {
  const messageId = post.message_id;
  const channelId = String(post.chat?.id || "");
  const caption = post.caption || "";
  const photo = Array.isArray(post.photo) ? post.photo : [];
  const largestPhoto = photo[photo.length - 1] || null;

  console.log(`[webhook] Edit event received for post ${messageId}`);

  const existingProduct = await Product.findByTelegramMessage(
    messageId,
    channelId,
  );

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
    return;
  }

  const parseResult = parseCaption(caption);
  if (!parseResult.success) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `${parseResult.errorCode}: ${parseResult.errorMessage}`,
    });
    await logger.logParseError({
      errorCode: parseResult.errorCode,
      errorMessage: parseResult.errorMessage,
      caption,
    });
    await notifier.notifyParseError(
      parseResult.errorMessage,
      caption,
    );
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
  if (JSON.stringify(existingProduct.tags) !== JSON.stringify(tags)) {
    existingProduct.tags = tags;
    changes.push("tags");
  }

  if (changes.includes("name") || changes.includes("description")) {
    try {
      const classification = await classifyProduct({ name, description });
      if (!classification.unmatched) {
        existingProduct.category = classification.categoryId;
        existingProduct.category_auto = true;
        changes.push("category");
      }
    } catch (err) {
      console.error(
        "[webhook] Re-classification error (non-fatal):",
        err.message,
      );
    }
  }

  const currentImageIsPlaceholder =
    !existingProduct.image_hash ||
    existingProduct.images[0] === PLACEHOLDER_URL;

  if (largestPhoto && currentImageIsPlaceholder) {
    const imageResult = await handleImage(largestPhoto.file_id, name);
    if (!imageResult.imageFailed) {
      existingProduct.images = [imageResult.imageUrl];
      existingProduct.image_hash = imageResult.imageHash;
      changes.push("image");
    }
  }

  if (changes.length === 0) {
    await updateTelegramPost(telegramPost, { parse_status: "ignored" });
    return;
  }

  try {
    await existingProduct.save();
    await updateTelegramPost(telegramPost, {
      parse_status: "success",
      product_id: existingProduct._id,
    });
    await logger.logProductUpdated({ product: existingProduct, changes });
    await notifier.notifyProductUpdated(existingProduct, changes);
    console.log(
      `[webhook] ✅ Product updated: "${name}" — changed: ${changes.join(", ")}`,
    );
  } catch (err) {
    await updateTelegramPost(telegramPost, {
      parse_status: "failed",
      error_message: `Product update failed: ${err.message}`,
    });
    console.error(
      `[webhook] Failed to update product for edit ${messageId}:`,
      err.message,
    );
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

module.exports = {
  handleUpdate,
  handlePost,
  handleEditedPost,
  handleDeletedPost,
  handleCallbackQuery,
};
