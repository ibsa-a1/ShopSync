"use strict";

const { verifyToken } = require("../utils/generateToken");

function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      success: false,
      message: "Missing authorization token",
      code: "UNAUTHORIZED",
    });
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      code: "UNAUTHORIZED",
    });
  }
}

/**
 * Attach req.user when a valid JWT is present; continue without error if missing or invalid.
 * Use on public routes that optionally show more data for admins.
 */
function optionalAuthenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme === "Bearer" && token) {
    try {
      req.user = verifyToken(token);
    } catch {
      // Expired or invalid token must not block public storefront requests.
    }
  }

  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Missing authorization token",
      code: "UNAUTHORIZED",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
      code: "FORBIDDEN",
    });
  }

  return next();
}

const authenticate = protect;

module.exports = protect;
module.exports.protect = protect;
module.exports.authenticate = authenticate;
module.exports.optionalAuthenticate = optionalAuthenticate;
module.exports.requireAdmin = requireAdmin;
