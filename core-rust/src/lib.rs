pub mod hijri;
pub mod hours;
pub mod solar;
pub mod wave;

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn calc_hijri_serial(year: i32, month: i32, day: i32) -> i32 {
    hijri::hijri_serial(hijri::gregorian_to_hijri_tabular(year, month, day))
}

#[wasm_bindgen]
pub fn is_mecca_held(ms: f64, lat: f64, lon: f64, utc_offset: f64, day_offset: i32) -> bool {
    let res = wave::resolve_wave_hijri(ms, lat, lon, utc_offset, day_offset as i64, wave::WaveMode::Mecca);
    res.is_held
}

#[cfg(test)]
mod tests {
    use crate::solar::PolarKind;
    use crate::wave::{resolve_wave_hijri, WaveMode};

    #[test]
    fn test_vectors_from_fixture() {
        let raw = include_str!("../../fixtures/test-vectors.json");
        assert!(raw.contains("Jakarta post-Maghrib"));

        // 2026-06-21T12:00:00Z = 1782043200000 ms
        let ms_june21_12z = 1782043200000.0_f64;
        // 2026-06-21T16:15:00Z = 1782058500000 ms
        let ms_june21_1615z = 1782058500000.0_f64;

        // 1. Jakarta post-Maghrib while Mecca is pre-Maghrib (synced under westward wave)
        let r1 = resolve_wave_hijri(ms_june21_12z, -6.2088, 106.8456, 7.0, 0, WaveMode::Mecca);
        assert!(r1.local_h.after_sunset);
        assert!(!r1.mecca_h.after_sunset);
        assert!(!r1.is_held);
        assert_eq!(r1.local_h.solar.polar, PolarKind::None);

        // 2. Mecca right after Maghrib
        let r2 = resolve_wave_hijri(ms_june21_1615z, 21.4225, 39.8262, 3.0, 0, WaveMode::Mecca);
        assert!(r2.local_h.after_sunset);
        assert!(r2.mecca_h.after_sunset);
        assert!(!r2.is_held);

        // 3. Cairo lagging behind Mecca after Mecca Maghrib
        let r3 = resolve_wave_hijri(ms_june21_1615z, 30.0444, 31.2357, 2.0, 0, WaveMode::Mecca);
        assert!(!r3.local_h.after_sunset);
        assert!(r3.mecca_h.after_sunset);
        assert!(r3.is_held);

        // 4. High-latitude summer solstice polar day check (Tromso)
        let r4 = resolve_wave_hijri(ms_june21_12z, 69.6492, 18.9553, 2.0, 0, WaveMode::Local);
        assert_eq!(r4.local_h.solar.polar, PolarKind::Day);

        // 5. Non-zero Isbat offset (+1 and -1) on Mecca
        let r5_plus = resolve_wave_hijri(ms_june21_12z, 21.4225, 39.8262, 3.0, 1, WaveMode::Mecca);
        let r5_minus = resolve_wave_hijri(ms_june21_12z, 21.4225, 39.8262, 3.0, -1, WaveMode::Mecca);
        assert!(r5_plus.eff_h.serial > r5_minus.eff_h.serial);

        // 6. Jakarta 1h after Mecca Maghrib (trailing, meccaHijri - 1 day)
        let ms_june21_1715z = 1782062100000.0_f64;
        let r6 = resolve_wave_hijri(ms_june21_1715z, -6.2088, 106.8456, 7.0, 0, WaveMode::Mecca);
        assert!(!r6.local_h.after_sunset);
        assert!(r6.mecca_h.after_sunset);
        assert!(r6.is_held);
    }
}
