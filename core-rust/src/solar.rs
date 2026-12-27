use std::f64::consts::PI;

pub const DEG: f64 = PI / 180.0;
pub const RAD: f64 = 180.0 / PI;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PolarKind {
    None,
    Night,
    Day,
}

#[derive(Clone, Copy, Debug)]
pub struct SolarTimes {
    pub polar: PolarKind,
    pub noon_min: f64,
    pub sunrise_min: f64,
    pub sunset_min: f64,
}

#[derive(Clone, Copy, Debug)]
pub struct LocalDateParts {
    pub year: i32,
    pub month: u32,
    pub day: u32,
    pub hour: u32,
    pub min: u32,
    pub sec: u32,
    pub weekday: u32,
    pub total_min: f64,
}

pub fn pad2(n: i32) -> String {
    format!("{:02}", n.abs())
}

fn is_leap_year(y: i32) -> bool {
    (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0)
}

fn days_in_month(y: i32, m: u32) -> u32 {
    match m {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 => {
            if is_leap_year(y) {
                29
            } else {
                28
            }
        }
        _ => 30,
    }
}

/// Converts a civil date (year, month 1..12, day 1..31) to days since Unix epoch (1970-01-01).
pub fn days_from_civil(y: i32, m: u32, d: u32) -> i64 {
    let y = y as i64 - if m <= 2 { 1 } else { 0 };
    let era = if y >= 0 { y } else { y - 399 } / 400;
    let yoe = y - era * 400;
    let m_i64 = m as i64;
    let doy = (153 * (m_i64 + if m_i64 > 2 { -3 } else { 9 }) + 2) / 5 + d as i64 - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146097 + doe - 719468
}

/// Converts days since Unix epoch (1970-01-01) to civil date (year, month 1..12, day 1..31).
pub fn civil_from_days(z: i64) -> (i32, u32, u32) {
    let z = z + 719468;
    let era = if z >= 0 { z } else { z - 146096 } / 146097;
    let doe = z - era * 146097;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = mp + if mp < 10 { 3 } else { -9 };
    let year = y + if m <= 2 { 1 } else { 0 };
    (year as i32, m as u32, d as u32)
}

pub fn add_days(y: i32, m: u32, d: u32, delta_days: i64) -> (i32, u32, u32) {
    let _ = days_in_month;
    civil_from_days(days_from_civil(y, m, d) + delta_days)
}

pub fn solar_times_for_day(
    year: i32,
    month: u32,
    day: u32,
    lat: f64,
    lon: f64,
    utc_offset: f64,
) -> SolarTimes {
    let n = (days_from_civil(year, month, day) - days_from_civil(year - 1, 12, 31)) as f64;
    let gamma = ((2.0 * PI) / 365.0) * (n - 1.0);
    let eqtime = 229.18
        * (0.000075
            + 0.001868 * gamma.cos()
            - 0.032077 * gamma.sin()
            - 0.014615 * (2.0 * gamma).cos()
            - 0.040849 * (2.0 * gamma).sin());
    let decl = 0.006918
        - 0.399912 * gamma.cos()
        + 0.070257 * gamma.sin()
        - 0.006758 * (2.0 * gamma).cos()
        + 0.000907 * (2.0 * gamma).sin()
        - 0.002697 * (3.0 * gamma).cos()
        + 0.00148 * (3.0 * gamma).sin();
    let lat_r = lat * DEG;
    let cos_h = (90.833 * DEG).cos() / (lat_r.cos() * decl.cos()) - lat_r.tan() * decl.tan();
    let solar_noon_min = 720.0 - 4.0 * lon - eqtime + utc_offset * 60.0;
    if cos_h > 1.0 {
        return SolarTimes {
            polar: PolarKind::Night,
            noon_min: solar_noon_min,
            sunrise_min: 360.0,
            sunset_min: 1080.0,
        };
    }
    if cos_h < -1.0 {
        return SolarTimes {
            polar: PolarKind::Day,
            noon_min: solar_noon_min,
            sunrise_min: 0.0,
            sunset_min: 1440.0,
        };
    }
    let ha_deg = cos_h.acos() * RAD;
    SolarTimes {
        polar: PolarKind::None,
        noon_min: solar_noon_min,
        sunrise_min: solar_noon_min - 4.0 * ha_deg,
        sunset_min: solar_noon_min + 4.0 * ha_deg,
    }
}

pub fn get_local_date_parts(ms: f64, utc_offset: f64) -> LocalDateParts {
    let shifted_ms = (ms + utc_offset * 3_600_000.0).floor() as i64;
    let total_secs = shifted_ms.div_euclid(1000);
    let days = total_secs.div_euclid(86400);
    let secs_of_day = total_secs.rem_euclid(86400) as u32;
    let (year, month, day) = civil_from_days(days);
    let hour = secs_of_day / 3600;
    let min = (secs_of_day % 3600) / 60;
    let sec = secs_of_day % 60;
    // 1970-01-01 was Thursday (4)
    let weekday = (days + 4).rem_euclid(7) as u32;
    LocalDateParts {
        year,
        month,
        day,
        hour,
        min,
        sec,
        weekday,
        total_min: hour as f64 * 60.0 + min as f64 + sec as f64 / 60.0,
    }
}

pub fn fmt_min(min: f64) -> String {
    let m = ((min % 1440.0) + 1440.0) % 1440.0;
    format!("{}:{}", pad2((m / 60.0).floor() as i32), pad2((m % 60.0).floor() as i32))
}
