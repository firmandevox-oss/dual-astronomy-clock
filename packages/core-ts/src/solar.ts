export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;
export const pad = (n: number): string => String(Math.floor(Math.abs(n))).padStart(2, "0");

export interface SolarTimes {
  polar: "night" | "day" | null;
  noonMin: number;
  sunriseMin: number;
  sunsetMin: number;
}

export interface LocalDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  min: number;
  sec: number;
  weekday: number;
  totalMin: number;
}

export function solarTimesForDay(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  utcOffset: number
): SolarTimes {
  const N = Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86400000);
  const gamma = ((2 * Math.PI) / 365) * (N - 1);
  const eqtime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const latR = lat * DEG;
  const cosH = Math.cos(90.833 * DEG) / (Math.cos(latR) * Math.cos(decl)) - Math.tan(latR) * Math.tan(decl);
  const solarNoonMin = 720 - 4 * lon - eqtime + utcOffset * 60;
  if (cosH > 1) return { polar: "night", noonMin: solarNoonMin, sunriseMin: 360, sunsetMin: 1080 };
  if (cosH < -1) return { polar: "day", noonMin: solarNoonMin, sunriseMin: 0, sunsetMin: 1440 };
  const haDeg = Math.acos(cosH) * RAD;
  return {
    polar: null,
    noonMin: solarNoonMin,
    sunriseMin: solarNoonMin - 4 * haDeg,
    sunsetMin: solarNoonMin + 4 * haDeg,
  };
}

export function getLocalDateParts(ms: number, utcOffset: number): LocalDateParts {
  const d = new Date(ms + utcOffset * 3600000);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    min: d.getUTCMinutes(),
    sec: d.getUTCSeconds(),
    weekday: d.getUTCDay(),
    totalMin: d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60,
  };
}

export function fmtMin(min: number): string {
  const m = ((min % 1440) + 1440) % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(Math.floor(m % 60))}`;
}
