import test from "node:test";
import assert from "node:assert/strict";
import {
  SAUDI_CITIES,
  getSaudiCityName,
  getListingLocationLabel,
  isValidSaudiCity,
} from "./saudiCities.js";

test("Saudi city constants expose bilingual canonical cities", () => {
  assert.ok(SAUDI_CITIES.length >= 15);
  assert.equal(getSaudiCityName("riyadh", "ar"), "الرياض");
  assert.equal(getSaudiCityName("riyadh", "en"), "Riyadh");
  assert.equal(getSaudiCityName("MAKKAH", "en"), "Makkah");
  assert.equal(getSaudiCityName("unknown", "en"), "");
});

test("isValidSaudiCity validates stable city codes only", () => {
  assert.equal(isValidSaudiCity("jeddah"), true);
  assert.equal(isValidSaudiCity("  RIYADH "), true);
  assert.equal(isValidSaudiCity("الرياض"), false);
  assert.equal(isValidSaudiCity(""), false);
  assert.equal(isValidSaudiCity(null), false);
});

test("getListingLocationLabel prefers localized city and falls back to legacy location", () => {
  assert.equal(
    getListingLocationLabel({ city: "dammam", location: "Old text" }, "ar"),
    "الدمام",
  );
  assert.equal(
    getListingLocationLabel({ city: "dammam", location: "Old text" }, "en"),
    "Dammam",
  );
  assert.equal(
    getListingLocationLabel({ location: "Legacy location" }, "en"),
    "Legacy location",
  );
  assert.equal(getListingLocationLabel({}, "en"), "");
  assert.equal(getListingLocationLabel(null, "en"), "");
});
