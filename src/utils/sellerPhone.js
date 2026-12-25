const SAUDI_PHONE_PATTERN = /^05\d{8}$/;

const normalize = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Extract the public seller phone from a listing response. The backend exposes
 * the phone on the populated seller object (`userId.phone`); a top-level
 * `listing.phone` fallback is kept for older admin payloads. Only a valid Saudi
 * mobile number in local `05XXXXXXXX` form is returned so `tel:` links cannot
 * be built from arbitrary or malformed strings.
 */
export const getListingSellerPhone = (listing) => {
  if (!listing || typeof listing !== "object") return "";
  const owner = listing.userId;
  const candidate =
    owner && typeof owner === "object" && !Array.isArray(owner)
      ? owner.phone
      : listing.phone;
  const phone = normalize(candidate);
  return SAUDI_PHONE_PATTERN.test(phone) ? phone : "";
};

export const getSellerTelHref = (phone) => {
  const normalized = normalize(phone);
  return SAUDI_PHONE_PATTERN.test(normalized) ? `tel:${normalized}` : "";
};
