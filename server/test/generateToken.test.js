"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_secret_for_token_tests";

const { generateToken, verifyToken } = require("../src/utils/generateToken");

test("generateToken signs a verifiable admin payload", () => {
  const token = generateToken({
    _id: "507f1f77bcf86cd799439011",
    email: "admin@example.com",
    role: "admin",
  });

  const decoded = verifyToken(token);

  assert.equal(decoded.id, "507f1f77bcf86cd799439011");
  assert.equal(decoded.email, "admin@example.com");
  assert.equal(decoded.role, "admin");
  assert.equal(decoded.iss, "shopsync");
});
