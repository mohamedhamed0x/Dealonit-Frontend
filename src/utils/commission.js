/**
 * Parse an admin-entered SAR amount (major units) into positive integer
 * halalas (minor units) without floating-point rounding.
 */
export const parseSarToMinor = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return { valid: false, key: "adminCommissionAmountRequired" };
  }
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    return { valid: false, key: "adminCommissionAmountInvalid" };
  }
  const [whole, fraction = ""] = raw.split(".");
  const amountMinor =
    Number(whole) * 100 + Number(`${fraction}00`.slice(0, 2));
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    return { valid: false, key: "adminCommissionAmountInvalid" };
  }
  return { valid: true, amountMinor };
};

export const formatMinorToSar = (amountMinor) => {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) return "";
  return (amountMinor / 100).toFixed(2);
};

export const formatCommissionDate = (value, language) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(
      language === "ar" ? "ar-SA-u-nu-latn" : "en-US",
      { dateStyle: "medium", timeStyle: "short" },
    ).format(date);
  } catch {
    return date.toLocaleString();
  }
};
