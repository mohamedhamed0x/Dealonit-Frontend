import { getApiBaseUrl, getBackendOrigin } from "./apiConfig.js";

const encodeSegment = (segment) => {
  try {
    return encodeURIComponent(decodeURIComponent(segment));
  } catch {
    return encodeURIComponent(segment);
  }
};

const encodePath = (value) =>
  value.split("/").map(encodeSegment).join("/");

/**
 * Resolve a stored listing image value into a browser URL.
 * Supports absolute HTTP(S) URLs, protocol-relative URLs, legacy `/uploads/...`
 * paths, `uploads/...` paths, and bare filenames stored in Listing.images.
 */
export const resolveImageUrl = (value, apiBaseUrl = getApiBaseUrl()) => {
  if (typeof value !== "string") return "";

  const trimmed = value.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("//")) {
    return `https:${trimmed}`;
  }

  const backendOrigin = getBackendOrigin(apiBaseUrl);
  const normalized = trimmed.replace(/\\/g, "/");

  if (/^\/uploads\//i.test(normalized)) {
    return `${backendOrigin}${encodePath(normalized)}`;
  }

  if (/^uploads\//i.test(normalized)) {
    return `${backendOrigin}/${encodePath(normalized)}`;
  }

  if (normalized.startsWith("/")) {
    return `${backendOrigin}${encodePath(normalized)}`;
  }

  return `${backendOrigin}/uploads/${encodePath(normalized)}`;
};
