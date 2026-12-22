import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  PET_CONDITIONS,
  STANDARD_CONDITIONS,
  getConditionLabel,
  getConditionLabelKey,
  getConditionOptionsForCategory,
  getConditionValueForCategory,
  getInitialConditionForCategory,
  isValidConditionForCategory,
} from "./listingConditions.js";

test("pets use trained/untrained while other categories keep new/used", () => {
  assert.deepEqual([...STANDARD_CONDITIONS], ["new", "used"]);
  assert.deepEqual([...PET_CONDITIONS], ["trained", "untrained"]);
  assert.deepEqual([...getConditionOptionsForCategory(true)], [
    "trained",
    "untrained",
  ]);
  assert.deepEqual([...getConditionOptionsForCategory(false)], ["new", "used"]);
});

test("condition validation is category-specific", () => {
  assert.equal(isValidConditionForCategory("trained", true), true);
  assert.equal(isValidConditionForCategory("UNTRAINED", true), true);
  assert.equal(isValidConditionForCategory("new", true), false);
  assert.equal(isValidConditionForCategory("used", true), false);
  assert.equal(isValidConditionForCategory("new", false), true);
  assert.equal(isValidConditionForCategory("used", false), true);
  assert.equal(isValidConditionForCategory("trained", false), false);
  assert.equal(isValidConditionForCategory("untrained", false), false);
});

test("editing and create category switches pick a valid condition without stale values", () => {
  assert.equal(getConditionValueForCategory(" Trained ", true), "trained");
  assert.equal(getConditionValueForCategory("used", true), "");
  assert.equal(getConditionValueForCategory("untrained", false), "");

  // Switching from a non-pet to pets must not carry over "used".
  assert.equal(getInitialConditionForCategory("used", true), "");
  assert.equal(getInitialConditionForCategory("trained", true), "trained");
  // Switching from pets to non-pets must not carry over "trained".
  assert.equal(getInitialConditionForCategory("trained", false), "used");
  assert.equal(getInitialConditionForCategory("new", false), "new");
});

test("condition labels map trained/untrained and legacy values", () => {
  const t = (key) => `t:${key}`;
  assert.equal(getConditionLabelKey("trained"), "trainedCondition");
  assert.equal(getConditionLabelKey("untrained"), "untrainedCondition");
  assert.equal(getConditionLabelKey("new"), "newCondition");
  assert.equal(getConditionLabelKey("used"), "usedCondition");
  assert.equal(getConditionLabel("trained", t), "t:trainedCondition");
  assert.equal(getConditionLabel("untrained", t), "t:untrainedCondition");
  assert.equal(getConditionLabel("", t), "");
});

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("create, edit, and view screens use the category-aware condition helpers", () => {
  const addListing = readSource("../pages/AddListing.jsx");
  assert.match(addListing, /getConditionOptionsForCategory\(isPetSelected\)/);
  assert.match(addListing, /getConditionValueForCategory\(/);
  assert.match(addListing, /data\.append\("condition", conditionValue\)/);
  assert.doesNotMatch(addListing, /\["new", "used"\]\.map/);

  const editModal = readSource(
    "../components/Profile/ListingEditModal.jsx",
  );
  assert.match(
    editModal,
    /getConditionOptionsForCategory\(isPetSelected\)\.map/,
  );
  assert.match(editModal, /getConditionValueForCategory\(/);

  const details = readSource("../pages/ListingDetails.jsx");
  assert.match(details, /getConditionLabelKey\(listing\.condition\)/);
  assert.match(details, /t\(listing\.animalType \? "petCondition" : "condition"\)/);

  const publicCard = readSource(
    "../components/ListingComponents/ListingCard.jsx",
  );
  assert.match(publicCard, /getConditionLabelKey\(listing\.condition\)/);
  const profileCard = readSource("../components/Profile/ListingCard.jsx");
  assert.match(profileCard, /getConditionLabelKey\(listing\.condition\)/);
});
