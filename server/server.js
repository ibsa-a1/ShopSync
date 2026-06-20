require("dotenv").config();
const app = require("./app");
const { connectDB } = require("./src/config/db");
const bot = require("./src/config/telegram");
const { startTelegramPolling } = require("./src/config/telegramPolling");

const PORT = process.env.PORT || 5000;
const usePolling = process.env.TELEGRAM_POLLING === "true";

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);

    if (!bot) {
      console.log("[telegram] BOT_TOKEN not set — Telegram sync disabled.");
      return;
    }

    if (usePolling) {
      startTelegramPolling(bot).catch((err) => {
        console.error("[telegram] Failed to start polling:", err.message);
      });
      return;
    }

    if (!process.env.SERVER_URL || process.env.SERVER_URL.includes("your-server")) {
      console.warn(
        "[telegram] SERVER_URL is not configured. New channel posts will NOT sync until you either:",
      );
      console.warn("  • Set TELEGRAM_POLLING=true in .env (local dev), or");
      console.warn("  • Set SERVER_URL + run: npm run telegram:webhook:set (production)");
    } else {
      console.log("[telegram] Webhook mode — ensure webhook is set: npm run telegram:webhook:info");
    }
  });
}

startServer().catch((err) => {
  console.error("[server] Failed to start:", err);
  process.exit(1);
});
