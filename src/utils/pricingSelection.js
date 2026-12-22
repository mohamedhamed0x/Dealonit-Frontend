export const isPricingOptionSelected = (currentModel, optionModel) =>
  Boolean(currentModel) && currentModel === optionModel;

export const selectSinglePricingOption = (currentModel, optionModel) =>
  optionModel || currentModel || "";

export const isPricingSelectionKey = (key) =>
  key === "Enter" || key === " " || key === "Spacebar";
