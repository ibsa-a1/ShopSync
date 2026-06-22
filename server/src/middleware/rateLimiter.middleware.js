/**
 * rateLimiter.middleware.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Exports two express-rate-limit instances:
 *
 *   apiLimiter     — applied globally in app.js (100 req / 15 min per IP)
 *   webhookLimiter — applied only to POST /api/webhook (stricter, prevents abuse)
 *
 * Both limiters return JSON responses that match the apiResponse.js shape so
 * the frontend can handle 429s the same way it handles other API errors.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const rateLimit = require("express-rate-limit");

// ── Shared response handler ───────────────────────────────────────────────────
// Keeps 429 responses consistent with apiResponse.js { success, message } shape
const limitHandler = (req, res) => {
  res.status(429).json({
    success: false,
    message: "Too many requests. Please slow down and try again later.",
  });
};

// ── Global API limiter ────────────────────────────────────────────────────────
// Applied to all /api/* routes in app.js
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max requests per IP per window
  standardHeaders: true, // sends RateLimit-* headers (RFC 6585)
  legacyHeaders: false, // disables X-RateLimit-* legacy headers
  handler: limitHandler,
  skip: (req) => {
    // Mounted under /api — path is /webhook, not /api/webhook
    return req.path === "/webhook" || req.path.startsWith("/webhook/");
  },
});

// ── Webhook-specific limiter ──────────────────────────────────────────────────
// Applied only to POST /api/webhook in webhook.routes.js.
// Telegram sends one request per channel event, so a tight cap is safe.
// If someone is hammering this endpoint it is almost certainly abuse.
const webhookLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 30, // 30 webhook calls per minute per IP — well above
  // any real Telegram traffic, blocks bots
  standardHeaders: true,
  legacyHeaders: false,
  handler: limitHandler,
});

// ── Auth-specific limiter ─────────────────────────────────────────────────────
// Applied only to /api/auth/login and /api/auth/refresh.
// Prevents brute-force attacks on admin credentials.
const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 5,                   // 5 attempts per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many login attempts. Please wait 5 minutes and try again.",
    });
  },
});

module.exports = { apiLimiter, webhookLimiter, authLimiter };
