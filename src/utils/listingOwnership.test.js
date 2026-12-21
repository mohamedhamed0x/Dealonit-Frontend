import test from "node:test";
import assert from "node:assert/strict";
import { getListingOwnerId, isListingOwner } from "./listingOwnership.js";

test("getListingOwnerId supports populated owner objects and raw ids", () => {
  assert.equal(getListingOwnerId({ userId: { _id: "owner-1" } }), "owner-1");
  assert.equal(getListingOwnerId({ userId: { id: "owner-2" } }), "owner-2");
  assert.equal(getListingOwnerId({ userId: "owner-3" }), "owner-3");
  assert.equal(getListingOwnerId({ userId: null }), null);
  assert.equal(getListingOwnerId(null), null);
});

test("isListingOwner matches the authenticated user id against the listing owner id", () => {
  const populated = { userId: { _id: "owner-1", name: "Owner" } };
  const raw = { userId: "owner-1" };
  assert.equal(isListingOwner(populated, { _id: "owner-1" }), true);
  assert.equal(isListingOwner(raw, { _id: "owner-1" }), true);
  assert.equal(isListingOwner(raw, { id: "owner-1" }), true);
  assert.equal(isListingOwner(raw, { _id: "other-user" }), false);
  assert.equal(isListingOwner(raw, null), false);
  assert.equal(isListingOwner({}, { _id: "owner-1" }), false);
  assert.equal(isListingOwner(raw, {}), false);
});
