import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  isPricingOptionSelected,
  isPricingSelectionKey,
  selectSinglePricingOption,
} from "./pricingSelection.js";

const readSource = (relativePath) =>
  readFileSync(
    fileURLToPath(new URL(relativePath, import.meta.url)),
    "utf8",
  );

test("pricing selection is single-option and switching replaces the previous option", () => {
  const PREPAID = "PREPAID";
  const POST_SALE = "POST_SALE_COMMISSION";
  let selected = "";
  selected = selectSinglePricingOption(selected, PREPAID);
  assert.equal(selected, PREPAID);
  assert.equal(isPricingOptionSelected(selected, PREPAID), true);
  assert.equal(isPricingOptionSelected(selected, POST_SALE), false);

  selected = selectSinglePricingOption(selected, POST_SALE);
  assert.equal(selected, POST_SALE);
  assert.equal(isPricingOptionSelected(selected, PREPAID), false);
  assert.equal(isPricingOptionSelected(selected, POST_SALE), true);
});

test("pricing cards are keyboard/radio accessible and the whole card selects", () => {
  assert.equal(isPricingSelectionKey("Enter"), true);
  assert.equal(isPricingSelectionKey(" "), true);
  assert.equal(isPricingSelectionKey("Escape"), false);
  assert.equal(isPricingSelectionKey("Tab"), false);

  const source = readSource("../pages/AddListing.jsx");
  assert.match(source, /role="radiogroup"/);
  assert.match(source, /role="radio"/);
  assert.match(source, /aria-checked=\{selected\}/);
  assert.match(source, /tabIndex=\{0\}/);
  assert.match(source, /onKeyDown=\{\(event\)/);
  assert.match(source, /isPricingSelectionKey\(event\.key\)/);
  // The card container itself must handle selection for both options.
  assert.match(source, /data-pricing-model=\{option\.model\}[\s\S]*?onClick=\{\(\) =>\s*handleSelectPricing\(option\.model\)\}/);
  // The old inner title button must not remain as a second clickable target.
  assert.doesNotMatch(source, /<button[\s\S]{0,240}handleSelectPricing\(option\.model\)/);
  // Selecting the 1% option is a single action: no second checkbox or error state remains
  // inside the pricing selection block.
  const pricingStart = source.indexOf('role="radiogroup"');
  const pricingEnd = source.indexOf("{/* Animal type for Pets");
  assert.equal(pricingStart > -1, true);
  assert.equal(pricingEnd > pricingStart, true);
  const pricingSection = source.slice(pricingStart, pricingEnd);
  assert.doesNotMatch(pricingSection, /type="checkbox"/);
  assert.doesNotMatch(pricingSection, /<input/);
  assert.doesNotMatch(source, /id="amanah-acknowledgement"/);
  assert.doesNotMatch(source, /pricingPostSaleAckRequired/);
  assert.doesNotMatch(source, /amanahError/);
  assert.doesNotMatch(source, /handleAmanahChange/);
});

test("the 1% option keeps its explanatory text as a non-interactive informational note", () => {
  const source = readSource("../pages/AddListing.jsx");
  assert.match(
    source,
    /role="note"[\s\S]{0,200}data-pricing-note="post-sale-amanah"[\s\S]{0,200}\{t\("pricingPostSaleInfoNote"\)\}/,
  );
  assert.doesNotMatch(
    source,
    /data-pricing-note="post-sale-amanah"[\s\S]{0,400}(?:<input|<button|onClick|onChange)/,
  );
  assert.match(source, /const handleSelectPricing = \(model\) => \{\s*setPricingModel\(model\);\s*setPricingError\(""\);\s*\};/);

  const language = readSource("../context/LanguageContext.jsx");
  for (const key of ["pricingPostSaleInfoNote"]) {
    const occurrences = (
      language.match(new RegExp(`\\b${key}:`, "g")) || []
    ).length;
    assert.equal(occurrences, 2, `${key} must be translated in ar and en`);
  }
  assert.match(language, /pricingPostSaleInfoNote:\s*"ملاحظة:/);
  assert.match(language, /pricingPostSaleInfoNote:\s*"Note:/);
});

test("selecting the 1% option automatically sends the backend acknowledgement flag", () => {
  const source = readSource("../pages/AddListing.jsx");
  assert.match(
    source,
    /if \(pricingModel === PRICING_MODELS\.POST_SALE_COMMISSION\) \{\s*data\.append\("amanahAcknowledged", "true"\);\s*\}/,
  );
  // Backend audit/pricing contract is untouched: the option is still offered
  // as a single radio card alongside PREPAID.
  assert.match(source, /PRICING_MODELS\.PREPAID/);
  assert.match(source, /PRICING_MODELS\.POST_SALE_COMMISSION/);
});
