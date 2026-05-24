/**
 * admin.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 * All admin-only dashboard endpoints. Every route here requires JWT auth
 * (enforced by auth.middleware.js in admin.routes.js).
 *
 * Routes (mounted at /api/admin):
 *   GET  /api/admin/stats                    — dashboard counts
 *   GET  /api/admin/logs                     — paginated sync log feed
 *   GET  /api/admin/sync-status              — bot status + last sync timestamp
 *   GET  /api/admin/duplicates               — pending duplicate flags
 *   POST /api/admin/duplicates/:id/resolve   — resolve: merge | keep_both | delete
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const Product = require("../models/Product");
const Category = require("../models/Category");
const AdminLog = require("../models/AdminLog");
const DuplicateFlag = require("../models/DuplicateFlag");
const { success, error } = require("../utils/apiResponse");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/stats
// Returns all counts needed for the dashboard StatsCard grid
// ─────────────────────────────────────────────────────────────────────────────
async function getStats(req, res, next) {
  try {
    // Run all counts concurrently
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      totalProducts,
      liveProducts,
      pendingReview,
      pendingDuplicates,
      newToday,
      unmatchedCategories,
    ] = await Promise.all([
      // Total products (all statuses except none)
      Product.countDocuments({}),

      // Live products only
      Product.countDocuments({ status: "live" }),

      // Pending review (duplicates waiting for admin resolution)
      Product.countDocuments({ status: "pending_review" }),

      // Duplicate flags not yet resolved
      DuplicateFlag.countDocuments({ status: "pending" }),

      // Products created today
      Product.countDocuments({ createdAt: { $gte: todayStart } }),

      // Products in 'Uncategorized' category — admin should fix these
      (async () => {
        const uncategorized = await Category.findOne({
          slug: "uncategorized",
        }).select("_id");
        if (!uncategorized) return 0;
        return Product.countDocuments({
          category: uncategorized._id,
          status: { $ne: "inactive" },
        });
      })(),
    ]);

    return success(res, {
      totalProducts,
      liveProducts,
      pendingReview,
      pendingDuplicates,
      newToday,
      unmatchedCategories,
    });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/logs
// Paginated feed of all admin audit log entries (newest first)
// Query params: page (default 1), limit (default 30)
// ─────────────────────────────────────────────────────────────────────────────
async function getLogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 30),
    );
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AdminLog.find({})
        .populate("product_id", "name price")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AdminLog.countDocuments({}),
    ]);

    return success(res, {
      logs,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/sync-status
// Returns bot connectivity status and timestamp of most recent log entry.
// Used by the admin dashboard header to show "Bot Online / Last sync: X min ago"
// ─────────────────────────────────────────────────────────────────────────────
async function getSyncStatus(req, res, next) {
  try {
    // Most recent admin log entry gives us the last time the bot did anything
    const lastLog = await AdminLog.findOne({})
      .sort({ createdAt: -1 })
      .select("createdAt action status")
      .lean();

    return success(res, {
      botStatus: "online", // If the server is responding, the bot endpoint is live
      lastSyncAt: lastLog ? lastLog.createdAt : null,
      lastAction: lastLog ? lastLog.action : null,
    });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/duplicates
// Returns all pending duplicate flags with both products populated
// ─────────────────────────────────────────────────────────────────────────────
async function getDuplicates(req, res, next) {
  try {
    const flags = await DuplicateFlag.find({ status: "pending" })
      .populate({
        path: "product_a",
        populate: { path: "category", select: "name slug" },
      })
      .populate({
        path: "product_b",
        populate: { path: "category", select: "name slug" },
      })
      .sort({ createdAt: -1 })
      .lean();

    return success(res, { flags });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/admin/duplicates/:id/resolve
// Body: { action: "merge" | "keep_both" | "delete" }
//
// merge     — keep product_a (existing), mark product_b inactive, flag resolved
// keep_both — set both products to 'live', flag resolved
// delete    — mark product_b (new) as inactive, flag resolved
// ─────────────────────────────────────────────────────────────────────────────
async function resolveFlag(req, res, next) {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const validActions = ["merge", "keep_both", "delete"];
    if (!validActions.includes(action)) {
      return error(
        res,
        `Invalid action. Must be one of: ${validActions.join(", ")}.`,
        400,
      );
    }

    const flag = await DuplicateFlag.findById(id);
    if (!flag) {
      return error(res, "Duplicate flag not found.", 404);
    }

    if (flag.status !== "pending") {
      return error(res, "This duplicate flag has already been resolved.", 409);
    }

    // ── Apply the chosen action ──────────────────────────────────────────────
    if (action === "merge") {
      // Keep existing (product_a), mark the new one (product_b) inactive
      await Product.findByIdAndUpdate(flag.product_b, {
        $set: { status: "inactive", duplicate_of: flag.product_a },
      });
      // Ensure the original is live
      await Product.findByIdAndUpdate(flag.product_a, {
        $set: { status: "live" },
      });
    } else if (action === "keep_both") {
      // Set both to live — they're not actually duplicates
      await Promise.all([
        Product.findByIdAndUpdate(flag.product_a, { $set: { status: "live" } }),
        Product.findByIdAndUpdate(flag.product_b, { $set: { status: "live" } }),
      ]);
    } else if (action === "delete") {
      // Delete the new one (product_b)
      await Product.findByIdAndUpdate(flag.product_b, {
        $set: { status: "inactive", duplicate_of: flag.product_a },
      });
    }

    // ── Mark the flag as resolved ───────────────────────────────────────────
    flag.status =
      action === "keep_both"
        ? "kept_both"
        : action === "merge"
          ? "merged"
          : "deleted";
    flag.resolved_at = new Date();
    await flag.save();

    return success(res, {
      message: `Duplicate resolved: ${action}.`,
      flagId: flag._id,
      action,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStats,
  getLogs,
  getSyncStatus,
  getDuplicates,
  resolveFlag,
};
