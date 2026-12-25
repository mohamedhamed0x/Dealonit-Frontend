import test from "node:test";
import assert from "node:assert/strict";
import { getListingSellerPhone, getSellerTelHref } from "./sellerPhone.js";

test("getListingSellerPhone reads the populated seller phone", () => {
  assert.equal(
    getListingSellerPhone({
      userId: {
        _id: "owner-1",
        name: "Seller",
        phone: "0501234567",
        email: "private@example.com",
      },
    }),
    "0501234567",
  );
  assert.equal(getListingSellerPhone({ userId: "owner-1", phone: " 0555555555 " }), "0555555555");
});

test("getListingSellerPhone ignores missing, invalid, and non-string values", () => {
  for (const listing of [
    null,
    undefined,
    {},
    { userId: { _id: "owner-1" } },
    { userId: { _id: "owner-1", phone: "" } },
    { userId: { _id: "owner-1", phone: "0601234567" } },
    { userId: { _id: "owner-1", phone: "050 123 4567" } },
    { userId: { _id: "owner-1", phone: "+966501234567" } },
    { userId: { _id: "owner-1", phone: 5012345678 } },
    { userId: null, phone: "not-a-phone" },
  ]) {
    assert.equal(getListingSellerPhone(listing), "");
  }
});

test("getSellerTelHref builds tel links only for valid Saudi phones", () => {
  assert.equal(getSellerTelHref("0501234567"), "tel:0501234567");
  assert.equal(getSellerTelHref(" 0501234567 "), "tel:0501234567");
  assert.equal(getSellerTelHref("javascript:alert(1)"), "");
  assert.equal(getSellerTelHref("0601234567"), "");
  assert.equal(getSellerTelHref(""), "");
  assert.equal(getSellerTelHref(null), "");
});
