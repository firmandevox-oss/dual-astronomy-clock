export type Lang = "en" | "ar" | "id";

export interface CityInfo {
  id: string;
  name: Record<Lang, string>;
  lat: number;
  lon: number;
  utc: number;
}

export const CITIES: CityInfo[] = [
  { id: "mecca", name: { en: "Mecca", ar: "مكة المكرمة", id: "Makkah" }, lat: 21.4225, lon: 39.8262, utc: 3 },
  { id: "jakarta", name: { en: "Jakarta (WIB)", ar: "جاكرتا (WIB)", id: "Jakarta (WIB)" }, lat: -6.2088, lon: 106.8456, utc: 7 },
  { id: "cairo", name: { en: "Cairo", ar: "القاهرة", id: "Kairo" }, lat: 30.0444, lon: 31.2357, utc: 2 },
  { id: "istanbul", name: { en: "Istanbul", ar: "إسطنبول", id: "Istanbul" }, lat: 41.0082, lon: 28.9784, utc: 3 },
  { id: "london", name: { en: "London", ar: "لندن", id: "London" }, lat: 51.5072, lon: -0.1276, utc: 0 },
  { id: "newyork", name: { en: "New York", ar: "نيويورك", id: "New York" }, lat: 40.7128, lon: -74.006, utc: -5 },
  { id: "tokyo", name: { en: "Tokyo", ar: "طوكيو", id: "Tokyo" }, lat: 35.6762, lon: 139.6503, utc: 9 },
  { id: "seoul", name: { en: "Seoul", ar: "سيول", id: "Seoul" }, lat: 37.5665, lon: 126.978, utc: 9 },
];

export const GREG_MONTHS: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
};

export const HIJRI_MONTHS: Record<Lang, string[]> = {
  en: ["Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Ula", "Jumada al-Thani", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah"],
  ar: ["محرم", "صفر", "ربيع الأول", "ربيع الثاني", "جمادى الأولى", "جمادى الثانية", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"],
  id: ["Muharram", "Safar", "Rabiul Awal", "Rabiul Akhir", "Jumadil Awal", "Jumadil Akhir", "Rajab", "Sya'ban", "Ramadhan", "Syawal", "Zulkaidah", "Zulhijah"],
};

export const WEEKDAYS: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ar: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  id: ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
};

export const I18N = {
  en: {
    title: "Dual Astronomical Clock",
    tabClock: "Clock", tabSettings: "Settings", tabWorld: "World & Months", tabGuide: "Guide",
    solarBadge: "Solar · Gregorian", lunarBadge: "Lunar · Hijri", solarInfo: "Today's Sun",
    dDual: "Dual Ring", dDig: "Desk Digital", dHor: "Horizon", dCls: "Classic",
    now: "Live Now", play: "Play", pause: "Pause", customize: "Customize ⚙",
    waveMecca: "Mecca-First Wave", waveLocal: "Standard Local",
    sunrise: "Sunrise", noon: "Noon", preSunset: "-5m Sunset", postSunset: "+5m Sunset", midnight: "Midnight",
    stLeading: "Leading (Mecca)", stSynced: "Synced with Mecca", stTrailing: "Trailing in wave", stHeld: "Held by Mecca",
    stBefore: "Before Sunset", stAfter: "After Sunset",
    noteBefore: "Local sunset has not arrived yet — Hijri day aligns with daytime.",
    noteAfter: "After local Maghrib — Hijri date has advanced +1 day ahead of midnight.",
    noteHeld: "Local sunset passed, but Mecca is still on the previous Hijri day. Waiting for Mecca's Maghrib.",
    waveStripTitle: "Mecca-First Sunset Wave (Sorted 0h → 23h after Mecca)",
    monthsTitle: "12 Hijri Lunar Months (Authentic Names)",
    guideTitle: "How This Clock Works",
    g1h: "Sunset Rollover (Maghrib)",
    g1p: "Unlike the Gregorian calendar which flips at 00:00 midnight, the Hijri date begins at local sunset (Maghrib).",
    g2h: "Mecca-First Sunset Wave",
    g2p: "In Mecca-First mode, Mecca starts each new Hijri day first. Cities east of Mecca stay held on the previous day until Mecca reaches sunset.",
    g3h: "Switchable Hour Systems",
    g3p: "Standard 24h keeps civil hours. Sunset-Reset starts 00:00 at Maghrib. Seasonal 12h divides daylight and night separately into 12 unequal hours. Custom N-Div splits the lunar day into N equal slices.",
    g4h: "Sighting Offset (-1 / 0 / +1)",
    g4p: "Calculated Hijri dates are for reference. Use the Isbat offset in Settings to match your local authority's official announcement.",
    sysDesc: {
      standard24: "Civil 24-hour clock starting at midnight (00:00).",
      sunsetReset: "Traditional Ottoman/Hijazi hours: 00:00 resets at local Maghrib.",
      seasonal12: "Classical unequal hours: 12 equal parts of daylight and 12 of night.",
      customN: "Divides the sunset-to-sunset lunar day into N equal units.",
    },
  },
  ar: {
    title: "الساعة الفلكية المزدوجة",
    tabClock: "الساعة", tabSettings: "الإعدادات", tabWorld: "العالم والأشهر", tabGuide: "الدليل",
    solarBadge: "شمسي · ميلادي", lunarBadge: "قمري · هجري", solarInfo: "شمس اليوم",
    dDual: "حلقة مزدوجة", dDig: "مكتبية رقمية", dHor: "الأفق", dCls: "كلاسيكية",
    now: "الآن", play: "تشغيل", pause: "إيقاف", customize: "تخصيص ⚙",
    waveMecca: "موجة مكة أولاً", waveLocal: "محلي قياسي",
    sunrise: "الشروق", noon: "الظهر", preSunset: "-5د غروب", postSunset: "+5د غروب", midnight: "منتصف الليل",
    stLeading: "الريادة (مكة)", stSynced: "متزامن مع مكة", stTrailing: "لاحق في الموجة", stHeld: "مُثبت بتوقيت مكة",
    stBefore: "قبل الغروب", stAfter: "بعد الغروب",
    noteBefore: "لم يحن غروب الشمس المحلي بعد، لذا يوافق اليوم الهجري النهار.",
    noteAfter: "بعد غروب الشمس (المغرب)، يتقدم التاريخ الهجري يوماً واحداً قبل منتصف الليل.",
    noteHeld: "حلّ الغروب المحلي ولكن مكة لا تزال في اليوم الهجري السابق. ينتظر غروب مكة.",
    waveStripTitle: "موجة غروب مكة (مرتبة 0 ← 23 ساعة بعد مكة)",
    monthsTitle: "الأشهر الهجرية الاثنا عشر",
    guideTitle: "كيف تعمل الساعة",
    g1h: "بداية اليوم عند الغروب",
    g1p: "على عكس التقويم الميلادي الذي يتغير عند منتصف الليل، يبدأ اليوم الهجري عند غروب الشمس (المغرب).",
    g2h: "موجة غروب مكة أولاً",
    g2p: "تبدأ مكة اليوم الهجري الجديد أولاً ولا تسبقها أي مدينة أخرى حتى يحين المغرب في مكة.",
    g3h: "أنظمة الساعات",
    g3p: "24 ساعة قياسية، ساعات الغروب (00:00 عند المغرب)، 12 ساعة زمانية، أو تقسيم مخصص N.",
    g4h: "تعديل الرؤية (-1 / 0 / +1)",
    g4p: "التواريخ المحسوبة مرجعية. استخدم خيار الإثبات لمطابقة الإعلان الرسمي في بلدك.",
    sysDesc: {
      standard24: "الساعة المدنية ذات 24 ساعة تبدأ عند منتصف الليل.",
      sunsetReset: "الساعات الغروبية التقليدية: يبدأ الصفر عند المغرب المحلي.",
      seasonal12: "الساعات الزمانية: 12 ساعة للنهار و12 ساعة لليل.",
      customN: "تقسيم اليوم من الغروب إلى الغروب إلى N وحدة متساوية.",
    },
  },
  id: {
    title: "Jam Astronomi Ganda",
    tabClock: "Jam", tabSettings: "Pengaturan", tabWorld: "Dunia & Bulan", tabGuide: "Panduan",
    solarBadge: "Surya · Masehi", lunarBadge: "Lunar · Hijriah", solarInfo: "Matahari Hari Ini",
    dDual: "Cincin Ganda", dDig: "Meja Digital", dHor: "Horizon", dCls: "Klasik",
    now: "Saat Ini", play: "Putar", pause: "Jeda", customize: "Atur ⚙",
    waveMecca: "Gelombang Makkah", waveLocal: "Lokal Standar",
    sunrise: "Terbit", noon: "Dzuhur", preSunset: "-5m Maghrib", postSunset: "+5m Maghrib", midnight: "Tengah Malam",
    stLeading: "Pemimpin (Makkah)", stSynced: "Sinkron Makkah", stTrailing: "Menyusul", stHeld: "Ditahan Makkah",
    stBefore: "Sebelum Maghrib", stAfter: "Setelah Maghrib",
    noteBefore: "Maghrib lokal belum tiba — hari Hijriah mengikuti siang hari.",
    noteAfter: "Setelah Maghrib lokal — tanggal Hijriah maju +1 hari sebelum tengah malam.",
    noteHeld: "Maghrib lokal sudah lewat, tetapi Makkah masih di hari sebelumnya. Menunggu Maghrib Makkah.",
    waveStripTitle: "Gelombang Maghrib Makkah (Urutan 0 → 23 jam setelah Makkah)",
    monthsTitle: "12 Bulan Kalender Hijriah (Nama Asli)",
    guideTitle: "Cara Kerja Jam Ini",
    g1h: "Pergantian Hari saat Maghrib",
    g1p: "Berbeda dengan Masehi yang berganti pukul 00:00, tanggal Hijriah dimulai saat matahari terbenam (Maghrib).",
    g2h: "Gelombang Maghrib Makkah",
    g2p: "Makkah selalu memulai tanggal Hijriah lebih dulu. Kota di timur Makkah ditahan hingga Makkah memasuki Maghrib.",
    g3h: "Sistem Jam Fleksibel",
    g3p: "Standar 24j, Reset Maghrib, 12 Jam Musiman, atau Pembagian Kustom N.",
    g4h: "Koreksi Isbat (-1 / 0 / +1)",
    g4p: "Tanggal hasil perhitungan bersifat referensi. Gunakan koreksi isbat agar sesuai pengumuman resmi setempat.",
    sysDesc: {
      standard24: "Jam sipil 24 jam dimulai tengah malam (00:00).",
      sunsetReset: "Jam Ghurubiyyah: 00:00 dimulai saat Maghrib lokal.",
      seasonal12: "Jam Zamaniyyah: membagi siang dan malam masing-masing 12 bagian.",
      customN: "Membagi satu hari Maghrib-ke-Maghrib menjadi N bagian yang sama.",
    },
  },
} as const;
