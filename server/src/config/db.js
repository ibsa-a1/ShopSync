/**
 * db.js
 * ─────────────────────────────────────────────────────────────────────────────
 * MongoDB connection via Mongoose.
 *
 * Call connectDB() once in app.js before starting the Express server.
 * Mongoose maintains a single shared connection pool — don't call this
 * multiple times.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI;

// Connection options — useNewUrlParser and useUnifiedTopology are defaults
// in Mongoose 7+, listed here explicitly for clarity.
const OPTIONS = {
  serverSelectionTimeoutMS: 8000, // fail fast if Mongo isn't reachable
  socketTimeoutMS: 45000,
  maxPoolSize: 10, // max concurrent connections
};

async function connectDB() {
  if (!isMongoConfigured()) {
    const message =
      "[db] MONGO_URI is not configured. Skipping MongoDB connection for now.";
    if (process.env.NODE_ENV === "production") {
      throw new Error(message);
    }
    console.warn(message);
    return false;
  }

  try {
    await mongoose.connect(MONGO_URI, OPTIONS);
    const host = mongoose.connection.host;
    console.log(`[db] MongoDB connected: ${host}`);
    return true;
  } catch (err) {
    console.error("[db] MongoDB connection failed:", err.message);
    if (process.env.NODE_ENV === "production") {
      process.exit(1); // fatal in production — the server cannot run without the DB
    }
    return false;
  }
}

function isMongoConfigured() {
  return Boolean(
    MONGO_URI &&
      !MONGO_URI.includes("<user>") &&
      !MONGO_URI.includes("<pass>") &&
      !MONGO_URI.includes("your_"),
  );
}

// Log disconnections so they're visible in production logs
mongoose.connection.on("disconnected", () => {
  console.warn(
    "[db] MongoDB disconnected. Mongoose will attempt to reconnect.",
  );
});

mongoose.connection.on("reconnected", () => {
  console.log("[db] MongoDB reconnected.");
});

// Graceful shutdown on SIGINT (Ctrl+C) and SIGTERM (Docker/Railway stop)
async function closeDB() {
  await mongoose.connection.close();
  console.log("[db] MongoDB connection closed.");
}

process.on("SIGINT", async () => {
  await closeDB();
  process.exit(0);
});
process.on("SIGTERM", async () => {
  await closeDB();
  process.exit(0);
});

module.exports = { connectDB, closeDB, isMongoConfigured };
