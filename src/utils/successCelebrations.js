export const CELEBRATION_TYPES = Object.freeze({
  LISTING_PUBLISHED: "listing-published",
  LISTING_SOLD: "listing-sold",
});

/**
 * Build a celebration event only when the backend response confirms a
 * published (non-prepaid) listing. Failed, malformed or payment-pending
 * responses return null.
 */
export const getListingPublishedCelebration = (response) => {
  const body = response?.data;
  if (!body || body.success !== true) return null;
  const listing = body.data;
  if (!listing || typeof listing !== "object") return null;
  const listingId = listing._id || listing.id;
  if (!listingId) return null;
  if (listing.status !== "approved") return null;

  const isPrepaid =
    listing.pricingModel === "PREPAID" || body.requiresPayment === true;
  if (isPrepaid) return null;

  return {
    key: `listing-published:${String(listingId)}`,
    type: CELEBRATION_TYPES.LISTING_PUBLISHED,
    listingId: String(listingId),
    listingTitle: typeof listing.title === "string" ? listing.title : "",
    titleKey: "congratsListingTitle",
    messageKey: "congratsListingMessage",
  };
};

/**
 * Build a sold-celebration event only when the backend confirms the closure
 * was recorded as sold and closed without any additional payment.
 */
export const getListingSoldCelebration = (
  response,
  fallbackListingId = "",
) => {
  const body = response?.data;
  if (!body || body.success !== true) return null;
  const data =
    body.data && typeof body.data === "object" ? body.data : {};

  const paymentRequired =
    body.paymentRequired === true || data.paymentRequired === true;
  if (paymentRequired || data.payment) return null;

  const noPaymentConfirmed =
    body.paymentRequired === false || data.paymentRequired === false;
  if (!noPaymentConfirmed) return null;
  if (data.closure?.closureType !== "sold") return null;
  if (data.closure?.status !== "closed") return null;
  if (data.listing?.status !== "closed") return null;

  const listingId = data.listing?._id || fallbackListingId;
  if (!listingId) return null;

  return {
    key: `listing-sold:${String(listingId)}`,
    type: CELEBRATION_TYPES.LISTING_SOLD,
    listingId: String(listingId),
    listingTitle:
      typeof data.listing?.title === "string" ? data.listing.title : "",
    titleKey: "congratsSoldTitle",
    messageKey: "congratsSoldMessage",
  };
};

/**
 * Records a celebration key so repeated responses/re-renders for the same
 * listing event cannot reopen the modal after it was already shown.
 */
export const claimCelebrationOnce = (seenKeys, celebration) => {
  if (!(seenKeys instanceof Set) || !celebration?.key) return false;
  if (seenKeys.has(celebration.key)) return false;
  seenKeys.add(celebration.key);
  return true;
};
