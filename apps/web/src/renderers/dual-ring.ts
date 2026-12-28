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

export function drawMoonPhaseDisc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  hijriDay: number,
  litColor: string,
  darkColor: string,
  isCartoon: boolean,
  inkColor: string
): void {
  const phase = Math.max(0, Math.min(1, ((hijriDay - 1) % 29.53) / 29.53));
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = darkColor;
  ctx.fill();
  ctx.clip();

  // Illuminated half + terminator ellipse
  const waxing = phase <= 0.5;
  const k = Math.cos(phase * Math.PI * 2);
  ctx.beginPath();
  ctx.arc(x, y, r, waxing ? -Math.PI / 2 : Math.PI / 2, waxing ? Math.PI / 2 : (Math.PI * 3) / 2, false);
  ctx.ellipse(x, y, Math.max(0.5, Math.abs(k) * r), r, 0, waxing ? Math.PI / 2 : -Math.PI / 2, waxing ? -Math.PI / 2 : Math.PI / 2, k > 0 ? !waxing : waxing);
  ctx.closePath();
  ctx.fillStyle = litColor;
  ctx.fill();
  ctx.restore();

  if (isCartoon) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = inkColor;
    ctx.stroke();
  }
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
  primaryClock: "gregorian" | "hijri" = "gregorian",
  hijriDay = 15,
  isCartoon = false
): void {
  const cx = W / 2, cy = H / 2, R = W * 0.42;
  const minToAngle = (m: number) => (m / 1440) * Math.PI * 2 + Math.PI / 2;

  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = c.surf2; ctx.fill(); ctx.lineWidth = isCartoon ? 5 : 3; ctx.strokeStyle = c.border; ctx.stroke();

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

  const pin = (a: number, col: string, lbl: string, isSun = false) => {
    const px = cx + Math.cos(a) * (R - 2), py = cy + Math.sin(a) * (R - 2);
    if (isSun && !isCartoon) {
      const grad = ctx.createRadialGradient(px, py, 2, px, py, 22);
      grad.addColorStop(0, col);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath(); ctx.arc(px, py, 22, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(px, py, isCartoon ? 11 : 9, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    if (isCartoon) { ctx.lineWidth = 2.5; ctx.strokeStyle = c.border; ctx.stroke(); }
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillStyle = col;
    ctx.fillText(lbl, cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30));
  };
  pin(aRise, c.solar, "☀", true); pin(aSet, c.lunar, "☾"); pin(minToAngle(meccaLp.totalMin), c.mecca, "MT");

  // Moon phase disc inside the inner ring
  drawMoonPhaseDisc(ctx, cx, cy - Ri * 0.42, 16, hijriDay, c.lunar, c.border, isCartoon, c.border);

  const aNow = minToAngle(lp.totalMin);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(aNow) * (R - 42), cy + Math.sin(aNow) * (R - 42));
  ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.strokeStyle = c.text; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fillStyle = c.lunar; ctx.fill();
}
