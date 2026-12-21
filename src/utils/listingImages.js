export const MAX_LISTING_IMAGES = 5;
export const MAX_LISTING_IMAGE_BYTES = 5 * 1024 * 1024;
export const LISTING_IMAGE_ACCEPT = "image/jpeg,image/png";

const ALLOWED_TYPES = Object.freeze({
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
});

export const isAllowedListingImageFile = (file) => {
  if (!file || typeof file.name !== "string") return false;
  const mimeType = String(file.type || "").trim().toLowerCase();
  const aliases = ALLOWED_TYPES[mimeType];
  if (!aliases) return false;
  const match = file.name.trim().toLowerCase().match(/\.[^.]+$/);
  return Boolean(match && aliases.includes(match[0]));
};

/**
 * Client-side mirror of the backend listing image policy: at most 5 images,
 * JPEG/PNG MIME + extension, and at most 5 MB per image. Returns a
 * translation key on failure, or null when the selection is acceptable.
 */
export const validateListingImageSelection = (files) => {
  const list = Array.from(files || []);
  if (list.length > MAX_LISTING_IMAGES) {
    return { valid: false, key: "listingImagesLimitError" };
  }
  if (
    list.some(
      (file) =>
        !isAllowedListingImageFile(file) ||
        !Number.isFinite(file.size) ||
        file.size <= 0,
    )
  ) {
    return { valid: false, key: "listingImagesTypeError" };
  }
  if (list.some((file) => file.size > MAX_LISTING_IMAGE_BYTES)) {
    return { valid: false, key: "listingImagesSizeError" };
  }
  return { valid: true, key: null };
};
