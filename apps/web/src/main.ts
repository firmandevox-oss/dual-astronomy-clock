import {
  computeCustomClock,
  fmtMin,
  getLocalDateParts,
  pad,
  resolveWaveHijri,
  solarTimesForDay,
  type HourSystem,
} from "../../../packages/core-ts/src/index.js";
import { CITIES, GREG_MONTHS, HIJRI_MONTHS, I18N, WEEKDAYS, type Lang } from "./i18n.js";
import { drawClassic } from "./renderers/classic.js";
import { drawDualRing, type ThemeColors } from "./renderers/dual-ring.js";
import { drawHorizon } from "./renderers/horizon.js";

const DEFAULT_STATE = {
  lang: "en" as Lang,
  theme: "observatory",
  backdropStyle: "sky" as "sky" | "geometric" | "solid",
  fontStyle: "modern" as "modern" | "horology" | "mono" | "playful",
  ambientMode: false,
  design: "dual",
  waveMode: "mecca" as "mecca" | "local",
  hourSystem: "standard24",
  primaryClock: "gregorian" as "gregorian" | "hijri",
  customDivs: 10,
  calProfile: "islamic-umalqura",
  offset: 0,
  cityId: "jakarta",
  lat: -6.2088,
  lon: 106.8456,
  utc: 7,
};

let saved: Partial<typeof DEFAULT_STATE> = {};
try {
  saved = JSON.parse(localStorage.getItem("dualClockPrefs") || "{}");
} catch (_) {}

const state = {
  ...DEFAULT_STATE,
  ...saved,
  nowMs: Date.now(),
  isLive: true,
  playing: false,
  lastHijriSerial: null as number | null,
  activeTab: "clock",
};

function savePrefs() {
  const { nowMs: _n, isLive: _l2, playing: _p, lastHijriSerial: _l, activeTab: _a, ...prefs } = state;
  try {
    localStorage.setItem("dualClockPrefs", JSON.stringify(prefs));
  } catch (_) {}
}

function getThemeColors(): ThemeColors {
  const cs = getComputedStyle(document.documentElement);
  return {
    text: cs.getPropertyValue("--text").trim(),
    muted: cs.getPropertyValue("--muted").trim(),
    border: cs.getPropertyValue("--border").trim(),
    solar: cs.getPropertyValue("--solar").trim(),
    lunar: cs.getPropertyValue("--lunar").trim(),
    mecca: cs.getPropertyValue("--mecca").trim(),
    surf2: cs.getPropertyValue("--surface-2").trim(),
  };
}

function applyTranslations() {
  const t = I18N[state.lang];
  document.getElementById("appRoot")!.dir = state.lang === "ar" ? "rtl" : "ltr";
  document.getElementById("tTitle")!.textContent = t.title;
  document.getElementById("tabClock")!.textContent = t.tabClock;
  document.getElementById("tabSettings")!.textContent = t.tabSettings;
  document.getElementById("tabWorld")!.textContent = t.tabWorld;
  document.getElementById("tabGuide")!.textContent = t.tabGuide;
  document.getElementById("digSolarLabel")!.textContent = t.solarBadge;
  document.getElementById("digLunarLabel")!.textContent = t.lunarBadge;
  document.getElementById("lblGregCard")!.textContent = t.solarBadge;
  document.getElementById("lblHijriCard")!.textContent = t.lunarBadge;
  document.getElementById("lblSolarInfo")!.textContent = t.solarInfo;
  document.getElementById("dBtnDual")!.textContent = t.dDual;
  document.getElementById("dBtnDig")!.textContent = t.dDig;
  document.getElementById("dBtnHor")!.textContent = t.dHor;
  document.getElementById("dBtnCls")!.textContent = t.dCls;
  document.getElementById("btnQuickNow")!.textContent = t.now;
  document.getElementById("btnNow")!.textContent = t.now;
  document.getElementById("btnPlay")!.textContent = state.playing ? t.pause : t.play;
  document.getElementById("btnOpenSettings")!.textContent = t.customize;
  document.getElementById("btnWaveMecca")!.textContent = t.waveMecca;
  document.getElementById("btnWaveLocal")!.textContent = t.waveLocal;
  document.getElementById("jSunrise")!.textContent = t.sunrise;
  document.getElementById("jNoon")!.textContent = t.noon;
  document.getElementById("jPreSunset")!.textContent = t.preSunset;
  document.getElementById("jPostSunset")!.textContent = t.postSunset;
  document.getElementById("jMidnight")!.textContent = t.midnight;
  document.getElementById("tWaveStripTitle")!.textContent = t.waveStripTitle;
  document.getElementById("tMonthsTitle")!.textContent = t.monthsTitle;
  document.getElementById("tGuideTitle")!.textContent = t.guideTitle;
  document.getElementById("g1h")!.textContent = t.g1h;
  document.getElementById("g1p")!.textContent = t.g1p;
  document.getElementById("g2h")!.textContent = t.g2h;
  document.getElementById("g2p")!.textContent = t.g2p;
  document.getElementById("g3h")!.textContent = t.g3h;
  document.getElementById("g3p")!.textContent = t.g3p;
  document.getElementById("g4h")!.textContent = t.g4h;
  document.getElementById("g4p")!.textContent = t.g4p;
  document.getElementById("hourSysDesc")!.textContent = t.sysDesc[state.hourSystem as keyof typeof t.sysDesc];

  const sel = document.getElementById("citySelect") as HTMLSelectElement;
  sel.innerHTML = CITIES.map((c) => `<option value="${c.id}">${c.name[state.lang]}</option>`).join("");
  sel.value = state.cityId;
}

function syncControlsUI() {
  document.documentElement.setAttribute("data-theme", state.theme);
  document.documentElement.setAttribute("data-backdrop", state.backdropStyle);
  document.documentElement.setAttribute("data-font", state.fontStyle);
  document.querySelectorAll<HTMLElement>("[data-theme-pick]").forEach((el) =>
    el.classList.toggle("active", el.dataset.themePick === state.theme)
  );
  document.querySelectorAll<HTMLElement>("[data-backdrop-pick]").forEach((el) =>
    el.classList.toggle("active", el.dataset.backdropPick === state.backdropStyle)
  );
  document.querySelectorAll<HTMLElement>("[data-font-pick]").forEach((el) =>
    el.classList.toggle("active", el.dataset.fontPick === state.fontStyle)
  );
  const ambBtn = document.getElementById("btnAmbientToggle");
  if (ambBtn) ambBtn.textContent = state.ambientMode ? "On" : "Off";
  document.getElementById("btnAmbientQuick")?.classList.toggle("active", state.ambientMode);
  document.querySelectorAll<HTMLElement>("[data-design]").forEach((el) =>
    el.classList.toggle("active", el.dataset.design === state.design)
  );
  document.querySelectorAll<HTMLElement>("[data-lang]").forEach((el) =>
    el.classList.toggle("active", el.dataset.lang === state.lang)
  );
  document.querySelectorAll<HTMLElement>("[data-wave]").forEach((el) =>
    el.classList.toggle("active", el.dataset.wave === state.waveMode)
  );
  document.querySelectorAll<HTMLElement>("[data-offset]").forEach((el) =>
    el.classList.toggle("active", parseInt(el.dataset.offset || "0", 10) === state.offset)
  );
  (document.getElementById("hourSystem") as HTMLSelectElement).value = state.hourSystem;
  document.getElementById("divWrap")!.style.display = state.hourSystem === "customN" ? "inline-flex" : "none";
  (document.getElementById("customDivs") as HTMLInputElement).value = String(state.customDivs);
  (document.getElementById("calProfile") as HTMLSelectElement).value = state.calProfile;
  (document.getElementById("latInput") as HTMLInputElement).value = String(state.lat);
  (document.getElementById("lonInput") as HTMLInputElement).value = String(state.lon);
  (document.getElementById("tzInput") as HTMLInputElement).value = String(state.utc);

  const isDig = state.design === "digital";
  document.getElementById("canvasWrap")!.style.display = isDig ? "none" : "flex";
  document.getElementById("digitalFace")!.classList.toggle("active", isDig);
  const canvas = document.getElementById("clockCanvas") as HTMLCanvasElement;
  if (state.design === "horizon") {
    canvas.classList.add("wide");
    canvas.width = 960;
    canvas.height = 540;
  } else {
    canvas.classList.remove("wide");
    canvas.width = 880;
    canvas.height = 880;
  }
}

function render() {
  const t = I18N[state.lang];
  const { meccaH, localH, isHeld, effH } = resolveWaveHijri(
    state.nowMs,
    state.lat,
    state.lon,
    state.utc,
    state.calProfile,
    state.offset,
    state.waveMode
  );
  const lp = localH.localParts;
  const st = localH.solar;
  const meccaLp = meccaH.localParts;
  const cityObj = CITIES.find((c) => c.id === state.cityId);
  const cityLabel = cityObj ? cityObj.name[state.lang] : `${state.lat.toFixed(2)}, ${state.lon.toFixed(2)}`;

  document.getElementById("tCityBadge")!.textContent = `${cityLabel} · MT ${pad(meccaLp.hour)}:${pad(meccaLp.min)}`;
  document.getElementById("badgeCity")!.textContent = cityLabel;
  document.getElementById("badgeMecca")!.textContent = `MT ${pad(meccaLp.hour)}:${pad(meccaLp.min)}`;

  const statusEl = document.getElementById("badgeStatus")!;
  const bannerEl = document.getElementById("rolloverBanner")!;
  if (isHeld) {
    statusEl.className = "badge warn";
    statusEl.textContent = t.stHeld;
    bannerEl.className = "rollover-banner held";
    bannerEl.textContent = t.noteHeld;
  } else if (localH.afterSunset) {
    statusEl.className = "badge lunar";
    statusEl.textContent = t.stAfter;
    bannerEl.className = "rollover-banner";
    bannerEl.textContent = t.noteAfter;
  } else {
    statusEl.className = "badge ok";
    statusEl.textContent = t.stBefore;
    bannerEl.className = "rollover-banner";
    bannerEl.textContent = t.noteBefore;
  }

  const mappedHourSys: HourSystem = state.hourSystem === "customN" ? "customDivs" : (state.hourSystem as HourSystem);
  const cc = computeCustomClock(lp, st, mappedHourSys, state.customDivs);
  document.getElementById("cardGregDate")!.textContent = `${WEEKDAYS[state.lang][lp.weekday]}, ${lp.day} ${GREG_MONTHS[state.lang][lp.month - 1]} ${lp.year}`;
  document.getElementById("cardGregTime")!.textContent = `${pad(lp.hour)}:${pad(lp.min)}:${pad(lp.sec)}`;
  document.getElementById("cardHijriDate")!.textContent = `${WEEKDAYS[state.lang][effH.weekday]}, ${effH.day} ${HIJRI_MONTHS[state.lang][effH.month - 1]} ${effH.year} H`;
  document.getElementById("cardCustomTime")!.textContent = cc.sub ? `${cc.text} (${cc.sub})` : cc.text;
  document.getElementById("cardSolarTimes")!.textContent = `☀ ${fmtMin(st.sunriseMin)}  ·  ☾ ${fmtMin(st.sunsetMin)}`;
  document.getElementById("cardDaylight")!.textContent = `${((st.sunsetMin - st.sunriseMin) / 60).toFixed(1)}h`;

  const civilTime = `${pad(lp.hour)}:${pad(lp.min)}:${pad(lp.sec)}`;
  const swapToHijri = state.primaryClock === "hijri" && state.hourSystem !== "standard24";
  document.getElementById("digTime")!.textContent = swapToHijri ? cc.text : civilTime;
  const digSub = document.getElementById("digCustom")!;
  if (state.hourSystem !== "standard24") {
    digSub.style.display = "inline-block";
    digSub.textContent = swapToHijri
      ? `⇅ ${civilTime} · Gregorian · Civil`
      : `⇅ ${cc.text} ${cc.sub ? "· " + cc.sub : ""}`;
  } else {
    digSub.style.display = "none";
  }
  const calPages = document.querySelectorAll<HTMLElement>(".cal-pages .cal-page");
  const swapBtn = document.getElementById("btnSwapPrimary") as HTMLButtonElement;
  swapBtn.disabled = state.hourSystem === "standard24";
  swapBtn.style.opacity = state.hourSystem === "standard24" ? "0.45" : "1";

  const footerCards = document.querySelectorAll<HTMLElement>(".desk-footer-cards .mini-stat");
  if (footerCards.length >= 2) {
    footerCards[0].style.order = swapToHijri ? "2" : "1";
    footerCards[1].style.order = swapToHijri ? "1" : "2";
    if (footerCards[2]) footerCards[2].style.order = "3";
  }
  document.getElementById("digGregDay")!.textContent = String(lp.day);
  document.getElementById("digGregMY")!.textContent = `${GREG_MONTHS[state.lang][lp.month - 1]} ${lp.year}`;
  document.getElementById("digGregWk")!.textContent = WEEKDAYS[state.lang][lp.weekday];
  document.getElementById("digHijriDay")!.textContent = String(effH.day);
  document.getElementById("digHijriMY")!.textContent = `${HIJRI_MONTHS[state.lang][effH.month - 1]} ${effH.year} H`;
  document.getElementById("digHijriWk")!.textContent = WEEKDAYS[state.lang][effH.weekday];
  const dayPct = Math.max(0, Math.min(100, ((lp.totalMin - st.sunriseMin) / Math.max(1, st.sunsetMin - st.sunriseMin)) * 100));
  document.getElementById("dayProgressFill")!.style.width = `${dayPct}%`;
  document.getElementById("progRise")!.textContent = `☀ ${fmtMin(st.sunriseMin)}`;
  document.getElementById("progNoon")!.textContent = `${t.noon} ${fmtMin(st.noonMin)}`;
  document.getElementById("progSet")!.textContent = `☾ ${fmtMin(st.sunsetMin)}`;

  if (state.backdropStyle === "sky") {
    const nowM = lp.totalMin;
    const isDawn = Math.abs(nowM - st.sunriseMin) < 45;
    const isDusk = Math.abs(nowM - st.sunsetMin) < 45;
    const isDay = nowM > st.sunriseMin + 45 && nowM < st.sunsetMin - 45;
    const skyBg = isDawn || isDusk
      ? "linear-gradient(160deg, #1e1b4b 0%, #9d174d 45%, #f59e0b 100%)"
      : isDay
      ? "linear-gradient(160deg, #0284c7 0%, #38bdf8 55%, #bae6fd 100%)"
      : "linear-gradient(160deg, #050816 0%, #0f172a 55%, #1e1b4b 100%)";
    document.documentElement.style.setProperty("--sky-bg", skyBg);
  }

  if (state.design !== "digital") {
    const canvas = document.getElementById("clockCanvas") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const colors = getThemeColors();
    const customText = state.hourSystem !== "standard24" ? cc.text : "";
    const isCartoon = state.theme === "cartoon";
    if (state.design === "dual") drawDualRing(ctx, canvas.width, canvas.height, lp, st, meccaLp, colors, state.hourSystem, state.customDivs, state.primaryClock, effH.day, isCartoon);
    else if (state.design === "horizon") drawHorizon(ctx, canvas.width, canvas.height, lp, st, effH, colors, state.lang, state.primaryClock, customText, isCartoon);
    else drawClassic(ctx, canvas.width, canvas.height, lp, st, effH, colors, state.lang, state.primaryClock, customText, isCartoon);
  }

  if (state.lastHijriSerial !== null && state.lastHijriSerial !== effH.serial) {
    const stg = document.getElementById("deskStage")!;
    stg.classList.remove("pulse");
    void stg.offsetWidth;
    stg.classList.add("pulse");
  }
  state.lastHijriSerial = effH.serial;

  (document.getElementById("timeSlider") as HTMLInputElement).value = String(Math.floor(lp.totalMin));
  document.getElementById("scrubReadout")!.textContent = fmtMin(lp.totalMin);
  (document.getElementById("datePicker") as HTMLInputElement).value = `${lp.year}-${pad(lp.month)}-${pad(lp.day)}`;

  document.getElementById("meccaNowBadge")!.textContent = `Mecca: ${meccaH.day} ${HIJRI_MONTHS[state.lang][meccaH.month - 1]} ${meccaH.year} H`;
  const sorted = [...CITIES].sort((a, b) => (((3 - a.utc) % 24) + 24) % 24 - ((((3 - b.utc) % 24) + 24) % 24));
  document.getElementById("waveStrip")!.innerHTML = sorted
    .map((c) => {
      const cWave = resolveWaveHijri(state.nowMs, c.lat, c.lon, c.utc, state.calProfile, state.offset, state.waveMode);
      const ch = cWave.localH;
      const cHeld = cWave.isHeld;
      const ceff = cWave.effH;
      const lag = (((3 - c.utc) % 24) + 24) % 24;
      const tag = c.id === "mecca" ? t.stLeading : cHeld ? t.stTrailing : t.stSynced;
      const cls = ["chip", c.id === state.cityId ? "selected" : "", cHeld ? "held" : "", c.id === "mecca" ? "mecca-city" : ""].join(" ");
      return `<button class="${cls}" data-pick="${c.id}">
          <strong>${c.name[state.lang]}</strong>
          <small>+${lag}h · ${pad(ch.localParts.hour)}:${pad(ch.localParts.min)}</small>
          <span>${ceff.day} ${HIJRI_MONTHS[state.lang][ceff.month - 1]} · <em>${tag}</em></span>
        </button>`;
    })
    .join("");
  document.querySelectorAll<HTMLElement>("[data-pick]").forEach((btn) => (btn.onclick = () => selectCity(btn.dataset.pick!)));

  document.getElementById("activeMonthBadge")!.textContent = `${effH.month}. ${HIJRI_MONTHS[state.lang][effH.month - 1]}`;
  document.getElementById("monthsStrip")!.innerHTML = HIJRI_MONTHS[state.lang]
    .map((m, i) => `<div class="month-pill ${i + 1 === effH.month ? "active" : ""}">${i + 1}. ${m}</div>`)
    .join("");
}

function switchTab(tab: string) {
  state.activeTab = tab;
  document.querySelectorAll<HTMLElement>("[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  document.getElementById(`view-${tab}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function selectCity(id: string) {
  const c = CITIES.find((x) => x.id === id);
  if (!c) return;
  state.cityId = c.id;
  state.lat = c.lat;
  state.lon = c.lon;
  state.utc = c.utc;
  savePrefs();
  syncControlsUI();
  render();
}

function setLocalMinutes(totalMin: number) {
  const lp = getLocalDateParts(state.nowMs, state.utc);
  state.nowMs =
    Date.UTC(lp.year, lp.month - 1, lp.day, Math.floor(totalMin / 60), Math.floor(totalMin % 60), 0) - state.utc * 3600000;
  render();
}

document.querySelectorAll<HTMLElement>("[data-tab]").forEach((b) => (b.onclick = () => switchTab(b.dataset.tab!)));
document.getElementById("btnOpenSettings")!.onclick = () => switchTab("settings");

document.querySelectorAll<HTMLElement>("[data-theme-pick]").forEach(
  (el) =>
    (el.onclick = () => {
      state.theme = el.dataset.themePick!;
      savePrefs();
      syncControlsUI();
      render();
    })
);
document.querySelectorAll<HTMLElement>("[data-backdrop-pick]").forEach(
  (el) =>
    (el.onclick = () => {
      state.backdropStyle = el.dataset.backdropPick as "sky" | "geometric" | "solid";
      savePrefs();
      syncControlsUI();
      render();
    })
);
document.querySelectorAll<HTMLElement>("[data-font-pick]").forEach(
  (el) =>
    (el.onclick = () => {
      state.fontStyle = el.dataset.fontPick as "modern" | "horology" | "mono" | "playful";
      savePrefs();
      syncControlsUI();
    })
);

let ambientTimer: number | undefined;
const resetAmbientTimer = () => {
  document.getElementById("appRoot")?.classList.remove("ambient-hidden");
  if (ambientTimer) window.clearTimeout(ambientTimer);
  if (state.ambientMode) {
    ambientTimer = window.setTimeout(() => {
      document.getElementById("appRoot")?.classList.add("ambient-hidden");
    }, 5000);
  }
};
const toggleAmbient = () => {
  state.ambientMode = !state.ambientMode;
  savePrefs();
  syncControlsUI();
  resetAmbientTimer();
};
document.getElementById("btnAmbientToggle")!.onclick = toggleAmbient;
document.getElementById("btnAmbientQuick")!.onclick = toggleAmbient;
["pointermove", "pointerdown", "keydown"].forEach((ev) =>
  window.addEventListener(ev, resetAmbientTimer, { passive: true })
);
document.querySelectorAll<HTMLElement>("[data-design]").forEach(
  (el) =>
    (el.onclick = () => {
      state.design = el.dataset.design!;
      savePrefs();
      syncControlsUI();
      render();
    })
);
document.querySelectorAll<HTMLElement>("[data-lang]").forEach(
  (el) =>
    (el.onclick = () => {
      state.lang = el.dataset.lang as Lang;
      savePrefs();
      applyTranslations();
      syncControlsUI();
      render();
    })
);
document.querySelectorAll<HTMLElement>("[data-wave]").forEach(
  (el) =>
    (el.onclick = () => {
      state.waveMode = el.dataset.wave as "mecca" | "local";
      savePrefs();
      syncControlsUI();
      render();
    })
);
document.querySelectorAll<HTMLElement>("[data-offset]").forEach(
  (el) =>
    (el.onclick = () => {
      state.offset = parseInt(el.dataset.offset!, 10);
      savePrefs();
      syncControlsUI();
      render();
    })
);

(document.getElementById("hourSystem") as HTMLSelectElement).onchange = (e) => {
  state.hourSystem = (e.target as HTMLSelectElement).value;
  savePrefs();
  applyTranslations();
  syncControlsUI();
  render();
};
(document.getElementById("customDivs") as HTMLInputElement).oninput = (e) => {
  state.customDivs = parseInt((e.target as HTMLInputElement).value, 10) || 10;
  savePrefs();
  render();
};
(document.getElementById("calProfile") as HTMLSelectElement).onchange = (e) => {
  state.calProfile = (e.target as HTMLSelectElement).value;
  savePrefs();
  render();
};
(document.getElementById("citySelect") as HTMLSelectElement).onchange = (e) =>
  selectCity((e.target as HTMLSelectElement).value);

["latInput", "lonInput", "tzInput"].forEach((id) => {
  (document.getElementById(id) as HTMLInputElement).onchange = () => {
    state.lat = parseFloat((document.getElementById("latInput") as HTMLInputElement).value) || 0;
    state.lon = parseFloat((document.getElementById("lonInput") as HTMLInputElement).value) || 0;
    state.utc = parseFloat((document.getElementById("tzInput") as HTMLInputElement).value) || 0;
    savePrefs();
    render();
  };
});

const resetNow = () => {
  state.isLive = true;
  state.playing = false;
  state.nowMs = Date.now();
  applyTranslations();
  render();
};
document.getElementById("btnNow")!.onclick = resetNow;
document.getElementById("btnQuickNow")!.onclick = resetNow;
document.getElementById("btnPlay")!.onclick = () => {
  state.isLive = false;
  state.playing = !state.playing;
  applyTranslations();
};
(document.getElementById("timeSlider") as HTMLInputElement).oninput = (e) => {
  state.isLive = false;
  state.playing = false;
  applyTranslations();
  setLocalMinutes(parseInt((e.target as HTMLInputElement).value, 10));
};
(document.getElementById("datePicker") as HTMLInputElement).onchange = (e) => {
  const val = (e.target as HTMLInputElement).value;
  if (!val) return;
  state.isLive = false;
  const [y, m, d] = val.split("-").map(Number);
  const lp = getLocalDateParts(state.nowMs, state.utc);
  state.nowMs = Date.UTC(y, m - 1, d, lp.hour, lp.min, lp.sec) - state.utc * 3600000;
  render();
};
document.querySelectorAll<HTMLElement>("[data-jump]").forEach(
  (b) =>
    (b.onclick = () => {
      const lp = getLocalDateParts(state.nowMs, state.utc);
      const st = solarTimesForDay(lp.year, lp.month, lp.day, state.lat, state.lon, state.utc);
      const map: Record<string, number> = {
        sunrise: st.sunriseMin,
        noon: st.noonMin,
        preSunset: st.sunsetMin - 5,
        postSunset: st.sunsetMin + 5,
        midnight: 0,
      };
      state.isLive = false;
      state.playing = false;
      applyTranslations();
      setLocalMinutes(map[b.dataset.jump!]);
    })
);

document.getElementById("btnFullscreen")!.onclick = () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
};

const togglePrimaryClock = () => {
  state.primaryClock = state.primaryClock === "gregorian" ? "hijri" : "gregorian";
  savePrefs();
  render();
};

document.getElementById("digCustom")!.onclick = togglePrimaryClock;
document.getElementById("btnSwapPrimary")!.onclick = togglePrimaryClock;

applyTranslations();
syncControlsUI();
render();

const syncOnWake = () => {
  if (state.isLive && !document.hidden) {
    state.nowMs = Date.now();
    render();
  }
};
document.addEventListener("visibilitychange", syncOnWake);
window.addEventListener("focus", syncOnWake);
window.addEventListener("pageshow", syncOnWake);

setInterval(() => {
  if (state.playing) {
    state.nowMs += (parseInt((document.getElementById("speedSelect") as HTMLSelectElement).value, 10) || 1) * 250;
    render();
  } else if (state.isLive) {
    state.nowMs = Date.now();
    render();
  }
}, 250);
