export const MAX_DETAILED_ADDRESS_LENGTH = 300;

const hasValue = (value) =>
  value !== undefined && value !== null && String(value).trim() !== "";

/**
 * Normalize coordinates supplied as `{ lat, lng }` with numeric or numeric
 * string values. Returns null when coordinates are absent or invalid.
 */
export const normalizeCoordinates = (coordinates) => {
  if (!coordinates || typeof coordinates !== "object") return null;
  if (!hasValue(coordinates.lat) && coordinates.lat !== 0) return null;
  if (!hasValue(coordinates.lng) && coordinates.lng !== 0) return null;
  const lat = Number(coordinates.lat);
  const lng = Number(coordinates.lng);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  return { lat, lng };
};

/**
 * Client-side mirror of the backend optional location-details validation.
 * Errors use translation keys under the `validation.` namespace.
 */
export const validateLocationDetails = ({
  detailedAddress,
  coordinates,
} = {}) => {
  const errors = [];

  if (
    detailedAddress !== undefined &&
    detailedAddress !== null &&
    String(detailedAddress).trim().length > MAX_DETAILED_ADDRESS_LENGTH
  ) {
    errors.push({
      field: "detailedAddress",
      key: "validation.addressTooLong",
    });
  }

  if (coordinates !== undefined && coordinates !== null) {
    const hasLat =
      hasValue(coordinates.lat) || coordinates.lat === 0;
    const hasLng =
      hasValue(coordinates.lng) || coordinates.lng === 0;

    if (hasLat !== hasLng) {
      errors.push({
        field: "coordinates",
        key: "validation.coordinatesBothRequired",
      });
    } else if (hasLat && hasLng) {
      const lat = Number(coordinates.lat);
      const lng = Number(coordinates.lng);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        errors.push({ field: "lat", key: "validation.latitude" });
      }
      if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
        errors.push({ field: "lng", key: "validation.longitude" });
      }
    }
  }

  return { valid: errors.length === 0, errors };
};

export const formatCoordinates = (coordinates) => {
  const normalized = normalizeCoordinates(coordinates);
  if (!normalized) return "";
  return `${normalized.lat.toFixed(5)}, ${normalized.lng.toFixed(5)}`;
};

/**
 * Map the browser GeolocationPositionError code to a localized, non-blocking
 * message key. Permission denial must never block form submission.
 */
export const geolocationErrorMessageKey = (error) => {
  const code = error && typeof error === "object" ? error.code : undefined;
  if (code === 1) return "locationPermissionDenied";
  if (code === 3) return "locationTimeout";
  return "locationUnavailable";
};
