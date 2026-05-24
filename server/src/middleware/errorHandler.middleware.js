/**
 * errorHandler.middleware.js
 * ─────────────────────────────────────────────────────────────────────────────
 * 4-argument Express global error handler.
 * Must be registered LAST in app.js — after all routes.
 *
 * Catches:
 *   - Errors thrown inside controllers / services (next(err))
 *   - Unhandled promise rejections that Express catches automatically (Express 5)
 *   - Mongoose CastErrors (bad ObjectId in URL param → 400 not 500)
 *   - Mongoose ValidationErrors (schema constraint violations → 422)
 *   - Mongoose duplicate key errors (code 11000 → 409)
 *
 * In development:  logs the full stack trace to console.
 * In production:   only logs a one-line summary; never exposes internals to client.
 *
 * All responses follow the apiResponse.js shape: { success: false, message }
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const isDev = process.env.NODE_ENV !== "production";

/**
 * errorHandler(err, req, res, next)
 *
 * Standard Express 4-arg error middleware signature.
 * Express identifies it as an error handler because it has exactly 4 params.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // ── Log ────────────────────────────────────────────────────────────────────
  if (isDev) {
    // Full stack in development so you can trace exactly where it blew up
    console.error("[ErrorHandler]", err);
  } else {
    // Minimal log in production — don't leak internals
    console.error(
      `[ErrorHandler] ${err.name || "Error"}: ${err.message} | ${req.method} ${req.originalUrl}`,
    );
  }

  // ── Mongoose: bad ObjectId (e.g. /api/products/not-a-valid-id) ────────────
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format.",
    });
  }

  // ── Mongoose: schema validation failure ────────────────────────────────────
  if (err.name === "ValidationError") {
    // Collect all field-level messages into one readable string
    const messages = Object.values(err.errors)
      .map((e) => e.message)
      .join(" | ");
    return res.status(422).json({
      success: false,
      message: `Validation failed: ${messages}`,
    });
  }

  // ── Mongoose: duplicate key (unique index violation) ──────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `A record with that ${field} already exists.`,
    });
  }

  // ── JWT errors ────────────────────────────────────────────────────────────
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token.",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token has expired. Please log in again.",
    });
  }

  // ── Custom status codes attached by controllers/services ─────────────────
  // Any code can do: const err = new Error('msg'); err.status = 403; next(err);
  if (err.status && err.status >= 400 && err.status < 600) {
    return res.status(err.status).json({
      success: false,
      message: err.message || "An error occurred.",
    });
  }

  // ── Fallback: unexpected 500 ───────────────────────────────────────────────
  return res.status(500).json({
    success: false,
    message: isDev
      ? err.message || "Internal server error."
      : "Internal server error.",
  });
}

module.exports = errorHandler;
