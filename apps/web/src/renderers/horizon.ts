import { fmtMin, pad, type LocalDateParts, type LocationHijri, type SolarTimes } from "../../../../packages/core-ts/src/index.js";
import { HIJRI_MONTHS, type Lang } from "../i18n.js";
import { drawMoonPhaseDisc, type ThemeColors } from "./dual-ring.js";

export function drawHorizon(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lp: LocalDateParts,
  st: SolarTimes,
  effH: LocationHijri,
  c: ThemeColors,
  lang: Lang,
  primaryClock: "gregorian" | "hijri" = "gregorian",
  customClockText = "",
  isCartoon = false
): void {
  const hy = H * 0.72, cx = W / 2, rx = W * 0.4, ry = H * 0.52;
  ctx.beginPath(); ctx.moveTo(W * 0.06, hy); ctx.lineTo(W * 0.94, hy);
  ctx.lineWidth = 3; ctx.strokeStyle = c.border; ctx.stroke();

  ctx.save(); ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.ellipse(cx, hy, rx, ry, 0, Math.PI, 0, false);
  ctx.lineWidth = 3; ctx.strokeStyle = c.muted; ctx.stroke();
  ctx.restore();

  const isDay = lp.totalMin >= st.sunriseMin && lp.totalMin <= st.sunsetMin;
  const span = st.sunsetMin - st.sunriseMin;
  const t = isDay ? (lp.totalMin - st.sunriseMin) / span : ((lp.totalMin - st.sunsetMin + 1440) % 1440) / (1440 - span);
  const angle = Math.PI + t * Math.PI;
  const ox = cx + Math.cos(angle) * rx;
  const oy = hy + Math.sin(angle) * (isDay ? ry : -ry * 0.35);

  if (isDay) {
    ctx.beginPath(); ctx.ellipse(cx, hy, rx, ry, 0, Math.PI, angle, false);
    ctx.lineWidth = 8; ctx.strokeStyle = c.solar; ctx.stroke();
  }

  if (isDay) {
    if (!isCartoon) {
      const grad = ctx.createRadialGradient(ox, oy, 4, ox, oy, 38);
      grad.addColorStop(0, c.solar);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(ox, oy, 38, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(ox, oy, 20, 0, Math.PI * 2);
    ctx.fillStyle = c.solar; ctx.fill();
    if (isCartoon) { ctx.lineWidth = 3; ctx.strokeStyle = c.border; ctx.stroke(); }
    ctx.fillStyle = "#fff"; ctx.font = "700 22px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("☀", ox, oy + 1);
  } else {
    drawMoonPhaseDisc(ctx, ox, oy, 20, effH.day, c.lunar, c.surf2, isCartoon, c.border);
  }

  const civilTime = `${pad(lp.hour)}:${pad(lp.min)}:${pad(lp.sec)}`;
  const hijriLabel = `${effH.day} ${HIJRI_MONTHS[lang][effH.month - 1]} ${effH.year} H`;
  const isHijriPrimary = primaryClock === "hijri" && Boolean(customClockText);
  ctx.fillStyle = c.text; ctx.font = "800 72px ui-monospace, monospace";
  ctx.fillText(isHijriPrimary ? customClockText : civilTime, cx, hy - 120);
  ctx.fillStyle = c.lunar; ctx.font = "700 30px system-ui, sans-serif";
  ctx.fillText(isHijriPrimary ? `${hijriLabel} · ${civilTime}` : hijriLabel, cx, hy - 58);

  ctx.font = "600 20px ui-monospace, monospace"; ctx.fillStyle = c.muted;
  ctx.fillText(`☀ ${fmtMin(st.sunriseMin)}`, cx - rx, hy + 34);
  ctx.fillText(`Noon ${fmtMin(st.noonMin)}`, cx, hy + 34);
  ctx.fillText(`☾ ${fmtMin(st.sunsetMin)}`, cx + rx, hy + 34);
}
