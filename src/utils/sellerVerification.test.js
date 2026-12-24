import test from "node:test";
import assert from "node:assert/strict";
import {
  getListingOwnerVerificationStatus,
  isSellerVerified,
  normalizeSellerVerificationStatus,
  SELLER_VERIFICATION_STATUS,
} from "./sellerVerification.js";

test("only the exact backend-validated verified value is shown as verified", () => {
  assert.equal(
    normalizeSellerVerificationStatus("verified"),
    SELLER_VERIFICATION_STATUS.VERIFIED,
  );
  assert.equal(isSellerVerified({ userId: { verificationStatus: "verified" } }), true);

  for (const rawValue of [
    "unverified",
    "pending",
    "rejected",
    "VERIFIED",
    " verified ",
    "verified!",
    "",
    null,
    undefined,
    true,
    ["verified"],
  ]) {
    assert.equal(
      normalizeSellerVerificationStatus(rawValue),
      SELLER_VERIFICATION_STATUS.UNVERIFIED,
      `${String(rawValue)} must be treated as unverified`,
    );
  }
});

test("unpopulated or non-object listing owners are never shown as verified", () => {
  for (const listing of [
    null,
    undefined,
    {},
    { userId: "owner-1" },
    { userId: null },
    { userId: ["verified"] },
    { userId: { verificationStatus: "pending" } },
    { userId: { verificationStatus: "rejected" } },
    { userId: { verificationStatus: "unverified" } },
    { userId: { verificationStatus: undefined } },
  ]) {
    assert.equal(
      getListingOwnerVerificationStatus(listing),
      SELLER_VERIFICATION_STATUS.UNVERIFIED,
    );
    assert.equal(isSellerVerified(listing), false);
  }
});
