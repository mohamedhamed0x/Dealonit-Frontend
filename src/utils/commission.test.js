import test from "node:test";
import assert from "node:assert/strict";
import {
  parseSarToMinor,
  formatMinorToSar,
  formatCommissionDate,
} from "./commission.js";

test("parseSarToMinor converts SAR major units to halalas exactly", () => {
  assert.deepEqual(parseSarToMinor("50"), { valid: true, amountMinor: 5000 });
  assert.deepEqual(parseSarToMinor("50.5"), { valid: true, amountMinor: 5050 });
  assert.deepEqual(parseSarToMinor("50.50"), {
    valid: true,
    amountMinor: 5050,
  });
  assert.deepEqual(parseSarToMinor("0.01"), { valid: true, amountMinor: 1 });
  assert.deepEqual(parseSarToMinor(" 123.45 "), {
    valid: true,
    amountMinor: 12345,
  });
  assert.deepEqual(parseSarToMinor(50), { valid: true, amountMinor: 5000 });
});

test("parseSarToMinor rejects empty, zero, negative, fractional and malformed input", () => {
  const invalidKeys = [
    "",
    "   ",
    "0",
    "0.00",
    "-1",
    "1.234",
    "abc",
    "1e3",
    "1,000",
    "10.",
    ".5",
  ];
  for (const value of invalidKeys) {
    const result = parseSarToMinor(value);
    assert.equal(result.valid, false, `value ${JSON.stringify(value)}`);
    assert.ok(result.key);
  }
  assert.equal(parseSarToMinor("").key, "adminCommissionAmountRequired");
  assert.equal(parseSarToMinor("abc").key, "adminCommissionAmountInvalid");
});

test("formatMinorToSar renders two-decimal SAR strings", () => {
  assert.equal(formatMinorToSar(1), "0.01");
  assert.equal(formatMinorToSar(5050), "50.50");
  assert.equal(formatMinorToSar(12345), "123.45");
  assert.equal(formatMinorToSar(0), "0.00");
  assert.equal(formatMinorToSar(-1), "");
  assert.equal(formatMinorToSar(10.5), "");
  assert.equal(formatMinorToSar("5000"), "");
});

test("formatCommissionDate renders a fallback for missing or invalid dates", () => {
  assert.equal(formatCommissionDate(null, "en"), "—");
  assert.equal(formatCommissionDate("not-a-date", "en"), "—");
  assert.notEqual(
    formatCommissionDate("2026-12-19T10:00:00Z", "en"),
    "—",
  );
});
