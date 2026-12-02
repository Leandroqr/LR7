import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("share image is a 1200×630 PNG used by the layout and by every page that overrides openGraph", () => {
  const png = readFileSync("public/og-lr7.png");
  assert.equal(png.subarray(1, 4).toString(), "PNG");
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.match(read("lib/site.ts"), /url: "\/og-lr7\.png",\s*width: 1200,\s*height: 630,/);
  // El SVG sigue como icono de pestaña, pero ya no como imagen para compartir.
  assert.doesNotMatch(read("app/layout.tsx").match(/(openGraph|twitter): \{[\s\S]*?\n  \}/g).join("\n"), /icon\.svg/);
  for (const page of ["app/layout.tsx", "app/page.tsx", "app/tienda/page.tsx", "app/personaliza/page.tsx", "app/futbol/page.tsx"]) {
    const source = read(page);
    const openGraph = source.match(/openGraph: \{[\s\S]*?\n  \}/)?.[0] ?? "";
    assert.match(openGraph, /images: \[SITE_OG_IMAGE\]/, `${page} openGraph image`);
    const twitter = source.match(/twitter: \{[\s\S]*?\n  \}/)?.[0];
    if (twitter) assert.match(twitter, /images: \[SITE_OG_IMAGE\]/, `${page} twitter image`);
  }
});

test("favicon.ico exists with 16, 32 and 48 px images", () => {
  const ico = readFileSync("app/favicon.ico");
  assert.deepEqual([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)], [0, 1, 3]);
  assert.deepEqual([0, 1, 2].map((index) => ico[6 + index * 16]), [16, 32, 48]);
  // Turbopack (el build de Vercel) solo acepta PNG RGBA dentro del .ico: tipo de color 6 en el IHDR.
  for (const index of [0, 1, 2]) {
    const offset = ico.readUInt32LE(6 + index * 16 + 12);
    assert.equal(ico.subarray(offset + 1, offset + 4).toString(), "PNG");
    assert.equal(ico[offset + 25], 6, `icono ${index} en RGBA`);
  }
  assert.ok(statSync("app/favicon.ico").size < 20_000);
});

test("icons match the LR7 logo: PNG 512 for browsers and Google, 180 for iPhone, no leftover SVG", () => {
  for (const [path, size] of [["app/icon.png", 512], ["app/apple-icon.png", 180]]) {
    const png = readFileSync(path);
    assert.equal(png.subarray(1, 4).toString(), "PNG", path);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size], path);
    assert.equal(png[25], 6, `${path} en RGBA`);
  }
  assert.throws(() => statSync("app/icon.svg"));
  assert.doesNotMatch(read("app/layout.tsx"), /icon\.svg|icons: \{/);
  assert.match(read("app/page.tsx"), /logo: `\$\{SITE_CONFIG\.baseUrl\}\/icon\.png`/);
});

test("security headers apply to every route without a full CSP that would block Wompi or Analytics", () => {
  const config = read("next.config.ts");
  assert.match(config, /source: "\/:path\*", headers: \[\.\.\.SECURITY_HEADERS\]/);
  for (const header of ["X-Frame-Options", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy"]) {
    assert.match(config, new RegExp(`key: "${header}"`));
  }
  assert.match(config, /key: "Content-Security-Policy", value: "frame-ancestors 'self'"/);
  assert.doesNotMatch(config, /script-src|default-src/);
  assert.doesNotMatch(config, /payment=\(\)/);
});
