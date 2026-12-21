/**
 * Ownership helpers for UI visibility. The backend still omits owner-only
 * pricing metadata for non-owners; these helpers only control whether the
 * authenticated owner sees the owner-only pricing panel.
 */

export const getListingOwnerId = (listing) => {
  const owner = listing?.userId;
  if (owner === null || owner === undefined) return null;
  if (typeof owner === "string" || typeof owner === "number") return owner;
  if (typeof owner === "object") {
    if (owner._id !== undefined && owner._id !== null) return owner._id;
    if (owner.id !== undefined && owner.id !== null) return owner.id;
  }
  return null;
};

export const isListingOwner = (listing, user) => {
  const ownerId = getListingOwnerId(listing);
  const userId = user?._id ?? user?.id ?? null;
  if (
    ownerId === null ||
    ownerId === undefined ||
    userId === null ||
    userId === undefined
  ) {
    return false;
  }
  return String(ownerId) === String(userId);
};
