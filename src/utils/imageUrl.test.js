import test from "node:test";
import assert from "node:assert/strict";
import { resolveImageUrl } from "./imageUrl.js";

const API = "https://api.dealonit.com/api";

test("resolveImageUrl preserves absolute HTTP(S) URLs", () => {
  assert.equal(
    resolveImageUrl("http://cdn.example.com/a.jpg", API),
    "http://cdn.example.com/a.jpg",
  );
  assert.equal(
    resolveImageUrl("https://cdn.example.com/a.jpg?x=1", API),
    "https://cdn.example.com/a.jpg?x=1",
  );
});

test("resolveImageUrl resolves protocol-relative URLs", () => {
  assert.equal(
    resolveImageUrl("//cdn.example.com/a.jpg", API),
    "https://cdn.example.com/a.jpg",
  );
});

test("resolveImageUrl resolves bare filenames against the public uploads path", () => {
  assert.equal(
    resolveImageUrl("1700000000000-123.jpg", API),
    "https://api.dealonit.com/uploads/1700000000000-123.jpg",
  );
});

test("resolveImageUrl supports legacy uploads paths", () => {
  assert.equal(
    resolveImageUrl("/uploads/a.jpg", API),
    "https://api.dealonit.com/uploads/a.jpg",
  );
  assert.equal(
    resolveImageUrl("uploads/a.jpg", API),
    "https://api.dealonit.com/uploads/a.jpg",
  );
});

test("resolveImageUrl keeps a relative base same-origin", () => {
  assert.equal(resolveImageUrl("a.jpg", "/api"), "/uploads/a.jpg");
});

test("resolveImageUrl encodes unsafe path segments without double-encoding", () => {
  assert.equal(
    resolveImageUrl("my image.jpg", API),
    "https://api.dealonit.com/uploads/my%20image.jpg",
  );
  assert.equal(
    resolveImageUrl("my%20image.jpg", API),
    "https://api.dealonit.com/uploads/my%20image.jpg",
  );
  assert.equal(
    resolveImageUrl("javascript:alert(1)", API),
    "https://api.dealonit.com/uploads/javascript%3Aalert(1)",
  );
});

test("resolveImageUrl returns an empty string for missing values", () => {
  assert.equal(resolveImageUrl("", API), "");
  assert.equal(resolveImageUrl(null, API), "");
  assert.equal(resolveImageUrl(undefined, API), "");
});
