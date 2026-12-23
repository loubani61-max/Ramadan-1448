import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Download,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import type { CityInfo } from '@/src/data/cities';
import {
  exportRamadanCsv,
  type RamadanDaySchedule,
} from '@/src/lib/islamicCalendar';

interface RamadanScheduleSectionProps {
  city: CityInfo;
  methodLabel: string;
  days: RamadanDaySchedule[];
  todayIso: string;
  selectedDayIso: string;
  onSelectDay: (isoDate: string) => void;
  fastedDays: Record<string, boolean>;
  onToggleFasted: (ramadanDay: number) => void;
  monthLength: 29 | 30;
  onChangeMonthLength: (len: 29 | 30) => void;
}

type DecadeFilter = 'ALL' | 'FIRST' | 'SECOND' | 'THIRD';

export function RamadanScheduleSection({
  city,
  methodLabel,
  days,
  todayIso,
  selectedDayIso,
  onSelectDay,
  fastedDays,
  onToggleFasted,
  monthLength,
  onChangeMonthLength,
}: RamadanScheduleSectionProps) {
  const [filter, setFilter] = useState<DecadeFilter>('ALL');
  const [activeRamadanDay, setActiveRamadanDay] = useState<number>(1);

  const visibleDays = useMemo(() => {
    if (filter === 'FIRST') return days.filter((d) => d.ramadanDay <= 10);
    if (filter === 'SECOND') return days.filter((d) => d.ramadanDay >= 11 && d.ramadanDay <= 20);
    if (filter === 'THIRD') return days.filter((d) => d.ramadanDay >= 21);
    return days;
  }, [days, filter]);

  const fastedCount = useMemo(
    () => days.filter((d) => fastedDays[String(d.ramadanDay)]).length,
    [days, fastedDays]
  );

  const selectedSchedule = useMemo(
    () =>
      days.find((d) => d.ramadanDay === activeRamadanDay) ??
      days.find((d) => d.isoDate === selectedDayIso) ??
      days[0],
    [activeRamadanDay, days, selectedDayIso]
  );

  const handleRowClick = (row: RamadanDaySchedule) => {
    setActiveRamadanDay(row.ramadanDay);
    onSelectDay(row.isoDate);
  };

  return (
    <section id="ramadan" className="scroll-mt-24 space-y-8">
      {/* Section Header */}
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#A39A93] uppercase">
            <span className="h-px w-8 bg-[#E6855A]/70" aria-hidden="true" />
            <span>Ramadan 1448 · Février – Mars 2027</span>
          </div>
          <h2 className="font-editorial mt-3 text-3xl font-medium tracking-tight text-[#F5F0EB] sm:text-4xl lg:text-5xl">
            Début et fin du <em className="italic text-[#E6855A]">jeûne</em> jour par jour
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A39A93] sm:text-base">
            Horaires complets pour {city.name} ({city.countryName}) · {methodLabel}. Cliquez sur
            un jour pour l’illuminer et suivre votre jeûne.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="flex items-center rounded-xl border border-white/[0.08] bg-[#141210] p-1"
            role="group"
            aria-label="Durée du mois de Ramadan"
          >
            {([29, 30] as const).map((len) => {
              const active = monthLength === len;
              return (
                <button
                  key={len}
                  type="button"
                  onClick={() => onChangeMonthLength(len)}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition ${
                    active
                      ? 'bg-[#261B15] text-[#F5F0EB] shadow-[0_0_16px_-4px_rgba(230,133,90,0.45)] border border-[#E6855A]/45'
                      : 'text-[#A39A93] hover:text-[#F5F0EB] border border-transparent'
                  }`}
                >
                  {len} jours
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => exportRamadanCsv(city, days, methodLabel)}
            className="terra-btn inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold whitespace-nowrap sm:text-sm"
          >
            <Download className="h-4 w-4 text-[#E6855A]" />
            Exporter CSV
          </button>
        </div>
      </div>

      {/* Focused Selected Day Card (like Screenshot 4 editorial spotlight) */}
      {selectedSchedule && (
        <div className="terra-card terra-card-active rounded-3xl p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <div className="terra-icon-tile flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl">
                <span className="font-mono text-lg leading-none font-bold tabular-nums">
                  {String(selectedSchedule.ramadanDay).padStart(2, '0')}
                </span>
                <span className="mt-0.5 text-[10px] font-semibold tracking-wider uppercase opacity-80">
                  Ram.
                </span>
              </div>
              <div>
                <p className="text-xs text-[#E6855A]">
                  {selectedSchedule.hijri.formattedFr}
                  {selectedSchedule.isLaylatAlQadr && ' · Nuit du Destin (27e)'}
                  {!selectedSchedule.isLaylatAlQadr &&
                    selectedSchedule.isOddNight &&
                    ' · Nuit impaire'}
                </p>
                <h3 className="font-editorial mt-0.5 text-2xl font-medium text-[#F5F0EB] sm:text-3xl">
                  {selectedSchedule.gregorianLabel}
                </h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A39A93]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#E6855A]" />
                    Durée du jeûne :{' '}
                    <strong className="font-mono font-medium tabular-nums text-[#F5F0EB]">
                      {selectedSchedule.fastingDurationStr}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Lever du soleil :{' '}
                    <strong className="font-mono font-medium tabular-nums text-[#F5F0EB]">
                      {selectedSchedule.sunriseStr}
                    </strong>
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-auto">
              <div className="rounded-2xl border border-white/[0.07] bg-[#0F0C0A]/80 px-4 py-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A39A93]">
                  <Sunrise className="h-3.5 w-3.5 text-[#E6855A]" />
                  <span>Imsak / Fajr</span>
                </div>
                <p className="font-mono mt-1 text-lg font-semibold tabular-nums text-[#F5F0EB]">
                  {selectedSchedule.imsakStr}{' '}
                  <span className="text-xs font-normal text-[#A39A93]">
                    / {selectedSchedule.fajrStr}
                  </span>
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6855A]/30 bg-[#1B130F]/90 px-4 py-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#F3A982]">
                  <Sunset className="h-3.5 w-3.5 text-[#E6855A]" />
                  <span>Iftar (Maghrib)</span>
                </div>
                <p className="font-mono mt-1 text-lg font-semibold tabular-nums text-[#F5F0EB]">
                  {selectedSchedule.maghribStr}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleFasted(selectedSchedule.ramadanDay)}
                className={`terra-btn col-span-2 flex min-h-[60px] items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold sm:col-span-1 ${
                  fastedDays[String(selectedSchedule.ramadanDay)]
                    ? 'terra-btn-active bg-[#261A13] text-[#F3A982]'
                    : 'text-[#F5F0EB]'
                }`}
              >
                <Check className="h-4 w-4 text-[#E6855A]" />
                {fastedDays[String(selectedSchedule.ramadanDay)]
                  ? 'Jour jeûné'
                  : 'Marquer jeûné'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs + Fasting Progress summary */}
      <div className="flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:items-center">
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0"
          role="tablist"
          aria-label="Filtrer les jours de Ramadan"
        >
          {(
            [
              { id: 'ALL', label: `Tout (${monthLength})` },
              { id: 'FIRST', label: '1re décade (1–10)' },
              { id: 'SECOND', label: '2e décade (11–20)' },
              { id: 'THIRD', label: `10 dernières (21–${monthLength})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`terra-btn min-h-[42px] shrink-0 rounded-xl px-4 text-xs font-semibold whitespace-nowrap sm:text-sm ${
                  active ? 'terra-btn-active bg-[#211712] text-[#F5F0EB]' : 'text-[#A39A93]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-[#A39A93] sm:text-sm">
          <span>
            Suivi du jeûne :{' '}
            <strong className="font-mono font-semibold tabular-nums text-[#F5F0EB]">
              {fastedCount}/{days.length}
            </strong>{' '}
            jours
          </span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#DE794D] to-[#F6BA98] transition-all duration-300"
              style={{ width: `${Math.min(100, (fastedCount / Math.max(1, days.length)) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-3xl border border-white/[0.075] bg-[#12100E]/90 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] text-xs font-medium tracking-wider text-[#A39A93] uppercase">
                <th className="py-4 pr-3 pl-6">Jour</th>
                <th className="px-3 py-4">Date grégorienne</th>
                <th className="px-3 py-4 text-[#F3A982]">Imsak</th>
                <th className="px-3 py-4">Fajr</th>
                <th className="px-3 py-4">Dhuhr</th>
                <th className="px-3 py-4">Asr</th>
                <th className="px-3 py-4 text-[#E6855A]">Iftar / Maghrib</th>
                <th className="px-3 py-4">Isha</th>
                <th className="px-3 py-4">Durée</th>
                <th className="py-4 pr-6 pl-3 text-right">Jeûné</th>
              </tr>
            </thead>
            <tbody>
              {visibleDays.map((row) => {
                const isActive =
                  row.ramadanDay === activeRamadanDay || row.isoDate === todayIso;
                const isFasted = Boolean(fastedDays[String(row.ramadanDay)]);
                return (
                  <tr
                    key={row.isoDate}
                    onClick={() => handleRowClick(row)}
                    className={`cursor-pointer border-b border-white/[0.045] transition-colors last:border-b-0 ${
                      isActive
                        ? 'bg-[#211712]/90 shadow-[inset_0_0_0_1px_rgba(230,133,90,0.42)]'
                        : row.isLaylatAlQadr
                          ? 'bg-[#1A130F]/75 hover:bg-[#211712]/60'
                          : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <td className="py-3.5 pr-3 pl-6">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold tabular-nums ${
                            row.ramadanDay === activeRamadanDay
                              ? 'terra-icon-tile'
                              : row.isLaylatAlQadr
                                ? 'border border-[#E6855A]/50 bg-[#261912] text-[#F3A982]'
                                : 'bg-white/[0.04] text-[#F5F0EB]'
                          }`}
                        >
                          {String(row.ramadanDay).padStart(2, '0')}
                        </span>
                        {row.isLaylatAlQadr && (
                          <Sparkles
                            className="h-3.5 w-3.5 text-[#E6855A]"
                            aria-label="Laylat al-Qadr (27e nuit)"
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className="font-medium text-[#F5F0EB]">{row.dayShortLabel}</span>
                      {row.isLaylatAlQadr && (
                        <span className="ml-2 text-[11px] text-[#E6855A]">27e nuit</span>
                      )}
                      {row.isoDate === todayIso && (
                        <span className="ml-2 text-[11px] text-[#F3A982]">Aujourd’hui</span>
                      )}
                    </td>
                    <td className="font-mono px-3 py-3.5 tabular-nums text-[#F3A982]">
                      {row.imsakStr}
                    </td>
                    <td className="font-mono px-3 py-3.5 tabular-nums text-[#F5F0EB]">
                      {row.fajrStr}
                    </td>
                    <td className="font-mono px-3 py-3.5 tabular-nums text-[#A39A93]">
                      {row.dhuhrStr}
                    </td>
                    <td className="font-mono px-3 py-3.5 tabular-nums text-[#A39A93]">
                      {row.asrStr}
                    </td>
                    <td className="font-mono px-3 py-3.5 font-semibold tabular-nums text-[#E6855A]">
                      {row.maghribStr}
                    </td>
                    <td className="font-mono px-3 py-3.5 tabular-nums text-[#A39A93]">
                      {row.ishaStr}
                    </td>
                    <td className="font-mono px-3 py-3.5 text-xs tabular-nums text-[#A39A93]">
                      {row.fastingDurationStr}
                    </td>
                    <td className="py-3.5 pr-6 pl-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFasted(row.ramadanDay);
                        }}
                        aria-label={`Marquer le jour ${row.ramadanDay} comme ${
                          isFasted ? 'non jeûné' : 'jeûné'
                        }`}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                          isFasted
                            ? 'border-[#E6855A]/60 bg-[#E6855A]/20 text-[#F3A982] shadow-[0_0_14px_-2px_rgba(230,133,90,0.45)]'
                            : 'border-white/10 bg-white/[0.03] text-transparent hover:border-[#E6855A]/40 hover:text-[#E6855A]/60'
                        }`}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards (crisp, zero horizontal overflow) */}
      <div className="space-y-3 md:hidden">
        {visibleDays.map((row) => {
          const isActive = row.ramadanDay === activeRamadanDay;
          const isFasted = Boolean(fastedDays[String(row.ramadanDay)]);
          return (
            <div
              key={row.isoDate}
              role="button"
              tabIndex={0}
              onClick={() => handleRowClick(row)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleRowClick(row);
                }
              }}
              className={`terra-card cursor-pointer rounded-2xl p-4 ${
                isActive ? 'terra-card-active' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold tabular-nums ${
                      isActive ? 'terra-icon-tile' : 'terra-icon-tile-muted'
                    }`}
                  >
                    {String(row.ramadanDay).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#F5F0EB]">
                      {row.dayShortLabel}
                      {row.isLaylatAlQadr && (
                        <span className="ml-2 text-[11px] font-normal text-[#E6855A]">
                          · 27e nuit
                        </span>
                      )}
                    </p>
                    <p className="font-mono text-[11px] tabular-nums text-[#A39A93]">
                      Durée {row.fastingDurationStr}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFasted(row.ramadanDay);
                  }}
                  aria-label={`Marquer le jour ${row.ramadanDay} comme ${
                    isFasted ? 'non jeûné' : 'jeûné'
                  }`}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition ${
                    isFasted
                      ? 'border-[#E6855A]/60 bg-[#E6855A]/20 text-[#F3A982] shadow-[0_0_16px_-2px_rgba(230,133,90,0.4)]'
                      : 'border-white/10 bg-white/[0.03] text-[#706861]'
                  }`}
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-white/[0.06] pt-3">
                <div className="flex items-center justify-between rounded-xl bg-white/[0.025] px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A39A93]">
                    <Moon className="h-3 w-3 text-[#F3A982]" />
                    Imsak
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#F5F0EB]">
                    {row.imsakStr}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#1C1410]/90 px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#F3A982]">
                    <Sunset className="h-3 w-3 text-[#E6855A]" />
                    Iftar
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#E6855A]">
                    {row.maghribStr}
                  </span>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-5 gap-1.5 text-center">
                {[
                  { label: 'Fajr', val: row.fajrStr },
                  { label: 'Dhuhr', val: row.dhuhrStr },
                  { label: 'Asr', val: row.asrStr },
                  { label: 'Maghrib', val: row.maghribStr },
                  { label: 'Isha', val: row.ishaStr },
                ].map((p) => (
                  <div key={p.label} className="rounded-lg bg-white/[0.02] py-1.5">
                    <p className="text-[10px] text-[#706861]">{p.label}</p>
                    <p className="font-mono text-[11px] font-medium tabular-nums text-[#F5F0EB]">
                      {p.val}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle note matching French religious context */}
      <p className="flex items-start gap-2.5 text-xs leading-relaxed text-[#706861]">
        <Sun className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6855A]/80" />
        <span>
          Les dates du Ramadan 1448 (début prévisionnel le 8 février 2027) reposent sur les calculs
          astronomiques. La date officielle est confirmée la veille au soir lors de la Nuit du
          Doute par les instances musulmanes de Belgique et de France. Utilisez le bouton{' '}
          <strong className="font-medium text-[#A39A93]">Méthode &amp; Ajustement</strong> pour
          décaler d’un jour si nécessaire.
        </span>
      </p>
    </section>
  );
}
