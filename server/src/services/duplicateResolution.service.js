"use strict";

const Product = require("../models/Product");
const DuplicateFlag = require("../models/DuplicateFlag");

/**
 * Applies merge | keep_both | delete to a pending DuplicateFlag.
 * @returns {{ flag, action }} or throws with status/message for HTTP layer
 */
async function applyDuplicateResolution(flagId, action) {
  const validActions = ["merge", "keep_both", "delete"];
  if (!validActions.includes(action)) {
    const err = new Error(
      `Invalid action. Must be one of: ${validActions.join(", ")}.`,
    );
    err.status = 400;
    throw err;
  }

  const flag = await DuplicateFlag.findById(flagId);
  if (!flag) {
    const err = new Error("Duplicate flag not found.");
    err.status = 404;
    throw err;
  }

  if (flag.status !== "pending") {
    const err = new Error("This duplicate flag has already been resolved.");
    err.status = 409;
    throw err;
  }

  if (action === "merge") {
    await Product.findByIdAndUpdate(flag.product_b, {
      $set: { status: "inactive", duplicate_of: flag.product_a, review_reason: "duplicate" },
    });
    await Product.findByIdAndUpdate(flag.product_a, {
      $set: { status: "live", review_reason: "" },
    });
  } else if (action === "keep_both") {
    await Promise.all([
      Product.findByIdAndUpdate(flag.product_a, { $set: { status: "live", review_reason: "" } }),
      Product.findByIdAndUpdate(flag.product_b, { $set: { status: "live", review_reason: "" } }),
    ]);
  } else if (action === "delete") {
    await Product.findByIdAndUpdate(flag.product_b, {
      $set: { status: "inactive", duplicate_of: flag.product_a, review_reason: "duplicate" },
    });
  }

  flag.status =
    action === "keep_both"
      ? "kept_both"
      : action === "merge"
        ? "merged"
        : "deleted";
  flag.resolved_at = new Date();
  await flag.save();

  return { flag, action };
}

module.exports = { applyDuplicateResolution };
