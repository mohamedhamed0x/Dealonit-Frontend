export const DEFAULT_API_BASE_URL = "http://localhost:5000/api";

const ABSOLUTE_URL_PATTERN = /^[a-z][a-z\d+.-]*:\/\//i;

const trimTrailingSlashes = (value) => value.replace(/\/+$/, "");

/**
 * Normalize the configured API base so the `/api` mount exists exactly once.
 * Accepts either an API base (`https://host/api`) or a backend origin (`https://host`).
 */
export const normalizeApiBaseUrl = (value, fallback = DEFAULT_API_BASE_URL) => {
  let normalized = String(value ?? "").trim() || fallback;
  normalized = trimTrailingSlashes(normalized);

  // Collapse duplicated trailing /api segments (e.g. `/api/api/`).
  while (/\/api\/api$/i.test(normalized)) {
    normalized = normalized.replace(/\/api$/i, "");
  }

  if (!/\/api$/i.test(normalized)) {
    normalized = `${normalized}/api`;
  }

  return normalized;
};

export const getApiBaseUrl = (env) => {
  const configured =
    env !== undefined
      ? env?.VITE_API_BASE_URL
      : import.meta.env?.VITE_API_BASE_URL;
  const isProduction =
    env !== undefined ? env?.PROD === true : import.meta.env?.PROD === true;
  const normalizedValue = String(configured ?? "").trim();

  if (!normalizedValue && isProduction) {
    throw new Error(
      'VITE_API_BASE_URL is required in production. Set VITE_API_BASE_URL to your backend API base URL (for example "https://api.dealonit.com/api").',
    );
  }

  return normalizeApiBaseUrl(normalizedValue);
};

const getBrowserOrigin = () => {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "";
};

/**
 * Resolve the backend origin used for non-API resources (uploads, Socket.IO).
 * Returns an empty string for same-origin relative API bases.
 */
export const getBackendOrigin = (apiBaseUrl = getApiBaseUrl()) => {
  const normalized = normalizeApiBaseUrl(apiBaseUrl);

  if (ABSOLUTE_URL_PATTERN.test(normalized)) {
    try {
      return new URL(normalized).origin;
    } catch {
      return "";
    }
  }

  if (normalized.startsWith("//")) {
    const protocol =
      typeof window !== "undefined" ? window.location.protocol : "https:";
    try {
      return new URL(`${protocol}${normalized}`).origin;
    } catch {
      return "";
    }
  }

  return "";
};

export const getSocketBaseUrl = () => {
  return getBackendOrigin() || getBrowserOrigin();
};
