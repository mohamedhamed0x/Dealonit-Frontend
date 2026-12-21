import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidSaudiPhone,
  normalizeSaudiPhone,
} from "./saudiPhone.js";

test("accepts valid 05XXXXXXXX numbers", () => {
  assert.equal(isValidSaudiPhone("0501234567"), true);
  assert.equal(isValidSaudiPhone("0598765432"), true);
});

test("rejects wrong prefix, length, and non-digit values", () => {
  assert.equal(isValidSaudiPhone("0601234567"), false);
  assert.equal(isValidSaudiPhone("501234567"), false);
  assert.equal(isValidSaudiPhone("05012345678"), false);
  assert.equal(isValidSaudiPhone("050123456a"), false);
  assert.equal(isValidSaudiPhone(""), false);
  assert.equal(isValidSaudiPhone(null), false);
  assert.equal(isValidSaudiPhone(5012345678), false);
});

test("rejects spaces and international format", () => {
  assert.equal(isValidSaudiPhone("050 123 4567"), false);
  assert.equal(isValidSaudiPhone("+966501234567"), false);
  assert.equal(isValidSaudiPhone(" 0501234567 "), false);
});

test("normalizeSaudiPhone trims surrounding whitespace", () => {
  assert.equal(normalizeSaudiPhone(" 0501234567 "), "0501234567");
  assert.equal(normalizeSaudiPhone(undefined), "");
});
