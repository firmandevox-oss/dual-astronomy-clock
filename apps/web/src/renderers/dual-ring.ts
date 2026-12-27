import { pad, type LocalDateParts, type SolarTimes } from "../../../../packages/core-ts/src/index.js";

export interface ThemeColors {
  text: string;
  muted: string;
  border: string;
  solar: string;
  lunar: string;
  mecca: string;
  surf2: string;
}

export function drawDualRing(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lp: LocalDateParts,
  st: SolarTimes,
  meccaLp: LocalDateParts,
  c: ThemeColors,
  hourSystem: string,
  customDivs: number,
  primaryClock: "gregorian" | "hijri" = "gregorian"
): void {
  const cx = W / 2, cy = H / 2, R = W * 0.42;
  const minToAngle = (m: number) => (m / 1440) * Math.PI * 2 + Math.PI / 2;

  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = c.surf2; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = c.border; ctx.stroke();

  const isHijriPrimary = primaryClock === "hijri" && hourSystem !== "standard24";
  const aRise = minToAngle(st.sunriseMin), aSet = minToAngle(st.sunsetMin);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R - 18, aRise, aSet, false); ctx.closePath();
  ctx.fillStyle = "rgba(245, 158, 11, 0.14)"; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, R - 18, aRise, aSet, false); ctx.lineWidth = isHijriPrimary ? 6 : 10; ctx.strokeStyle = c.solar; ctx.globalAlpha = isHijriPrimary ? 0.55 : 1; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(cx, cy, R - 18, aSet, aRise, false); ctx.lineWidth = isHijriPrimary ? 6 : 10; ctx.strokeStyle = c.lunar; ctx.globalAlpha = isHijriPrimary ? 0.35 : 0.45; ctx.stroke(); ctx.globalAlpha = 1;

  ctx.font = "600 22px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let h = 0; h < 24; h++) {
    const a = minToAngle(h * 60), major = h % 6 === 0;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (R - (major ? 46 : 36)), cy + Math.sin(a) * (R - (major ? 46 : 36)));
    ctx.lineTo(cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26));
    ctx.lineWidth = major ? 4 : 2; ctx.strokeStyle = major ? c.text : c.muted; ctx.stroke();
    if (h % 3 === 0) { ctx.fillStyle = major ? c.text : c.muted; ctx.fillText(pad(h), cx + Math.cos(a) * (R - 68), cy + Math.sin(a) * (R - 68)); }
  }

  const Ri = R * 0.56;
  ctx.beginPath(); ctx.arc(cx, cy, Ri, 0, Math.PI * 2); ctx.lineWidth = isHijriPrimary ? 5 : 2; ctx.strokeStyle = c.lunar; ctx.stroke();
  const N = hourSystem === "customN" ? Math.max(4, Math.min(24, customDivs || 10)) : 12;
  ctx.font = "600 18px ui-monospace, monospace";
  for (let i = 0; i < N; i++) {
    const a = aSet + (i / N) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (Ri - 12), cy + Math.sin(a) * (Ri - 12));
    ctx.lineTo(cx + Math.cos(a) * Ri, cy + Math.sin(a) * Ri);
    ctx.lineWidth = i === 0 ? 4 : 2; ctx.strokeStyle = i === 0 ? c.lunar : c.muted; ctx.stroke();
    if (N <= 12 || i % 2 === 0) { ctx.fillStyle = i === 0 ? c.lunar : c.muted; ctx.fillText(String(i), cx + Math.cos(a) * (Ri - 28), cy + Math.sin(a) * (Ri - 28)); }
  }

  const pin = (a: number, col: string, lbl: string) => {
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2), 9, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill(); ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillText(lbl, cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30));
  };
  pin(aRise, c.solar, "☀"); pin(aSet, c.lunar, "☾"); pin(minToAngle(meccaLp.totalMin), c.mecca, "MT");

  const aNow = minToAngle(lp.totalMin);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(aNow) * (R - 42), cy + Math.sin(aNow) * (R - 42));
  ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.strokeStyle = c.text; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fillStyle = c.lunar; ctx.fill();
}
