export interface HijriDate {
  year: number;
  month: number;
  day: number;
}

export function gregorianToHijriTabular(y: number, m: number, d: number): HijriDate {
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
  const l0 = Math.floor(jd - 1948439.5) + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  const l1 = l0 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l1) / 5316) * Math.floor((50 * l1) / 17719) +
    Math.floor(l1 / 5670) * Math.floor((43 * l1) / 15238);
  const l2 =
    l1 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l2) / 709);
  const hDay = l2 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  return { year: hYear, month: hMonth, day: hDay };
}

export function toHijriNumeric(y: number, m: number, d: number, profile: string): HijriDate {
  const noonUtc = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  try {
    const fmt = new Intl.DateTimeFormat(`en-u-ca-${profile}`, {
      timeZone: "UTC",
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
    const parts = fmt.formatToParts(noonUtc);
    const hy = parseInt(parts.find((p) => p.type === "year")?.value ?? "", 10);
    const hm = parseInt(parts.find((p) => p.type === "month")?.value ?? "", 10);
    const hd = parseInt(parts.find((p) => p.type === "day")?.value ?? "", 10);
    if (hy > 1200 && hm >= 1 && hm <= 12 && hd >= 1 && hd <= 30) {
      return { year: hy, month: hm, day: hd };
    }
  } catch (_) {}
  return gregorianToHijriTabular(y, m, d);
}

export const hijriSerial = (h: HijriDate): number => h.year * 400 + h.month * 32 + h.day;
