const Category = require("../models/Category");
const Product = require("../models/Product");
const { success, error } = require("../utils/apiResponse");
const { logCategoryChange } = require("../services/logger.service");

/**
 * categories.controller.js
 *
 * Handles all category-related HTTP requests.
 * Public endpoints: getAll, getOne
 * Admin endpoints: create, update, remove, addKeyword, removeKeyword
 *
 * Important: when a category is deleted, all products that belonged
 * to it are moved to Uncategorized automatically so no product
 * is left with a broken category reference.
 */

// ── GET /api/categories ───────────────────────────────────────────
// Public. Returns all active categories ordered by `order` field.
const getAll = async (req, res) => {
  try {
    const categories = await Category.find({ active: true })
      .sort({ order: 1, name: 1 })
      .select("-__v")
      .lean();

    return success(res, { categories });
  } catch (err) {
    console.error("getAll categories error:", err);
    return error(res, "Failed to fetch categories", 500);
  }
};

// ── GET /api/categories/:id ───────────────────────────────────────
// Public. Returns a single category including its keywords array.
const getOne = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .select("-__v")
      .lean();

    if (!category) {
      return error(res, "Category not found", 404);
    }

    return success(res, { category });
  } catch (err) {
    console.error("getOne category error:", err);
    return error(res, "Failed to fetch category", 500);
  }
};

// ── POST /api/categories ──────────────────────────────────────────
// Admin only. Creates a new category.
// Body: { name, slug, keywords[], icon, order, active }
const create = async (req, res) => {
  try {
    const {
      name,
      slug,
      keywords = [],
      icon = "",
      order = 0,
      active = true,
    } = req.body;

    // Check slug uniqueness manually for a clear error message
    const existing = await Category.findOne({
      slug: slug.toLowerCase().trim(),
    });
    if (existing) {
      return error(res, `A category with slug "${slug}" already exists`, 409);
    }

    const category = await Category.create({
      name: name.trim(),
      slug: slug.toLowerCase().trim(),
      keywords: keywords.map((k) => k.toLowerCase().trim()).filter(Boolean),
      icon,
      order,
      active,
    });

    await logCategoryChange({
      action: "created",
      categoryName: category.name,
      meta: { categoryId: category._id },
    });

    return success(res, { category }, 201);
  } catch (err) {
    console.error("create category error:", err);
    return error(res, "Failed to create category", 500);
  }
};

// ── PUT /api/categories/:id ───────────────────────────────────────
// Admin only. Updates category fields.
// Keywords are managed via the dedicated addKeyword / removeKeyword endpoints.
const update = async (req, res) => {
  try {
    const { name, slug, icon, order, active } = req.body;

    // Build only the fields that were sent
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (slug !== undefined) {
      // Check new slug doesn't clash with another category
      const conflict = await Category.findOne({
        slug: slug.toLowerCase().trim(),
        _id: { $ne: req.params.id },
      });
      if (conflict) {
        return error(
          res,
          `Slug "${slug}" is already used by another category`,
          409,
        );
      }
      updates.slug = slug.toLowerCase().trim();
    }
    if (icon !== undefined) updates.icon = icon;
    if (order !== undefined) updates.order = order;
    if (active !== undefined) updates.active = active;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-__v");

    if (!category) {
      return error(res, "Category not found", 404);
    }

    await logCategoryChange({
      action: "updated",
      categoryName: category.name,
      meta: { categoryId: category._id },
    });

    return success(res, { category });
  } catch (err) {
    console.error("update category error:", err);
    return error(res, "Failed to update category", 500);
  }
};

// ── DELETE /api/categories/:id ────────────────────────────────────
// Admin only. Deletes a category.
// All products that belonged to it are re-assigned to Uncategorized.
const remove = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return error(res, "Category not found", 404);
    }

    // Prevent deleting the Uncategorized fallback
    if (category.slug === "uncategorized") {
      return error(res, "The Uncategorized category cannot be deleted", 400);
    }

    // Find the Uncategorized fallback to reassign orphaned products
    const uncategorized = await Category.findOne({ slug: "uncategorized" });

    if (uncategorized) {
      const reassigned = await Product.updateMany(
        { category: category._id },
        { $set: { category: uncategorized._id, category_auto: true } },
      );
      console.log(
        `Reassigned ${reassigned.modifiedCount} products to Uncategorized`,
      );
    }

    await Category.findByIdAndDelete(req.params.id);

    await logCategoryChange({
      action: "deleted",
      categoryName: category.name,
      meta: { categoryId: category._id },
    });

    return success(res, {
      message: `Category "${category.name}" deleted. Products reassigned to Uncategorized.`,
    });
  } catch (err) {
    console.error("remove category error:", err);
    return error(res, "Failed to delete category", 500);
  }
};

// ── POST /api/categories/:id/keywords ────────────────────────────
// Admin only. Adds one or more keywords to a category's keywords array.
// Body: { keywords: ["sneaker", "trainer"] } OR { keyword: "sneaker" }
const addKeyword = async (req, res) => {
  try {
    // Accept either a single keyword string or an array
    let incoming =
      req.body.keywords || (req.body.keyword ? [req.body.keyword] : []);
    incoming = incoming.map((k) => k.toLowerCase().trim()).filter(Boolean);

    if (incoming.length === 0) {
      return error(res, "No keywords provided", 400);
    }

    // $addToSet prevents duplicates automatically
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { keywords: { $each: incoming } } },
      { new: true },
    ).select("-__v");

    if (!category) {
      return error(res, "Category not found", 404);
    }

    return success(res, { category });
  } catch (err) {
    console.error("addKeyword error:", err);
    return error(res, "Failed to add keyword", 500);
  }
};

// ── DELETE /api/categories/:id/keywords ──────────────────────────
// Admin only. Removes a single keyword from a category.
// Body: { keyword: "sneaker" }
const removeKeyword = async (req, res) => {
  try {
    const keyword = (req.body.keyword || "").toLowerCase().trim();

    if (!keyword) {
      return error(res, "No keyword provided", 400);
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $pull: { keywords: keyword } },
      { new: true },
    ).select("-__v");

    if (!category) {
      return error(res, "Category not found", 404);
    }

    return success(res, { category });
  } catch (err) {
    console.error("removeKeyword error:", err);
    return error(res, "Failed to remove keyword", 500);
  }
};

module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove,
  addKeyword,
  removeKeyword,
};
