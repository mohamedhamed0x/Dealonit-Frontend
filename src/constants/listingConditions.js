export const STANDARD_CONDITIONS = Object.freeze(["new", "used"]);
export const PET_CONDITIONS = Object.freeze(["trained", "untrained"]);

export const CONDITION_LABEL_KEYS = Object.freeze({
  new: "newCondition",
  used: "usedCondition",
  trained: "trainedCondition",
  untrained: "untrainedCondition",
});

export const normalizeListingCondition = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

export const getConditionOptionsForCategory = (isPet) =>
  isPet ? PET_CONDITIONS : STANDARD_CONDITIONS;

export const isValidConditionForCategory = (value, isPet) =>
  getConditionOptionsForCategory(isPet).includes(
    normalizeListingCondition(value),
  );

export const getConditionValueForCategory = (value, isPet) => {
  const normalized = normalizeListingCondition(value);
  return isValidConditionForCategory(normalized, isPet) ? normalized : "";
};

export const getInitialConditionForCategory = (previousCondition, isPet) => {
  if (isValidConditionForCategory(previousCondition, isPet)) {
    return normalizeListingCondition(previousCondition);
  }
  return isPet ? "" : "used";
};

export const getConditionLabelKey = (value) => {
  const normalized = normalizeListingCondition(value);
  return CONDITION_LABEL_KEYS[normalized] || null;
};

export const getConditionLabel = (value, t) => {
  const normalized = normalizeListingCondition(value);
  if (!normalized) return "";
  const key = getConditionLabelKey(normalized);
  return key && typeof t === "function" ? t(key) : normalized;
};
