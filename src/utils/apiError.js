const ERROR_KEY_PATTERN = /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9_]+)+$/;

const GENERIC_SERVER_MESSAGES = new Set([
  "Server error",
  "حدث خطأ في الخادم",
]);

const translateValue = (t, value, fallbackKey) => {
  if (typeof value !== "string" || !value.trim()) return "";
  const raw = value.trim();
  if (GENERIC_SERVER_MESSAGES.has(raw)) return "";

  if (typeof t === "function") {
    const translated = t(raw);
    if (translated && translated !== raw) return translated;
    // The value looks like a backend translation key that this client does not
    // know about; prefer the localized fallback over showing the raw key.
    if (ERROR_KEY_PATTERN.test(raw)) {
      const fallback = t(fallbackKey);
      return fallback && fallback !== fallbackKey ? fallback : "";
    }
  }

  return raw;
};

/**
 * Extract the most useful message from an API error response payload.
 * Supports `{ errors: [{ msg }] }`, `{ message }`, and `{ error }`.
 */
export const extractApiErrorMessage = (
  payload,
  t,
  fallbackKey = "genericError",
) => {
  if (typeof payload === "string") {
    return translateValue(t, payload, fallbackKey);
  }

  if (payload && Array.isArray(payload.errors) && payload.errors.length > 0) {
    const first = payload.errors[0];
    const candidate =
      typeof first === "string"
        ? first
        : first?.msg || first?.message || first?.error;
    const message = translateValue(t, candidate, fallbackKey);
    if (message) return message;
  }

  if (payload && typeof payload === "object") {
    for (const field of ["message", "error"]) {
      const message = translateValue(t, payload[field], fallbackKey);
      if (message) return message;
    }
  }

  const fallback = typeof t === "function" ? t(fallbackKey) : "";
  return fallback && fallback !== fallbackKey ? fallback : "";
};

/**
 * Resolve a user-facing, localized error message from an Axios error or any
 * error-like object without assuming one backend response shape.
 */
export const getApiErrorMessage = (error, t, fallbackKey = "genericError") => {
  const payload = error?.response?.data;

  if (payload) {
    const message = extractApiErrorMessage(payload, t, fallbackKey);
    if (message) return message;
  } else if (error && typeof error === "object" && error.response === undefined) {
    const isNetworkError =
      error.isAxiosError ||
      Boolean(error.request) ||
      error.code === "ERR_NETWORK" ||
      error.code === "ECONNABORTED";
    if (isNetworkError) {
      const networkKey =
        error.code === "ECONNABORTED" ? "errors.timeout" : "errors.network";
      if (typeof t === "function") {
        const networkMessage = t(networkKey);
        if (networkMessage && networkMessage !== networkKey) {
          return networkMessage;
        }
      }
    } else if (typeof error.message === "string" && error.message.trim()) {
      return error.message.trim();
    }
  }

  if (typeof t === "function") {
    const fallback = t(fallbackKey);
    if (fallback && fallback !== fallbackKey) return fallback;
  }

  return typeof payload?.message === "string" ? payload.message : "";
};
