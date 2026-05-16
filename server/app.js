const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

// ── Security & middleware ─────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Global rate limiter (all /api routes except webhook) ──────────────────────
// Webhook has its own separate handling — Telegram hits it rapidly and must
// not be throttled by this limiter.
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path.startsWith("/webhook"), // exclude webhook from this limiter
  }),
);

// ── Routes ────────────────────────────────────────────────────────────────────

// Webhook — Telegram posts arrive here
// Must be mounted before the global JSON body parser consumes the raw body,
// but express.json() above is fine for webhook since we only need parsed JSON.
app.use("/api/webhook", require("./src/routes/webhook.routes"));
app.use("/api/categories", require("./src/routes/categories.routes"));

// Health checks
app.get("/", (req, res) => {
  res.json({ message: "ShopSync API is running" });
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "ShopSync API is running" });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
// Must come AFTER all routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────────────────
// Must be last, must have 4 params
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
});

module.exports = app;
