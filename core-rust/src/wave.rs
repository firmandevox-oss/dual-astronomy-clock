use crate::hijri::{gregorian_to_hijri_tabular, hijri_serial, HijriDate};
use crate::solar::{add_days, days_from_civil, get_local_date_parts, solar_times_for_day, LocalDateParts, SolarTimes};

pub const MECCA_LAT: f64 = 21.4225;
pub const MECCA_LON: f64 = 39.8262;
pub const MECCA_UTC: f64 = 3.0;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum WaveMode {
    Mecca,
    Local,
}

#[derive(Clone, Copy, Debug)]
pub struct LocationHijri {
    pub hijri: HijriDate,
    pub serial: i32,
    pub after_sunset: bool,
    pub weekday: u32,
    pub solar: SolarTimes,
    pub local_parts: LocalDateParts,
}

#[derive(Clone, Copy, Debug)]
pub struct EffectiveHijriResult {
    pub mecca_h: LocationHijri,
    pub local_h: LocationHijri,
    pub is_held: bool,
    pub eff_h: LocationHijri,
}

pub fn get_location_hijri(
    ms: f64,
    lat: f64,
    lon: f64,
    utc_offset: f64,
    day_offset: i64,
) -> LocationHijri {
    let lp = get_local_date_parts(ms, utc_offset);
    let st = solar_times_for_day(lp.year, lp.month, lp.day, lat, lon, utc_offset);
    let after_sunset = lp.total_min >= st.sunset_min;
    let delta = if after_sunset { 1 } else { 0 } + day_offset;
    let (sy, sm, sd) = add_days(lp.year, lp.month, lp.day, delta);
    let h = gregorian_to_hijri_tabular(sy, sm as i32, sd as i32);
    LocationHijri {
        hijri: h,
        serial: hijri_serial(h),
        after_sunset,
        weekday: (lp.weekday + if after_sunset { 1 } else { 0 }) % 7,
        solar: st,
        local_parts: lp,
    }
}

pub fn get_last_sunset_ms(ms: f64, lat: f64, lon: f64, utc_offset: f64) -> f64 {
    let lp = get_local_date_parts(ms, utc_offset);
    let st = solar_times_for_day(lp.year, lp.month, lp.day, lat, lon, utc_offset);
    if lp.total_min >= st.sunset_min {
        let day_ms = (days_from_civil(lp.year, lp.month, lp.day) as f64) * 86_400_000.0;
        return day_ms + st.sunset_min * 60_000.0 - utc_offset * 3_600_000.0;
    }
    let (py, pm, pd) = add_days(lp.year, lp.month, lp.day, -1);
    let st_prev = solar_times_for_day(py, pm, pd, lat, lon, utc_offset);
    let prev_day_ms = (days_from_civil(py, pm, pd) as f64) * 86_400_000.0;
    prev_day_ms + st_prev.sunset_min * 60_000.0 - utc_offset * 3_600_000.0
}

pub fn resolve_wave_hijri(
    ms: f64,
    lat: f64,
    lon: f64,
    utc_offset: f64,
    day_offset: i64,
    wave_mode: WaveMode,
) -> EffectiveHijriResult {
    let mecca_h = get_location_hijri(ms, MECCA_LAT, MECCA_LON, MECCA_UTC, day_offset);
    let local_h = get_location_hijri(ms, lat, lon, utc_offset, day_offset);
    if wave_mode == WaveMode::Local {
        return EffectiveHijriResult {
            mecca_h,
            local_h,
            is_held: false,
            eff_h: local_h,
        };
    }
    let mecca_last_sunset_ms = get_last_sunset_ms(ms, MECCA_LAT, MECCA_LON, MECCA_UTC);
    let local_last_sunset_ms = get_last_sunset_ms(ms, lat, lon, utc_offset);
    let is_held = local_last_sunset_ms < mecca_last_sunset_ms;
    let base_h = if is_held {
        get_location_hijri(ms, MECCA_LAT, MECCA_LON, MECCA_UTC, day_offset - 1)
    } else {
        mecca_h
    };
    let eff_h = LocationHijri {
        after_sunset: local_h.after_sunset,
        weekday: if is_held {
            (mecca_h.weekday + 6) % 7
        } else {
            mecca_h.weekday
        },
        solar: local_h.solar,
        local_parts: local_h.local_parts,
        ..base_h
    };
    EffectiveHijriResult {
        mecca_h,
        local_h,
        is_held,
        eff_h,
    }
}
