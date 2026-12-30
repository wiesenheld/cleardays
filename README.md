# ClearDays

**Every clear hour counts.**

ClearDays is a gentle, private sobriety and habit tracker in the spirit of *I Am Sober* — built as an installable iPhone‑first PWA with a ready‑to‑open native iOS project (Capacitor). Run live timers for as many substances or habits as you like, set a daily pledge, celebrate milestones, keep a record of every fresh start, and reach for a breathing toolkit when an urge hits.

No account. No cloud. No judgement. Just yours.

| Welcome | Today | Counter detail | Journey |
| --- | --- | --- | --- |
| ![Welcome](docs/screenshots/welcome.png) | ![Today](docs/screenshots/home.png) | ![Detail](docs/screenshots/detail.png) | ![Journey](docs/screenshots/journey.png) |

| Onboarding | Urge toolkit | Settings |
| --- | --- | --- |
| ![Choose counters](docs/screenshots/choose.png) | ![Urge toolkit](docs/screenshots/urge.png) | ![Settings](docs/screenshots/settings.png) |

> Screens use the built‑in sample journey so they can be explored before entering real data. Everything in it is fictional.

---

## What it does

### Live, independent clocks
- Track any number of counters at once — each has its own start date and time, icon and optional daily spend and “why”.
- Timers show **days, hours, minutes and seconds**, computed from stored timestamps rather than incrementing counters, so they stay accurate after the phone sleeps or the app is closed.
- 12 built‑in templates (Alcohol, Nicotine, Vaping, Cannabis, Cocaine, Opioids, Benzodiazepines, Gambling, Pornography, Caffeine, Sugar, Social media) plus fully custom counters.

### I Am Sober–style depth
- **Guided onboarding** — choose what you’re leaving behind, set when each clock started, add an optional name.
- **Daily pledge** — “Just for today, I choose clear.” A new promise each day with a streak label, a clear pledged state and a recorded history.
- **13 milestones** — from 24 hours to 10 years, with progress rings, time‑to‑go and a scrollable medal rail on every counter.
- **Next milestone** card with a live percentage ring, and a “Milestone moments” timeline on Journey.
- **Savings estimate** — optional daily spend becomes money kept so far, per counter and combined, in your chosen currency.
- **Reset with grace** — restart a clock and the previous streak is saved as a “fresh chapter” with a dated note, never erased. Your longest streak is always preserved.
- **Urge toolkit** — a guided 4‑in · 4‑hold · 6‑out breathing orb with a 14‑second loop, grounding actions, and your own “why” brought back when you need it most.
- **Your why** — a sentence to return to on hard days, surfaced on the counter page, in the edit form and inside the urge toolkit.
- **Journey** — combined clear days, longest streak, money kept, pledges kept, milestone moments and every past chapter in one calm page.
- **Settings** — name, currency (USD, EUR, GBP, CAD, AUD, INR), **language (English, Deutsch, Français)**, load the sample journey, clear all data, privacy and care notes.
- **Sample journey** — a complete three‑counter demo with past chapters, notes and five days of pledges. Load it from the welcome screen or Settings; start fresh whenever you like.

### Made for a phone
- Mobile‑first layout (centred 480 px column on larger screens) with safe‑area insets for notched iPhones, a standard translucent iOS tab bar, bottom sheets with focus trapping and Escape/backdrop dismissal, tactile press states, and reduced‑motion support.
- Installable PWA: standalone display, own icon, splash colour, offline app shell via Workbox service worker and an auto‑updating cache.
- Typography: native system sans‑serif stack (SF Pro on iPhone) with locally bundled **Inter Variable** as the fallback — no requests to Google Fonts or any third party at runtime.
- Quiet, Apple‑inspired visual language: iOS grouped grey background, white cards with hairline separators, one blue accent (semantic green/red only where meaningful), large‑title headers and the original sunrise `BrandMark`. No assets, names or trademarks from I Am Sober are used.

---

## Quick start (web / PWA)

Requirements: **Node.js 22+** and npm.

```bash
cd cleardays
npm install
npm run dev        # http://localhost:5173
```

Production build and local preview:

```bash
npm run build      # type-check (tsc --noEmit) + Vite build + PWA service worker
npm run preview    # http://localhost:4173
```

### Install it on an iPhone with GitHub Pages

ClearDays ships with a GitHub Actions workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) that builds the app and publishes `dist/` to GitHub Pages on every push to `main`. The base path is detected automatically from the repository name, so no config edits are needed.

1. Create a new **public** repository on GitHub (e.g. `cleardays`) — Pages for private repos requires a paid GitHub plan.
2. Push this project to it:
   ```bash
   cd /home/juliu/cleardays
   git init -b main
   git add .
   git commit -m "ClearDays PWA"
   git remote add origin https://github.com/<your-username>/cleardays.git
   git push -u origin main
   ```
   (Set `git config --global user.name "Your Name"` and `user.email "you@example.com"` first if you never have.)
3. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Wait for the **Deploy to GitHub Pages** workflow under the **Actions** tab to finish (about a minute).
5. On the iPhone, open `https://<your-username>.github.io/cleardays/` in **Safari**.
6. Tap **Share → Add to Home Screen → Add**.
7. Launch ClearDays from the home screen — full‑screen, own icon, works offline.

Notes:
- If the repo is named `<your-username>.github.io`, it is served from the root (`https://<your-username>.github.io/`); any other repo name is served from `/<repo>/`. Both are handled automatically.
- Using a custom domain at the root? Set `BASE_PATH: /` in `.github/workflows/deploy.yml` (the commented line is already there).
- Other HTTPS hosts (Netlify, Vercel, Cloudflare Pages, S3, …) work too — just publish `dist/`. Use GitHub Pages for free, no extra accounts.
- To update the deployed app later, `git add . && git commit -m "…" && git push`; the workflow redeploys automatically.

State is stored only in that browser/app on that phone. If you clear Safari website data or delete the home‑screen app, the data goes with it.

---

## Native iPhone app (Capacitor + Xcode)

A Capacitor iOS project is already generated and synced in [`ios/App`](ios/App):

- Bundle ID `com.cleardays.app`, display name **ClearDays**, marketing version 1.0 (build 1).
- Deployment target iOS 15, Swift Package Manager (no CocoaPods needed).
- Portrait‑only on iPhone, forced light interface style, native app icon (`AppIcon-512@2x.png`, 1024 px, blue sunrise) and launch screen (`Splash.imageset`, system grey with the blue ClearDays sunrise tile).
- Web assets are copied from `dist/` into `ios/App/App/public` by `cap sync`.

Building the native app requires a Mac with Xcode:

```bash
npm install
npm run ios:sync     # npm run build && npx cap sync ios
npm run ios:open     # opens ios/App/App.xcodeproj in Xcode
```

In Xcode:

1. Select the **App** target → **Signing & Capabilities** → choose your Team and, if you like, change the bundle identifier to your own reverse‑domain ID.
2. Pick an iPhone Simulator or a connected iPhone and press **Run**.

If you change web code, run `npm run ios:sync` again before rebuilding. Only the web app was executed and tested in this environment (Linux, no Xcode); the Xcode build itself has not been compiled here.

---

## Privacy & data

- Everything lives in a single `localStorage` key: **`cleardays.state.v1`**.
- No network requests, no analytics, no accounts, no ads, no third‑party scripts at runtime.
- The shape is versioned and defensively normalised on load: corrupt or partially valid JSON falls back gracefully instead of crashing.
- **Sample journey** clocks and notes are generated locally and clearly labelled; “Start my own journey” wipes them in one tap.
- **Clear all data** removes every counter, chapter, note and pledge and returns to the welcome screen.

```ts
type AppState = {
  counters: Counter[];                 // timers, colours, icons, spend, why, past resets
  settings: {
    onboarded: boolean;
    name: string;
    currency: string;                  // ISO 4217 code, e.g. "USD"
    isDemo: boolean;
  };
  pledges: Record<string, string>;     // local date key (YYYY-MM-DD) -> ISO timestamp
};
```

---

## Testing

Automated end‑to‑end smoke test (Playwright, mobile Chromium viewport 390×844 with touch):

```bash
npx playwright install chromium   # one-time browser download
npm run preview                   # terminal 1 — serves the production build on :4173
npm run test:e2e                  # terminal 2 — 31 checks
```

`tests/smoke.mjs` covers:

- manifest, icons, service worker and favicon are served;
- first launch onboarding → pick substances → dates and name → Today;
- timers ticking live and surviving reload;
- daily pledge creation, persistence and reload;
- detail screen values (next milestone, earned milestones, longest streak);
- urge toolkit opening and breathing toggling;
- reset flow saving a chapter with note and restarting the clock, persistence;
- Journey timeline content;
- custom counter validation, spend preview, icon choice, creation;
- edit, delete confirmation and removal;
- settings name/currency updates, sample journey load/reload, “Start my own journey”;
- offline reload with the network disabled (app shell, sample data and bundled fonts served by the service worker);
- empty‑state Today, corrupt storage fallback, zero console/page errors throughout.

Also verified during development:

- `npx tsc --noEmit` and `npm run build` complete cleanly (24 precached files, ~0.9 MB with fonts).
- Responsive check at 320, 360, 390 and 430 px widths across every screen and sheet: no horizontal overflow.
- Long template names (“Benzodiazepines”, “Pornography”) fit or wrap without overlapping controls in tiles and sheets.

Helper scripts:

| Script | What it does |
| --- | --- |
| `scripts/make-icons.mjs` | Renders `public/favicon.svg`, PWA icons, apple‑touch icon, and (when `ios/` exists) the native 1024 app icon and 2732 launch splash from inline SVG using Playwright. |
| `scripts/shots.mjs` | Walks the whole app and writes 21 screenshots (set `BASE_URL`, `SHOT_DIR`). Defaults to the dev server on `:5173`. |
| `scripts/verify-subpath.mjs` | Checks a sub‑path deployment (like GitHub Pages `/cleardays/`): manifest scope, icons, service‑worker scope and offline reload. Set `BASE_URL`, e.g. `http://127.0.0.1:4174/cleardays/`. |

---

## Project structure

```text
cleardays/
├─ .github/workflows/deploy.yml  GitHub Pages build + deploy workflow
├─ index.html                 iOS meta, viewport-fit=cover, theme colour, icons
├─ vite.config.ts             React + vite-plugin-pwa manifest & Workbox config
├─ capacitor.config.json      appId com.cleardays.app, webDir dist
├─ public/                    favicon.svg, apple-touch-icon.png, icons/*.png
├─ src/
│  ├─ App.tsx                 state, routing, all handlers, toasts
│  ├─ main.tsx                entry, font imports, protocol-safe service-worker registration
│  ├─ types.ts                Counter, ResetEntry, Settings, AppState, routes
│  ├─ data/                   12 substance templates, legacy colour keys, 13 milestones
│  ├─ lib/                    time + milestone math, formatting, storage, pledges
│  ├─ hooks/                  useNow (ticking clock), useRoute (hash router)
│  ├─ components/             Brand, CounterCard, CounterForm, PledgeCard, Sheet, TabBar, Toast, Icons
│  ├─ sheets/                 AddCounter, EditCounter, Reset, Urge, Confirm
│  ├─ screens/                Onboarding, Home, Detail, Journey, Settings
│  └─ styles/                 base, home, sheets, detail, journey, settings, onboarding, nav
├─ tests/smoke.mjs            Playwright end‑to‑end checks
├─ scripts/                   icon generator, screenshot walker
├─ ios/                       Capacitor native Xcode project (SPM)
└─ docs/screenshots/          README images
```

### Design tokens

| Token | Value | Use |
| --- | --- | --- |
| Grouped background | `#F2F2F7` | App and sheet background |
| Card surface | `#FFFFFF` | Cards, lists, controls |
| Fill | `rgba(118, 118, 128, 0.12)` | Inputs, icon wells, secondary buttons |
| Separator | `rgba(60, 60, 67, 0.12)` | Hairline dividers and list rules |
| Label | `#1D1D1F` | Primary text and timer digits |
| Secondary label | `#6E6E73` | Supporting copy |
| Tertiary label | `#8E8E93` | Captions, placeholders, inactive tabs |
| Accent | `#007AFF` | Single accent: buttons, active tab, progress, highlights |
| Success | `#34C759` / `#248A3D` | Live dot, pledged state, earned badges |
| Danger | `#FF3B30` / `#D70015` | Reset/delete actions only |

Typography: system sans‑serif stack — `-apple-system` / SF Pro on iPhone, with **Inter Variable** bundled via `@fontsource-variable` for other platforms (weights 100–900, tabular numerals for timers).

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Vite dev server on `:5173` (host enabled for testing on a phone over LAN) |
| `npm run build` | Type‑check and build to `dist/` with the PWA service worker |
| `npm run preview` | Serve `dist/` on `:4173` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:e2e` | Run the Playwright smoke test against `BASE_URL` (default `http://127.0.0.1:4173`) |
| `npm run icons` | Regenerate favicon, PWA icons and iOS icon/splash |
| `npm run screenshots` | Capture the QA screenshot walkthrough |
| `npm run ios:sync` | Build and `cap sync ios` |
| `npm run ios:open` | Open the Xcode workspace |

---

## Limitations & notes

- **Not medical care.** ClearDays is a self‑tracking and encouragement tool. It is not a substitute for professional support or crisis services, and it is not affiliated with or endorsed by I Am Sober. If you are in immediate danger, contact your local emergency services.
- **Single device, local only.** There is no account, cloud sync or backup. Data does not transfer between the PWA and the native app, or between phones.
- **Native iOS build not compiled here.** The Capacitor project, icons and synced web bundle were generated and inspected on Linux; building/running in Xcode and App Store signing must be done on a Mac.
- **PWA install needs HTTPS** (outside localhost) for service worker caching and reliable standalone behaviour on iOS.
- The sample journey is fictional demonstration data generated relative to the current time.

## Credits

- Font: [Inter](https://fonts.google.com/specimen/Inter) fallback via `@fontsource-variable` (SIL Open Font License); native system SF Pro is used on Apple devices.
- Icons: [Lucide](https://lucide.dev) (ISC License) plus the original ClearDays sunrise mark.
- Built with React 19, Vite 8, TypeScript 7, `vite-plugin-pwa` and Capacitor 8.
