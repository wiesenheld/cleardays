// Renders ClearDays app icons (favicon + PWA/iOS PNGs) from inline SVG using Playwright Chromium.
// Run: node scripts/make-icons.mjs
import { chromium } from 'playwright';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'public');
const IOS = join(ROOT, 'ios', 'App', 'App', 'Assets.xcassets');
mkdirSync(join(OUT, 'icons'), { recursive: true });

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
  <rect width="40" height="40" rx="11" fill="#1C5543"/>
  <path d="M9 25.5H31" stroke="#F8F2E6" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M12.5 25.5a7.5 7.5 0 0 1 15 0" fill="#E7B45C"/>
  <path d="M20 9.5V13" stroke="#F8F2E6" stroke-width="2" stroke-linecap="round"/>
  <path d="M10.7 13.4L13.2 15.9" stroke="#F8F2E6" stroke-width="2" stroke-linecap="round"/>
  <path d="M29.3 13.4L26.8 15.9" stroke="#F8F2E6" stroke-width="2" stroke-linecap="round"/>
  <path d="M15 30H25" stroke="#E7B45C" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
</svg>
`;

function appIcon({ scale = 1 } = {}) {
  const t = `translate(256 256) scale(${scale}) translate(-256 -256)`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#276C56"/>
      <stop offset="0.52" stop-color="#1A4E3D"/>
      <stop offset="1" stop-color="#0F3529"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#F4CF8A" stop-opacity="0.78"/>
      <stop offset="0.55" stop-color="#E8B660" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#E8B660" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F6D48F"/>
      <stop offset="0.6" stop-color="#E7B45C"/>
      <stop offset="1" stop-color="#D89C42"/>
    </linearGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stop-color="#081F18" stop-opacity="0"/>
      <stop offset="1" stop-color="#081F18" stop-opacity="0.35"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <circle cx="392" cy="96" r="250" fill="url(#glow)"/>
  <circle cx="392" cy="96" r="188" stroke="#F8F2E6" stroke-opacity="0.13" stroke-width="2.5"/>
  <circle cx="392" cy="96" r="258" stroke="#F8F2E6" stroke-opacity="0.07" stroke-width="2.5"/>
  <rect width="512" height="512" fill="url(#vignette)"/>
  <g transform="${t}">
    <path d="M256 136V190" stroke="#F8F2E6" stroke-width="22" stroke-linecap="round"/>
    <path d="M152 176L188 212" stroke="#F8F2E6" stroke-width="22" stroke-linecap="round"/>
    <path d="M360 176L324 212" stroke="#F8F2E6" stroke-width="22" stroke-linecap="round"/>
    <path d="M160 334a96 96 0 0 1 192 0Z" fill="url(#sun)"/>
    <path d="M112 334H400" stroke="#F8F2E6" stroke-width="24" stroke-linecap="round"/>
    <path d="M206 392H306" stroke="#F0C578" stroke-width="18" stroke-linecap="round" opacity="0.82"/>
    <path d="M240 422H272" stroke="#F0C578" stroke-width="12" stroke-linecap="round" opacity="0.5"/>
  </g>
</svg>`;
}

// Launch splash: 2732 square, aspect-filled. Keep the mark inside the central 1200px so it
// survives cropping on tall phones.
function splash() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2732 2732" fill="none">
  <defs>
    <radialGradient id="warm" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#F0CB8C" stop-opacity="0.6"/>
      <stop offset="1" stop-color="#F0CB8C" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cool" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#7FB39F" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#7FB39F" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#286D57"/>
      <stop offset="1" stop-color="#123D30"/>
    </linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F6D48F"/>
      <stop offset="0.6" stop-color="#E7B45C"/>
      <stop offset="1" stop-color="#D89C42"/>
    </linearGradient>
    <radialGradient id="orb" cx="0.32" cy="0.26" r="0.8">
      <stop offset="0" stop-color="#F8E6BF" stop-opacity="0.9"/>
      <stop offset="0.55" stop-color="#E7B45C" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#E7B45C" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="36" stdDeviation="46" flood-color="#173B2E" flood-opacity="0.3"/>
    </filter>
  </defs>
  <rect width="2732" height="2732" fill="#F3EFE5"/>
  <circle cx="2060" cy="560" r="900" fill="url(#warm)"/>
  <circle cx="600" cy="2240" r="980" fill="url(#cool)"/>
  <g filter="url(#soft)">
    <rect x="1076" y="1076" width="580" height="580" rx="168" fill="url(#tile)"/>
  </g>
  <clipPath id="tileClip"><rect x="1076" y="1076" width="580" height="580" rx="168"/></clipPath>
  <g clip-path="url(#tileClip)">
    <circle cx="1560" cy="1140" r="330" fill="url(#orb)"/>
    <circle cx="1560" cy="1140" r="252" stroke="#F8F2E6" stroke-opacity="0.14" stroke-width="3"/>
    <circle cx="1560" cy="1140" r="340" stroke="#F8F2E6" stroke-opacity="0.07" stroke-width="3"/>
  </g>
  <g transform="translate(1366 1366) scale(14.6) translate(-20 -20)">
    <path d="M9 25.5H31" stroke="#F8F2E6" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M12.5 25.5a7.5 7.5 0 0 1 15 0" fill="url(#sun)"/>
    <path d="M20 9.5V13" stroke="#F8F2E6" stroke-width="2" stroke-linecap="round"/>
    <path d="M10.7 13.4L13.2 15.9" stroke="#F8F2E6" stroke-width="2" stroke-linecap="round"/>
    <path d="M29.3 13.4L26.8 15.9" stroke="#F8F2E6" stroke-width="2" stroke-linecap="round"/>
    <path d="M15 30H25" stroke="#E7B45C" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
  </g>
</svg>`;
}

writeFileSync(join(OUT, 'favicon.svg'), favicon);

const targets = [
  { file: join(OUT, 'icons/icon-192.png'), size: 192, html: appIcon() },
  { file: join(OUT, 'icons/icon-512.png'), size: 512, html: appIcon() },
  // Maskable: same art, pulled in slightly so launchers can crop freely.
  { file: join(OUT, 'icons/icon-maskable-512.png'), size: 512, html: appIcon({ scale: 0.9 }) },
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
    `<!doctype html><html><head><style>html,body{margin:0;padding:0;overflow:hidden;background:#F3EFE5}svg{display:block;width:100vw;height:100vh}</style></head><body>${target.html}</body></html>`,
  );
  await page.screenshot({ path: target.file, omitBackground: false });
  console.log('wrote', target.file.replace(ROOT, ''), `${target.size}x${target.size}`);
}
await browser.close();
