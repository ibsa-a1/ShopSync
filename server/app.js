const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");

const { apiLimiter } = require("./src/middleware/rateLimiter.middleware");
const errorHandler = require("./src/middleware/errorHandler.middleware");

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

// ── Global rate limiter (webhook excluded — has its own limiter) ───────────────
app.use("/api", apiLimiter);

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/webhook", require("./src/routes/webhook.routes"));
app.use("/api/auth", require("./src/routes/auth.routes"));
app.use("/api/products", require("./src/routes/products.routes"));
app.use("/api/categories", require("./src/routes/categories.routes"));
app.use("/api/admin", require("./src/routes/admin.routes"));

app.get("/", (req, res) => {
  res.json({ success: true, message: "ShopSync API is running" });
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "ShopSync API is running" });
});

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
