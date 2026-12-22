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
  // Acknowledgement checkbox clicks must not bubble into option selection.
  assert.match(source, /onClick=\{\(event\) => event\.stopPropagation\(\)\}/);
});
