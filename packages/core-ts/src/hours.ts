import { pad, type LocalDateParts, type SolarTimes } from "./solar.js";

export type HourSystem = "standard24" | "sunsetReset" | "seasonal12" | "customDivs";

export interface CustomClockResult {
  text: string;
  sub: string;
}

export function computeCustomClock(
  lp: LocalDateParts,
  st: SolarTimes,
  hourSystem: HourSystem,
  customDivs = 10
): CustomClockResult {
  const nowM = lp.totalMin;
  const rise = st.sunriseMin;
  const set = st.sunsetMin;
  if (hourSystem === "standard24") {
    return { text: `${pad(lp.hour)}:${pad(lp.min)}:${pad(lp.sec)}`, sub: "" };
  }
  if (hourSystem === "sunsetReset") {
    const el = (((nowM - set) % 1440) + 1440) % 1440;
    return { text: `${pad(Math.floor(el / 60))}:${pad(Math.floor(el % 60))}`, sub: "00:00 @ Maghrib" };
  }
  if (hourSystem === "seasonal12") {
    const isDay = nowM >= rise && nowM < set;
    const span = isDay ? set - rise : 1440 - (set - rise);
    const el = isDay ? nowM - rise : (nowM - set + 1440) % 1440;
    const unit = span / 12;
    return {
      text: `${isDay ? "DAY" : "NGT"} ${pad(Math.min(12, Math.floor(el / unit) + 1))}:${pad(Math.floor(((el % unit) / unit) * 60))}`,
      sub: `1 hr = ${unit.toFixed(1)} min`,
    };
  }
  const N = Math.max(4, Math.min(24, customDivs || 10));
  const el = (((nowM - set) % 1440) + 1440) % 1440;
  const sc = (el / 1440) * N;
  return {
    text: `${pad(Math.floor(sc))}.${pad(Math.floor((sc - Math.floor(sc)) * 100))} / ${N}`,
    sub: `1 unit = ${(1440 / N).toFixed(1)} min`,
  };
}
