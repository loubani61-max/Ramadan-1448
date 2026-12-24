/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Compass,
  MapPin,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { CitySearchModal } from '@/src/components/CitySearchModal';
import { HijriCalendarSection } from '@/src/components/HijriCalendarSection';
import { LiveDateTimeCard } from '@/src/components/LiveDateTimeCard';
import { RamadanScheduleSection } from '@/src/components/RamadanScheduleSection';
import { RisingParticles } from '@/src/components/RisingParticles';
import { SettingsModal } from '@/src/components/SettingsModal';
import { CITIES, DEFAULT_CITY, type CityInfo } from '@/src/data/cities';
import {
  buildRamadan1448Schedule,
  CALC_METHODS,
  computeDailySchedule,
  FIVE_PRAYERS_META,
  formatCountdown,
  getIsoDateInTimeZone,
  getNextPrayer,
  getRamadan1448StartIso,
  type CalcMethodId,
  type PrayerKey,
} from '@/src/lib/islamicCalendar';

const STORAGE_KEYS = {
  cityId: 'ramadancom_1448_city',
  methodId: 'ramadancom_1448_method',
  hijriOffset: 'ramadancom_1448_offset',
  monthLength: 'ramadancom_1448_length',
  fasted: 'ramadancom_1448_fasted',
};

function readStoredCity(): CityInfo {
  try {
    const id = localStorage.getItem(STORAGE_KEYS.cityId);
    const found = CITIES.find((c) => c.id === id);
    return found ?? DEFAULT_CITY;
  } catch {
    return DEFAULT_CITY;
  }
}

function readStoredMethod(city: CityInfo): CalcMethodId {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.methodId) as CalcMethodId | null;
    if (raw && CALC_METHODS.some((m) => m.id === raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return city.country === 'FR' ? 'UOIF' : 'MWL';
}

function readStoredOffset(): number {
  try {
    const raw = Number(localStorage.getItem(STORAGE_KEYS.hijriOffset));
    if (raw === -1 || raw === 0 || raw === 1) return raw;
  } catch {
    // ignore
  }
  return 0;
}

function readStoredMonthLength(): 29 | 30 {
  try {
    return localStorage.getItem(STORAGE_KEYS.monthLength) === '29' ? 29 : 30;
  } catch {
    return 30;
  }
}

function readStoredFasted(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.fasted);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function getPrayerIcon(key: PrayerKey) {
  switch (key) {
    case 'fajr':
      return Sunrise;
    case 'dhuhr':
      return Sun;
    case 'asr':
      return Compass;
    case 'maghrib':
      return Sunset;
    case 'isha':
    default:
      return Moon;
  }
}

export default function App() {
  const [selectedCity, setSelectedCity] = useState<CityInfo>(() => readStoredCity());
  const [methodId, setMethodId] = useState<CalcMethodId>(() =>
    readStoredMethod(readStoredCity())
  );
  const [hijriOffset, setHijriOffset] = useState<number>(() => readStoredOffset());
  const [monthLength, setMonthLength] = useState<29 | 30>(() => readStoredMonthLength());
  const [fastedDays, setFastedDays] = useState<Record<string, boolean>>(() =>
    readStoredFasted()
  );

  const [now, setNow] = useState<Date>(() => new Date());
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState<'imsak' | 'duration' | 'iftar'>('iftar');
  const [clickedPrayer, setClickedPrayer] = useState<PrayerKey | null>(null);
  const [activeMobileTab, setActiveMobileTab] = useState<'accueil' | 'prieres' | 'ramadan' | 'hegire'>('accueil');

  const todayIso = useMemo(
    () => getIsoDateInTimeZone(now, selectedCity.timeZone),
    [now, selectedCity.timeZone]
  );

  const [selectedDayIso, setSelectedDayIso] = useState<string>(() =>
    getIsoDateInTimeZone(new Date(), DEFAULT_CITY.timeZone)
  );

  // Live clock tick every second for accurate countdowns
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Persist user preferences
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cityId, selectedCity.id);
    } catch {
      // ignore
    }
  }, [selectedCity.id]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.methodId, methodId);
    } catch {
      // ignore
    }
  }, [methodId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.hijriOffset, String(hijriOffset));
    } catch {
      // ignore
    }
  }, [hijriOffset]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.monthLength, String(monthLength));
    } catch {
      // ignore
    }
  }, [monthLength]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.fasted, JSON.stringify(fastedDays));
    } catch {
      // ignore
    }
  }, [fastedDays]);

  const currentMethod = useMemo(
    () => CALC_METHODS.find((m) => m.id === methodId) ?? CALC_METHODS[0],
    [methodId]
  );

  const todaySchedule = useMemo(
    () => computeDailySchedule(selectedCity, todayIso, methodId, hijriOffset),
    [selectedCity, todayIso, methodId, hijriOffset]
  );

  const nextPrayer = useMemo(
    () => getNextPrayer(selectedCity, now, methodId, hijriOffset),
    [selectedCity, now, methodId, hijriOffset]
  );

  const ramadanDays = useMemo(
    () => buildRamadan1448Schedule(selectedCity, methodId, hijriOffset, monthLength),
    [selectedCity, methodId, hijriOffset, monthLength]
  );

  const ramadanStartIso = useMemo(() => getRamadan1448StartIso(hijriOffset), [hijriOffset]);

  const ramadanCountdown = useMemo(() => {
    const startMs = new Date(`${ramadanStartIso}T00:00:00+01:00`).getTime();
    const diffSec = Math.floor((startMs - now.getTime()) / 1000);
    if (diffSec <= 0) {
      return { started: true, days: 0, clock: '00:00:00' };
    }
    const days = Math.floor(diffSec / 86400);
    const remSec = diffSec % 86400;
    return {
      started: false,
      days,
      clock: formatCountdown(remSec),
    };
  }, [ramadanStartIso, now]);

  const handleSelectCity = (city: CityInfo) => {
    setSelectedCity(city);
  };

  const handleToggleFasted = (ramadanDay: number) => {
    const key = String(ramadanDay);
    setFastedDays((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleQuickCountryCity = (country: 'BE' | 'FR') => {
    const capital = CITIES.find((c) => c.country === country && c.featured);
    if (capital) {
      setSelectedCity(capital);
      setMethodId(country === 'FR' ? 'UOIF' : 'MWL');
    }
  };

  const scrollToSection = (
    id: string,
    tab?: 'accueil' | 'prieres' | 'ramadan' | 'hegire'
  ) => {
    if (tab) setActiveMobileTab(tab);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const displayedPrayerKey = clickedPrayer ?? nextPrayer.key;

  const firstRamadanDay = ramadanDays[0];

  const prayerTimeMap: Record<PrayerKey, string> = {
    fajr: todaySchedule.fajrStr,
    dhuhr: todaySchedule.dhuhrStr,
    asr: todaySchedule.asrStr,
    maghrib: todaySchedule.maghribStr,
    isha: todaySchedule.ishaStr,
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0B0908] text-[#F5F0EB]">
      {/* Subtle ambient warm terracotta radial glow */}
      <div
        aria-hidden="true"
        className="ambient-hero-glow pointer-events-none fixed inset-0 z-0"
      />

      {/* Rising grey ambient particles */}
      <RisingParticles />

      {/* Top Navigation Bar — clean 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0B0908]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
          {/* Zone 1: Logo + Brand Wordmark */}
          <a
            href="#accueil"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('accueil', 'accueil');
            }}
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <BrandLogo size="sm" />
            <span className="font-editorial text-xl font-semibold tracking-tight text-[#F5F0EB] sm:text-2xl">
              Ramadancom <span className="italic text-[#E6855A]">1448</span>
            </span>
          </a>

          {/* Zone 2: Desktop concise nav links */}
          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-7 text-sm font-medium text-[#A39A93] md:flex"
          >
            <a
              href="#accueil"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('accueil', 'accueil');
              }}
              className="whitespace-nowrap transition-colors hover:text-[#F5F0EB]"
            >
              Accueil
            </a>
            <a
              href="#prieres"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('prieres', 'prieres');
              }}
              className="whitespace-nowrap transition-colors hover:text-[#F5F0EB]"
            >
              Prières
            </a>
            <a
              href="#ramadan"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('ramadan', 'ramadan');
              }}
              className="whitespace-nowrap transition-colors hover:text-[#F5F0EB]"
            >
              Ramadan
            </a>
            <a
              href="#calendrier-hegire"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('calendrier-hegire', 'hegire');
              }}
              className="whitespace-nowrap transition-colors hover:text-[#F5F0EB]"
            >
              Hégire
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="terra-btn inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap text-[#F5F0EB] sm:px-4 sm:text-sm"
          >
            <Search className="h-4 w-4 text-[#E6855A]" />
            <span>Rechercher</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl space-y-20 px-4 pt-6 pb-28 sm:space-y-24 sm:px-6 sm:pt-10 md:pb-20">
        {/* HERO SECTION */}
        <section id="accueil" className="scroll-mt-24 pt-2 sm:pt-4">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            {/* Explicit top-of-homepage developer credit */}
            <div className="flex items-center gap-3 text-[11px] tracking-[0.22em] text-[#A39A93] sm:text-xs">
              <span className="h-px w-8 bg-[#E6855A]/75" aria-hidden="true" />
              <span>développé par Samir Loubani</span>
              <span className="h-px w-8 bg-[#E6855A]/75" aria-hidden="true" />
            </div>

            {/* Golden Crescent Mosque Logo */}
            <div className="mt-7 sm:mt-8">
              <BrandLogo size="hero" />
            </div>

            {/* Main Editorial Headline */}
            <h1 className="font-editorial mt-5 text-[clamp(2.65rem,6vw,4.75rem)] leading-[1.03] font-medium tracking-[-0.015em] text-[#F5F0EB]">
              Votre calendrier du <em className="italic text-[#E6855A]">Ramadan 1448</em>
            </h1>

            {/* Clean concise subtitle */}
            <p className="mt-4 max-w-2xl text-sm text-[#A39A93] sm:text-base">
              Horaires des cinq prières, heures de jeûne et calendrier hégirien pour{' '}
              <span className="font-medium text-[#F5F0EB]">
                {selectedCity.name}, {selectedCity.countryName}
              </span>
              .
            </p>

            {/* Primary Floating Action Buttons */}
            <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-3 sm:w-auto">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="terra-btn-primary inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-6 text-sm font-semibold whitespace-nowrap sm:flex-none"
              >
                <MapPin className="h-4 w-4" />
                <span>
                  {selectedCity.name} ({selectedCity.country})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="terra-btn inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold whitespace-nowrap sm:flex-none"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#E6855A]" />
                <span>{currentMethod.shortLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('ramadan', 'ramadan')}
                className="terra-btn inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold whitespace-nowrap sm:w-auto"
              >
                <CalendarDays className="h-4 w-4 text-[#E6855A]" />
                <span>Voir les {monthLength} jours</span>
              </button>
            </div>

            {/* Quick Country Switcher (Belgium / France) */}
            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#A39A93]">
              <span>Accès rapide :</span>
              <button
                type="button"
                onClick={() => handleQuickCountryCity('BE')}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  selectedCity.country === 'BE'
                    ? 'bg-[#241913] text-[#F3A982] shadow-[0_0_14px_-4px_rgba(230,133,90,0.45)] border border-[#E6855A]/45'
                    : 'text-[#A39A93] hover:text-[#F5F0EB] border border-transparent'
                }`}
              >
                Belgique (Bruxelles)
              </button>
              <span aria-hidden="true" className="text-white/20">
                ·
              </span>
              <button
                type="button"
                onClick={() => handleQuickCountryCity('FR')}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  selectedCity.country === 'FR'
                    ? 'bg-[#241913] text-[#F3A982] shadow-[0_0_14px_-4px_rgba(230,133,90,0.45)] border border-[#E6855A]/45'
                    : 'text-[#A39A93] hover:text-[#F5F0EB] border border-transparent'
                }`}
              >
                France (Paris)
              </button>
            </div>
          </div>

          {/* Live Hijri / Gregorian Date & Current Time Card */}
          <LiveDateTimeCard
            now={now}
            city={selectedCity}
            hijri={todaySchedule.hijri}
            gregorianIso={todayIso}
          />

          {/* 3-Card Editorial Flow (exact visual homage to Screenshot 2) */}
          <div className="mt-8 grid grid-cols-1 items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:gap-3">
            {/* Card 1: Début du jeûne */}
            <button
              type="button"
              onClick={() => setActiveHighlight('imsak')}
              className={`terra-card flex flex-col items-center justify-center rounded-3xl px-6 py-8 text-center ${
                activeHighlight === 'imsak' ? 'terra-card-active' : ''
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl transition ${
                  activeHighlight === 'imsak' ? 'terra-icon-tile' : 'terra-icon-tile-muted'
                }`}
              >
                <Sunrise className="h-5 w-5" />
              </span>
              <p className="mt-4 text-lg font-bold text-[#F5F0EB]">Début du jeûne</p>
              <p className="font-mono mt-1.5 text-2xl font-semibold tabular-nums text-[#F3A982]">
                {todaySchedule.imsakStr}
              </p>
              <p className="mt-1 text-xs text-[#A39A93]">
                Imsak · Fajr à{' '}
                <span className="font-mono tabular-nums text-[#F5F0EB]">
                  {todaySchedule.fajrStr}
                </span>
              </p>
            </button>

            {/* Arrow connector */}
            <div className="hidden items-center justify-center text-[#E6855A]/75 md:flex">
              <ArrowRight className="h-5 w-5" />
            </div>

            {/* Card 2: Durée du jeûne / Compte à rebours */}
            <button
              type="button"
              onClick={() => setActiveHighlight('duration')}
              className={`terra-card flex flex-col items-center justify-center rounded-3xl px-6 py-8 text-center ${
                activeHighlight === 'duration' ? 'terra-card-active' : ''
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl transition ${
                  activeHighlight === 'duration' ? 'terra-icon-tile' : 'terra-icon-tile-muted'
                }`}
              >
                <Clock className="h-5 w-5" />
              </span>
              <p className="mt-4 text-lg font-bold text-[#F5F0EB]">
                {ramadanCountdown.started ? 'Durée du jeûne' : 'Avant Ramadan 1448'}
              </p>
              <p className="font-mono mt-1.5 text-2xl font-semibold tabular-nums text-[#F5F0EB]">
                {ramadanCountdown.started
                  ? todaySchedule.fastingDurationStr
                  : `${ramadanCountdown.days} jours`}
              </p>
              <p className="mt-1 text-xs text-[#A39A93]">
                {ramadanCountdown.started ? (
                  <>De l’aube au coucher du soleil</>
                ) : (
                  <>
                    1er Ramadan :{' '}
                    <span className="font-mono tabular-nums text-[#F5F0EB]">
                      {firstRamadanDay?.dayShortLabel}
                    </span>{' '}
                    · {ramadanCountdown.clock}
                  </>
                )}
              </p>
            </button>

            {/* Arrow connector */}
            <div className="hidden items-center justify-center text-[#E6855A]/75 md:flex">
              <ArrowRight className="h-5 w-5" />
            </div>

            {/* Card 3: Fin du jeûne (luminous terracotta halo by default like Screenshot 2) */}
            <button
              type="button"
              onClick={() => setActiveHighlight('iftar')}
              className={`terra-card flex flex-col items-center justify-center rounded-3xl px-6 py-8 text-center ${
                activeHighlight === 'iftar' ? 'terra-card-active' : ''
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl transition ${
                  activeHighlight === 'iftar' ? 'terra-icon-tile' : 'terra-icon-tile-muted'
                }`}
              >
                <Sunset className="h-5 w-5" />
              </span>
              <p className="mt-4 text-lg font-bold text-[#F5F0EB]">Fin du jeûne</p>
              <p className="font-mono mt-1.5 text-2xl font-semibold tabular-nums text-[#E6855A]">
                {todaySchedule.maghribStr}
              </p>
              <p className="mt-1 text-xs text-[#A39A93]">
                Iftar (Maghrib) · Durée{' '}
                <span className="font-mono tabular-nums text-[#F5F0EB]">
                  {todaySchedule.fastingDurationStr}
                </span>
              </p>
            </button>
          </div>
        </section>

        {/* THE 5 DAILY PRAYERS SECTION */}
        <section id="prieres" className="scroll-mt-24 space-y-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#A39A93] uppercase">
                <span className="h-px w-8 bg-[#E6855A]/70" aria-hidden="true" />
                <span>
                  {selectedCity.name} · {selectedCity.timeZone.replace('Europe/', '')}
                </span>
              </div>
              <h2 className="font-editorial mt-3 text-3xl font-medium tracking-tight text-[#F5F0EB] sm:text-4xl lg:text-5xl">
                Les cinq <em className="italic text-[#E6855A]">prières</em> du jour
              </h2>
            </div>

            {/* Live Next Prayer Countdown Box (editorial style from Screenshot 4 right card) */}
            <div className="terra-card terra-card-active flex w-full items-center justify-between gap-5 rounded-2xl px-5 py-4 md:w-auto">
              <div>
                <p className="text-[11px] tracking-[0.16em] text-[#A39A93] uppercase">
                  Prochaine prière{nextPrayer.isTomorrow ? ' (demain)' : ''}
                </p>
                <p className="mt-0.5 text-base font-semibold text-[#F5F0EB]">
                  {nextPrayer.label}{' '}
                  <span className="font-mono text-sm font-medium tabular-nums text-[#E6855A]">
                    {nextPrayer.timeStr}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xl font-semibold tabular-nums text-[#F3A982] sm:text-2xl">
                  {nextPrayer.countdownStr}
                </p>
                <p className="text-[11px] text-[#706861]">Temps restant</p>
              </div>
            </div>
          </div>

          {/* 5 Prayer Cards Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
            {FIVE_PRAYERS_META.map((prayer, index) => {
              const Icon = getPrayerIcon(prayer.key);
              const isSelected = displayedPrayerKey === prayer.key;
              const isUpcoming = nextPrayer.key === prayer.key;
              return (
                <button
                  key={prayer.key}
                  type="button"
                  onClick={() => setClickedPrayer(prayer.key)}
                  className={`terra-card flex flex-col justify-between rounded-3xl p-5 text-left ${
                    isSelected ? 'terra-card-active' : ''
                  } ${index === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
                        isSelected ? 'terra-icon-tile' : 'terra-icon-tile-muted'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-editorial text-lg text-[#A39A93]" dir="rtl">
                      {prayer.arabic}
                    </span>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F5F0EB]">{prayer.label}</span>
                      {isUpcoming && (
                        <span className="text-[11px] font-medium text-[#E6855A]">Suivante</span>
                      )}
                    </div>
                    <p
                      className={`font-mono mt-1 text-2xl font-semibold tabular-nums sm:text-3xl ${
                        isSelected ? 'text-[#F3A982]' : 'text-[#F5F0EB]'
                      }`}
                    >
                      {prayerTimeMap[prayer.key]}
                    </p>
                    <p className="mt-1.5 text-xs text-[#706861]">{prayer.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Secondary astronomical reference bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-5 text-xs text-[#A39A93] sm:text-sm">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>
                Imsak :{' '}
                <strong className="font-mono font-medium tabular-nums text-[#F5F0EB]">
                  {todaySchedule.imsakStr}
                </strong>
              </span>
              <span>
                Lever du soleil (Chourrouq) :{' '}
                <strong className="font-mono font-medium tabular-nums text-[#F5F0EB]">
                  {todaySchedule.sunriseStr}
                </strong>
              </span>
              <span>
                Méthode :{' '}
                <strong className="font-medium text-[#F5F0EB]">{currentMethod.label}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="text-xs font-medium text-[#E6855A] underline-offset-4 transition hover:underline sm:text-sm"
            >
              Changer de méthode
            </button>
          </div>
        </section>

        {/* FULL 29/30-DAY RAMADAN 1448 SCHEDULE */}
        <RamadanScheduleSection
          city={selectedCity}
          methodLabel={currentMethod.shortLabel}
          days={ramadanDays}
          todayIso={todayIso}
          selectedDayIso={selectedDayIso}
          onSelectDay={setSelectedDayIso}
          fastedDays={fastedDays}
          onToggleFasted={handleToggleFasted}
          monthLength={monthLength}
          onChangeMonthLength={setMonthLength}
        />

        {/* HIJRI 1448 CALENDAR */}
        <HijriCalendarSection
          city={selectedCity}
          methodId={methodId}
          hijriOffsetDays={hijriOffset}
          todayIso={todayIso}
          selectedDayIso={selectedDayIso}
          onSelectDay={setSelectedDayIso}
        />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-[#090807]/90 pb-24 md:pb-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 text-center sm:px-6 md:flex-row md:text-left">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <p className="font-editorial text-xl font-medium text-[#F5F0EB]">
                Ramadancom <em className="italic text-[#E6855A]">1448</em>
              </p>
              <p className="text-xs text-[#706861]">
                développé par Samir Loubani · Belgique &amp; France
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-[#A39A93] sm:text-sm">
            <button
              type="button"
              onClick={() => handleQuickCountryCity('BE')}
              className="transition hover:text-[#E6855A]"
            >
              Belgique
            </button>
            <button
              type="button"
              onClick={() => handleQuickCountryCity('FR')}
              className="transition hover:text-[#E6855A]"
            >
              France
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="transition hover:text-[#E6855A]"
            >
              Rechercher une ville
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="transition hover:text-[#E6855A]"
            >
              Réglages
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (Thumb-zone navigation, compact height < 15% viewport) */}
      <nav
        aria-label="Navigation mobile"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-white/[0.08] bg-[#0C0A09]/92 backdrop-blur-xl pb-safe md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center px-2">
          {(
            [
              { id: 'accueil', label: 'Accueil', icon: Sun, action: () => scrollToSection('accueil', 'accueil') },
              { id: 'prieres', label: 'Prières', icon: Clock, action: () => scrollToSection('prieres', 'prieres') },
              { id: 'ramadan', label: 'Ramadan', icon: Moon, action: () => scrollToSection('ramadan', 'ramadan') },
              { id: 'search', label: 'Rechercher', icon: Search, action: () => setSearchOpen(true) },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active =
              item.id === 'search' ? searchOpen : activeMobileTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition ${
                  active
                    ? 'text-[#E6855A]'
                    : 'text-[#A39A93] hover:text-[#F5F0EB]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-medium tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <CitySearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        selectedCity={selectedCity}
        onSelectCity={handleSelectCity}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        methodId={methodId}
        onChangeMethod={setMethodId}
        hijriOffset={hijriOffset}
        onChangeHijriOffset={setHijriOffset}
        monthLength={monthLength}
        onChangeMonthLength={setMonthLength}
      />
    </div>
  );
}
