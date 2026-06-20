"use strict";

require("dotenv").config({ path: require("path").join(__dirname, "..", "..", ".env") });

const bot = require("../config/telegram");

const command = process.argv[2];

async function main() {
  if (!bot) {
    console.error("[telegram] BOT_TOKEN is not configured in .env");
    process.exit(1);
  }

  if (command === "info") {
    const info = await bot.telegram.getWebhookInfo();
    console.log(JSON.stringify(info, null, 2));
    return;
  }

  if (command === "set") {
    const serverUrl = process.env.SERVER_URL;
    const secret = process.env.WEBHOOK_SECRET;

    if (!serverUrl || serverUrl.includes("your-server")) {
      console.error(
        "[telegram] Set SERVER_URL in .env to your public HTTPS URL (e.g. Railway or ngrok).",
      );
      console.error("  For local dev without a public URL, use: TELEGRAM_POLLING=true npm run dev");
      process.exit(1);
    }

    if (!secret) {
      console.error("[telegram] WEBHOOK_SECRET is not set in .env");
      process.exit(1);
    }

    const webhookUrl = `${serverUrl.replace(/\/$/, "")}/api/webhook`;
    await bot.telegram.setWebhook(webhookUrl, {
      secret_token: secret,
      allowed_updates: [
        "channel_post",
        "edited_channel_post",
        "callback_query",
      ],
    });

    console.log(`[telegram] Webhook set to ${webhookUrl}`);
    return;
  }

  if (command === "delete") {
    await bot.telegram.deleteWebhook({ drop_pending_updates: false });
    console.log("[telegram] Webhook deleted — polling mode is now possible");
    return;
  }

  console.log("Usage: node src/scripts/telegramWebhook.js <info|set|delete>");
  process.exit(1);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[telegram] Error:", err.message);
    process.exit(1);
  });
