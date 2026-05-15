/**
 * cloudinary.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Configures and exports the Cloudinary SDK instance.
 * Used by imageHandler.service.js for all image uploads.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true, // always use HTTPS URLs
});

if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
  console.warn(
    "[cloudinary] Warning: Cloudinary credentials not fully set. Image uploads will fail.",
  );
}

module.exports = cloudinary;
