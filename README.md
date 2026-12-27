# Dual Astronomical Clock — Gregorian & Hijri

A multi-platform monorepo pairing the **Gregorian (solar)** calendar with the **Hijri (lunar)** calendar—featuring true **sunset (*Maghrib*) day rollover**, a **Mecca-first propagating sunset wave**, switchable non-standard hour systems, and a **themeable desk clock web UI** in **English, Arabic (RTL), and Indonesian**.

Core astronomy and calendar math live in headless, mirrored **Rust** (`core-rust`) and **TypeScript** (`packages/core-ts`) packages verified against shared JSON test vectors.

---

## Features

- **4 Clock Face Designs**
  - **Dual-Ring Dial:** Fixed 24-hour outer ring (Noon `12` at top, Midnight `00` at bottom) with daylight/night arcs, sunrise (`☀`) and sunset (`☾`) pins, Mecca (`MT`) marker, and a *Maghrib*-anchored inner ring.
  - **Desk Digital:** Bedside/desk calendar cards showing Gregorian and Hijri dates side by side with a live solar day-progress bar.
  - **Horizon Arc:** Sun-path dome tracking solar position from sunrise through noon to *Maghrib*.
  - **Classic Minimal:** Clean analog dial with a live Hijri date window.
- **5 Built-in Color Themes** (persisted via `localStorage`): *Observatory Night*, *Daylight Paper*, *Emerald Mosque*, *Desert Sand*, and *Minimal Ink*.
- **True Sunset Rollover & Mecca-First Wave:** Toggle between **Mecca-First Wave** (clamping eastern cities so no region enters a new Hijri date before Mecca's *Maghrib*) and **Standard Local** rollover.
- **Switchable Hour Systems:** *Standard 24h*, *Sunset-Reset (Al-Sa'ah al-Ghurubiyyah)*, *Seasonal 12h (Al-Sa'at al-Zamaniyyah)*, and *Custom N-Divisions (4–24)*.
- **Tri-Lingual UI & Authentic Hijri Names:** Full **EN | العربية (RTL) | ID** switcher backed by `Intl.DateTimeFormat().formatToParts()` and a pure-JS/Rust Kuwaiti tabular fallback—no Gregorian month leakage.
- **Tabbed Desk Layout:** Clean `Clock` view (with fullscreen toggle & quick theme/design dock), plus dedicated `Settings`, `World & Months`, and `Guide` tabs.

---

## Monorepo Structure

```text
dual-astronomy-clock/
├── core-rust/                  # Headless Rust core (rlib + wasm-bindgen cdylib)
│   ├── Cargo.toml              # Crate: dual-clock-core
│   └── src/
│       ├── lib.rs              # Public API, WASM exports, unit tests
│       ├── solar.rs            # NOAA/Meeus sunrise, sunset, solar noon
│       ├── hijri.rs            # Tabular/Kuwaiti conversion & serial math
│       ├── wave.rs             # Mecca-first sunset wave clamping
│       └── hours.rs            # Sunset-reset, seasonal 12h, custom N-div
│
├── packages/core-ts/           # Headless TypeScript core (ESM, zero WASM needed)
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── solar.ts
│   │   ├── hijri.ts
│   │   ├── wave.ts
│   │   ├── hours.ts
│   │   └── index.ts
│   └── tests/
│       └── vectors.test.ts     # Vitest runner for shared test vectors
│
├── apps/web/                   # Themeable desk clock UI (Vite + TypeScript)
│   ├── index.html              # Slim HTML shell
│   ├── package.json
│   ├── vite.config.ts          # base: './', outputs to apps/web/dist
│   ├── styles/
│   │   └── themes.css          # 5 theme token sets & responsive layout CSS
│   └── src/
│       ├── main.ts             # State, persistence, tabs, tick loop
│       ├── i18n.ts             # EN / AR / ID labels, cities, month names
│       └── renderers/
│           ├── dual-ring.ts    # Concentric 24h + Maghrib dial renderer
│           ├── horizon.ts      # Sun-path dome renderer
│           └── classic.ts      # Minimal analog face renderer
│
├── fixtures/
│   └── test-vectors.json       # Shared cross-language test fixtures
│
├── .github/workflows/
│   └── pages.yml               # CI (cargo test, vitest, builds) + Pages deploy
│
├── index.html                  # Standalone single-file fallback for direct open
├── README.md
└── LICENSE                     # MIT License
```

---

## Local Development

### 1. Run Tests

**Rust core (`core-rust`):**
```bash
cd core-rust
cargo test
```

**TypeScript core (`packages/core-ts`):**
```bash
cd packages/core-ts
npm install
npm test -- --run
npm run build
```

### 2. Run & Build the Web Desk Clock (`apps/web`)
```bash
cd apps/web
npm install
npm run dev      # Local Vite dev server
npm run build    # Production static bundle -> apps/web/dist/
npm run preview  # Preview the built dist/ bundle locally
```

### 3. Optional: Build Rust to WebAssembly
If you have `wasm-pack` installed:
```bash
wasm-pack build core-rust --target web --release
```
This outputs `core-rust/pkg/` with the `.wasm` binary, ES module wrapper, and `.d.ts` TypeScript types.

---

## How the Math Works

1. **Solar Horizon Engine:** Offline NOAA/Meeus approximation computes solar declination, equation of time, solar noon, sunrise, and sunset for any latitude, longitude, and UTC offset (with polar day/night guards).
2. **Wave Lag Formula:** Orders cities westward from Mecca (`21.4225°N, 39.8262°E, UTC+3`):
   ```text
   waveLagHours = ((3 - utcOffset) % 24 + 24) % 24
   ```
3. **Mecca-First Invariant:** Always evaluates Mecca's Hijri serial date first; if a local city's post-sunset Hijri date exceeds Mecca's, it is clamped to Mecca's date until Mecca crosses *Maghrib*.

> **Note:** Calculated Hijri dates are for reference and educational visualization. Official dates for religious observances follow local moon-sighting authorities—use the **-1 / 0 / +1 day** *Isbat* offset in Settings to align with your local announcement.

---

## Automated Deployment (GitHub Actions + Pages)

Pushes to `main` trigger `.github/workflows/pages.yml`, which automatically:
1. Runs `cargo test` in `core-rust/`.
2. Installs, tests (`vitest`), and builds `packages/core-ts/`.
3. Installs and builds `apps/web/` with Vite (`apps/web/dist/`).
4. Deploys `apps/web/dist/` to **GitHub Pages**.

To enable this on a new fork/repo:
1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` and monitor the **Actions** tab.

---

## License

Released under the [MIT License](LICENSE).