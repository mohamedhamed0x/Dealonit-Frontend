import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("profile save validates and normalizes the Saudi phone before calling the API", () => {
  const profile = readSource("../pages/Profile.jsx");
  assert.match(profile, /import \{[\s\S]*?isValidSaudiPhone,[\s\S]*?normalizeSaudiPhone,[\s\S]*?\} from "\.\.\/utils\/saudiPhone"/);
  assert.match(profile, /const normalizedPhone = normalizeSaudiPhone\(profileData\.phone\)/);
  assert.match(profile, /if \(normalizedPhone && !isValidSaudiPhone\(normalizedPhone\)\)/);
  assert.match(profile, /setAlert\(\{ type: "error", message: t\("phoneInvalid"\) \}\)/);
  assert.match(profile, /api\.put\(\s*"\/users\/me"/);
  assert.match(profile, /params: \{ lang: language \}/);
  assert.match(profile, /phone: normalizedPhone/);
  assert.match(profile, /setAlert\(\{\s*type: "success",\s*message: t\("profileUpdateSuccess"\),\s*\}\)/);
  assert.doesNotMatch(profile, /Profile updated successfully/);
  assert.doesNotMatch(profile, /تم تحديث البيانات بنجاح/);
});

test("profile update refreshes auth user, form state, and displayed listing seller phones", () => {
  const profile = readSource("../pages/Profile.jsx");
  assert.match(profile, /const updatedUser = response\.data\?\.data \|\| response\.data \|\| \{\}/);
  assert.match(profile, /const nextUser = \{[\s\S]*?\.\.\.user,[\s\S]*?\.\.\.updatedUser,[\s\S]*?phone: normalizedPhone,[\s\S]*?\}/);
  assert.match(profile, /setUser\(nextUser\)/);
  assert.match(profile, /setProfileData\(\{[\s\S]*?phone: nextUser\.phone \|\| "",[\s\S]*?\}\)/);
  assert.match(profile, /setListings\(\(current\) =>[\s\S]*?userId: \{ \.\.\.owner, phone: nextUser\.phone \|\| "" \}/);
  assert.match(profile, /getApiErrorMessage\(err, t, "profileUpdateError"\)/);
});

test("profile phone input stays optional, numeric, and limited to Saudi mobile format", () => {
  const summary = readSource("../components/Profile/ProfileSummary.jsx");
  assert.match(summary, /type="tel"/);
  assert.match(summary, /name="phone"/);
  assert.match(summary, /inputMode="numeric"/);
  assert.match(summary, /maxLength=\{10\}/);
  assert.match(summary, /pattern="05\[0-9\]\{8\}"/);
  assert.match(summary, /value=\{profileData\.phone\}/);
  assert.match(summary, /Saudi mobile number starting with 05 \(10 digits, optional\)/);
  assert.match(summary, /رقم جوال سعودي يبدأ بـ 05 ويتكون من 10 أرقام \(اختياري\)/);
  assert.match(summary, /\{user\.phone \|\| \(isArabic \? "غير مضاف" : "Not specified"\)\}/);
});

test("profile success and phone validation messages are translated in Arabic and English", () => {
  const language = readSource("../context/LanguageContext.jsx");
  for (const key of ["profileUpdateSuccess", "profileUpdateError", "phoneInvalid"]) {
    const occurrences = (
      language.match(new RegExp(`\\b${key}:`, "g")) || []
    ).length;
    assert.equal(occurrences, 2, `${key} must be translated in ar and en`);
  }
  assert.match(language, /profileUpdateSuccess: "تم تحديث البيانات بنجاح"/);
  assert.match(language, /profileUpdateSuccess: "Profile updated successfully"/);
});
