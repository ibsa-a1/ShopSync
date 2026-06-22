"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { parseCaption } = require("../src/services/parser.service");
const { hasTriggerTag, validateCaption } = require("../src/utils/captionSchema");

test("parseCaption extracts product fields from a valid caption", () => {
  const result = parseCaption(
    "Blue Leather Sneakers | $49.99 | Premium quality, available in all sizes | #product #footwear #new",
  );

  assert.equal(result.success, true);
  assert.equal(result.data.name, "Blue Leather Sneakers");
  assert.equal(result.data.price, 49.99);
  assert.equal(result.data.currencySymbol, "$");
  assert.equal(result.data.description, "Premium quality, available in all sizes");
  assert.deepEqual(result.data.tags, ["product", "footwear", "new"]);
});

test("parseCaption supports ETB prices", () => {
  const result = parseCaption(
    "Cotton Hoodie | ETB 1,250 | Warm everyday hoodie | #product #clothing",
  );

  assert.equal(result.success, true);
  assert.equal(result.data.price, 1250);
  assert.equal(result.data.currencySymbol, "ETB");
});

test("validateCaption rejects malformed captions", () => {
  const result = validateCaption("Only one segment #product", "#product");

  assert.equal(result.valid, false);
  assert.equal(result.errorCode, "WRONG_SEGMENT_COUNT");
});

test("hasTriggerTag honors custom trigger tags", () => {
  assert.equal(hasTriggerTag("Name | $1 | Desc | #item", "#item"), true);
  assert.equal(hasTriggerTag("Name | $1 | Desc | #product", "#item"), false);
});
