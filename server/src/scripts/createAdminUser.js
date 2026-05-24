/**
 * createAdminUser.js
 * ─────────────────────────────────────────────────────────────────────────────
 * One-time setup script. Run this once per deployment to create the admin login.
 *
 * Usage:
 *   node src/scripts/createAdminUser.js
 *
 * The script will prompt for email and password interactively.
 * It hashes the password with bcrypt and inserts a User document.
 * If a user with that email already exists, it updates the password.
 *
 * Requires a valid MONGO_URI in .env before running.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

require("dotenv").config();

const readline = require("readline");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ── Inline User schema (avoids importing the full model with its hooks) ───────
// We define it directly so the script is standalone and doesn't pull in the
// whole app boot sequence.
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: { type: String, default: "admin" },
    last_login: { type: Date, default: null },
  },
  { timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

// ── Readline helper ───────────────────────────────────────────────────────────
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

// Hide password input (basic — works on most terminals)
function askPassword(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);

    // Try to suppress echo if possible
    if (process.stdin.isTTY) {
      process.stdin.setRawMode(true);
    }

    let password = "";

    process.stdin.resume();
    process.stdin.setEncoding("utf8");

    const onData = (ch) => {
      ch = ch.toString("utf8");

      // Enter key
      if (ch === "\n" || ch === "\r" || ch === "\u0004") {
        process.stdin.removeListener("data", onData);
        if (process.stdin.isTTY) {
          process.stdin.setRawMode(false);
        }
        process.stdout.write("\n");
        resolve(password);
      } else if (ch === "\u0003") {
        // Ctrl+C
        process.exit();
      } else if (ch === "\u007F") {
        // Backspace
        password = password.slice(0, -1);
      } else {
        password += ch;
      }
    };

    process.stdin.on("data", onData);
  });
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("\n──────────────────────────────────────────");
  console.log("  ShopSync — Create Admin User");
  console.log("──────────────────────────────────────────\n");

  if (!process.env.MONGO_URI) {
    console.error("✗ MONGO_URI is not set in your .env file. Aborting.");
    process.exit(1);
  }

  // ── Connect to MongoDB ──────────────────────────────────────────────────────
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ Connected to MongoDB\n");
  } catch (err) {
    console.error("✗ MongoDB connection failed:", err.message);
    process.exit(1);
  }

  // ── Prompt for credentials ──────────────────────────────────────────────────
  const email = (await ask("Admin email: ")).trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("✗ Invalid email address. Aborting.");
    rl.close();
    await mongoose.disconnect();
    process.exit(1);
  }

  let password;
  try {
    password = await askPassword("Admin password (min 8 characters): ");
    rl.close();
  } catch {
    // Fallback if raw mode isn't supported (e.g. piped input)
    rl.resume();
    password = (await ask("Admin password (min 8 characters): ")).trim();
    rl.close();
  }

  if (!password || password.length < 8) {
    console.error("✗ Password must be at least 8 characters. Aborting.");
    await mongoose.disconnect();
    process.exit(1);
  }

  // ── Hash and save ───────────────────────────────────────────────────────────
  try {
    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await User.findOneAndUpdate(
      { email },
      { email, password: hashedPassword, role: "admin" },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    if (result.createdAt?.getTime() === result.updatedAt?.getTime()) {
      console.log(`\n✓ Admin user created: ${email}`);
    } else {
      console.log(`\n✓ Admin user updated: ${email} (password reset)`);
    }

    console.log("\nYou can now log in at /admin/login with these credentials.");
    console.log("──────────────────────────────────────────\n");
  } catch (err) {
    if (err.code === 11000) {
      console.error("✗ A user with that email already exists.");
      console.log("  Re-run this script to reset their password.");
    } else {
      console.error("✗ Failed to create user:", err.message);
    }
  }

  // ── Cleanup ─────────────────────────────────────────────────────────────────
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
