/**
 * telegram.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Creates and exports the single Telegraf bot instance used across the app.
 *
 * Import this wherever you need to call bot.telegram.* methods or send
 * messages. Telegraf handles the connection internally — don't create multiple
 * instances.
 *
 * The webhook is registered in app.js, not here. This file is purely the
 * bot object itself.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const { Telegraf } = require("telegraf");

const BOT_TOKEN = process.env.BOT_TOKEN;

function isTelegramConfigured() {
  return Boolean(
    BOT_TOKEN &&
      !BOT_TOKEN.includes("ABCDefgh") &&
      !BOT_TOKEN.includes("your_") &&
      BOT_TOKEN.includes(":"),
  );
}

const bot = isTelegramConfigured() ? new Telegraf(BOT_TOKEN) : null;

if (!bot) {
  console.warn(
    "[telegram] BOT_TOKEN is not configured. Telegram bot features are disabled for now.",
  );
}

module.exports = bot;
