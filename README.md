# Dual Astronomical Clock — Gregorian & Hijri

A zero-dependency, single-file interactive web app that pairs the **Gregorian (solar)** calendar with the **Hijri (lunar)** calendar—featuring true **sunset (*Maghrib*) day rollover**, a **Mecca-first propagating sunset wave**, switchable non-standard hour systems, and a **tri-lingual UI** (English, Arabic RTL, and Indonesian).

Built to run completely offline in any modern browser and ready for free hosting on **GitHub Pages**.

---

## Features

- **Concentric Dual-Ring Dial (HTML5 Canvas)**
  - Outer fixed 24-hour ring (Noon `12` at top, Midnight `00` at bottom) with live daylight and night arcs, sunrise (`☀`) and sunset (`☾`) pins, and a live **Mecca (`MT`)** reference marker.
  - Inner dynamic ring anchored directly to the local *Maghrib* (sunset) angle.
- **True Sunset Rollover (No Midnight Trap)**
  - Standard OS/browser calendars flip the Hijri date at `00:00` midnight. This clock flips the Hijri date and weekday at **local sunset (*Maghrib*)**, matching Islamic calendar convention.
- **Mecca-First Propagating Sunset Wave**
  - Toggle between **Mecca-First Wave** and **Standard Local** modes.
  - In **Mecca-First** mode, Mecca (`21.4225°N, 39.8262°E, UTC+3`) always enters a new Hijri day first. Cities east of Mecca are held on the previous Hijri day until Mecca reaches *Maghrib*, guaranteeing no region ever displays a date earlier than Mecca.
  - Includes a live **World Wave Strip** sorted `0h → 23h` after Mecca with status badges: *Leading (Mecca)*, *Synced*, *Trailing*, and *Held by Mecca*.
- **Switchable Hour Systems**
  - **Standard 24h:** Familiar civil clock (`00:00–23:59`).
  - **Sunset-Reset (*Al-Sa'ah al-Ghurubiyyah*):** Standard 60-minute hours where `00:00` resets at local *Maghrib*.
  - **Seasonal 12h (*Al-Sa'at al-Zamaniyyah*):** Classical unequal hours dividing daylight and night separately into 12 equal parts (shows live minutes-per-hour length).
  - **Custom N-Divisions:** Splits the full sunset-to-sunset lunar day into `N` equal units (`4–24`).
- **Authentic Hijri Month Names & Tri-Lingual UI**
  - Full **EN | العربية (RTL) | ID** switcher.
  - Extracts numeric Hijri `day/month/year` via `Intl.DateTimeFormat().formatToParts()` backed by a pure-JS Kuwaiti/Tabular calendar fallback so Gregorian month names never leak into the Hijri display.
  - Live 12-month Hijri reference strip highlighting the active lunar month.
- **Observatory Controls**
  - Time-of-day scrubber, date picker, playback controls (`1×`, `60×`, `600×`, `1h/s`), and one-tap **Quick Solar Jumps** (*Sunrise*, *Noon*, *-5m Sunset*, *+5m Sunset*, *Midnight*).
  - 8 built-in city presets plus custom `Latitude / Longitude / UTC Offset` inputs.
  - Calendar profile selector (**Umm al-Qura**, **Tabular / Civil**, **Tabular Astronomical**) and manual **`-1 / 0 / +1` day** *isbat* / moon-sighting override.
  - **Dark / Light** theme toggle.

---

## How the Math Works

1. **Solar Horizon Engine:** Uses an inline NOAA/Meeus approximation to compute solar declination, equation of time, solar noon, sunrise, and sunset offline for any latitude, longitude, and UTC offset (with polar day/night guards).
2. **Wave Lag Formula:** Orders cities westward from Mecca using:
   ```text
   waveLagHours = ((3 - utcOffset) % 24 + 24) % 24
   ```
3. **Mecca-First Invariant:** Always evaluates Mecca's Hijri serial date first; if a local city's post-sunset Hijri date exceeds Mecca's, it is clamped to Mecca's date until Mecca crosses *Maghrib*.

> **Note:** Calculated Hijri dates are for reference and educational visualization. Official dates for religious observances (such as Ramadan and Eid) follow local moon-sighting authorities or national religious bodies—use the built-in **-1 / 0 / +1 day** offset toggle to align with your local announcement.

---

## Quick Start (Local)

No build step, Node.js, or package manager required.

```bash
git clone [https://github.com/](https://github.com/)<your-username>/dual-astronomical-clock.git
cd dual-astronomical-clock
```

Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).

---

## Deploy to GitHub Pages

1. Push `index.html` and `README.md` to the `main` branch of your public repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Your live clock will be available at:
   `https://<your-username>.github.io/dual-astronomical-clock/`

---

## Project Structure

```text
dual-astronomical-clock/
├── index.html   # Self-contained HTML, CSS, solar engine, Hijri logic & Canvas UI
├── README.md    # Documentation
└── LICENSE      # MIT License
```

---

## License

Released under the [MIT License](LICENSE). Contributions, additional city presets, translations, and crescent-visibility (*hilal*) rule extensions are welcome.