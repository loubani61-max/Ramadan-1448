import { useMemo, useState } from 'react';
import { CalendarDays, Clock, Moon } from 'lucide-react';
import type { CityInfo } from '@/src/data/cities';
import type { HijriDate } from '@/src/lib/islamicCalendar';

interface LiveDateTimeCardProps {
  now: Date;
  city: CityInfo;
  hijri: HijriDate;
  gregorianIso: string;
}

function getTimeParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone,
    timeZoneName: 'short',
  }).formatToParts(date);

  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const second = parts.find((p) => p.type === 'second')?.value ?? '00';
  const tzName = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'CET';

  return { hour, minute, second, tzName };
}

function getGregorianParts(iso: string) {
  const date = new Date(`${iso}T12:00:00Z`);
  const weekdayRaw = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(date);
  const weekday = weekdayRaw.charAt(0).toUpperCase() + weekdayRaw.slice(1);

  const dayMonthYear = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);

  return { weekday, dayMonthYear };
}

export function LiveDateTimeCard({
  now,
  city,
  hijri,
  gregorianIso,
}: LiveDateTimeCardProps) {
  const [highlighted, setHighlighted] = useState(true);

  const time = useMemo(() => getTimeParts(now, city.timeZone), [now, city.timeZone]);
  const greg = useMemo(() => getGregorianParts(gregorianIso), [gregorianIso]);

  return (
    <button
      type="button"
      onClick={() => setHighlighted((prev) => !prev)}
      aria-pressed={highlighted}
      aria-label={`Date hégirienne ${hijri.formattedFr} H, date grégorienne ${greg.weekday} ${greg.dayMonthYear}, heure actuelle ${time.hour}:${time.minute}:${time.second} à ${city.name}`}
      className={`terra-card mt-10 w-full cursor-pointer overflow-hidden rounded-3xl p-5 text-left sm:p-7 ${
        highlighted ? 'terra-card-active' : ''
      }`}
    >
      {/* Subtle internal warm horizon glow echoing the editorial screenshots */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_90%_at_85%_50%,rgba(230,133,90,0.1)_0%,transparent_65%),radial-gradient(ellipse_50%_70%_at_12%_0%,rgba(243,169,130,0.07)_0%,transparent_60%)]"
      />

      <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-[1.15fr_auto_1fr_auto_1fr] md:gap-7">
        {/* Zone 1: Date Hégirienne */}
        <div className="flex items-start gap-4">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition ${
              highlighted ? 'terra-icon-tile' : 'terra-icon-tile-muted'
            }`}
          >
            <Moon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#E6855A] uppercase">
              Date hégirienne
            </p>
            <p className="font-editorial mt-1 text-2xl leading-tight font-medium text-[#F5F0EB] sm:text-[1.9rem]">
              {hijri.day} {hijri.monthNameFr}{' '}
              <em className="italic text-[#E6855A]">{hijri.year} H</em>
            </p>
            <p className="mt-1 flex items-center gap-2 text-xs text-[#A39A93]">
              <span dir="rtl" className="text-sm leading-none text-[#F3A982]/90">
                {hijri.monthNameAr}
              </span>
              <span aria-hidden="true">·</span>
              <span>Calendrier lunaire</span>
            </p>
          </div>
        </div>

        {/* Hairline Divider */}
        <div aria-hidden="true" className="hidden h-14 w-px bg-white/[0.08] md:block" />
        <div aria-hidden="true" className="h-px w-full bg-white/[0.07] md:hidden" />

        {/* Zone 2: Date Grégorienne */}
        <div className="flex items-start gap-4">
          <span className="terra-icon-tile-muted flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-[0.2em] text-[#A39A93] uppercase">
              Date grégorienne
            </p>
            <p className="font-editorial mt-1 text-2xl leading-tight font-medium text-[#F5F0EB] sm:text-[1.9rem]">
              {greg.weekday}
            </p>
            <p className="mt-1 text-xs text-[#A39A93] sm:text-sm">{greg.dayMonthYear}</p>
          </div>
        </div>

        {/* Hairline Divider */}
        <div aria-hidden="true" className="hidden h-14 w-px bg-white/[0.08] md:block" />
        <div aria-hidden="true" className="h-px w-full bg-white/[0.07] md:hidden" />

        {/* Zone 3: Heure Actuelle */}
        <div className="flex items-start justify-between gap-4 md:justify-end">
          <div className="flex items-start gap-4 md:flex-row-reverse md:text-right">
            <span className="terra-icon-tile-muted flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
              <Clock className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#A39A93] uppercase">
                Heure actuelle
              </p>
              <p className="font-mono mt-1 flex items-baseline gap-0.5 text-3xl leading-none font-semibold tracking-tight tabular-nums text-[#F5F0EB] sm:text-[2.15rem] md:justify-end">
                <span>
                  {time.hour}:{time.minute}
                </span>
                <span className="text-lg font-medium text-[#E6855A] sm:text-xl">
                  :{time.second}
                </span>
              </p>
              <p className="mt-1.5 text-xs text-[#A39A93]">
                {city.name} · {city.countryName} · {time.tzName}
              </p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
