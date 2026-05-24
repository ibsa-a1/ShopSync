/**
 * webhook.routes.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Defines the single POST /api/webhook endpoint.
 *
 * Responsibilities:
 *   1. Validate the Telegram secret token header BEFORE the request reaches
 *      the controller — invalid requests are rejected here, not downstream
 *   2. Pass valid requests to webhook.controller.js
 *
 * Security note:
 *   Telegram sends the header `x-telegram-bot-api-secret-token` with every
 *   webhook request. The value must match WEBHOOK_SECRET in .env exactly.
 *   Any request without this header or with a wrong value gets 403 immediately.
 *   This prevents anyone who discovers your webhook URL from sending fake updates.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const express = require("express");
const router = express.Router();
const { webhookLimiter } = require("../middleware/rateLimiter.middleware");
const webhookController = require("../controllers/webhook.controller");

// ── Telegram secret header middleware ─────────────────────────────────────────
function validateTelegramSecret(req, res, next) {
  const incomingSecret = req.headers["x-telegram-bot-api-secret-token"];
  const expectedSecret = process.env.WEBHOOK_SECRET;

  if (!expectedSecret) {
    // Misconfiguration — log loudly and reject
    console.error("[webhook.routes] WEBHOOK_SECRET is not set in .env");
    return res.status(500).json({ error: "Webhook secret not configured" });
  }

  if (!incomingSecret || incomingSecret !== expectedSecret) {
    console.warn(
      "[webhook.routes] Rejected request — invalid or missing secret token",
    );
    return res.status(403).json({ error: "Forbidden" });
  }

  next();
}

// ── Routes ────────────────────────────────────────────────────────────────────

// POST /api/webhook
// Telegram delivers all channel updates here
router.post(
  "/",
  webhookLimiter,
  validateTelegramSecret,
  webhookController.handleUpdate,
);

module.exports = router;
