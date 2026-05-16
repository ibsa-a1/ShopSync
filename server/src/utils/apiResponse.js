/**
 * apiResponse.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Standardised response shapes for every API endpoint.
 *
 * Every controller in the project uses these helpers — never calls res.json()
 * directly. This guarantees the frontend always receives a consistent shape
 * regardless of which endpoint it's hitting.
 *
 * Success shape:
 * {
 *   success: true,
 *   message: string,        // optional human-readable message
 *   data:    any,           // the actual payload
 *   meta:    object         // optional pagination / extra info
 * }
 *
 * Error shape:
 * {
 *   success: false,
 *   message: string,        // human-readable error
 *   code:    string,        // machine-readable error code (optional)
 *   errors:  array          // validation error details (optional)
 * }
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

// ── Success responses ─────────────────────────────────────────────────────────

/**
 * ok(res, data, message, meta)
 * 200 — standard success
 */
function ok(res, data = null, message = "Success", meta = null) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(200).json(body);
}

function success(res, data = null, status = 200, message = "Success") {
  return res.status(status).json({ success: true, message, data });
}

/**
 * created(res, data, message)
 * 201 — resource created successfully
 */
function created(res, data = null, message = "Created successfully") {
  return res.status(201).json({ success: true, message, data });
}

/**
 * noContent(res)
 * 204 — success with no body (e.g. DELETE)
 */
function noContent(res) {
  return res.status(204).send();
}

/**
 * paginated(res, data, pagination, message)
 * 200 — list response with pagination metadata
 *
 * @param {object} pagination - { page, limit, total, totalPages }
 */
function paginated(res, data, pagination, message = "Success") {
  return res.status(200).json({
    success: true,
    message,
    data,
    meta: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      totalPages: Math.ceil(pagination.total / pagination.limit),
      hasNext: pagination.page < Math.ceil(pagination.total / pagination.limit),
      hasPrev: pagination.page > 1,
    },
  });
}

// ── Error responses ───────────────────────────────────────────────────────────

/**
 * badRequest(res, message, errors)
 * 400 — malformed request / validation failure
 *
 * @param {string}  message - Human-readable summary
 * @param {Array}   errors  - Optional array of field-level validation errors
 */
function badRequest(res, message = "Bad request", errors = null) {
  const body = { success: false, message, code: "BAD_REQUEST" };
  if (errors) body.errors = errors;
  return res.status(400).json(body);
}

/**
 * unauthorized(res, message)
 * 401 — missing or invalid auth token
 */
function unauthorized(res, message = "Unauthorized") {
  return res
    .status(401)
    .json({ success: false, message, code: "UNAUTHORIZED" });
}

/**
 * forbidden(res, message)
 * 403 — authenticated but not permitted
 */
function forbidden(res, message = "Forbidden") {
  return res.status(403).json({ success: false, message, code: "FORBIDDEN" });
}

/**
 * notFound(res, message)
 * 404 — resource does not exist
 */
function notFound(res, message = "Resource not found") {
  return res.status(404).json({ success: false, message, code: "NOT_FOUND" });
}

/**
 * conflict(res, message)
 * 409 — conflict with existing resource (e.g. duplicate username)
 */
function conflict(res, message = "Conflict") {
  return res.status(409).json({ success: false, message, code: "CONFLICT" });
}

/**
 * serverError(res, message, err)
 * 500 — unexpected server error
 *
 * In development, includes the error stack. In production, hides it.
 */
function serverError(res, message = "Internal server error", err = null) {
  const body = { success: false, message, code: "SERVER_ERROR" };

  if (process.env.NODE_ENV === "development" && err) {
    body.debug = {
      message: err.message,
      stack: err.stack,
    };
  }

  return res.status(500).json(body);
}

function error(res, message = "Bad request", status = 400, code = null) {
  return res.status(status).json({
    success: false,
    message,
    code: code || (status >= 500 ? "SERVER_ERROR" : "BAD_REQUEST"),
  });
}

// ── Exports ───────────────────────────────────────────────────────────────────
module.exports = {
  ok,
  success,
  created,
  noContent,
  paginated,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  serverError,
  error,
};
