import test from "node:test";
import assert from "node:assert/strict";
import {
  CELEBRATION_TYPES,
  claimCelebrationOnce,
  getListingPublishedCelebration,
  getListingSoldCelebration,
} from "./successCelebrations.js";

const publishedResponse = (overrides = {}) => ({
  data: {
    success: true,
    requiresPayment: false,
    data: {
      _id: "listing-1",
      title: "Toyota Camry",
      status: "approved",
      pricingModel: "POST_SALE_COMMISSION",
      ...overrides,
    },
  },
});

test("published celebration requires backend-confirmed approved non-prepaid listing", () => {
  const celebration = getListingPublishedCelebration(publishedResponse());
  assert.deepEqual(celebration, {
    key: "listing-published:listing-1",
    type: CELEBRATION_TYPES.LISTING_PUBLISHED,
    listingId: "listing-1",
    listingTitle: "Toyota Camry",
    titleKey: "congratsListingTitle",
    messageKey: "congratsListingMessage",
  });

  assert.equal(
    getListingPublishedCelebration(publishedResponse({ _id: "listing-2" })).key,
    "listing-published:listing-2",
  );

  for (const response of [
    null,
    undefined,
    {},
    { data: { success: false, data: { _id: "x", status: "approved" } } },
    { data: { success: true, data: null } },
    publishedResponse({ _id: "" }),
    publishedResponse({ status: "pending" }),
    publishedResponse({ status: "rejected" }),
    publishedResponse({ status: "closed" }),
    publishedResponse({ pricingModel: "PREPAID" }),
    {
      data: {
        success: true,
        requiresPayment: true,
        data: { _id: "x", status: "approved", pricingModel: "POST_SALE_COMMISSION" },
      },
    },
  ]) {
    assert.equal(getListingPublishedCelebration(response), null);
  }
});

const soldResponse = (overrides = {}) => ({
  data: {
    success: true,
    paymentRequired: false,
    data: {
      closure: { closureType: "sold", status: "closed" },
      payment: null,
      listing: {
        _id: "listing-1",
        title: "Toyota Camry",
        status: "closed",
        pricingModel: "PREPAID",
      },
      paymentRequired: false,
      ...overrides,
    },
  },
});

test("sold celebration requires backend-confirmed sold closure without payment", () => {
  const celebration = getListingSoldCelebration(soldResponse(), "fallback-id");
  assert.deepEqual(celebration, {
    key: "listing-sold:listing-1",
    type: CELEBRATION_TYPES.LISTING_SOLD,
    listingId: "listing-1",
    listingTitle: "Toyota Camry",
    titleKey: "congratsSoldTitle",
    messageKey: "congratsSoldMessage",
  });

  const fallback = getListingSoldCelebration(
    soldResponse({ listing: { status: "closed" }, paymentRequired: false }),
    "fallback-id",
  );
  assert.equal(fallback.listingId, "fallback-id");
  assert.equal(fallback.listingTitle, "");

  for (const response of [
    null,
    undefined,
    {},
    soldResponse({ paymentRequired: true }),
    soldResponse({ payment: { id: "payment-1" } }),
    soldResponse({ closure: { closureType: "no_sale", status: "closed" } }),
    soldResponse({ closure: { status: "closed" } }),
    soldResponse({ closure: { closureType: "sold", status: "awaiting_payment" } }),
    soldResponse({ listing: { _id: "listing-1", status: "approved" } }),
    {
      data: {
        success: false,
        paymentRequired: false,
        data: soldResponse().data.data,
      },
    },
    {
      data: {
        success: true,
        paymentRequired: undefined,
        data: {
          ...soldResponse().data.data,
          paymentRequired: undefined,
        },
      },
    },
  ]) {
    assert.equal(getListingSoldCelebration(response, "fallback-id"), null);
  }

  assert.equal(getListingSoldCelebration(soldResponse({ listing: { status: "closed" } })), null);
});

test("celebrations are claimed once per listing event", () => {
  const seen = new Set();
  const first = getListingPublishedCelebration(publishedResponse());
  assert.equal(claimCelebrationOnce(seen, first), true);
  assert.equal(claimCelebrationOnce(seen, first), false);
  assert.equal(seen.size, 1);

  const second = getListingPublishedCelebration(
    publishedResponse({ _id: "listing-2" }),
  );
  assert.equal(claimCelebrationOnce(seen, second), true);
  assert.equal(seen.size, 2);

  assert.equal(claimCelebrationOnce(null, second), false);
  assert.equal(claimCelebrationOnce(seen, null), false);
  assert.equal(claimCelebrationOnce(seen, { type: "listing-sold" }), false);
});
