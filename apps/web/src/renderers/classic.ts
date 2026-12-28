import type { LocalDateParts, LocationHijri, SolarTimes } from "../../../../packages/core-ts/src/index.js";
import { HIJRI_MONTHS, type Lang } from "../i18n.js";
import type { ThemeColors } from "./dual-ring.js";

export function drawClassic(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lp: LocalDateParts,
  _st: SolarTimes,
  effH: LocationHijri,
  c: ThemeColors,
  lang: Lang,
  primaryClock: "gregorian" | "hijri" = "gregorian",
  customClockText = "",
  isCartoon = false
): void {
  const cx = W / 2, cy = H / 2, R = W * 0.42;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = c.surf2; ctx.fill(); ctx.lineWidth = isCartoon ? 8 : 6; ctx.strokeStyle = c.border; ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const maj = i % 5 === 0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (R - (maj ? 34 : 18)), cy + Math.sin(a) * (R - (maj ? 34 : 18)));
    ctx.lineTo(cx + Math.cos(a) * (R - 10), cy + Math.sin(a) * (R - 10));
    ctx.lineWidth = maj ? 5 : 2; ctx.strokeStyle = maj ? c.text : c.muted; ctx.stroke();
  }

  ctx.font = "700 36px system-ui, sans-serif"; ctx.fillStyle = c.text; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  [12, 3, 6, 9].forEach((n) => {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(a) * (R - 66), cy + Math.sin(a) * (R - 66));
  });

  const isHijriPrimary = primaryClock === "hijri" && Boolean(customClockText);
  const bw = isHijriPrimary ? 270 : 230, bh = 54;
  ctx.fillStyle = (isHijriPrimary ? c.solar : c.lunar) + "22";
  ctx.strokeStyle = isHijriPrimary ? c.solar : c.lunar;
  ctx.lineWidth = isHijriPrimary ? 3 : 2;
  ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy + 90, bw, bh, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c.text; ctx.font = "700 22px system-ui, sans-serif";
  const winText = isHijriPrimary
    ? `${customClockText} · ${effH.day} ${HIJRI_MONTHS[lang][effH.month - 1]}`
    : `${effH.day} ${HIJRI_MONTHS[lang][effH.month - 1]} ${effH.year}`;
  ctx.fillText(winText, cx, cy + 90 + bh / 2);

  const hA = (((lp.hour % 12) + lp.min / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const mA = ((lp.min + lp.sec / 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const sA = (lp.sec / 60) * Math.PI * 2 - Math.PI / 2;

  const hand = (a: number, len: number, w: number, col: string) => {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineWidth = w; ctx.lineCap = "round"; ctx.strokeStyle = col; ctx.stroke();
  };
  hand(hA, R * 0.5, 14, c.text);
  hand(mA, R * 0.72, 9, c.text);
  hand(sA, R * 0.8, 3, c.solar);
  ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fillStyle = c.solar; ctx.fill();
}
