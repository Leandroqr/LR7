import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseGoogleSiteVerification } from "../lib/site-verification.ts";

test("Search Console code: accepts the bare code or the whole meta tag Google gives", () => {
  const code = "AbC123_def-456ghiJKL789mnoPQR012stuVWX345yz";
  assert.equal(parseGoogleSiteVerification(code), code);
  assert.equal(parseGoogleSiteVerification(`  ${code}  `), code);
  assert.equal(parseGoogleSiteVerification(`<meta name="google-site-verification" content="${code}" />`), code);
  assert.equal(parseGoogleSiteVerification(`<meta name='google-site-verification' content='${code}'>`), code);
});

test("Search Console code: empty or suspicious values publish nothing", () => {
  for (const value of [undefined, null, "", "   ", "abc", `"><script>alert(1)</script>`, "código con espacios y tildes"]) {
    assert.equal(parseGoogleSiteVerification(value), undefined, String(value));
  }
});

test("layout publishes the verification tag only when the server variable holds a valid code", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  assert.match(layout, /parseGoogleSiteVerification\(process\.env\.GOOGLE_SITE_VERIFICATION\)/);
  assert.match(layout, /\.\.\.\(googleSiteVerification \? \{ verification: \{ google: googleSiteVerification \} \} : \{\}\)/);
  assert.doesNotMatch(layout, /NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION/);
});
