import test from "node:test";
import assert from "node:assert/strict";
import {
  ANIMAL_TYPES,
  getAnimalTypeLabel,
  isPetCategory,
} from "./petAttributes.js";

test("isPetCategory matches bilingual pets categories", () => {
  assert.equal(isPetCategory({ nameEn: "Pets", nameAr: "حيوانات أليفة" }), true);
  assert.equal(isPetCategory({ nameAr: "حيوانات" }), true);
  assert.equal(isPetCategory({ name: "Pets & Accessories" }), true);
  assert.equal(isPetCategory({ slug: "pets" }), true);
  assert.equal(isPetCategory({ nameEn: "Cars", nameAr: "سيارات" }), false);
  assert.equal(isPetCategory(null), false);
});

test("animal type labels resolve in Arabic and English", () => {
  assert.equal(getAnimalTypeLabel("cat", "ar"), "قط");
  assert.equal(getAnimalTypeLabel("CAT", "en"), "Cat");
  assert.equal(getAnimalTypeLabel("dragon", "en"), "");
  assert.ok(ANIMAL_TYPES.includes("other"));
});
