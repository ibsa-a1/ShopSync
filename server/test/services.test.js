"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { scoreCategory } = require("../src/services/categoryClassifier.service");
const { mergeProductFields } = require("../src/services/duplicateResolution.service");

test("scoreCategory counts keyword matches in product text", () => {
  const score = scoreCategory(["sneaker", "boot"], "blue leather sneaker for men");
  assert.equal(score, 1);
});

test("scoreCategory ignores partial word matches", () => {
  const score = scoreCategory(["shoe"], "horseshoe leather");
  assert.equal(score, 0);
});

test("mergeProductFields combines images and tags from incoming product", () => {
  const existing = {
    images: ["https://cdn.example/a.jpg"],
    tags: ["sale"],
    description: "Existing description",
    category: "cat-a",
  };
  const incoming = {
    images: ["https://cdn.example/b.jpg", "https://cdn.example/a.jpg"],
    tags: ["sale", "new"],
    description: "Incoming description",
    category: "cat-b",
  };

  const merged = mergeProductFields(existing, incoming);

  assert.deepEqual(merged.images, [
    "https://cdn.example/a.jpg",
    "https://cdn.example/b.jpg",
  ]);
  assert.deepEqual(merged.tags, ["sale", "new"]);
  assert.equal(merged.status, "live");
  assert.equal(merged.review_reason, "");
});

test("mergeProductFields fills empty description from incoming product", () => {
  const existing = { images: [], tags: [], description: "  " };
  const incoming = { images: [], tags: [], description: "Fresh copy" };

  const merged = mergeProductFields(existing, incoming);
  assert.equal(merged.description, "Fresh copy");
});
