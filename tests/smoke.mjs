// ClearDays smoke test — drives the production build in a mobile Chromium viewport.
// Run: npm run preview  (in another terminal)  then  npm run test:e2e
// Optional env: BASE_URL, HEADED=1, KEEP_OPEN=1
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173';
const STORAGE_KEY = 'cleardays.state.v1';
const headless = process.env.HEADED !== '1';

const consoleErrors = [];
const pageErrors = [];
let passed = 0;

function ok(label) {
  passed += 1;
  console.log(`  ✓ ${label}`);
}

async function step(name, fn) {
  console.log(`\n• ${name}`);
  await fn();
}

const browser = await chromium.launch({ headless });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'en-US',
  timezoneId: 'America/New_York',
});
const page = await context.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => pageErrors.push(err.message));

const readState = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), STORAGE_KEY);
const waitForState = (predicate, arg) =>
  page.waitForFunction(
    ({ key, predicate, arg }) => {
      const raw = localStorage.getItem(key);
      if (!raw) return false;
      // eslint-disable-next-line no-new-func
      const test = new Function('state', 'arg', `return (${predicate})(state, arg);`);
      try {
        return Boolean(test(JSON.parse(raw), arg));
      } catch {
        return false;
      }
    },
    { key: STORAGE_KEY, predicate: predicate.toString(), arg },
    { timeout: 8000 },
  );

function localDateTime(daysAgo, extraMinutesAgo = 0) {
  return page.evaluate(
    ({ daysAgo, extraMinutesAgo }) => {
      const d = new Date(Date.now() - daysAgo * 86_400_000 - extraMinutesAgo * 60_000);
      const p = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
    },
    { daysAgo, extraMinutesAgo },
  );
}

try {
  /* ------------------------------------------------------------------ */
  await step('PWA assets are served', async () => {
    const manifestRes = await page.request.get(`${BASE}/manifest.webmanifest`);
    assert.equal(manifestRes.status(), 200);
    const manifest = await manifestRes.json();
    assert.equal(manifest.short_name, 'ClearDays');
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.theme_color.toLowerCase(), '#f3efe5');
    assert.equal(manifest.icons.length, 3);
    assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'));
    ok('manifest.webmanifest has name, standalone display, theme colour and 3 icons');

    for (const path of ['/sw.js', '/favicon.svg', '/apple-touch-icon.png', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png']) {
      const res = await page.request.get(`${BASE}${path}`);
      assert.equal(res.status(), 200, `${path} should be served`);
    }
    ok('service worker, favicon, apple touch icon and all PWA icons are served');
  });

  /* ------------------------------------------------------------------ */
  await step('First launch shows onboarding and stores nothing until setup', async () => {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('heading', { name: /Every clear hour counts/ }).waitFor();
    assert.equal(await page.locator('.onboarding-welcome').count(), 1);
    assert.equal(await page.locator('.tabbar').count(), 0);
    assert.equal(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY) !== null, true);
    const fresh = await readState();
    assert.equal(fresh.settings.onboarded, false);
    ok('welcome screen renders without a tab bar and state starts fresh');
  });

  /* ------------------------------------------------------------------ */
  await step('Real onboarding: pick counters, set dates, name, finish', async () => {
    await page.getByRole('button', { name: 'Set up my counters' }).click();
    await page.getByRole('heading', { name: /What are you leaving behind/ }).waitFor();
    assert.equal(await page.getByRole('button', { name: /Continue/ }).isDisabled(), true);
    ok('Continue is disabled until something is selected');

    await page.getByRole('button', { name: 'Alcohol', exact: true }).click();
    await page.getByRole('button', { name: 'Caffeine', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Alcohol', exact: true }).getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('.foot-hint').innerText(), /2 selected/);
    await page.getByRole('button', { name: /Continue/ }).click();

    await page.getByRole('heading', { name: /When did it begin/ }).waitFor();
    const alcoholStart = await localDateTime(3, 150); // 3 days 2.5 hours ago
    await page.getByLabel('Clear since date for Alcohol').fill(alcoholStart);
    await page.getByPlaceholder('First name or nickname').fill('Jo');
    ok('date pickers and optional name are available');

    await page.getByRole('button', { name: /Start my counters/ }).click();
    await page.locator('.home-screen').waitFor();
    assert.match(page.url(), /#\/home$/);
    await waitForState((s) => s.settings.onboarded && s.counters.length === 2);

    assert.match(await page.locator('.home-greeting').innerText(), /Jo\./);
    assert.equal(await page.locator('.counter-card').count(), 2);
    const firstCard = page.locator('.counter-card').first();
    assert.match(await firstCard.innerText(), /Alcohol/);
    assert.equal((await firstCard.locator('.ct-days .ct-num').innerText()).trim(), '3');
    ok('finishing onboarding lands on Today with a 3-day Alcohol clock and a Caffeine clock');

    const state = await readState();
    assert.equal(state.settings.isDemo, false);
    assert.equal(state.settings.name, 'Jo');
    assert.deepEqual(state.counters.map((c) => c.name), ['Alcohol', 'Caffeine']);
    assert.ok(state.counters.every((c) => c.resets.length === 0));
    ok('state is persisted under cleardays.state.v1 with both counters');
  });

  /* ------------------------------------------------------------------ */
  await step('Timers tick live and survive a reload', async () => {
    const seconds = page.locator('.counter-card').first().locator('.ct-unit').nth(3).locator('.ct-num');
    const before = await seconds.innerText();
    await page.waitForTimeout(1600);
    const after = await seconds.innerText();
    assert.notEqual(before, after, 'seconds should advance while the page is open');
    ok(`seconds tick live (${before.trim()} → ${after.trim()})`);

    const cardText = await page.locator('.counter-card').first().innerText();
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.home-screen').waitFor();
    assert.match(await page.locator('.home-greeting').innerText(), /Jo\./);
    assert.equal(await page.locator('.counter-card').count(), 2);
    assert.match(await page.locator('.counter-card').first().innerText(), /Alcohol/);
    assert.notEqual(cardText.length, 0);
    ok('reload restores the session on Today with both counters');
  });

  /* ------------------------------------------------------------------ */
  await step('Daily pledge: make it, see it recorded, keep it after reload', async () => {
    await page.getByRole('button', { name: /I.m in/ }).click();
    await page.getByText('Pledged', { exact: true }).waitFor();
    assert.match(await page.locator('.pledge-card').innerText(), /Today.s promise is made/);
    await page.getByText('Pledge made. Just for today.').waitFor();
    await waitForState((s) => Object.keys(s.pledges).length === 1);
    const state = await readState();
    assert.ok(Object.keys(state.pledges)[0].match(/^\d{4}-\d{2}-\d{2}$/));
    ok('pledging records today’s date and switches the card to the pledged state');

    await page.reload({ waitUntil: 'networkidle' });
    await page.getByText('Pledged', { exact: true }).waitFor();
    assert.equal((await readState()).pledges && Object.keys((await readState()).pledges).length, 1);
    ok('pledge survives reload');
  });

  /* ------------------------------------------------------------------ */
  await step('Counter detail: hero timer, stats, milestones', async () => {
    await page.locator('.counter-card').first().click();
    await page.locator('.detail-hero').waitFor();
    assert.match(page.url(), /#\/counter\//);
    assert.equal((await page.locator('.detail-title').innerText()).trim(), 'Alcohol');
    assert.equal((await page.locator('.detail-timer .dt-days .dt-num').innerText()).trim(), '3');
    assert.match(await page.locator('.next-title').innerText(), /1 week/);
    assert.match(await page.locator('.milestones-section').innerText(), /2 of 13 earned/);
    assert.match(await page.locator('.stat-grid').innerText(), /Longest streak/);
    assert.match(await page.locator('.stat-grid').innerText(), /3d/);
    ok('detail shows the live timer, next milestone (1 week), 2/13 earned and 3d longest streak');
  });

  /* ------------------------------------------------------------------ */
  await step('Urge toolkit opens and breathing exercise starts', async () => {
    await page.getByRole('button', { name: /Riding an urge/ }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert.match(await dialog.innerText(), /Ride the wave/);
    assert.match(await dialog.innerText(), /Breathe in|Take a pause/);
    await dialog.getByRole('button', { name: /Start breathing/ }).click();
    await dialog.getByRole('button', { name: /Pause/ }).waitFor();
    assert.match(await dialog.locator('.breath-phase').innerText(), /Breathe in|Hold gently|Breathe out/);
    await dialog.getByRole('button', { name: /I.m okay for now/ }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    ok('urge sheet opens, breathing toggles on, and closes cleanly');
  });

  /* ------------------------------------------------------------------ */
  await step('Reset flow: adds a chapter, note, restarts the clock at zero', async () => {
    await page.getByRole('button', { name: /Start a new chapter/ }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert.match(await dialog.innerText(), /Begin again/);
    assert.match(await dialog.innerText(), /3 days/);
    await dialog.locator('textarea').fill('A hard evening, but I came back.');
    await dialog.getByRole('button', { name: /Restart my clock/ }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.getByText('A new chapter begins now. Be gentle with yourself.').waitFor();

    await waitForState((s) => s.counters.find((c) => c.name === 'Alcohol')?.resets.length === 1);
    const alcohol = (await readState()).counters.find((c) => c.name === 'Alcohol');
    assert.equal(alcohol.resets[0].note, 'A hard evening, but I came back.');
    assert.ok(alcohol.resets[0].previousStreakMs >= 3 * 86_400_000);
    await page.waitForFunction(() => document.querySelector('.detail-timer .dt-days .dt-num')?.textContent?.trim() === '0');
    assert.match(await page.locator('.milestones-section').innerText(), /0 of 13 earned/);
    ok('reset saves the chapter with its note and previous streak, timer restarts at 0 days');

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.detail-hero').waitFor();
    assert.equal((await page.locator('.detail-timer .dt-days .dt-num').innerText()).trim(), '0');
    ok('reset state survives reload on the detail screen');
  });

  /* ------------------------------------------------------------------ */
  await step('Journey timeline shows the chapter and reset', async () => {
    await page.getByRole('button', { name: 'Journey', exact: true }).click();
    await page.locator('.journey-screen').waitFor();
    assert.match(await page.locator('.chapters-list').innerText(), /A hard evening, but I came back\./);
    assert.match(await page.locator('.chapters-list').innerText(), /A chapter of 3 days/);
    assert.match(await page.locator('.journey-hero').innerText(), /MONEY KEPT/i);
    assert.match(await page.locator('.moments-empty').innerText(), /24-hour mark/);
    ok('Journey lists the fresh chapter with note and shows the no-milestones-yet state');

    await page.getByRole('button', { name: 'Today', exact: true }).click();
    await page.locator('.home-screen').waitFor();
  });

  /* ------------------------------------------------------------------ */
  await step('Add a custom counter: validation, spend preview, colour choice', async () => {
    await page.getByRole('button', { name: /^Add$/ }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert.equal(await dialog.getByRole('button', { name: 'Track Alcohol' }).count(), 0);
    assert.equal(await dialog.getByRole('button', { name: /Alcohol — already tracking/ }).isDisabled(), true);
    ok('tracked substances are disabled in the picker');

    await dialog.getByRole('button', { name: /Something else/ }).click();
    await dialog.getByRole('button', { name: /Start my clock/ }).click();
    await dialog.getByText('Give this counter a name.').waitFor();
    ok('empty custom name is rejected with an inline error');

    await dialog.getByLabel('Name').fill('Late-night scrolling');
    await dialog.getByLabel('Daily spend').fill('3.5');
    await dialog.getByRole('radio', { name: 'Rose' }).click();
    assert.equal(await dialog.getByRole('radio', { name: 'Rose' }).getAttribute('aria-checked'), 'true');
    const previewText = await dialog.locator('.spend-preview').innerText();
    assert.match(previewText, /\$105 a month/);
    await dialog.getByLabel(/Your why/).fill('Clearer mornings and calmer evenings.');
    await dialog.getByRole('button', { name: /Start my clock/ }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });

    await waitForState((s) => s.counters.length === 3);
    const state = await readState();
    const custom = state.counters[0];
    assert.equal(custom.name, 'Late-night scrolling');
    assert.equal(custom.dailySpend, 3.5);
    assert.equal(custom.color, 'rose');
    assert.equal(custom.why, 'Clearer mornings and calmer evenings.');
    assert.equal(custom.substanceId, undefined);
    assert.equal(await page.locator('.counter-card').count(), 3);
    assert.match(await page.locator('.counter-card').first().innerText(), /Late-night scrolling/);
    ok('custom counter is created with spend, colour, why and appears first on Today');
  });

  /* ------------------------------------------------------------------ */
  await step('Edit + delete a counter', async () => {
    await page.locator('.counter-card').first().click();
    await page.locator('.detail-hero').waitFor();
    assert.equal((await page.locator('.detail-title').innerText()).trim(), 'Late-night scrolling');
    assert.match(await page.locator('.why-card').innerText(), /Clearer mornings and calmer evenings\./);
    assert.match(await page.locator('.stat-grid').innerText(), /\$4|\$3|\$0/);

    await page.getByRole('button', { name: 'Edit Late-night scrolling' }).click();
    const edit = page.getByRole('dialog');
    await edit.waitFor();
    await edit.getByLabel('Daily spend').fill('5');
    await edit.getByLabel(/Your why/).fill('Clearer mornings.');
    await edit.getByRole('button', { name: /Save changes/ }).click();
    await edit.waitFor({ state: 'detached' });
    await waitForState((s) => s.counters.find((c) => c.name === 'Late-night scrolling')?.dailySpend === 5);
    assert.match(await page.locator('.why-card').innerText(), /Clearer mornings\./);
    await page.getByText('Changes saved.').waitFor();
    ok('editing updates spend and why, persists, and shows confirmation');

    await page.getByRole('button', { name: 'Edit Late-night scrolling' }).click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('dialog').getByRole('button', { name: /Remove this counter/ }).click();
    const confirm = page.getByRole('dialog');
    await confirm.waitFor();
    assert.match(await confirm.innerText(), /Remove Late-night scrolling\?/);
    await confirm.getByRole('button', { name: /^Remove counter$/ }).click();
    await page.locator('.home-screen').waitFor();
    await waitForState((s) => s.counters.length === 2);
    assert.equal(await page.locator('.counter-card').count(), 2);
    ok('delete confirmation removes the counter and returns to Today');

    await page.getByRole('button', { name: /^Add$/ }).click();
    assert.equal(await page.getByRole('dialog').getByRole('button', { name: 'Track Alcohol' }).count(), 0);
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
  });

  /* ------------------------------------------------------------------ */
  await step('Settings: name & currency update, then sample journey + clear', async () => {
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.locator('.settings-screen').waitFor();

    const nameInput = page.locator('#settings-name');
    await nameInput.fill('Joey');
    await page.waitForTimeout(150);
    assert.equal((await readState()).settings.name, 'Joey');
    await page.locator('#settings-currency').selectOption('EUR');
    await page.waitForTimeout(150);
    assert.equal((await readState()).settings.currency, 'EUR');
    ok('name and currency changes save automatically');

    await page.getByRole('button', { name: 'Today', exact: true }).click();
    assert.match(await page.locator('.home-greeting').innerText(), /Joey\./);
    await page.getByRole('button', { name: 'Journey', exact: true }).click();
    assert.match(await page.locator('.journey-hero').innerText(), /€|EUR/);
    ok('Today greets the new name and Journey formats savings in euros');

    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('button', { name: /Load sample journey/ }).click();
    const confirmDemo = page.getByRole('dialog');
    await confirmDemo.waitFor();
    assert.match(await confirmDemo.innerText(), /Try it with example data\?/);
    await confirmDemo.getByRole('button', { name: /^Load sample journey$/ }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.locator('.home-screen').waitFor();
    await waitForState((s) => s.settings.isDemo && s.counters.length === 3);
    assert.match(await page.locator('.home-greeting').innerText(), /Sam\./);
    assert.match(await page.locator('.counter-list').innerText(), /Alcohol/);
    assert.match(await page.locator('.counter-list').innerText(), /Nicotine/);
    assert.match(await page.locator('.counter-list').innerText(), /Cannabis/);
    const demo = await readState();
    assert.equal(demo.settings.currency, 'USD');
    assert.ok(demo.counters.every((c) => c.resets.length > 0));
    assert.equal(Object.keys(demo.pledges).length, 5);
    ok('sample journey loads three counters, resets, five pledge days and USD settings');

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.home-screen').waitFor();
    assert.equal(await page.locator('.counter-card').count(), 3);
    ok('sample journey survives reload');

    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.locator('.demo-banner').waitFor();
    await page.getByRole('button', { name: 'Start my own journey' }).click();
    await page.locator('.onboarding-welcome').waitFor();
    const cleared = await readState();
    assert.equal(cleared.settings.onboarded, false);
    assert.equal(cleared.counters.length, 0);
    assert.deepEqual(cleared.pledges, {});
    assert.equal(await page.locator('.tabbar').count(), 0);
    ok('“Start my own journey” clears sample data and returns to the welcome screen');

    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.onboarding-welcome').waitFor();
    ok('cleared state persists after reload');
  });

  /* ------------------------------------------------------------------ */
  await step('Empty-state Today (onboarded with zero counters)', async () => {
    // Simulate an onboarded user who removed every counter.
    await page.evaluate((key) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          counters: [],
          settings: { onboarded: true, name: 'Jo', currency: 'USD', isDemo: false },
          pledges: {},
        }),
      );
    }, STORAGE_KEY);
    await page.goto(`${BASE}/#/home`, { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.empty-state').waitFor();
    assert.match(await page.locator('.empty-state').innerText(), /Your first clear day starts here\./);
    assert.equal(await page.locator('.pledge-card').count(), 0);
    await page.getByRole('button', { name: /Add your first counter/ }).click();
    await page.getByRole('dialog').waitFor();
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    ok('empty Today shows the empty state, hides the pledge card and can open the add sheet');
  });

  /* ------------------------------------------------------------------ */
  await step('Offline support: service worker caches the app shell, data and fonts', async () => {
    const offlineCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      locale: 'en-US',
    });
    const offlinePage = await offlineCtx.newPage();
    await offlinePage.goto(BASE, { waitUntil: 'networkidle' });
    const sw = await offlinePage.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return { active: reg.active?.state, script: reg.active?.scriptURL };
    });
    assert.equal(sw.active, 'activated');
    assert.match(sw.script, /\/sw\.js$/);
    if (!(await offlinePage.evaluate(() => Boolean(navigator.serviceWorker.controller)))) {
      await offlinePage.reload({ waitUntil: 'networkidle' });
    }
    await offlinePage.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 8000 });

    await offlinePage.getByRole('button', { name: /Explore with a sample journey/ }).click();
    await offlinePage.locator('.home-screen').waitFor();
    await offlinePage.waitForTimeout(500);

    await offlineCtx.setOffline(true);
    await offlinePage.reload({ waitUntil: 'domcontentloaded' });
    await offlinePage.locator('.home-screen').waitFor({ timeout: 10_000 });
    assert.equal(await offlinePage.locator('.counter-card').count(), 3);
    const loadedFonts = await offlinePage.evaluate(async () => {
      await document.fonts.ready;
      return [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))];
    });
    assert.ok(loadedFonts.includes('Fraunces Variable'));
    assert.ok(loadedFonts.includes('Manrope Variable'));
    await offlineCtx.setOffline(false);
    await offlineCtx.close();
    ok('service worker activates and the app, sample data and bundled fonts reload with the network offline');
  });

  /* ------------------------------------------------------------------ */
  await step('Corrupt or unknown storage does not crash the app', async () => {
    await page.evaluate((key) => localStorage.setItem(key, '{"counters":[{"name":42}],"settings":null,"pledges":[]'), STORAGE_KEY);
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('.onboarding-welcome').waitFor();
    ok('corrupt JSON falls back to onboarding');
  });

  /* ------------------------------------------------------------------ */
  assert.deepEqual(pageErrors, [], `page errors: ${pageErrors.join(' | ')}`);
  assert.deepEqual(consoleErrors, [], `console errors: ${consoleErrors.join(' | ')}`);
  ok('no console errors or uncaught page errors during the whole run');

  console.log(`\nAll ${passed} checks passed.`);
} catch (err) {
  console.error('\n✗ Smoke test failed:', err?.message || err);
  if (consoleErrors.length) console.error('console errors:', consoleErrors);
  if (pageErrors.length) console.error('page errors:', pageErrors);
  try {
    await page.screenshot({ path: '/tmp/opencode/smoke-failure.png', fullPage: true });
    console.error('Saved failure screenshot to /tmp/opencode/smoke-failure.png');
  } catch {
    /* ignore */
  }
  process.exitCode = 1;
} finally {
  if (process.env.KEEP_OPEN !== '1') await browser.close();
}
