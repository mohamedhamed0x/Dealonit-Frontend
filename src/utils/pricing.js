/**
 * Advertisement pricing helpers shared by the listing creation, payment
 * result, closure confirmation and admin inspection UIs.
 *
 * These helpers only mirror the backend pricing rules for display. The
 * backend remains the sole authority for amounts, VAT, commission, payment
 * status and listing activation/closure state.
 */

export const PRICING_MODELS = Object.freeze({
  PREPAID: "PREPAID",
  POST_SALE_COMMISSION: "POST_SALE_COMMISSION",
});

export const PRICING_CURRENCY = "SAR";

export const MIN_PRODUCT_PRICE_MINOR = 1000;
export const MIN_POST_SALE_COMMISSION_MINOR = 100;

export const PREPAID_BASE_AMOUNT_MINOR = 10000;
export const PREPAID_VAT_RATE_PERCENT = 15;
export const PREPAID_VAT_AMOUNT_MINOR = 1500;
export const PREPAID_TOTAL_AMOUNT_MINOR = 11500;
export const PREPAID_PAID_DAYS = 90;
export const PREPAID_FREE_DAYS = 10;
export const PREPAID_TOTAL_DAYS = 100;

export const POST_SALE_COMMISSION_RATE_PERCENT = 1;

/**
 * Prepaid pricing snapshot mirrored for display before the backend snapshot
 * is returned. VAT is calculated once on the base amount only.
 */
export const buildPrepaidPricing = () =>
  Object.freeze({
    baseAmountMinor: PREPAID_BASE_AMOUNT_MINOR,
    vatRatePercent: PREPAID_VAT_RATE_PERCENT,
    vatAmountMinor: PREPAID_VAT_AMOUNT_MINOR,
    totalAmountMinor: PREPAID_TOTAL_AMOUNT_MINOR,
    currency: PRICING_CURRENCY,
    paidDays: PREPAID_PAID_DAYS,
    freeDays: PREPAID_FREE_DAYS,
    totalDays: PREPAID_TOTAL_DAYS,
  });

export const isValidPricingModel = (value) =>
  value === PRICING_MODELS.PREPAID ||
  value === PRICING_MODELS.POST_SALE_COMMISSION;

/**
 * Parse a positive SAR amount with at most two decimal places into integer
 * halalas. Returns null for zero, negative, malformed or over-precision input.
 */
export const parsePositiveSarToMinor = (value) => {
  let text;
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value <= 0) return null;
    text = String(value);
  } else if (typeof value === "string") {
    text = value.trim();
  } else {
    return null;
  }
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  const [wholePart, fractionPart = ""] = text.split(".");
  const whole = Number(wholePart);
  const fraction = Number((fractionPart + "00").slice(0, 2));
  const minor = whole * 100 + fraction;
  if (!Number.isSafeInteger(minor) || minor <= 0) return null;
  return minor;
};

/**
 * Product prices must parse as positive SAR with at most two decimals and be
 * at least the 10 SAR minimum (mirrors the backend rule).
 */
export const isValidProductPrice = (value) => {
  const priceMinor = parsePositiveSarToMinor(value);
  return priceMinor !== null && priceMinor >= MIN_PRODUCT_PRICE_MINOR;
};

export const getProductPriceErrorKey = (value) => {
  const priceMinor = parsePositiveSarToMinor(value);
  if (priceMinor === null) return "pricingPriceInvalid";
  if (priceMinor < MIN_PRODUCT_PRICE_MINOR) return "pricingPriceMinimum";
  return null;
};

export const computeRawPostSaleCommissionMinor = (salePriceMinor) => {
  if (!Number.isSafeInteger(salePriceMinor) || salePriceMinor <= 0) {
    return null;
  }
  const rawCommissionMinor = Math.floor((salePriceMinor + 50) / 100);
  return Number.isSafeInteger(rawCommissionMinor) ? rawCommissionMinor : null;
};

/**
 * 1% commission in halalas with half-up rounding, clamped to the 1 SAR
 * minimum: payable = max(100, floor((salePriceMinor + 50) / 100)).
 * Returns null only when the sale amount is invalid.
 */
export const computePostSaleCommissionMinor = (salePriceMinor) => {
  const rawCommissionMinor = computeRawPostSaleCommissionMinor(salePriceMinor);
  if (rawCommissionMinor === null) return null;
  return Math.max(MIN_POST_SALE_COMMISSION_MINOR, rawCommissionMinor);
};

/**
 * Full breakdown mirrored from the backend. `minimumCommissionApplied` is true
 * only when the raw rounded 1% amount is below 100 halalas; a raw amount equal
 * to exactly 100 halalas is shown normally without the minimum flag.
 */
export const calculatePostSaleCommissionFromMinor = (salePriceMinor) => {
  const rawCommissionAmountMinor =
    computeRawPostSaleCommissionMinor(salePriceMinor);
  if (rawCommissionAmountMinor === null) return null;
  return {
    salePriceMinor,
    commissionRatePercent: POST_SALE_COMMISSION_RATE_PERCENT,
    rawCommissionAmountMinor,
    commissionAmountMinor: Math.max(
      MIN_POST_SALE_COMMISSION_MINOR,
      rawCommissionAmountMinor,
    ),
    minimumCommissionApplied:
      rawCommissionAmountMinor < MIN_POST_SALE_COMMISSION_MINOR,
    currency: PRICING_CURRENCY,
  };
};

export const calculatePostSaleCommission = (salePriceInput) => {
  const salePriceMinor = parsePositiveSarToMinor(salePriceInput);
  if (salePriceMinor === null) return null;
  return calculatePostSaleCommissionFromMinor(salePriceMinor);
};

export const formatMinorToSar = (amountMinor) => {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) return "";
  const whole = Math.floor(amountMinor / 100);
  const fraction = String(amountMinor % 100).padStart(2, "0");
  return `${whole}.${fraction}`;
};

export const formatPricingDate = (value, language = "en") => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(
      language === "ar" ? "ar-SA-u-nu-latn" : "en-US",
      { dateStyle: "medium", timeStyle: "short" },
    ).format(date);
  } catch {
    return date.toLocaleString();
  }
};

export const getPricingModelLabelKey = (pricingModel) => {
  if (pricingModel === PRICING_MODELS.PREPAID) return "pricingModelPrepaid";
  if (pricingModel === PRICING_MODELS.POST_SALE_COMMISSION) {
    return "pricingModelPostSale";
  }
  return "pricingModelLegacy";
};

/**
 * The commission displayed before confirmation. The backend recalculates the
 * final amount and rejects any mismatch; the frontend value is display only.
 */
export const previewPostSaleCommission = (salePriceInput) =>
  calculatePostSaleCommission(salePriceInput);
