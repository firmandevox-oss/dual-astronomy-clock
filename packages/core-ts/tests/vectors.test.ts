import { describe, expect, it } from "vitest";
import vectors from "../../../fixtures/test-vectors.json";
import { resolveWaveHijri } from "../src/index.js";

describe("test-vectors", () => {
  for (const v of vectors) {
    it(v.name, () => {
      const ms = Date.parse(v.isoUtc);
      const res = resolveWaveHijri(
        ms,
        v.lat,
        v.lon,
        v.utcOffset,
        v.profile,
        v.dayOffset,
        v.waveMode as "mecca" | "local"
      );

      expect(res.localH.afterSunset).toBe(v.expected.localAfterSunset);
      expect(res.meccaH.afterSunset).toBe(v.expected.meccaAfterSunset);
      expect(res.isHeld).toBe(v.expected.isHeld);
      expect(res.localH.solar.polar).toBe(v.expected.polar);

      if (typeof v.compareDayOffset === "number") {
        const alt = resolveWaveHijri(
          ms,
          v.lat,
          v.lon,
          v.utcOffset,
          v.profile,
          v.compareDayOffset,
          v.waveMode as "mecca" | "local"
        );
        expect(res.effH.serial).toBeGreaterThan(alt.effH.serial);
      }
    });
  }
});
