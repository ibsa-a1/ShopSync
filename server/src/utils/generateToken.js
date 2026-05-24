/**
 * generateToken.js
 * ─────────────────────────────────────────────────────────────────────────────
 * JWT generation and verification for admin dashboard authentication.
 *
 * Used by:
 *   - auth.controller.js  → generateToken() on login
 *   - auth.middleware.js  → verifyToken() on protected routes
 *
 * Token payload carries only what's needed for auth decisions:
 *   { id, email, role }
 *
 * The full user object is never embedded — controllers fetch fresh from DB
 * when they need more user data.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error(
      "[generateToken] JWT_SECRET is not set in environment variables.",
    );
  }
  return process.env.JWT_SECRET;
}

// ── Token generation ──────────────────────────────────────────────────────────

/**
 * generateToken(user)
 * Creates a signed JWT for the given user.
 *
 * @param {{ _id?: ObjectId, id?: ObjectId|string, email: string, role: string }} user
 * @returns {string} - Signed JWT string
 */
function generateToken(user) {
  const id = user._id || user.id;
  const payload = {
    id: String(id),
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: JWT_EXPIRES_IN,
    issuer: "shopsync",
  });
}

// ── Token verification ────────────────────────────────────────────────────────

/**
 * verifyToken(token)
 * Verifies and decodes a JWT. Returns the decoded payload or throws.
 *
 * Throws:
 *   - JsonWebTokenError  — token is malformed or signature invalid
 *   - TokenExpiredError  — token has expired
 *   - NotBeforeError     — token not yet valid
 *
 * Callers (auth.middleware.js) should catch these and return 401.
 *
 * @param {string} token - Raw JWT string (without 'Bearer ' prefix)
 * @returns {{ id: string, email: string, role: string, iat: number, exp: number }}
 */
function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), { issuer: "shopsync" });
}

/**
 * decodeToken(token)
 * Decodes a token WITHOUT verifying the signature.
 * Use ONLY for reading non-sensitive data from an expired token (e.g. logging).
 * Never use this for auth decisions.
 *
 * @param {string} token
 * @returns {object | null}
 */
function decodeToken(token) {
  return jwt.decode(token);
}

// ── Exports ───────────────────────────────────────────────────────────────────
module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
};
