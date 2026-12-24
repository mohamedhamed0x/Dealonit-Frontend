import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  PRICING_MODELS,
  PRICING_CURRENCY,
  MIN_PRODUCT_PRICE_MINOR,
  MIN_POST_SALE_COMMISSION_MINOR,
  PREPAID_BASE_AMOUNT_MINOR,
  PREPAID_VAT_RATE_PERCENT,
  PREPAID_VAT_AMOUNT_MINOR,
  PREPAID_TOTAL_AMOUNT_MINOR,
  PREPAID_PAID_DAYS,
  PREPAID_FREE_DAYS,
  PREPAID_TOTAL_DAYS,
  POST_SALE_COMMISSION_RATE_PERCENT,
  buildPrepaidPricing,
  isValidPricingModel,
  isValidProductPrice,
  getProductPriceErrorKey,
  parsePositiveSarToMinor,
  computePostSaleCommissionMinor,
  calculatePostSaleCommissionFromMinor,
  calculatePostSaleCommission,
  formatMinorToSar,
  formatPricingDate,
  getPricingModelLabelKey,
  previewPostSaleCommission,
} from "./pricing.js";

const require = createRequire(import.meta.url);
const backendPricing = require("../../../dealOnIt-main/utils/pricing.js");

test("prepaid display breakdown is SAR 115 total without double VAT", () => {
  assert.equal(PREPAID_BASE_AMOUNT_MINOR, 10000);
  assert.equal(PREPAID_VAT_RATE_PERCENT, 15);
  assert.equal(PREPAID_VAT_AMOUNT_MINOR, 1500);
  assert.equal(PREPAID_TOTAL_AMOUNT_MINOR, 11500);
  assert.equal(
    PREPAID_BASE_AMOUNT_MINOR + PREPAID_VAT_AMOUNT_MINOR,
    PREPAID_TOTAL_AMOUNT_MINOR,
  );
  assert.notEqual(PREPAID_TOTAL_AMOUNT_MINOR, 13225);
  assert.equal(PREPAID_PAID_DAYS, 90);
  assert.equal(PREPAID_FREE_DAYS, 10);
  assert.equal(PREPAID_TOTAL_DAYS, 100);
  assert.equal(PRICING_CURRENCY, "SAR");
  assert.equal(POST_SALE_COMMISSION_RATE_PERCENT, 1);
  assert.deepEqual({ ...buildPrepaidPricing() }, {
    baseAmountMinor: 10000,
    vatRatePercent: 15,
    vatAmountMinor: 1500,
    totalAmountMinor: 11500,
    currency: "SAR",
    paidDays: 90,
    freeDays: 10,
    totalDays: 100,
  });
});

test("only the two explicit pricing models are valid", () => {
  assert.equal(isValidPricingModel("PREPAID"), true);
  assert.equal(isValidPricingModel("POST_SALE_COMMISSION"), true);
  for (const value of ["", "prepaid", "LEGACY", null, undefined, 1]) {
    assert.equal(isValidPricingModel(value), false, String(value));
  }
  assert.equal(getPricingModelLabelKey("PREPAID"), "pricingModelPrepaid");
  assert.equal(
    getPricingModelLabelKey("POST_SALE_COMMISSION"),
    "pricingModelPostSale",
  );
  assert.equal(getPricingModelLabelKey(undefined), "pricingModelLegacy");
  assert.equal(PRICING_MODELS.POST_SALE_COMMISSION, "POST_SALE_COMMISSION");
});

test("positive SAR parsing converts to integer halalas and rejects bad input", () => {
  assert.equal(parsePositiveSarToMinor("1500.50"), 150050);
  assert.equal(parsePositiveSarToMinor(" 115 "), 11500);
  assert.equal(parsePositiveSarToMinor("0.01"), 1);
  assert.equal(parsePositiveSarToMinor(250), 25000);
  for (const value of [
    "",
    "0",
    "0.00",
    "-10",
    "10.123",
    "1,000",
    "abc",
    "1e3",
    null,
    undefined,
    0,
    -1,
    NaN,
  ]) {
    assert.equal(
      parsePositiveSarToMinor(value),
      null,
      JSON.stringify(value) ?? String(value),
    );
  }
});

test("post-sale commission mirrors the backend half-up 1% calculation and 1 SAR minimum", () => {
  assert.equal(MIN_POST_SALE_COMMISSION_MINOR, 100);
  assert.equal(computePostSaleCommissionMinor(150050), 1501);
  assert.equal(computePostSaleCommissionMinor(100050), 1001);
  assert.equal(computePostSaleCommissionMinor(10000), 100);
  assert.equal(computePostSaleCommissionMinor(9950), 100);
  assert.equal(computePostSaleCommissionMinor(9949), 100);
  assert.equal(computePostSaleCommissionMinor(5000), 100);
  assert.equal(computePostSaleCommissionMinor(49), 100);
  assert.equal(computePostSaleCommissionMinor(0), null);
  assert.deepEqual(calculatePostSaleCommission("1500.50"), {
    salePriceMinor: 150050,
    commissionRatePercent: 1,
    rawCommissionAmountMinor: 1501,
    commissionAmountMinor: 1501,
    minimumCommissionApplied: false,
    currency: "SAR",
  });
  assert.deepEqual(calculatePostSaleCommission("99.49"), {
    salePriceMinor: 9949,
    commissionRatePercent: 1,
    rawCommissionAmountMinor: 99,
    commissionAmountMinor: 100,
    minimumCommissionApplied: true,
    currency: "SAR",
  });
  // Raw 1% equals exactly 1 SAR: normal display without the minimum flag.
  assert.deepEqual(calculatePostSaleCommission("99.50"), {
    salePriceMinor: 9950,
    commissionRatePercent: 1,
    rawCommissionAmountMinor: 100,
    commissionAmountMinor: 100,
    minimumCommissionApplied: false,
    currency: "SAR",
  });
  assert.deepEqual(
    previewPostSaleCommission("1000.50"),
    calculatePostSaleCommission("1000.50"),
  );
  assert.equal(calculatePostSaleCommission("0"), null);
  assert.equal(calculatePostSaleCommission("12.345"), null);
});

test("frontend and backend pricing calculations produce identical results", () => {
  assert.equal(MIN_PRODUCT_PRICE_MINOR, backendPricing.MIN_PRODUCT_PRICE_MINOR);
  assert.equal(
    MIN_POST_SALE_COMMISSION_MINOR,
    backendPricing.MIN_POST_SALE_COMMISSION_MINOR,
  );
  for (const price of [
    "9.99",
    "10",
    "10.00",
    "10.01",
    "100",
    "250.50",
    "0.01",
    "1e3",
    "10.123",
    "",
  ]) {
    assert.equal(
      isValidProductPrice(price),
      backendPricing.isValidProductPrice(price),
      `price ${price}`,
    );
  }
  assert.equal(getProductPriceErrorKey("9.99"), "pricingPriceMinimum");
  assert.equal(getProductPriceErrorKey("10"), null);
  assert.equal(getProductPriceErrorKey("abc"), "pricingPriceInvalid");

  for (const input of [
    "0.49",
    "0.99",
    "9.95",
    "49.00",
    "99.49",
    "99.50",
    "100.00",
    "100.50",
    "150.00",
    "1500.50",
  ]) {
    assert.deepEqual(
      calculatePostSaleCommission(input),
      backendPricing.calculatePostSaleCommission(input),
      `sale price ${input}`,
    );
  }
  for (const minor of [49, 99, 9949, 9950, 10000, 10049, 10050, 150050]) {
    assert.deepEqual(
      calculatePostSaleCommissionFromMinor(minor),
      backendPricing.calculatePostSaleCommissionFromMinor(minor),
      `minor ${minor}`,
    );
    assert.equal(
      computePostSaleCommissionMinor(minor),
      backendPricing.computePostSaleCommissionMinor(minor),
      `minor commission ${minor}`,
    );
  }
});

test("SAR minor formatting and dates render safely", () => {
  assert.equal(formatMinorToSar(11500), "115.00");
  assert.equal(formatMinorToSar(1501), "15.01");
  assert.equal(formatMinorToSar(1), "0.01");
  assert.equal(formatMinorToSar(-1), "");
  assert.equal(formatMinorToSar(10.5), "");
  assert.equal(formatPricingDate(null, "en"), "—");
  assert.equal(formatPricingDate("bad-date", "ar"), "—");
  assert.notEqual(
    formatPricingDate("2026-12-20T09:00:00.000Z", "en"),
    "—",
  );
});
