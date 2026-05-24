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

// Alias used by products, admin, and auth routes
const authenticate = protect;

module.exports = protect;
module.exports.protect = protect;
module.exports.authenticate = authenticate;
