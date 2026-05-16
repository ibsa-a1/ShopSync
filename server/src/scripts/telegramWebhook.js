"use strict";

require("dotenv").config();

const { Telegraf } = require("telegraf");

const action = process.argv[2] || "info";
const allowedActions = new Set(["info", "set", "delete"]);

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set in .env`);
  }
  return value;
}

function buildWebhookUrl() {
  const serverUrl = requireEnv("SERVER_URL").replace(/\/+$/, "");
  return `${serverUrl}/api/webhook`;
}

async function main() {
  if (!allowedActions.has(action)) {
    throw new Error("Usage: node src/scripts/telegramWebhook.js <info|set|delete>");
  }

  const bot = new Telegraf(requireEnv("BOT_TOKEN"));

  if (action === "set") {
    const webhookUrl = buildWebhookUrl();
    await bot.telegram.setWebhook(webhookUrl, {
      secret_token: requireEnv("WEBHOOK_SECRET"),
      allowed_updates: ["channel_post", "edited_channel_post"],
    });
    console.log(`[telegram] Webhook registered: ${webhookUrl}`);
  }

  if (action === "delete") {
    await bot.telegram.deleteWebhook({ drop_pending_updates: false });
    console.log("[telegram] Webhook deleted.");
  }

  const info = await bot.telegram.getWebhookInfo();
  console.log(
    JSON.stringify(
      {
        url: info.url || "",
        pending_update_count: info.pending_update_count,
        last_error_date: info.last_error_date || null,
        last_error_message: info.last_error_message || null,
        allowed_updates: info.allowed_updates || [],
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(`[telegram] ${err.message}`);
  process.exit(1);
});
