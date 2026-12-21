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
 * 1% commission in halalas with half-up rounding:
 * commissionMinor = floor((salePriceMinor + 50) / 100).
 * Returns null when the amount is invalid or rounds below one halala.
 */
export const computePostSaleCommissionMinor = (salePriceMinor) => {
  if (!Number.isSafeInteger(salePriceMinor) || salePriceMinor <= 0) {
    return null;
  }
  const commissionMinor = Math.floor((salePriceMinor + 50) / 100);
  return Number.isSafeInteger(commissionMinor) && commissionMinor >= 1
    ? commissionMinor
    : null;
};

export const calculatePostSaleCommission = (salePriceInput) => {
  const salePriceMinor = parsePositiveSarToMinor(salePriceInput);
  if (salePriceMinor === null) return null;
  const commissionAmountMinor =
    computePostSaleCommissionMinor(salePriceMinor);
  if (commissionAmountMinor === null) return null;
  return {
    salePriceMinor,
    commissionRatePercent: POST_SALE_COMMISSION_RATE_PERCENT,
    commissionAmountMinor,
    currency: PRICING_CURRENCY,
  };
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
