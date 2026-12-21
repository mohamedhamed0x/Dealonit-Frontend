export const SAUDI_PHONE_REGEX = /^05\d{8}$/;

export const normalizeSaudiPhone = (value) =>
  typeof value === "string"
    ? value.trim()
    : value === null || value === undefined
      ? ""
      : String(value).trim();

export const isValidSaudiPhone = (value) =>
  typeof value === "string" && SAUDI_PHONE_REGEX.test(value);
