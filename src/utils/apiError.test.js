import test from "node:test";
import assert from "node:assert/strict";
import {
  extractApiErrorMessage,
  getApiErrorMessage,
} from "./apiError.js";

const translations = {
  genericError: "Something went wrong",
  listingAddError: "Could not add listing",
  "errors.network": "Could not reach the server",
  "errors.timeout": "The request timed out",
  "validation.required": "This field is required",
};

const t = (key) => translations[key] || key;

test("extractApiErrorMessage reads localized error array messages", () => {
  const message = extractApiErrorMessage(
    { success: false, errors: [{ msg: "This field is required" }] },
    t,
  );
  assert.equal(message, "This field is required");
});

test("extractApiErrorMessage translates known validator keys", () => {
  const message = extractApiErrorMessage(
    { errors: [{ msg: "validation.required" }] },
    t,
  );
  assert.equal(message, "This field is required");
});

test("extractApiErrorMessage uses fallback for unknown key-like messages", () => {
  const message = extractApiErrorMessage(
    { errors: [{ msg: "validation.unknown" }] },
    t,
  );
  assert.equal(message, "Something went wrong");
});

test("extractApiErrorMessage supports message and thrown-error shapes", () => {
  assert.equal(
    extractApiErrorMessage({ success: false, message: "User already exists" }, t),
    "User already exists",
  );
  assert.equal(
    extractApiErrorMessage({ success: false, error: "Server error" }, t),
    "Something went wrong",
  );
});

test("extractApiErrorMessage prefers validation errors over generic message", () => {
  const message = extractApiErrorMessage(
    { message: "Validation failed", errors: [{ msg: "Price is required" }] },
    t,
  );
  assert.equal(message, "Price is required");
});

test("getApiErrorMessage reads Axios response data", () => {
  const error = {
    response: { status: 400, data: { success: false, message: "Bad input" } },
  };
  assert.equal(getApiErrorMessage(error, t), "Bad input");
});

test("getApiErrorMessage returns localized network message when no response exists", () => {
  assert.equal(getApiErrorMessage({ code: "ERR_NETWORK" }, t), "Could not reach the server");
  assert.equal(getApiErrorMessage({ code: "ECONNABORTED" }, t), "The request timed out");
  assert.equal(
    getApiErrorMessage({ isAxiosError: true, message: "Network Error" }, t),
    "Could not reach the server",
  );
});

test("getApiErrorMessage keeps thrown application error messages", () => {
  assert.equal(
    getApiErrorMessage(new Error("Missing token"), t),
    "Missing token",
  );
});

test("getApiErrorMessage uses the caller fallback for empty or unknown responses", () => {
  assert.equal(getApiErrorMessage({ response: { data: {} } }, t, "listingAddError"), "Could not add listing");
  assert.equal(getApiErrorMessage(null, t), "Something went wrong");
});

test("getApiErrorMessage translates fallback keys", () => {
  const error = { response: { data: { error: "Server error" } } };
  assert.equal(getApiErrorMessage(error, t, "listingAddError"), "Could not add listing");
});
