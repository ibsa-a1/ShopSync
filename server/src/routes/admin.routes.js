/**
 * admin.routes.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Admin-only routes — mounted at /api/admin in app.js
 * Every route in this file requires a valid JWT.
 * authenticate middleware is applied at the router level (once, covers all).
 *
 *   GET  /api/admin/stats                    — dashboard stat counts
 *   GET  /api/admin/logs                     — paginated sync log feed
 *   GET  /api/admin/sync-status              — bot status + last sync time
 *   GET  /api/admin/duplicates               — pending duplicate flags
 *   POST /api/admin/duplicates/:id/resolve   — resolve: merge | keep_both | delete
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const { Router } = require("express");
const { body, query, param } = require("express-validator");

const {
  getStats,
  getLogs,
  getSyncStatus,
  getDuplicates,
  resolveFlag,
} = require("../controllers/admin.controller");

const authenticate = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");

const router = Router();

// Apply JWT authentication to ALL routes in this router
router.use(authenticate);

// ── GET /api/admin/stats ──────────────────────────────────────────────────────
router.get("/stats", getStats);

// ── GET /api/admin/logs ───────────────────────────────────────────────────────
router.get(
  "/logs",
  [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("page must be a positive integer."),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("limit must be between 1 and 100."),
  ],
  validate,
  getLogs,
);

// ── GET /api/admin/sync-status ────────────────────────────────────────────────
router.get("/sync-status", getSyncStatus);

// ── GET /api/admin/duplicates ─────────────────────────────────────────────────
router.get("/duplicates", getDuplicates);

// ── POST /api/admin/duplicates/:id/resolve ────────────────────────────────────
router.post(
  "/duplicates/:id/resolve",
  [
    param("id").isMongoId().withMessage("Invalid duplicate flag ID."),
    body("action")
      .notEmpty()
      .withMessage("action is required.")
      .isIn(["merge", "keep_both", "delete"])
      .withMessage("action must be merge, keep_both, or delete."),
  ],
  validate,
  resolveFlag,
);

module.exports = router;
