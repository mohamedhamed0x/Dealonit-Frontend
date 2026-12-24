import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { getPostLoginDestination, isAdminUser } from "./authRedirect.js";

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("customers are redirected from login directly to the homepage", () => {
  assert.equal(getPostLoginDestination({ role: "user" }), "/");
  assert.equal(getPostLoginDestination({ role: "customer" }), "/");
  assert.equal(getPostLoginDestination({}), "/");
  assert.equal(getPostLoginDestination(null), "/");
  assert.equal(getPostLoginDestination(undefined), "/");
});

test("admin redirect destination stays the admin dashboard", () => {
  assert.equal(getPostLoginDestination({ role: "admin" }), "/admin");
  assert.equal(isAdminUser({ role: " ADMIN " }), true);
  assert.equal(isAdminUser({ role: "user" }), false);
});

test("login only updates auth state and does not own navigation", () => {
  const login = readSource("../pages/Login.jsx");
  assert.doesNotMatch(login, /useNavigate/);
  assert.doesNotMatch(login, /\bnavigate\(/);
  assert.match(login, /const profile = await getProfile\(\);/);
});

test("GuestRoute is the single guarded redirect owner for authenticated users", () => {
  const guestRoute = readSource("../components/GuestRoute.jsx");
  assert.match(guestRoute, /getPostLoginDestination\(user\)/);
  assert.match(guestRoute, /navigate\(getPostLoginDestination\(user\), \{ replace: true \}\)/);
  assert.match(guestRoute, /redirectingRef/);

  const app = readSource("../App.jsx");
  assert.match(app, /<GuestRoute>\s*<Login \/>\s*<\/GuestRoute>/);
  assert.doesNotMatch(app, /\bNavigate\b/);
  assert.match(app, /<Route path="\/" element=\{<Listings \/>\} \/>/);
  assert.match(app, /<Route path="\/listings" element=\{<Listings \/>\} \/>/);
});

test("auth context loads the authoritative profile before signaling login completion", () => {
  const authContext = readSource("../context/AuthContext.jsx");
  assert.match(authContext, /const profile = res\.data\?\.data \?\? null;/);
  assert.match(authContext, /setUser\(profile\);\s*return profile;/);
});
