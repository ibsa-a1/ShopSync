const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");

const {
  getAll,
  getOne,
  create,
  update,
  remove,
  addKeyword,
  removeKeyword,
} = require("../controllers/categories.controller");

const { protect, requireAdmin } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");

// ── Validation chains ─────────────────────────────────────────────

const createValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ max: 80 })
    .withMessage("Name must be 80 characters or fewer"),
  body("slug")
    .trim()
    .notEmpty()
    .withMessage("Slug is required")
    .isSlug()
    .withMessage("Slug must be lowercase letters, numbers, and hyphens only"),
  body("keywords")
    .optional()
    .isArray()
    .withMessage("Keywords must be an array"),
  body("order")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Order must be a non-negative integer"),
];

const updateValidation = [
  param("id").isMongoId().withMessage("Invalid category ID"),
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ max: 80 })
    .withMessage("Name must be 80 characters or fewer"),
  body("slug")
    .optional()
    .trim()
    .isSlug()
    .withMessage("Slug must be lowercase letters, numbers, and hyphens only"),
  body("order")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Order must be a non-negative integer"),
];

const keywordValidation = [
  param("id").isMongoId().withMessage("Invalid category ID"),
];

// ── Public routes ─────────────────────────────────────────────────

// GET /api/categories
// Returns all active categories ordered by the `order` field.
router.get("/", getAll);

// GET /api/categories/:id
// Returns a single category with its keywords array.
router.get(
  "/:id",
  param("id").isMongoId().withMessage("Invalid category ID"),
  validate,
  getOne,
);

// ── Admin routes (JWT required) ───────────────────────────────────

// POST /api/categories
// Create a new category.
router.post("/", protect, requireAdmin, createValidation, validate, create);

// PUT /api/categories/:id
// Update category fields (name, slug, icon, order, active).
router.put("/:id", protect, requireAdmin, updateValidation, validate, update);

// DELETE /api/categories/:id
// Delete category. Orphaned products are moved to Uncategorized.
router.delete(
  "/:id",
  protect,
  requireAdmin,
  param("id").isMongoId().withMessage("Invalid category ID"),
  validate,
  remove,
);

// POST /api/categories/:id/keywords
// Add one or more keywords to a category.
// Body: { keyword: "sneaker" } or { keywords: ["sneaker", "trainer"] }
router.post("/:id/keywords", protect, requireAdmin, keywordValidation, validate, addKeyword);

// DELETE /api/categories/:id/keywords
// Remove a single keyword from a category.
// Body: { keyword: "sneaker" }
router.delete(
  "/:id/keywords",
  protect,
  requireAdmin,
  keywordValidation,
  validate,
  removeKeyword,
);

module.exports = router;
