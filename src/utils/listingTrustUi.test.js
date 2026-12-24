import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("public listing cards and details show the shared seller verification badge", () => {
  const card = readSource("../components/ListingComponents/ListingCard.jsx");
  assert.match(
    card,
    /import SellerVerificationBadge from "\.\/SellerVerificationBadge"/,
  );
  assert.equal(
    (card.match(/<SellerVerificationBadge listing=\{listing\}/g) || []).length,
    2,
  );
  assert.doesNotMatch(card, /Verified User|معلن موثوق/);
  assert.doesNotMatch(card, /<CheckCircle|<ShieldCheck/);

  const details = readSource("../pages/ListingDetails.jsx");
  assert.match(
    details,
    /import SellerVerificationBadge from "\.\.\/components\/ListingComponents\/SellerVerificationBadge"/,
  );
  assert.match(details, /<SellerVerificationBadge listing=\{listing\}/);
  assert.match(details, /t\("sellerLabel"\)/);

  const favorites = readSource("../pages/Favorites.jsx");
  assert.match(
    favorites,
    /import SellerVerificationBadge from "\.\.\/components\/ListingComponents\/SellerVerificationBadge"/,
  );
  assert.match(favorites, /<SellerVerificationBadge listing=\{listing\}/);
});

test("seller badge maps verified to a green check and everything else to red", () => {
  const badge = readSource(
    "../components/ListingComponents/SellerVerificationBadge.jsx",
  );
  assert.match(badge, /getListingOwnerVerificationStatus\(listing\)/);
  assert.match(badge, /const verified = status === "verified"/);
  assert.match(badge, /const Icon = verified \? CheckCircle2 : ShieldAlert/);
  assert.match(badge, /text-emerald-600/);
  assert.match(badge, /text-red-600/);
  assert.match(badge, /title=\{tooltip\}/);
  assert.match(badge, /aria-label=/);
  assert.match(badge, /sellerVerificationVerified/);
  assert.match(badge, /sellerVerificationUnverified/);
  assert.match(badge, /data-verification-status=\{status\}/);
});

test("celebration modal is branded, accessible and only opened from confirmed journeys", () => {
  const modal = readSource("../components/CongratulationsModal.jsx");
  assert.match(modal, /role="dialog"/);
  assert.match(modal, /aria-modal="true"/);
  assert.match(modal, /aria-labelledby=\{titleId\}/);
  assert.match(modal, /aria-describedby=\{descriptionId\}/);
  assert.match(modal, /event\.key === "Escape"/);
  assert.match(modal, /DealOnIt/);
  assert.match(modal, /#dc2626/);
  assert.match(modal, /aria-label=\{t\("close"\)\}/);
  assert.match(modal, /t\("congratsCloseAction"\)/);

  const addListing = readSource("../pages/AddListing.jsx");
  assert.match(addListing, /getListingPublishedCelebration\(res\)/);
  assert.match(addListing, /claimCelebrationOnce\(/);
  assert.match(addListing, /<CongratulationsModal/);
  assert.match(
    addListing,
    /if \(isPrepaid && listingId\) \{[\s\S]*?return;\s*\}[\s\S]*?getListingPublishedCelebration\(res\)/,
  );

  const profile = readSource("../pages/Profile.jsx");
  assert.match(profile, /getListingSoldCelebration\(res, listing\._id\)/);
  assert.match(profile, /claimCelebrationOnce\(/);
  assert.match(profile, /<CongratulationsModal/);
  assert.doesNotMatch(
    profile,
    /paymentRequired === false \|\| !data\.payment/,
  );
  assert.equal(
    (profile.match(/getListingSoldCelebration\(/g) || []).length,
    1,
  );
});

test("celebration and seller badge translations exist in Arabic and English", () => {
  const language = readSource("../context/LanguageContext.jsx");
  for (const key of [
    "sellerLabel",
    "sellerVerificationVerified",
    "sellerVerificationUnverified",
    "sellerVerificationVerifiedTooltip",
    "sellerVerificationUnverifiedTooltip",
    "congratsListingTitle",
    "congratsListingMessage",
    "congratsSoldTitle",
    "congratsSoldMessage",
    "congratsCloseAction",
  ]) {
    const occurrences = (
      language.match(new RegExp(`\\b${key}:`, "g")) || []
    ).length;
    assert.equal(occurrences, 2, `${key} must be translated in ar and en`);
  }
  assert.match(
    language,
    /توثيق الحساب منفصل عن حالة اعتماد الإعلان/,
  );
  assert.match(
    language,
    /Account verification is separate from listing approval/,
  );
});
