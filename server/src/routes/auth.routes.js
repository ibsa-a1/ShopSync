/**
 * auth.routes.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Authentication routes — mounted at /api/auth in app.js
 *
 *   POST /api/auth/login    — public (no JWT needed)
 *   POST /api/auth/refresh  — public (sends existing token, gets fresh one)
 *   POST /api/auth/logout   — requires JWT (just confirms logout server-side)
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const { Router } = require("express");
const { body } = require("express-validator");

const { login, refresh, logout, me } = require("../controllers/auth.controller");
const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { authLimiter } = require("../middleware/rateLimiter.middleware");

const router = Router();

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post(
  "/login",
  authLimiter,
  [
    body("email")
      .isEmail()
      .withMessage("A valid email address is required.")
      .normalizeEmail(),
    body("password")
      .notEmpty()
      .withMessage("Password is required.")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters."),
  ],
  validate,
  login,
);

// ── POST /api/auth/refresh ────────────────────────────────────────────────────
// No body validation needed — token comes from the Authorization header
router.post("/refresh", authLimiter, refresh);

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get("/me", authenticate, me);

// ── POST /api/auth/logout ─────────────────────────────────────────────────────
// Requires a valid JWT — confirms the caller is authenticated before logging out
router.post("/logout", authenticate, logout);

module.exports = router;
