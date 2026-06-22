/**
 * auth.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Handles admin authentication.
 *
 * Routes (mounted at /api/auth in auth.routes.js):
 *   POST /api/auth/login    — verify email + password, return JWT
 *   POST /api/auth/refresh  — verify existing token, issue a fresh one
 *   POST /api/auth/logout   — client-side logout (token is stateless; just confirms)
 *
 * Uses:
 *   User model       — findOne by email, compare hashed password
 *   generateToken    — jwt.sign() helper
 *   apiResponse      — consistent { success, data/message } shape
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const { generateToken } = require("../utils/generateToken");
const { success, error } = require("../utils/apiResponse");

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
// ─────────────────────────────────────────────────────────────────────────────
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Basic presence check (express-validator runs first via route middleware,
    // but we guard here too so the controller is self-contained)
    if (!email || !password) {
      return error(res, "Email and password are required.", 400);
    }

    // Find the user — select password explicitly (it's excluded by default in User model)
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      // Intentionally vague — don't reveal whether the email exists
      return error(res, "Invalid email or password.", 401);
    }

    // Compare the submitted password against the stored bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return error(res, "Invalid email or password.", 401);
    }

    // Update last_login timestamp (non-blocking — don't await)
    User.findByIdAndUpdate(user._id, { last_login: new Date() }).exec();

    // Sign and return the token
    const token = generateToken({
      _id: user._id,
      email: user.email,
      role: user.role,
    });

    return success(res, {
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/refresh
// Header: Authorization: Bearer <token>
// Issues a fresh token if the current one is still valid
// ─────────────────────────────────────────────────────────────────────────────
async function refresh(req, res, next) {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return error(res, "No token provided.", 401);
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return error(res, "Invalid or expired token.", 401);
    }

    // Confirm the user still exists (could have been deleted since token was issued)
    const user = await User.findById(decoded.id);
    if (!user) {
      return error(res, "User no longer exists.", 401);
    }

    // Issue a fresh token with the same payload
    const newToken = generateToken({
      _id: user._id,
      email: user.email,
      role: user.role,
    });

    return success(res, {
      token: newToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/logout
// JWT is stateless so logout is client-side (discard the token).
// This endpoint exists so the frontend has a clean logout API call and
// the action can be logged server-side in the future if needed.
// ─────────────────────────────────────────────────────────────────────────────
async function logout(req, res, next) {
  try {
    // Nothing to invalidate server-side with stateless JWT.
    // The client discards the token on its end.
    return success(res, { message: "Logged out successfully." });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return error(res, "User no longer exists.", 401);
    }

    return success(res, {
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, refresh, logout, me };
