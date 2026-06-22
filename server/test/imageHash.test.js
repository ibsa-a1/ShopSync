"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { hammingDistance } = require("../src/utils/imageHash");

test("hammingDistance returns zero for identical hashes", () => {
  assert.equal(hammingDistance("ffffffffffffffff", "ffffffffffffffff"), 0);
});

test("hammingDistance counts differing bits across hex hashes", () => {
  assert.equal(hammingDistance("0000000000000000", "ffffffffffffffff"), 64);
  assert.equal(hammingDistance("0000000000000000", "000000000000000f"), 4);
});

test("hammingDistance returns Infinity for invalid inputs", () => {
  assert.equal(hammingDistance(null, "ffffffffffffffff"), Infinity);
  assert.equal(hammingDistance("abc", "abcd"), Infinity);
});
