import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const readSource = (relativePath) =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), "utf8");

test("page title and auth screens use the exact DealOnIt brand", () => {
  const html = readSource("../../index.html");
  assert.match(html, /<title>DealOnIt<\/title>/);
  assert.doesNotMatch(html, /DealOnit|Deal On It/);

  const login = readSource("../pages/Login.jsx");
  assert.match(login, /alt="DealOnIt"/);
  assert.match(login, /Powered by DealOnIt/);
  assert.doesNotMatch(login, /Deal On It|Deal on it|DealOnit/);

  const register = readSource("../pages/Register.jsx");
  assert.match(register, /alt="DealOnIt"/);
  assert.doesNotMatch(register, /Deal On It|DealOnit/);

  const language = readSource("../context/LanguageContext.jsx");
  assert.doesNotMatch(language, /Deal On It/);
  assert.match(language, /الخاصة بمنصة DealOnIt\./);
  assert.match(language, /of the DealOnIt platform\./);
});

test("login page uses the existing site red tokens and states, not legacy reds", () => {
  const login = readSource("../pages/Login.jsx");
  assert.doesNotMatch(login, /#c4423c|#9e332e|196,\s*66,\s*60/i);
  assert.match(login, /const BRAND_RED = "#dc2626";/);
  assert.match(login, /const BRAND_RED_RGB = "220, 38, 38";/);
  assert.match(login, /hover:bg-\[#b91c1c\]/);
  assert.match(login, /focus:border-\[#dc2626\]/);

  const otp = readSource("../components/OtpVerification.jsx");
  assert.doesNotMatch(otp, /#c4423c|#9e332e/i);
  assert.match(otp, /hover:bg-\[#b91c1c\]/);
  assert.match(otp, /focus:border-\[#dc2626\]/);

  const css = readSource("../index.css");
  assert.match(css, /--color-primary:\s*#dc2626;/);
  assert.match(css, /--color-primary-dark:\s*#b91c1c;/);
  assert.match(css, /--color-primary-light:\s*#fee2e2;/);
});

test("pet condition translations provide the trained/untrained labels", () => {
  const language = readSource("../context/LanguageContext.jsx");
  assert.match(language, /trainedCondition: "مدرب"/);
  assert.match(language, /untrainedCondition: "غير مدرب"/);
  assert.match(language, /trainedCondition: "Trained"/);
  assert.match(language, /untrainedCondition: "Untrained"/);
});
