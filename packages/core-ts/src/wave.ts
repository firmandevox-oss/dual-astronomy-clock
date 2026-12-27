import { getLocalDateParts, solarTimesForDay, type LocalDateParts, type SolarTimes } from "./solar.js";
import { hijriSerial, toHijriNumeric, type HijriDate } from "./hijri.js";

export const MECCA = { id: "mecca", lat: 21.4225, lon: 39.8262, utc: 3 } as const;

export type WaveMode = "mecca" | "local";

export interface LocationHijri extends HijriDate {
  serial: number;
  afterSunset: boolean;
  weekday: number;
  solar: SolarTimes;
  localParts: LocalDateParts;
}

export interface EffectiveHijriResult {
  meccaH: LocationHijri;
  localH: LocationHijri;
  isHeld: boolean;
  effH: LocationHijri;
}

export function getLocationHijri(
  ms: number,
  lat: number,
  lon: number,
  utcOffset: number,
  profile: string,
  dayOffset: number
): LocationHijri {
  const lp = getLocalDateParts(ms, utcOffset);
  const st = solarTimesForDay(lp.year, lp.month, lp.day, lat, lon, utcOffset);
  const afterSunset = lp.totalMin >= st.sunsetMin;
  const shifted = new Date(Date.UTC(lp.year, lp.month - 1, lp.day + (afterSunset ? 1 : 0) + dayOffset));
  const h = toHijriNumeric(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, shifted.getUTCDate(), profile);
  return {
    ...h,
    serial: hijriSerial(h),
    afterSunset,
    weekday: (lp.weekday + (afterSunset ? 1 : 0)) % 7,
    solar: st,
    localParts: lp,
  };
}

export function resolveWaveHijri(
  ms: number,
  lat: number,
  lon: number,
  utcOffset: number,
  profile: string,
  dayOffset: number,
  waveMode: WaveMode
): EffectiveHijriResult {
  const meccaH = getLocationHijri(ms, MECCA.lat, MECCA.lon, MECCA.utc, profile, dayOffset);
  const localH = getLocationHijri(ms, lat, lon, utcOffset, profile, dayOffset);
  const isHeld = waveMode === "mecca" && localH.serial > meccaH.serial;
  const effH = isHeld
    ? { ...meccaH, afterSunset: localH.afterSunset, solar: localH.solar, localParts: localH.localParts }
    : localH;
  return { meccaH, localH, isHeld, effH };
}
