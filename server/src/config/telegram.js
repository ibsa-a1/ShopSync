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

if (!BOT_TOKEN) {
  throw new Error(
    "[telegram] BOT_TOKEN is not set in environment variables. Check your .env file.",
  );
}

const bot = new Telegraf(BOT_TOKEN);

module.exports = bot;
