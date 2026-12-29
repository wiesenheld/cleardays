// Verifies the PWA served from a GitHub Pages-style sub-path (e.g. /cleardays/).
// Usage: BASE_URL=http://127.0.0.1:4173/cleardays/ node scripts/verify-subpath.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:4173/cleardays/').replace(/\/?$/, '/');
const origin = new URL(BASE).origin;
const errors = [];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const manifestRes = await page.request.get(`${BASE}manifest.webmanifest`);
assert.equal(manifestRes.status(), 200);
const manifest = await manifestRes.json();
assert.equal(manifest.start_url, new URL(BASE).pathname);
assert.equal(manifest.scope, new URL(BASE).pathname);
for (const icon of manifest.icons) {
  const res = await page.request.get(new URL(icon.src, `${BASE}manifest.webmanifest`).href);
  assert.equal(res.status(), 200, `${icon.src} should resolve under the sub-path`);
}

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.locator('.onboarding-welcome').waitFor();
await page.getByRole('button', { name: /Explore with a sample journey/ }).click();
await page.locator('.home-screen').waitFor();
assert.equal(await page.locator('.counter-card').count(), 3);

const sw = await page.evaluate(async () => {
  const reg = await navigator.serviceWorker.ready;
  return { scope: reg.scope, script: reg.active?.scriptURL, state: reg.active?.state };
});
assert.equal(sw.scope, `${origin}${new URL(BASE).pathname}`);
assert.equal(sw.script, `${origin}${new URL(BASE).pathname}sw.js`);
assert.equal(sw.state, 'activated');

if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
  await page.reload({ waitUntil: 'networkidle' });
}
await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 8000 });

await page.waitForTimeout(400);
await ctx.setOffline(true);
await page.reload({ waitUntil: 'domcontentloaded' });
await page.locator('.home-screen').waitFor({ timeout: 10_000 });
assert.equal(await page.locator('.counter-card').count(), 3);
const fonts = await page.evaluate(async () => {
  await document.fonts.ready;
  return [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))];
});
assert.ok(fonts.includes('Fraunces Variable'));
assert.ok(fonts.includes('Manrope Variable'));
await ctx.setOffline(false);

const iconRes = await page.request.get(`${BASE}icons/icon-192.png`);
assert.equal(iconRes.status(), 200);
assert.deepEqual(errors, []);
await browser.close();
console.log(`sub-path verification passed for ${BASE} (SW scope ${sw.scope}, offline reload OK)`);
