/**
 * User.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Admin user accounts for the ShopSync dashboard.
 *
 * These are NOT storefront customers — there are no customer accounts.
 * This model represents the people who can log into the admin dashboard,
 * resolve duplicates, edit products, and manage categories.
 *
 * Created via: scripts/createAdminUser.js (run once on setup)
 * Used by:     auth.controller.js, auth.middleware.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username must be 30 characters or fewer"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },

    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned in queries unless explicitly requested
    },

    role: {
      type: String,
      enum: ["super_admin", "admin"],
      default: "admin",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Track last login for security audit
    lastLoginAt: {
      type: Date,
      default: null,
    },

    // Store the Telegram chat ID of this admin so the notifier
    // knows where to send DMs (supports multiple admins in the future)
    telegramChatId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "users",
  },
);

// ── Indexes ───────────────────────────────────────────────────────────────────
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });

// ── Pre-save: hash password ───────────────────────────────────────────────────
userSchema.pre("save", async function (next) {
  // Only hash if the password field was modified (not on every save)
  if (!this.isModified("passwordHash")) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// ── Instance method: verify password ─────────────────────────────────────────
userSchema.methods.verifyPassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

// ── Instance method: safe public object (no hash) ─────────────────────────────
userSchema.methods.toPublic = function () {
  return {
    id: this._id,
    username: this.username,
    email: this.email,
    role: this.role,
    isActive: this.isActive,
    lastLoginAt: this.lastLoginAt,
    telegramChatId: this.telegramChatId,
    createdAt: this.createdAt,
  };
};

// ── Static: find active user by username or email ─────────────────────────────
userSchema.statics.findByCredential = function (identifier) {
  return this.findOne({
    isActive: true,
    $or: [
      { username: identifier.toLowerCase() },
      { email: identifier.toLowerCase() },
    ],
  }).select("+passwordHash"); // explicitly include the hidden field
};

module.exports = mongoose.model("User", userSchema);
