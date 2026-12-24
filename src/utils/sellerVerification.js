export const SELLER_VERIFICATION_STATUS = Object.freeze({
  VERIFIED: "verified",
  UNVERIFIED: "unverified",
});

/**
 * Only the exact backend-managed "verified" value is presented as verified.
 * Pending, rejected, missing, malformed or unpopulated owner data is treated
 * as unverified so the UI never invents a trust signal.
 */
export const normalizeSellerVerificationStatus = (value) =>
  value === SELLER_VERIFICATION_STATUS.VERIFIED
    ? SELLER_VERIFICATION_STATUS.VERIFIED
    : SELLER_VERIFICATION_STATUS.UNVERIFIED;

export const getListingOwnerVerificationStatus = (listing) => {
  const owner = listing?.userId;
  if (!owner || typeof owner !== "object" || Array.isArray(owner)) {
    return SELLER_VERIFICATION_STATUS.UNVERIFIED;
  }
  return normalizeSellerVerificationStatus(owner.verificationStatus);
};

export const isSellerVerified = (listing) =>
  getListingOwnerVerificationStatus(listing) ===
  SELLER_VERIFICATION_STATUS.VERIFIED;
