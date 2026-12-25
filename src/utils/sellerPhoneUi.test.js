import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("listing cards show a clickable tel link for the seller phone", () => {
  const card = readSource("../components/ListingComponents/ListingCard.jsx");
  assert.match(card, /import \{ getListingSellerPhone, getSellerTelHref \} from "\.\.\/\.\.\/utils\/sellerPhone"/);
  assert.match(card, /const sellerPhone = getListingSellerPhone\(listing\)/);
  assert.match(card, /const sellerTelHref = getSellerTelHref\(sellerPhone\)/);
  assert.equal((card.match(/href=\{sellerTelHref\}/g) || []).length, 2);
  assert.equal(
    (card.match(/onClick=\{\(event\) => event\.stopPropagation\(\)\}/g) || []).length >= 2,
    true,
  );
  assert.match(card, /\{sellerTelHref && \(/);
  assert.match(card, /\{sellerPhone\}/);
  assert.match(card, /dir="ltr"/);
  // Seller verification badge must still be shown in both grid and list views.
  assert.equal(
    (card.match(/<SellerVerificationBadge listing=\{listing\}/g) || []).length,
    2,
  );
});

test("listing details show seller phone, tel links, and a graceful missing-phone fallback", () => {
  const details = readSource("../pages/ListingDetails.jsx");
  assert.match(details, /import \{ getListingSellerPhone \} from "\.\.\/utils\/sellerPhone"/);
  assert.match(details, /const sellerPhone = getListingSellerPhone\(listing\)/);
  assert.equal(
    (details.match(/href=\{`tel:\$\{sellerPhone\}`\}/g) || []).length,
    3,
  );
  assert.match(details, /t\("sellerPhoneLabel"\)/);
  assert.match(details, /t\("phoneUnavailable"\)/);
  assert.match(details, /\{sellerPhone \? \(/);
  assert.match(details, /disabled[\s\S]{0,200}t\("phoneUnavailable"\)/);
  assert.match(details, /aria-label=\{`\$\{t\("callSeller"\)\}: \$\{sellerPhone\}`\}/);
});

test("favorites cards show the same seller phone link without breaking removal/navigation", () => {
  const favorites = readSource("../pages/Favorites.jsx");
  assert.match(favorites, /import \{ getListingSellerPhone \} from "\.\.\/utils\/sellerPhone"/);
  assert.match(favorites, /const sellerPhone = getListingSellerPhone\(listing\)/);
  assert.match(favorites, /\{sellerPhone && \(/);
  assert.match(favorites, /href=\{`tel:\$\{sellerPhone\}`\}/);
  assert.match(favorites, /onClick=\{\(event\) => event\.stopPropagation\(\)\}/);
  assert.equal(
    (favorites.match(/<SellerVerificationBadge listing=\{listing\}/g) || []).length,
    1,
  );
});

test("admin listing modal reads the populated seller phone and shows the call link", () => {
  const admin = readSource("../pages/AdminPage.jsx");
  assert.match(admin, /import \{ getListingSellerPhone \} from "\.\.\/utils\/sellerPhone"/);
  assert.match(admin, /const selectedSellerPhone = getListingSellerPhone\(selectedListing\)/);
  assert.match(admin, /href=\{`tel:\$\{selectedSellerPhone\}`\}/);
  assert.doesNotMatch(admin, /selectedListing\.phone\b/);
});

test("seller phone labels are translated in Arabic and English", () => {
  const language = readSource("../context/LanguageContext.jsx");
  for (const key of [
    "sellerPhoneLabel",
    "phoneUnavailable",
    "callSeller",
  ]) {
    const occurrences = (
      language.match(new RegExp(`\\b${key}:`, "g")) || []
    ).length;
    assert.equal(occurrences, 2, `${key} must be translated in ar and en`);
  }
  assert.match(language, /sellerPhoneLabel: "رقم البائع"/);
  assert.match(language, /sellerPhoneLabel: "Seller phone"/);
  assert.match(language, /phoneUnavailable: "رقم الهاتف غير متوفر"/);
  assert.match(language, /phoneUnavailable: "Phone number unavailable"/);
});
