"use strict";

// IPv4-first networking: helps in environments where IPv6 to api.telegram.org
// fails but IPv4 works.
// (safe to set; Node respects it before making outbound HTTPS requests)
process.env.NODE_OPTIONS =
  (process.env.NODE_OPTIONS || "") + " --dns-result-order=ipv4first";

const {
  handlePost,
  handleEditedPost,
  handleCallbackQuery,
} = require("../controllers/webhook.controller");

async function startTelegramPolling(bot) {
  const channelId = process.env.TELEGRAM_CHANNEL_ID;

  try {
    await bot.telegram.deleteWebhook({ drop_pending_updates: false });
    console.log("[telegram] deleteWebhook succeeded");
  } catch (err) {
    // Telegraf errors can contain useful HTTP details.
    // Keep polling resilient: failing deleteWebhook should not prevent bot startup.
    console.error("[telegram] deleteWebhook failed:");
    console.error("  message:", err?.message);
    console.error("  code:", err?.code);
    console.error("  response:", err?.response);
    console.error("  stack:", err?.stack);
  }

  console.log("[telegram] Polling mode starting — listening for channel posts");
  if (channelId) {
    console.log(`[telegram] Only channel ${channelId} will be processed`);
  } else {
    console.warn(
      "[telegram] TELEGRAM_CHANNEL_ID not set — all channels allowed",
    );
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
      console.error(
        "[telegram:polling] edited_channel_post error:",
        err.message,
      );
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
