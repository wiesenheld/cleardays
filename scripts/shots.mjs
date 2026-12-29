import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173';
const OUT = process.env.SHOT_DIR || '/tmp/opencode/shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'en-US',
});
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

const shot = async (name, options = {}) => {
  await page.waitForTimeout(options.wait ?? 650);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: options.fullPage ?? false });
  console.log('shot', name);
};

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await shot('01-welcome');

// Onboarding flow
await page.getByRole('button', { name: 'Set up my counters' }).click();
await shot('02-choose');
await page.getByRole('button', { name: 'Alcohol', exact: true }).click();
await page.getByRole('button', { name: 'Vaping', exact: true }).click();
await page.getByRole('button', { name: 'Gambling', exact: true }).click();
await shot('03-choose-selected');
await page.getByRole('button', { name: /Continue/ }).click();
await shot('04-dates');
await page.getByRole('button', { name: 'Go back' }).click();
await page.getByRole('button', { name: 'Go back' }).click();
await shot('05-welcome-again');

// Demo journey
await page.getByRole('button', { name: /Explore with a sample journey/ }).click();
await page.locator('.toast').waitFor({ state: 'detached', timeout: 6000 }).catch(() => {});
await page.waitForTimeout(300);
await shot('06-home');
await shot('07-home-full', { fullPage: true });

// Pledge interaction
await page.getByRole('button', { name: /I.m in/ }).click();
await page.waitForTimeout(350);
await shot('08-pledged', { wait: 100 });

// Detail
await page.locator('.counter-card').first().click();
await page.waitForTimeout(800);
await shot('09-detail');
await shot('10-detail-full', { fullPage: true });

// Urge sheet
await page.getByRole('button', { name: /Riding an urge/ }).click();
await shot('11-urge');
await page.getByRole('button', { name: /Start breathing/ }).click();
await shot('12-breathing', { wait: 1200 });
await page.getByRole('button', { name: /I.m okay for now/ }).click();
await page.waitForTimeout(350);

// Reset sheet
await page.getByRole('button', { name: /Start a new chapter/ }).click();
await shot('13-reset');
await page.getByRole('button', { name: /Keep my clock running/ }).click();
await page.waitForTimeout(350);

// Edit sheet
await page.getByRole('button', { name: /Edit Alcohol/ }).click();
await shot('14-edit');
await page.getByRole('button', { name: 'Close' }).click();
await page.waitForTimeout(350);

// Journey tab
await page.getByRole('button', { name: 'Journey', exact: true }).click();
await shot('15-journey');
await shot('16-journey-full', { fullPage: true });

// Settings tab
await page.getByRole('button', { name: 'Settings', exact: true }).click();
await shot('17-settings');
await shot('18-settings-full', { fullPage: true });

// Add counter sheet
await page.getByRole('button', { name: 'Today', exact: true }).click();
await page.waitForTimeout(300);
await page.getByRole('button', { name: /^Add$/ }).click();
await shot('19-add-pick');
await page.getByRole('button', { name: 'Track Vaping' }).click();
await shot('20-add-form');
await page.getByRole('button', { name: /Choose something else/ }).click();
await page.getByRole('button', { name: /Something else/ }).click();
await shot('21-add-custom-form');
await page.getByRole('button', { name: 'Close' }).click();

console.log('errors:', errors.length ? errors : 'none');
await browser.close();
