"use strict";

const {
  handlePost,
  handleEditedPost,
  handleCallbackQuery,
} = require("../controllers/webhook.controller");

async function startTelegramPolling(bot) {
  const channelId = process.env.TELEGRAM_CHANNEL_ID;

  await bot.telegram.deleteWebhook({ drop_pending_updates: false });

  console.log("[telegram] Polling mode starting — listening for channel posts");
  if (channelId) {
    console.log(`[telegram] Only channel ${channelId} will be processed`);
  } else {
    console.warn("[telegram] TELEGRAM_CHANNEL_ID not set — all channels allowed");
  }
  console.log(
    `[telegram] Post products with photo + caption containing ${process.env.PRODUCT_TRIGGER_TAG || "#product"}`,
  );

  bot.on("channel_post", async (ctx) => {
    try {
      await handlePost(ctx.channelPost, "new", ctx.update);
    } catch (err) {
      console.error("[telegram:polling] channel_post error:", err.message);
    }
  });

  bot.on("edited_channel_post", async (ctx) => {
    try {
      await handleEditedPost(ctx.editedChannelPost, ctx.update);
    } catch (err) {
      console.error("[telegram:polling] edited_channel_post error:", err.message);
    }
  });

  bot.on("callback_query", async (ctx) => {
    try {
      await handleCallbackQuery(ctx.callbackQuery);
    } catch (err) {
      console.error("[telegram:polling] callback_query error:", err.message);
    }
  });

  await bot.launch();

  process.once("SIGINT", () => bot.stop("SIGINT"));
  process.once("SIGTERM", () => bot.stop("SIGTERM"));
}

module.exports = { startTelegramPolling };
