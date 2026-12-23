import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Moon } from 'lucide-react';
import type { CityInfo } from '@/src/data/cities';
import {
  buildHijriMonthDays,
  computeDailySchedule,
  formatGregorianLongFr,
  HIJRI_MONTHS_AR,
  HIJRI_MONTHS_FR,
  ISLAMIC_EVENTS_1448,
  WEEKDAYS_SHORT_FR,
  type CalcMethodId,
} from '@/src/lib/islamicCalendar';

interface HijriCalendarSectionProps {
  city: CityInfo;
  methodId: CalcMethodId;
  hijriOffsetDays: number;
  todayIso: string;
  selectedDayIso: string;
  onSelectDay: (isoDate: string) => void;
}

export function HijriCalendarSection({
  city,
  methodId,
  hijriOffsetDays,
  todayIso,
  selectedDayIso,
  onSelectDay,
}: HijriCalendarSectionProps) {
  const [hijriMonth, setHijriMonth] = useState<number>(9); // Start on Ramadan 1448 (month 9)
  const hijriYear = 1448;

  const days = useMemo(
    () => buildHijriMonthDays(hijriYear, hijriMonth, hijriOffsetDays),
    [hijriMonth, hijriOffsetDays]
  );

  const monthEvents = useMemo(
    () => ISLAMIC_EVENTS_1448.filter((ev) => ev.month === hijriMonth),
    [hijriMonth]
  );

  const leadingBlanks = days.length > 0 ? days[0].weekdayIndex : 0;

  const selectedSchedule = useMemo(
    () => computeDailySchedule(city, selectedDayIso, methodId, hijriOffsetDays),
    [city, selectedDayIso, methodId, hijriOffsetDays]
  );

  const gregorianSpan = useMemo(() => {
    if (days.length === 0) return '';
    const first = days[0];
    const last = days[days.length - 1];
    const y1 = first.isoDate.slice(0, 4);
    const y2 = last.isoDate.slice(0, 4);
    const yearSuffix = y1 === y2 ? y1 : `${y1} – ${y2}`;
    if (first.gregorianMonthShort === last.gregorianMonthShort) {
      return `${first.gregorianMonthShort} ${yearSuffix}`;
    }
    return `${first.gregorianMonthShort} – ${last.gregorianMonthShort} ${yearSuffix}`;
  }, [days]);

  const handlePrev = () => setHijriMonth((m) => (m <= 1 ? 12 : m - 1));
  const handleNext = () => setHijriMonth((m) => (m >= 12 ? 1 : m + 1));

  return (
    <section id="calendrier-hegire" className="scroll-mt-24 space-y-8">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#A39A93] uppercase">
            <span className="h-px w-8 bg-[#E6855A]/70" aria-hidden="true" />
            <span>Année hégirienne {hijriYear} H</span>
          </div>
          <h2 className="font-editorial mt-3 text-3xl font-medium tracking-tight text-[#F5F0EB] sm:text-4xl lg:text-5xl">
            Calendrier <em className="italic text-[#E6855A]">hégirien</em> 1448
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A39A93] sm:text-base">
            Parcourez les 12 mois lunaires de l’an 1448 de l’Hégire et sélectionnez une date pour
            consulter ses cinq prières et son jeûne.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHijriMonth(9)}
          className={`terra-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold whitespace-nowrap sm:text-sm ${
            hijriMonth === 9 ? 'terra-btn-active text-[#F3A982]' : ''
          }`}
        >
          <Moon className="h-4 w-4 text-[#E6855A]" />
          Aller à Ramadan 1448
        </button>
      </div>

      {/* Main calendar split */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Calendar grid */}
        <div className="terra-card rounded-3xl p-4 sm:p-6 lg:col-span-8">
          {/* Month navigation header */}
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Mois hégirien précédent"
              className="terra-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#F5F0EB]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="text-center">
              <div className="flex flex-wrap items-baseline justify-center gap-x-2.5">
                <h3 className="font-editorial text-2xl font-medium text-[#F5F0EB] sm:text-3xl">
                  {HIJRI_MONTHS_FR[hijriMonth - 1]}{' '}
                  <em className="italic text-[#E6855A]">{hijriYear}</em>
                </h3>
                <span className="text-sm text-[#A39A93]" dir="rtl">
                  {HIJRI_MONTHS_AR[hijriMonth - 1]}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#706861]">{gregorianSpan}</p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Mois hégirien suivant"
              className="terra-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#F5F0EB]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center sm:gap-2">
            {WEEKDAYS_SHORT_FR.map((wd) => (
              <div
                key={wd}
                className="py-1 text-[11px] font-medium tracking-wider text-[#706861] uppercase"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="mt-1 grid grid-cols-7 gap-1.5 sm:gap-2">
            {Array.from({ length: leadingBlanks }).map((_, idx) => (
              <div key={`blank-${idx}`} className="aspect-square" />
            ))}
            {days.map((day) => {
              const isSelected = day.isoDate === selectedDayIso;
              const isToday = day.isoDate === todayIso;
              const isRamadan = day.hijri.month === 9;
              const hasEvent = day.events.length > 0;
              return (
                <button
                  key={day.isoDate}
                  type="button"
                  onClick={() => onSelectDay(day.isoDate)}
                  aria-label={`${day.hijri.formattedFr} (${day.gregorianDay} ${day.gregorianMonthShort})`}
                  className={`group relative flex aspect-square min-h-[44px] flex-col items-center justify-center rounded-xl border p-1 transition duration-200 ${
                    isSelected
                      ? 'border-[#E6855A]/75 bg-[#261912] text-[#F5F0EB] shadow-[0_0_22px_-3px_rgba(230,133,90,0.45)]'
                      : isToday
                        ? 'border-[#E6855A]/45 bg-[#1B1410] text-[#F5F0EB]'
                        : isRamadan
                          ? 'border-white/[0.06] bg-white/[0.025] text-[#F5F0EB] hover:border-[#E6855A]/45 hover:bg-[#1E1612]'
                          : 'border-white/[0.04] bg-transparent text-[#F5F0EB] hover:border-[#E6855A]/38 hover:bg-white/[0.03]'
                  }`}
                >
                  <span
                    className={`font-mono text-sm leading-none font-semibold tabular-nums sm:text-base ${
                      isSelected
                        ? 'text-[#F3A982]'
                        : hasEvent
                          ? 'text-[#E6855A]'
                          : 'text-[#F5F0EB]'
                    }`}
                  >
                    {day.hijri.day}
                  </span>
                  <span className="font-mono mt-1 text-[10px] leading-none tabular-nums text-[#706861] group-hover:text-[#A39A93]">
                    {day.gregorianDay}
                    <span className="hidden sm:inline"> {day.gregorianMonthShort}</span>
                  </span>
                  {hasEvent && (
                    <span
                      aria-hidden="true"
                      className="mt-0.5 h-1 w-1 rounded-full bg-[#E6855A]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick month jumper */}
          <div className="mt-6 flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.06] pt-4 pb-1">
            {HIJRI_MONTHS_FR.map((label, idx) => {
              const mNum = idx + 1;
              const active = mNum === hijriMonth;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setHijriMonth(mNum)}
                  className={`min-h-[36px] shrink-0 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition ${
                    active
                      ? 'border-[#E6855A]/55 bg-[#241913] text-[#F3A982] shadow-[0_0_16px_-4px_rgba(230,133,90,0.4)]'
                      : 'border-white/[0.06] bg-white/[0.02] text-[#A39A93] hover:border-[#E6855A]/30 hover:text-[#F5F0EB]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected day prayer panel & events */}
        <div className="space-y-4 lg:col-span-4">
          <div className="terra-card terra-card-active rounded-3xl p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="terra-icon-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#E6855A]">Date sélectionnée</p>
                <p className="truncate text-base font-semibold text-[#F5F0EB]">
                  {selectedSchedule.hijri.formattedFr} H
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-[#A39A93]">
              {formatGregorianLongFr(selectedSchedule.isoDate)} · {city.name}
            </p>

            <div className="mt-4 divide-y divide-white/[0.06] border-t border-white/[0.06]">
              {[
                { label: 'Début jeûne (Imsak)', val: selectedSchedule.imsakStr, highlight: false },
                { label: 'Fajr', val: selectedSchedule.fajrStr, highlight: false },
                { label: 'Dhuhr', val: selectedSchedule.dhuhrStr, highlight: false },
                { label: 'Asr', val: selectedSchedule.asrStr, highlight: false },
                { label: 'Fin jeûne (Maghrib)', val: selectedSchedule.maghribStr, highlight: true },
                { label: 'Isha', val: selectedSchedule.ishaStr, highlight: false },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2.5 text-sm">
                  <span className={item.highlight ? 'font-medium text-[#F3A982]' : 'text-[#A39A93]'}>
                    {item.label}
                  </span>
                  <span
                    className={`font-mono tabular-nums ${
                      item.highlight ? 'font-semibold text-[#E6855A]' : 'text-[#F5F0EB]'
                    }`}
                  >
                    {item.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="terra-card rounded-3xl p-5 sm:p-6">
            <p className="text-xs tracking-[0.18em] text-[#A39A93] uppercase">
              Dates clés · 1448 H
            </p>
            <div className="mt-4 space-y-3">
              {(monthEvents.length > 0 ? monthEvents : ISLAMIC_EVENTS_1448.slice(5, 9)).map(
                (ev) => (
                  <button
                    key={`${ev.month}-${ev.day}-${ev.title}`}
                    type="button"
                    onClick={() => setHijriMonth(ev.month)}
                    className="flex w-full items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-left transition hover:border-[#E6855A]/40 hover:bg-[#1E1612]"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#F5F0EB]">{ev.title}</p>
                      <p className="mt-0.5 text-xs text-[#706861]">{ev.subtitle}</p>
                    </div>
                    <span className="font-mono shrink-0 text-xs tabular-nums text-[#E6855A]">
                      {ev.day} {HIJRI_MONTHS_FR[ev.month - 1].split(' ')[0]}
                    </span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
