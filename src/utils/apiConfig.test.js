import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_API_BASE_URL,
  getBackendOrigin,
  normalizeApiBaseUrl,
} from "./apiConfig.js";

test("normalizeApiBaseUrl adds /api to an origin", () => {
  assert.equal(
    normalizeApiBaseUrl("http://localhost:5000"),
    "http://localhost:5000/api",
  );
});

test("normalizeApiBaseUrl keeps a single /api and removes trailing slashes", () => {
  assert.equal(
    normalizeApiBaseUrl("https://api.dealonit.com/api/"),
    "https://api.dealonit.com/api",
  );
});

test("normalizeApiBaseUrl collapses duplicated trailing /api segments", () => {
  assert.equal(
    normalizeApiBaseUrl("https://api.dealonit.com/api/api/"),
    "https://api.dealonit.com/api",
  );
});

test("normalizeApiBaseUrl supports same-origin relative bases", () => {
  assert.equal(normalizeApiBaseUrl("/api/"), "/api");
  assert.equal(normalizeApiBaseUrl("/"), "/api");
});

test("normalizeApiBaseUrl falls back when the value is blank", () => {
  assert.equal(normalizeApiBaseUrl(""), DEFAULT_API_BASE_URL);
  assert.equal(normalizeApiBaseUrl("   "), DEFAULT_API_BASE_URL);
  assert.equal(normalizeApiBaseUrl(undefined), DEFAULT_API_BASE_URL);
});

test("normalizeApiBaseUrl respects a custom fallback", () => {
  assert.equal(
    normalizeApiBaseUrl(null, "https://api.example.com"),
    "https://api.example.com/api",
  );
});

test("getBackendOrigin strips the API path from absolute bases", () => {
  assert.equal(
    getBackendOrigin("https://api.dealonit.com/api"),
    "https://api.dealonit.com",
  );
  assert.equal(
    getBackendOrigin("http://localhost:5000"),
    "http://localhost:5000",
  );
});

test("getBackendOrigin returns an empty string for relative bases", () => {
  assert.equal(getBackendOrigin("/api"), "");
});
