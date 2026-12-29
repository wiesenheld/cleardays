// Renders ClearDays app icons (favicon + PWA/iOS PNGs) from inline SVG using Playwright Chromium.
// Run: node scripts/make-icons.mjs
import { chromium } from 'playwright';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'public');
const IOS = join(ROOT, 'ios', 'App', 'App', 'Assets.xcassets');
mkdirSync(join(OUT, 'icons'), { recursive: true });

const BLUE_GRADIENT = `<linearGradient id="blue" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4FA5FF"/>
      <stop offset="0.52" stop-color="#007AFF"/>
      <stop offset="1" stop-color="#005FD1"/>
    </linearGradient>`;

// The ClearDays sunrise mark, authored on a 40×40 grid.
const MARK = `
    <path d="M9.5 25.6H30.5" stroke="#fff" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M12.8 25.6a7.2 7.2 0 0 1 14.4 0Z" fill="#fff"/>
    <path d="M20 9.6V13" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M10.8 13.5 13.3 16" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M29.2 13.5 26.7 16" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M15 29.8H25" stroke="#fff" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>`;

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
  <defs>${BLUE_GRADIENT}</defs>
  <rect width="40" height="40" rx="9.5" fill="url(#blue)"/>
  ${MARK}
</svg>
`;

function appIcon({ scale = 1 } = {}) {
  const s = 12.4 * scale;
  const t = `translate(${(256 - 20 * s).toFixed(2)} ${(256 - 20 * s).toFixed(2)}) scale(${s})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <defs>
    ${BLUE_GRADIENT}
    <radialGradient id="sheen" cx="0.28" cy="0.18" r="0.85">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#blue)"/>
  <rect width="512" height="512" fill="url(#sheen)"/>
  <g transform="${t}">${MARK}
  </g>
</svg>`;
}

// Launch splash: 2732 square, aspect-filled. Keep the tile inside the central area so it
// survives cropping on tall phones. Clean grouped-background grey with a blue app tile.
function splash() {
  const s = 12;
  const tile = 424;
  const tileXY = (2732 - tile) / 2;
  const t = `translate(${(1366 - 20 * s).toFixed(2)} ${(1366 - 20 * s).toFixed(2)}) scale(${s})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732" fill="none">
  <defs>
    ${BLUE_GRADIENT}
    <radialGradient id="sheen" cx="0.28" cy="0.18" r="0.85">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="34" stdDeviation="46" flood-color="#0B2A55" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="2732" height="2732" fill="#F2F2F7"/>
  <g filter="url(#soft)">
    <rect x="${tileXY}" y="${tileXY}" width="${tile}" height="${tile}" rx="104" fill="url(#blue)"/>
  </g>
  <clipPath id="tileClip"><rect x="${tileXY}" y="${tileXY}" width="${tile}" height="${tile}" rx="104"/></clipPath>
  <g clip-path="url(#tileClip)">
    <rect x="${tileXY}" y="${tileXY}" width="${tile}" height="${tile}" fill="url(#sheen)"/>
  </g>
  <g transform="${t}">${MARK}
  </g>
</svg>`;
}

writeFileSync(join(OUT, 'favicon.svg'), favicon);

const targets = [
  { file: join(OUT, 'icons/icon-192.png'), size: 192, html: appIcon() },
  { file: join(OUT, 'icons/icon-512.png'), size: 512, html: appIcon() },
  // Maskable: same art, pulled in so launchers can crop freely into any shape.
  { file: join(OUT, 'icons/icon-maskable-512.png'), size: 512, html: appIcon({ scale: 0.82 }) },
  { file: join(OUT, 'apple-touch-icon.png'), size: 180, html: appIcon() },
];

if (existsSync(IOS)) {
  targets.push(
    { file: join(IOS, 'AppIcon.appiconset/AppIcon-512@2x.png'), size: 1024, html: appIcon() },
    { file: join(IOS, 'Splash.imageset/splash-2732x2732.png'), size: 2732, html: splash() },
    { file: join(IOS, 'Splash.imageset/splash-2732x2732-1.png'), size: 2732, html: splash() },
    { file: join(IOS, 'Splash.imageset/splash-2732x2732-2.png'), size: 2732, html: splash() },
  );
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const target of targets) {
  await page.setViewportSize({ width: target.size, height: target.size });
  await page.setContent(
    `<!doctype html><html><head><style>html,body{margin:0;padding:0;overflow:hidden;background:#F2F2F7}svg{display:block;width:100vw;height:100vh}</style></head><body>${target.html}</body></html>`,
  );
  await page.screenshot({ path: target.file, omitBackground: false });
  console.log('wrote', target.file.replace(ROOT, ''), `${target.size}x${target.size}`);
}
await browser.close();
