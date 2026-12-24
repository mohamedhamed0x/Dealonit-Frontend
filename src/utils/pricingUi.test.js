import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("minimum price and minimum commission messages are localized in Arabic and English", () => {
  const language = readSource("../context/LanguageContext.jsx");
  assert.match(
    language,
    /pricingPriceMinimum:\s*"أقل سعر مسموح للمنتج هو 10 ريال سعودي\."/,
  );
  assert.match(
    language,
    /pricingPriceMinimum:\s*"The minimum product price is 10 SAR\."/,
  );
  assert.match(
    language,
    /pricingMinimumCommissionApplied:\s*"الحد الأدنى للعمولة هو 1 ريال سعودي\."/,
  );
  assert.match(
    language,
    /pricingMinimumCommissionApplied:\s*"The minimum commission is 1 SAR\."/,
  );
});

test("listing create and edit forms validate the 10 SAR minimum with localized inline errors", () => {
  const addListing = readSource("../pages/AddListing.jsx");
  assert.match(addListing, /getProductPriceErrorKey\(form\.price\)/);
  assert.match(addListing, /setPriceError\(t\(priceErrorKey\)\)/);
  assert.match(addListing, /role="alert"[\s\S]*?\{priceError\}/);
  assert.match(addListing, /aria-invalid=\{priceError \? "true" : undefined\}/);

  const editModal = readSource(
    "../components/Profile/ListingEditModal.jsx",
  );
  assert.match(editModal, /getProductPriceErrorKey\(form\.price\)/);
  assert.match(editModal, /setPriceError\(t\(priceErrorKey\)\)/);
  assert.match(editModal, /role="alert"[\s\S]*?\{priceError\}/);
  assert.match(editModal, /aria-invalid=\{priceError \? "true" : undefined\}/);
});

test("post-sale confirmation and payment screens show the minimum commission notice only when applied", () => {
  const closureDialog = readSource(
    "../components/Profile/ClosureConfirmDialog.jsx",
  );
  assert.match(closureDialog, /preview\.minimumCommissionApplied/);
  assert.match(
    closureDialog,
    /t\("pricingMinimumCommissionApplied"\)/,
  );
  assert.doesNotMatch(closureDialog, /isPriceTooSmall/);
  assert.doesNotMatch(
    closureDialog,
    /setFormError\(t\("pricingPostSalePriceTooSmall"\)\)/,
  );

  const paymentResult = readSource("../pages/PaymentResult.jsx");
  assert.match(paymentResult, /calculatePostSaleCommissionFromMinor/);
  assert.match(paymentResult, /minimumCommissionApplied/);
  assert.match(
    paymentResult,
    /minimumCommissionApplied &&[\s\S]*?t\("pricingMinimumCommissionApplied"\)/,
  );
});
