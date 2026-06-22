/**
 * products.controller.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Handles all product CRUD operations for the REST API.
 *
 * Routes (mounted at /api/products in products.routes.js):
 *   GET    /api/products           — paginated list with search/filter/sort
 *   GET    /api/products/featured  — newest 8 live products for homepage
 *   GET    /api/products/:id       — single product detail
 *   POST   /api/products           — manually create a product (admin)
 *   PUT    /api/products/:id       — update product fields (admin)
 *   DELETE /api/products/:id       — soft-delete: sets status → inactive (admin)
 *
 * Query params for GET /api/products:
 *   search     — full-text search on name + description
 *   category   — category ObjectId or slug string
 *   minPrice   — minimum price (number)
 *   maxPrice   — maximum price (number)
 *   sort       — 'newest' | 'price_asc' | 'price_desc'  (default: newest)
 *   page       — page number (default: 1)
 *   limit      — items per page (default: 20, max: 100)
 *   status     — 'live' | 'pending_review' | 'inactive' (admin use; public always gets 'live')
 * ─────────────────────────────────────────────────────────────────────────────
 */

"use strict";

const Product = require("../models/Product");
const Category = require("../models/Category");
const { success, error } = require("../utils/apiResponse");
const {
  logProductAdded,
  logProductUpdated,
  logProductDeleted,
} = require("../services/logger.service");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products
// ─────────────────────────────────────────────────────────────────────────────
async function getProducts(req, res, next) {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 20,
      status, // only respected if caller is admin (enforced in route)
      source,
      review_reason: reviewReasonFilter,
    } = req.query;

    // ── Build filter object ─────────────────────────────────────────────────
    const filter = {};

    // Public requests always see only live products.
    // Admin requests may pass ?status=pending_review etc.
    if (req.user) {
      // Admin: respect the status query param (or default to all non-inactive)
      if (status) {
        filter.status = status;
      }
      if (source) {
        filter.source = source;
      }
      if (reviewReasonFilter) {
        filter.review_reason = reviewReasonFilter;
      }
      // If no status filter from admin, show everything (all statuses)
    } else {
      // Public: only live products
      filter.status = "live";
    }

    // Full-text search on name and description
    if (search && search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escapedSearch, "i");
      filter.$or = [{ name: searchRegex }, { description: searchRegex }];
    }

    // Category filter — accepts ObjectId string or slug
    if (category && category.trim()) {
      const catQuery = category.trim();
      // Try to resolve slug → ObjectId first
      const categoryDoc = await Category.findOne({
        $or: [
          // if it's a valid ObjectId format, match by _id; otherwise match by slug
          ...(catQuery.match(/^[a-f\d]{24}$/i) ? [{ _id: catQuery }] : []),
          { slug: catQuery },
        ],
      }).select("_id");

      if (categoryDoc) {
        filter.category = categoryDoc._id;
      } else {
        // Unknown category — return empty result rather than throwing
        return success(res, { products: [], total: 0, page: 1, pages: 0 });
      }
    }

    // Tags filter — comma-separated or repeated ?tags=a&tags=b
    const tagsParam = req.query.tags;
    if (tagsParam) {
      const tagList = Array.isArray(tagsParam)
        ? tagsParam
        : String(tagsParam).split(",").map((t) => t.trim().toLowerCase());
      const validTags = tagList.filter(Boolean);
      if (validTags.length > 0) {
        filter.tags = { $all: validTags };
      }
    }

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && !isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // ── Sort ────────────────────────────────────────────────────────────────
    const sortOptions = {
      newest: { created_at: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
    };
    const sortObj = sortOptions[sort] || sortOptions.newest;

    // ── Pagination ──────────────────────────────────────────────────────────
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // ── Query ───────────────────────────────────────────────────────────────
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug icon")
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return success(res, {
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products/featured
// Returns the newest 8 live products for the homepage hero section
// ─────────────────────────────────────────────────────────────────────────────
async function getFeatured(req, res, next) {
  try {
    const products = await Product.find({ status: "live" })
      .populate("category", "name slug icon")
      .sort({ created_at: -1 })
      .limit(8)
      .lean();

    return success(res, { products });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products/:id
// ─────────────────────────────────────────────────────────────────────────────
async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name slug icon")
      .lean();

    if (!product) {
      return error(res, "Product not found.", 404);
    }

    // Public users should not see inactive products
    if (!req.user && product.status === "inactive") {
      return error(res, "Product not found.", 404);
    }

    return success(res, { product });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/products  (admin only)
// Body: { name, price, description, tags, category, images, status }
// ─────────────────────────────────────────────────────────────────────────────
async function createProduct(req, res, next) {
  try {
    const { name, price, description, tags, category, images, status, review_reason } =
      req.body;

    // Verify the category exists if provided
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return error(res, "Category not found.", 404);
      }
    }

    // Unique telegram ids so manual admin products satisfy schema + index
    const manualMessageId = -((Date.now() * 1000) + Math.floor(Math.random() * 1000));

    const product = await Product.create({
      name,
      price,
      description,
      tags: tags || [],
      category: category || null,
      images: images || [],
      status: status || "live",
      source: "manual",
      review_reason: review_reason || "",
      category_auto: false,
      telegram_message_id: manualMessageId,
      telegram_channel_id: "admin-manual",
    });

    const populated = await product.populate("category", "name slug icon");

    await logProductAdded({
      product: populated,
      meta: { source: "admin_manual" },
    });

    return success(res, { product: populated }, 201);
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/products/:id  (admin only)
// Body: any subset of { name, price, description, tags, category, images, status }
// ─────────────────────────────────────────────────────────────────────────────
async function updateProduct(req, res, next) {
  try {
    const { name, price, description, tags, category, images, status, review_reason, admin_notes } =
      req.body;

    // Build the update object from only the provided fields
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (price !== undefined) updates.price = price;
    if (description !== undefined) updates.description = description;
    if (tags !== undefined) updates.tags = tags;
    if (images !== undefined) updates.images = images;
    if (status !== undefined) updates.status = status;
    if (review_reason !== undefined) updates.review_reason = review_reason;
    if (admin_notes !== undefined) updates.admin_notes = admin_notes;

    if (category !== undefined) {
      if (category === null || category === "") {
        updates.category = null;
      } else {
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
          return error(res, "Category not found.", 404);
        }
        updates.category = category;
        updates.category_auto = false; // admin manually changed it
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true },
    ).populate("category", "name slug icon");

    if (!product) {
      return error(res, "Product not found.", 404);
    }

    const changes = Object.keys(updates);
    await logProductUpdated({
      product,
      changes,
      meta: { source: "admin_manual" },
    });

    return success(res, { product });
  } catch (err) {
    next(err);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/products/:id  (admin only)
// Soft-delete only — sets status to 'inactive', never removes the document
// ─────────────────────────────────────────────────────────────────────────────
async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { status: "inactive" } },
      { new: true },
    );

    if (!product) {
      return error(res, "Product not found.", 404);
    }

    await logProductDeleted({
      product,
      meta: { source: "admin_manual" },
    });

    return success(res, {
      message: `Product "${product.name}" marked as inactive.`,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getFeatured,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
