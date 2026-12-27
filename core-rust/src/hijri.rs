#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct HijriDate {
    pub year: i32,
    pub month: i32,
    pub day: i32,
}

pub fn gregorian_to_hijri_tabular(mut y: i32, mut m: i32, d: i32) -> HijriDate {
    if m < 3 {
        y -= 1;
        m += 12;
    }
    let yf = y as f64;
    let mf = m as f64;
    let df = d as f64;
    let a = (yf / 100.0).floor();
    let b = 2.0 - a + (a / 4.0).floor();
    let jd = (365.25 * (yf + 4716.0)).floor() + (30.6001 * (mf + 1.0)).floor() + df + b - 1524.5;
    let l0 = (jd - 1948439.5).floor() + 10632.0;
    let n = ((l0 - 1.0) / 10631.0).floor();
    let l1 = l0 - 10631.0 * n + 354.0;
    let j = ((10985.0 - l1) / 5316.0).floor() * ((50.0 * l1) / 17719.0).floor()
        + (l1 / 5670.0).floor() * ((43.0 * l1) / 15238.0).floor();
    let l2 = l1
        - ((30.0 - j) / 15.0).floor() * ((17719.0 * j) / 50.0).floor()
        - (j / 16.0).floor() * ((15238.0 * j) / 43.0).floor()
        + 29.0;
    let h_month = ((24.0 * l2) / 709.0).floor();
    let h_day = l2 - ((709.0 * h_month) / 24.0).floor();
    let h_year = 30.0 * n + j - 30.0;
    HijriDate {
        year: h_year as i32,
        month: h_month as i32,
        day: h_day as i32,
    }
}

pub fn hijri_serial(h: HijriDate) -> i32 {
    h.year * 400 + h.month * 32 + h.day
}
