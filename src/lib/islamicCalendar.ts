import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import type { CityInfo } from '@/src/data/cities';

export type CalcMethodId = 'MWL' | 'UOIF' | 'GMP' | 'EUROPE15' | 'UMM_AL_QURA';

export interface CalcMethodOption {
  id: CalcMethodId;
  label: string;
  shortLabel: string;
  description: string;
  angles: string;
}

export const CALC_METHODS: CalcMethodOption[] = [
  {
    id: 'MWL',
    label: 'Ligue Islamique Mondiale',
    shortLabel: 'LIM (18° / 17°)',
    description: 'Recommandée pour la Belgique (EMB)',
    angles: 'Fajr 18° · Isha 17°',
  },
  {
    id: 'UOIF',
    label: 'Musulmans de France (UOIF)',
    shortLabel: 'UOIF (12° / 12°)',
    description: 'Recommandée en France (12°)',
    angles: 'Fajr 12° · Isha 12°',
  },
  {
    id: 'GMP',
    label: 'Grande Mosquée de Paris',
    shortLabel: 'GMP (18° / 18°)',
    description: 'Référence historique Paris',
    angles: 'Fajr 18° · Isha 18°',
  },
  {
    id: 'EUROPE15',
    label: 'Standard Europe 15°',
    shortLabel: 'Europe (15° / 15°)',
    description: 'Compromis latitudes nord',
    angles: 'Fajr 15° · Isha 15°',
  },
  {
    id: 'UMM_AL_QURA',
    label: 'Umm al-Qura',
    shortLabel: 'Umm al-Qura',
    description: 'Calendrier de La Mecque',
    angles: 'Fajr 18.5° · Isha +90m',
  },
];

export const HIJRI_MONTHS_FR = [
  'Mouharram',
  'Safar',
  'Rabi’ al-Awwal',
  'Rabi’ ath-Thani',
  'Joumada al-Oula',
  'Joumada ath-Thania',
  'Rajab',
  'Cha’ban',
  'Ramadan',
  'Chawwal',
  'Dhou al-Qa’da',
  'Dhou al-Hijja',
] as const;

export const HIJRI_MONTHS_AR = [
  'محرّم',
  'صفر',
  'ربيع الأول',
  'ربيع الثاني',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوّال',
  'ذو القعدة',
  'ذو الحجة',
] as const;

export const WEEKDAYS_SHORT_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] as const;

export interface HijriDate {
  day: number;
  month: number; // 1..12
  year: number;
  monthNameFr: string;
  monthNameAr: string;
  formattedFr: string;
}

export interface DailyPrayerSchedule {
  isoDate: string; // YYYY-MM-DD
  date: Date; // UTC noon anchor
  hijri: HijriDate;
  imsak: Date;
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  imsakStr: string;
  fajrStr: string;
  sunriseStr: string;
  dhuhrStr: string;
  asrStr: string;
  maghribStr: string;
  ishaStr: string;
  fastingMinutes: number;
  fastingDurationStr: string;
}

export interface RamadanDaySchedule extends DailyPrayerSchedule {
  ramadanDay: number; // 1..30
  isLastTenNights: boolean;
  isLaylatAlQadr: boolean;
  isOddNight: boolean;
  dayShortLabel: string;
  gregorianLabel: string;
}

export interface IslamicEvent {
  month: number;
  day: number;
  title: string;
  subtitle: string;
}

export const ISLAMIC_EVENTS_1448: IslamicEvent[] = [
  { month: 1, day: 1, title: 'Nouvel An hégirien', subtitle: '1er Mouharram 1448' },
  { month: 1, day: 10, title: 'Achoura', subtitle: 'Jour de jeûne recommandé' },
  { month: 3, day: 12, title: 'Mawlid an-Nabi', subtitle: 'Naissance du Prophète ﷺ' },
  { month: 7, day: 27, title: 'Al-Isra wal-Mi’raj', subtitle: 'Voyage nocturne et Ascension' },
  { month: 8, day: 15, title: 'Mi-Cha’ban', subtitle: 'Nuit de la mi-Cha’ban' },
  { month: 9, day: 1, title: 'Début du Ramadan', subtitle: 'Premier jour de jeûne 1448' },
  { month: 9, day: 27, title: 'Laylat al-Qadr', subtitle: 'Nuit du Destin (27e nuit)' },
  { month: 10, day: 1, title: 'Aïd el-Fitr', subtitle: 'Fête de la rupture du jeûne' },
  { month: 12, day: 9, title: 'Jour d’Arafat', subtitle: 'Grand jour de jeûne et d’invocation' },
  { month: 12, day: 10, title: 'Aïd el-Adha', subtitle: 'Fête du sacrifice' },
];

export function getIsoDateInTimeZone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2027';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function dateFromIsoNoon(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}

export function addDaysIso(iso: string, delta: number): string {
  const d = dateFromIsoNoon(iso);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function formatTimeInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(date);
}

export function formatGregorianLongFr(iso: string): string {
  const text = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateFromIsoNoon(iso));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatGregorianShortFr(iso: string): string {
  const text = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(dateFromIsoNoon(iso));
  return text.replace(/\./g, '');
}

export function formatMonthYearFr(year: number, monthIndex0: number): string {
  const d = new Date(Date.UTC(year, monthIndex0, 15, 12, 0, 0));
  const text = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Convert a Gregorian ISO date (YYYY-MM-DD) to Hijri using the Umm al-Qura calendar
 * via Intl.DateTimeFormat with optional day offset (-1, 0, +1) for moon sighting alignment.
 */
export function getHijriDate(isoDate: string, hijriOffsetDays = 0): HijriDate {
  const adjustedIso = hijriOffsetDays === 0 ? isoDate : addDaysIso(isoDate, hijriOffsetDays);
  const d = dateFromIsoNoon(adjustedIso);

  try {
    const formatter = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const parts = formatter.formatToParts(d);
    const day = parseInt(parts.find((p) => p.type === 'day')?.value ?? '1', 10);
    const month = parseInt(parts.find((p) => p.type === 'month')?.value ?? '1', 10);
    const year = parseInt(parts.find((p) => p.type === 'year')?.value ?? '1448', 10);
    const safeMonth = Math.min(12, Math.max(1, month));
    const monthNameFr = HIJRI_MONTHS_FR[safeMonth - 1];
    const monthNameAr = HIJRI_MONTHS_AR[safeMonth - 1];
    return {
      day,
      month: safeMonth,
      year,
      monthNameFr,
      monthNameAr,
      formattedFr: `${day} ${monthNameFr} ${year}`,
    };
  } catch {
    // Fallback tabular Islamic conversion
    const jd = Math.floor(d.getTime() / 86400000) + 2440588;
    const l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    const l2 = l - 10631 * n + 354;
    const j =
      Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
      Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
    const l3 =
      l2 -
      Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
      Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
      29;
    const month = Math.min(12, Math.max(1, Math.floor((24 * l3) / 709)));
    const day = l3 - Math.floor((709 * month) / 24);
    const year = 30 * n + j - 30;
    return {
      day,
      month,
      year,
      monthNameFr: HIJRI_MONTHS_FR[month - 1],
      monthNameAr: HIJRI_MONTHS_AR[month - 1],
      formattedFr: `${day} ${HIJRI_MONTHS_FR[month - 1]} ${year}`,
    };
  }
}

function buildCalculationParams(methodId: CalcMethodId) {
  switch (methodId) {
    case 'UOIF': {
      const p = CalculationMethod.Other();
      p.fajrAngle = 12;
      p.ishaAngle = 12;
      p.madhab = Madhab.Shafi;
      return p;
    }
    case 'GMP': {
      const p = CalculationMethod.Other();
      p.fajrAngle = 18;
      p.ishaAngle = 18;
      p.madhab = Madhab.Shafi;
      return p;
    }
    case 'EUROPE15': {
      const p = CalculationMethod.Other();
      p.fajrAngle = 15;
      p.ishaAngle = 15;
      p.madhab = Madhab.Shafi;
      return p;
    }
    case 'UMM_AL_QURA': {
      const p = CalculationMethod.UmmAlQura();
      p.madhab = Madhab.Shafi;
      return p;
    }
    case 'MWL':
    default: {
      const p = CalculationMethod.MuslimWorldLeague();
      p.madhab = Madhab.Shafi;
      return p;
    }
  }
}

export function formatDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

export function computeDailySchedule(
  city: CityInfo,
  isoDate: string,
  methodId: CalcMethodId,
  hijriOffsetDays = 0
): DailyPrayerSchedule {
  const date = dateFromIsoNoon(isoDate);
  const coords = new Coordinates(city.latitude, city.longitude);
  const params = buildCalculationParams(methodId);
  const pt = new PrayerTimes(coords, date, params);

  // Imsak = 10 minutes before Fajr
  const imsak = new Date(pt.fajr.getTime() - 10 * 60 * 1000);
  const fastingMinutes = Math.round((pt.maghrib.getTime() - pt.fajr.getTime()) / 60000);

  return {
    isoDate,
    date,
    hijri: getHijriDate(isoDate, hijriOffsetDays),
    imsak,
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha: pt.isha,
    imsakStr: formatTimeInZone(imsak, city.timeZone),
    fajrStr: formatTimeInZone(pt.fajr, city.timeZone),
    sunriseStr: formatTimeInZone(pt.sunrise, city.timeZone),
    dhuhrStr: formatTimeInZone(pt.dhuhr, city.timeZone),
    asrStr: formatTimeInZone(pt.asr, city.timeZone),
    maghribStr: formatTimeInZone(pt.maghrib, city.timeZone),
    ishaStr: formatTimeInZone(pt.isha, city.timeZone),
    fastingMinutes,
    fastingDurationStr: formatDuration(fastingMinutes),
  };
}

/**
 * Expected astronomical start of 1 Ramadan 1448 in Europe/Paris & Europe/Brussels: Monday 8 Feb 2027.
 * Shifting by -hijriOffsetDays keeps the user's selected moon sighting alignment.
 */
export function getRamadan1448StartIso(hijriOffsetDays = 0): string {
  // If user sets +1 (e.g. sighting confirms 1 Ramadan earlier), start moves -1 day.
  // Intuitively: offset +1 means Hijri calendar is +1 day ahead, so 1 Ramadan falls on Feb 7.
  // offset -1 means Hijri is 1 day behind (e.g. Feb 9).
  return addDaysIso('2027-02-08', -hijriOffsetDays);
}

export function buildRamadan1448Schedule(
  city: CityInfo,
  methodId: CalcMethodId,
  hijriOffsetDays = 0,
  daysCount: 29 | 30 = 30
): RamadanDaySchedule[] {
  const startIso = getRamadan1448StartIso(hijriOffsetDays);
  const rows: RamadanDaySchedule[] = [];
  for (let i = 0; i < daysCount; i++) {
    const iso = addDaysIso(startIso, i);
    const sched = computeDailySchedule(city, iso, methodId, hijriOffsetDays);
    const ramadanDay = i + 1;
    const isLastTenNights = ramadanDay >= 21;
    const isOddNight = isLastTenNights && ramadanDay % 2 === 1;
    rows.push({
      ...sched,
      ramadanDay,
      isLastTenNights,
      isLaylatAlQadr: ramadanDay === 27,
      isOddNight,
      dayShortLabel: formatGregorianShortFr(iso),
      gregorianLabel: formatGregorianLongFr(iso),
    });
  }
  return rows;
}

export interface HijriCalendarDay {
  isoDate: string;
  gregorianDay: number;
  gregorianMonthShort: string;
  hijri: HijriDate;
  weekdayIndex: number; // 0 = Mon .. 6 = Sun
  events: IslamicEvent[];
}

/**
 * Generates all days of a given Hijri month & year (e.g. 1..12 of 1448 H)
 * by scanning a safe Gregorian window around the target month.
 */
export function buildHijriMonthDays(
  targetHijriYear: number,
  targetHijriMonth: number,
  hijriOffsetDays = 0
): HijriCalendarDay[] {
  // Hijri year 1448 spans roughly June 16, 2026 to June 5, 2027.
  const scanStart = new Date(Date.UTC(2026, 4, 15, 12, 0, 0));
  const scanEnd = new Date(Date.UTC(2027, 7, 1, 12, 0, 0));
  const days: HijriCalendarDay[] = [];

  for (let d = new Date(scanStart); d <= scanEnd; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    const h = getHijriDate(iso, hijriOffsetDays);
    if (h.year === targetHijriYear && h.month === targetHijriMonth) {
      const jsDay = d.getUTCDay(); // 0=Sun..6=Sat
      const weekdayIndex = (jsDay + 6) % 7; // 0=Mon..6=Sun
      const gMonth = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' })
        .format(d)
        .replace(/\./g, '');
      const events = ISLAMIC_EVENTS_1448.filter(
        (ev) => ev.month === h.month && ev.day === h.day
      );
      days.push({
        isoDate: iso,
        gregorianDay: d.getUTCDate(),
        gregorianMonthShort: gMonth,
        hijri: h,
        weekdayIndex,
        events,
      });
    }
  }

  return days;
}

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerMeta {
  key: PrayerKey;
  label: string;
  arabic: string;
  subtitle: string;
}

export const FIVE_PRAYERS_META: PrayerMeta[] = [
  { key: 'fajr', label: 'Fajr', arabic: 'الفجر', subtitle: 'Aube · Début du jeûne' },
  { key: 'dhuhr', label: 'Dhuhr', arabic: 'الظهر', subtitle: 'Midi solaire' },
  { key: 'asr', label: 'Asr', arabic: 'العصر', subtitle: 'Après-midi' },
  { key: 'maghrib', label: 'Maghrib', arabic: 'المغرب', subtitle: 'Coucher · Fin du jeûne' },
  { key: 'isha', label: 'Isha', arabic: 'العشاء', subtitle: 'Nuit' },
];

export interface NextPrayerInfo {
  key: PrayerKey;
  label: string;
  timeStr: string;
  targetTime: Date;
  remainingSeconds: number;
  countdownStr: string;
  isTomorrow: boolean;
}

export function getNextPrayer(
  city: CityInfo,
  now: Date,
  methodId: CalcMethodId,
  hijriOffsetDays = 0
): NextPrayerInfo {
  const todayIso = getIsoDateInTimeZone(now, city.timeZone);
  const todaySched = computeDailySchedule(city, todayIso, methodId, hijriOffsetDays);
  const candidates: Array<{ key: PrayerKey; label: string; time: Date; str: string }> = [
    { key: 'fajr', label: 'Fajr', time: todaySched.fajr, str: todaySched.fajrStr },
    { key: 'dhuhr', label: 'Dhuhr', time: todaySched.dhuhr, str: todaySched.dhuhrStr },
    { key: 'asr', label: 'Asr', time: todaySched.asr, str: todaySched.asrStr },
    { key: 'maghrib', label: 'Maghrib', time: todaySched.maghrib, str: todaySched.maghribStr },
    { key: 'isha', label: 'Isha', time: todaySched.isha, str: todaySched.ishaStr },
  ];

  const upcoming = candidates.find((c) => c.time.getTime() > now.getTime());
  if (upcoming) {
    const remainingSeconds = Math.max(0, Math.floor((upcoming.time.getTime() - now.getTime()) / 1000));
    return {
      key: upcoming.key,
      label: upcoming.label,
      timeStr: upcoming.str,
      targetTime: upcoming.time,
      remainingSeconds,
      countdownStr: formatCountdown(remainingSeconds),
      isTomorrow: false,
    };
  }

  const tomorrowIso = addDaysIso(todayIso, 1);
  const tomorrowSched = computeDailySchedule(city, tomorrowIso, methodId, hijriOffsetDays);
  const remainingSeconds = Math.max(
    0,
    Math.floor((tomorrowSched.fajr.getTime() - now.getTime()) / 1000)
  );
  return {
    key: 'fajr',
    label: 'Fajr',
    timeStr: tomorrowSched.fajrStr,
    targetTime: tomorrowSched.fajr,
    remainingSeconds,
    countdownStr: formatCountdown(remainingSeconds),
    isTomorrow: true,
  };
}

export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${sec
    .toString()
    .padStart(2, '0')}`;
}

export function exportRamadanCsv(city: CityInfo, rows: RamadanDaySchedule[], methodLabel: string): void {
  const headers = [
    'Jour Ramadan',
    'Date grégorienne',
    'Date hégirienne',
    'Début jeûne (Imsak)',
    'Fajr',
    'Lever du soleil',
    'Dhuhr',
    'Asr',
    'Fin jeûne (Maghrib / Iftar)',
    'Isha',
    'Durée du jeûne',
  ];
  const lines = [
    `# Ramadancom 1448 - ${city.name} (${city.countryName}) - ${methodLabel}`,
    headers.join(';'),
    ...rows.map((r) =>
      [
        r.ramadanDay,
        r.gregorianLabel,
        r.hijri.formattedFr,
        r.imsakStr,
        r.fajrStr,
        r.sunriseStr,
        r.dhuhrStr,
        r.asrStr,
        r.maghribStr,
        r.ishaStr,
        r.fastingDurationStr,
      ].join(';')
    ),
  ];

  const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ramadancom-1448-${city.id}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
