import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_API_BASE_URL,
  getApiBaseUrl,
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

test("getApiBaseUrl throws a clear error when missing or empty in production", () => {
  assert.throws(
    () => getApiBaseUrl({ PROD: true }),
    /VITE_API_BASE_URL.*required.*production/i,
  );
  assert.throws(
    () => getApiBaseUrl({ PROD: true, VITE_API_BASE_URL: "" }),
    /VITE_API_BASE_URL.*required.*production/i,
  );
  assert.throws(
    () => getApiBaseUrl({ PROD: true, VITE_API_BASE_URL: "   " }),
    /VITE_API_BASE_URL.*required.*production/i,
  );
});

test("getApiBaseUrl keeps the localhost fallback when missing in development", () => {
  assert.equal(getApiBaseUrl({ PROD: false }), DEFAULT_API_BASE_URL);
  assert.equal(
    getApiBaseUrl({ PROD: false, VITE_API_BASE_URL: "" }),
    DEFAULT_API_BASE_URL,
  );
});

test("getApiBaseUrl normalizes configured production origins and API bases", () => {
  assert.equal(
    getApiBaseUrl({
      PROD: true,
      VITE_API_BASE_URL: "https://api.dealonit.com",
    }),
    "https://api.dealonit.com/api",
  );
  assert.equal(
    getApiBaseUrl({
      PROD: true,
      VITE_API_BASE_URL: "https://api.dealonit.com/api",
    }),
    "https://api.dealonit.com/api",
  );
  assert.equal(
    getApiBaseUrl({
      PROD: true,
      VITE_API_BASE_URL: "https://api.dealonit.com/api/api/",
    }),
    "https://api.dealonit.com/api",
  );
});

test("getApiBaseUrl uses a configured base in development", () => {
  assert.equal(
    getApiBaseUrl({
      PROD: false,
      VITE_API_BASE_URL: "http://localhost:5000",
    }),
    "http://localhost:5000/api",
  );
});
