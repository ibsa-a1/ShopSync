/**
 * products.routes.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Product REST routes — mounted at /api/products in app.js
 *
 *   GET    /api/products           — public: list with search/filter/sort/paginate
 *   GET    /api/products/featured  — public: newest 8 live products (homepage)
 *   GET    /api/products/:id       — public: single product detail
 *   POST   /api/products           — admin: manually create a product
 *   PUT    /api/products/:id       — admin: update product fields
 *   DELETE /api/products/:id       — admin: soft-delete (status → inactive)
 *
 * IMPORTANT: /featured must be registered BEFORE /:id so Express doesn't
 * try to treat the string "featured" as a MongoDB ObjectId.
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const { Router } = require("express");
const { body, query, param } = require("express-validator");

const {
  getProducts,
  getFeatured,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/products.controller");

const {
  authenticate,
  optionalAuthenticate,
  requireAdmin,
} = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");

const router = Router();

// ── GET /api/products ─────────────────────────────────────────────────────────
router.get(
  "/",
  [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("page must be a positive integer."),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("limit must be between 1 and 100."),
    query("minPrice")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("minPrice must be a non-negative number."),
    query("maxPrice")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("maxPrice must be a non-negative number."),
    query("sort")
      .optional()
      .isIn(["newest", "price_asc", "price_desc"])
      .withMessage("sort must be newest, price_asc, or price_desc."),
    query("source")
      .optional()
      .isIn(["telegram", "manual"])
      .withMessage("source must be telegram or manual."),
    query("review_reason")
      .optional()
      .isIn(["", "duplicate", "image_failed", "category_unmatched", "multiple"])
      .withMessage("Invalid review_reason."),
    query("status")
      .optional()
      .isIn(["live", "pending_review", "inactive"])
      .withMessage("status must be live, pending_review, or inactive."),
  ],
  validate,
  optionalAuthenticate,
  getProducts,
);

// ── GET /api/products/featured ────────────────────────────────────────────────
// Must come before /:id
router.get("/featured", getFeatured);

// ── GET /api/products/:id ─────────────────────────────────────────────────────
router.get(
  "/:id",
  [param("id").isMongoId().withMessage("Invalid product ID.")],
  validate,
  optionalAuthenticate,
  getProductById,
);

// ── POST /api/products  (admin only) ─────────────────────────────────────────
router.post(
  "/",
  authenticate,
  requireAdmin,
  [
    body("name")
      .notEmpty()
      .withMessage("Product name is required.")
      .isLength({ max: 200 })
      .withMessage("Name must be 200 characters or fewer."),
    body("price")
      .notEmpty()
      .withMessage("Price is required.")
      .isFloat({ min: 0 })
      .withMessage("Price must be a non-negative number."),
    body("description").notEmpty().withMessage("Description is required."),
    body("tags").optional().isArray().withMessage("Tags must be an array."),
    body("category")
      .optional({ nullable: true })
      .isMongoId()
      .withMessage("category must be a valid ID."),
    body("status")
      .optional()
      .isIn(["live", "pending_review", "inactive"])
      .withMessage("status must be live, pending_review, or inactive."),
    body("images").optional().isArray().withMessage("Images must be an array."),
    body("review_reason")
      .optional()
      .isIn(["", "duplicate", "image_failed", "category_unmatched", "multiple"])
      .withMessage("Invalid review reason."),
  ],
  validate,
  createProduct,
);

// ── PUT /api/products/:id  (admin only) ──────────────────────────────────────
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  [
    param("id").isMongoId().withMessage("Invalid product ID."),
    body("name")
      .optional()
      .isLength({ max: 200 })
      .withMessage("Name must be 200 characters or fewer."),
    body("price")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Price must be a non-negative number."),
    body("tags").optional().isArray().withMessage("Tags must be an array."),
    body("category")
      .optional({ nullable: true })
      .custom((val) => val === null || val === "" || /^[a-f\d]{24}$/i.test(val))
      .withMessage("category must be a valid ID or null."),
    body("status")
      .optional()
      .isIn(["live", "pending_review", "inactive"])
      .withMessage("status must be live, pending_review, or inactive."),
    body("images").optional().isArray().withMessage("Images must be an array."),
    body("review_reason")
      .optional()
      .isIn(["", "duplicate", "image_failed", "category_unmatched", "multiple"])
      .withMessage("Invalid review reason."),
  ],
  validate,
  updateProduct,
);

// ── DELETE /api/products/:id  (admin only) ────────────────────────────────────
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid product ID.")],
  validate,
  deleteProduct,
);

module.exports = router;
