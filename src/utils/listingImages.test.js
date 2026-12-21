import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_LISTING_IMAGES,
  MAX_LISTING_IMAGE_BYTES,
  isAllowedListingImageFile,
  validateListingImageSelection,
} from "./listingImages.js";

const fakeFile = (name, type, size = 1024) => ({ name, type, size });

test("valid JPEG and PNG selections pass", () => {
  assert.equal(
    validateListingImageSelection([
      fakeFile("photo.jpg", "image/jpeg"),
      fakeFile("scan.PNG", "image/png"),
      fakeFile("legacy.JPEG", "image/jpeg"),
    ]).valid,
    true,
  );
  assert.equal(validateListingImageSelection([]).valid, true);
});

test("rejects unsupported types, extension mismatches, and HEIC", () => {
  assert.equal(isAllowedListingImageFile(fakeFile("notes.txt", "text/plain")), false);
  assert.equal(isAllowedListingImageFile(fakeFile("photo.heic", "image/heic")), false);
  assert.equal(isAllowedListingImageFile(fakeFile("photo.png", "image/jpeg")), false);
  assert.equal(isAllowedListingImageFile(fakeFile("photo.jpg", "image/png")), false);
  assert.equal(isAllowedListingImageFile(fakeFile("noextension", "image/jpeg")), false);
  assert.equal(
    validateListingImageSelection([fakeFile("IMG_0001.HEIC", "image/heic")]).key,
    "listingImagesTypeError",
  );
});

test("rejects more than five images", () => {
  const files = Array.from({ length: MAX_LISTING_IMAGES + 1 }, (_, index) =>
    fakeFile(`p${index}.jpg`, "image/jpeg"),
  );
  assert.equal(
    validateListingImageSelection(files).key,
    "listingImagesLimitError",
  );
});

test("rejects files over 5 MB or empty files", () => {
  assert.equal(
    validateListingImageSelection([
      fakeFile("large.jpg", "image/jpeg", MAX_LISTING_IMAGE_BYTES + 1),
    ]).key,
    "listingImagesSizeError",
  );
  assert.equal(
    validateListingImageSelection([
      fakeFile("exact.jpg", "image/jpeg", MAX_LISTING_IMAGE_BYTES),
    ]).valid,
    true,
  );
  assert.equal(
    validateListingImageSelection([fakeFile("empty.jpg", "image/jpeg", 0)]).key,
    "listingImagesTypeError",
  );
});
