use crate::solar::{pad2, LocalDateParts, SolarTimes};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum HourSystem {
    Standard24,
    SunsetReset,
    Seasonal12,
    CustomDivs,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct CustomClockResult {
    pub text: String,
    pub sub: String,
}

pub fn compute_custom_clock(
    lp: LocalDateParts,
    st: SolarTimes,
    hour_system: HourSystem,
    custom_divs: u32,
) -> CustomClockResult {
    let now_m = lp.total_min;
    let rise = st.sunrise_min;
    let set = st.sunset_min;
    match hour_system {
        HourSystem::Standard24 => CustomClockResult {
            text: format!("{}:{}:{}", pad2(lp.hour as i32), pad2(lp.min as i32), pad2(lp.sec as i32)),
            sub: String::new(),
        },
        HourSystem::SunsetReset => {
            let el = ((now_m - set) % 1440.0 + 1440.0) % 1440.0;
            CustomClockResult {
                text: format!("{}:{}", pad2((el / 60.0).floor() as i32), pad2((el % 60.0).floor() as i32)),
                sub: "00:00 @ Maghrib".to_string(),
            }
        }
        HourSystem::Seasonal12 => {
            let is_day = now_m >= rise && now_m < set;
            let span = if is_day { set - rise } else { 1440.0 - (set - rise) };
            let el = if is_day {
                now_m - rise
            } else {
                (now_m - set + 1440.0) % 1440.0
            };
            let unit = span / 12.0;
            let hr = ((el / unit).floor() as i32 + 1).min(12);
            let mn = (((el % unit) / unit) * 60.0).floor() as i32;
            CustomClockResult {
                text: format!("{} {}:{}", if is_day { "DAY" } else { "NGT" }, pad2(hr), pad2(mn)),
                sub: format!("1 hr = {:.1} min", unit),
            }
        }
        HourSystem::CustomDivs => {
            let n = if custom_divs == 0 { 10 } else { custom_divs.clamp(4, 24) } as f64;
            let el = ((now_m - set) % 1440.0 + 1440.0) % 1440.0;
            let sc = (el / 1440.0) * n;
            let whole = sc.floor() as i32;
            let frac = ((sc - sc.floor()) * 100.0).floor() as i32;
            CustomClockResult {
                text: format!("{}.{} / {}", pad2(whole), pad2(frac), n as u32),
                sub: format!("1 unit = {:.1} min", 1440.0 / n),
            }
        }
    }
}
