import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_DETAILED_ADDRESS_LENGTH,
  normalizeCoordinates,
  validateLocationDetails,
  formatCoordinates,
  geolocationErrorMessageKey,
} from "./locationDetails.js";

test("optional location details pass when omitted or city-only", () => {
  assert.deepEqual(validateLocationDetails({}), { valid: true, errors: [] });
  assert.deepEqual(validateLocationDetails(), { valid: true, errors: [] });
  assert.deepEqual(
    validateLocationDetails({ detailedAddress: "   " }),
    { valid: true, errors: [] },
  );
});

test("detailed address length is bounded and trimmed length is used", () => {
  const exact = "x".repeat(MAX_DETAILED_ADDRESS_LENGTH);
  assert.equal(validateLocationDetails({ detailedAddress: exact }).valid, true);
  const tooLong = validateLocationDetails({
    detailedAddress: `  ${"x".repeat(MAX_DETAILED_ADDRESS_LENGTH + 1)}  `,
  });
  assert.equal(tooLong.valid, false);
  assert.deepEqual(tooLong.errors, [
    { field: "detailedAddress", key: "validation.addressTooLong" },
  ]);
});

test("coordinates validate both-or-none and range boundaries", () => {
  const onlyLat = validateLocationDetails({ coordinates: { lat: 24.7 } });
  assert.equal(onlyLat.valid, false);
  assert.equal(onlyLat.errors[0].key, "validation.coordinatesBothRequired");

  const onlyLng = validateLocationDetails({ coordinates: { lng: 46.6 } });
  assert.equal(onlyLng.valid, false);
  assert.equal(onlyLng.errors[0].key, "validation.coordinatesBothRequired");

  const outOfRange = validateLocationDetails({
    coordinates: { lat: 91, lng: -181 },
  });
  assert.equal(outOfRange.valid, false);
  assert.deepEqual(
    outOfRange.errors.map((error) => error.field),
    ["lat", "lng"],
  );

  const nonNumeric = validateLocationDetails({
    coordinates: { lat: "abc", lng: 46.6 },
  });
  assert.equal(nonNumeric.valid, false);
  assert.equal(nonNumeric.errors[0].key, "validation.latitude");

  assert.equal(
    validateLocationDetails({ coordinates: { lat: -90, lng: 180 } }).valid,
    true,
  );
});

test("normalizeCoordinates accepts numeric strings and zero values", () => {
  assert.deepEqual(normalizeCoordinates({ lat: "24.7136", lng: "46.6753" }), {
    lat: 24.7136,
    lng: 46.6753,
  });
  assert.deepEqual(normalizeCoordinates({ lat: 0, lng: 0 }), {
    lat: 0,
    lng: 0,
  });
  assert.equal(normalizeCoordinates(null), null);
  assert.equal(normalizeCoordinates({ lat: 24.7 }), null);
  assert.equal(normalizeCoordinates({ lat: 95, lng: 46.6 }), null);
  assert.equal(normalizeCoordinates({ lat: "abc", lng: 46.6 }), null);
});

test("formatCoordinates renders safe display text and blank when invalid", () => {
  assert.equal(
    formatCoordinates({ lat: 24.7136, lng: 46.6753 }),
    "24.71360, 46.67530",
  );
  assert.equal(formatCoordinates({ lat: 24.7 }), "");
  assert.equal(formatCoordinates(null), "");
});

test("geolocation errors map to non-blocking localized message keys", () => {
  assert.equal(geolocationErrorMessageKey({ code: 1 }), "locationPermissionDenied");
  assert.equal(geolocationErrorMessageKey({ code: 2 }), "locationUnavailable");
  assert.equal(geolocationErrorMessageKey({ code: 3 }), "locationTimeout");
  assert.equal(geolocationErrorMessageKey({}), "locationUnavailable");
  assert.equal(geolocationErrorMessageKey(null), "locationUnavailable");
});
