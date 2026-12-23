import { useEffect, useRef } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { CALC_METHODS, type CalcMethodId } from '@/src/lib/islamicCalendar';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  methodId: CalcMethodId;
  onChangeMethod: (id: CalcMethodId) => void;
  hijriOffset: number;
  onChangeHijriOffset: (offset: number) => void;
  monthLength: 29 | 30;
  onChangeMonthLength: (len: 29 | 30) => void;
}

export function SettingsModal({
  open,
  onClose,
  methodId,
  onChangeMethod,
  hijriOffset,
  onChangeHijriOffset,
  monthLength,
  onChangeMonthLength,
}: SettingsModalProps) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Méthode de calcul et ajustement hégirien"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="terra-card terra-card-active flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl sm:max-w-lg sm:rounded-3xl">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-white/15 sm:hidden" />

        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 pt-4 pb-4 sm:px-6 sm:pt-6">
          <div className="flex items-center gap-3">
            <span className="terra-icon-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-editorial text-2xl font-medium text-[#F5F0EB]">
                Réglages <em className="italic text-[#E6855A]">précis</em>
              </h2>
              <p className="text-xs text-[#A39A93]">Méthode de calcul &amp; observation lunaire</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les réglages"
            className="terra-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#A39A93] hover:text-[#F5F0EB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 pb-safe sm:px-6">
          {/* Calculation method */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium tracking-[0.16em] text-[#A39A93] uppercase">
              Méthode de calcul
            </p>
            <div className="space-y-2">
              {CALC_METHODS.map((m) => {
                const active = m.id === methodId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeMethod(m.id)}
                    className={`terra-card flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left ${
                      active ? 'terra-card-active' : ''
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F5F0EB]">{m.label}</p>
                      <p className="mt-0.5 text-xs text-[#A39A93]">{m.description}</p>
                    </div>
                    <span className="font-mono shrink-0 text-[11px] tabular-nums text-[#E6855A]">
                      {m.angles}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hijri day offset */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium tracking-[0.16em] text-[#A39A93] uppercase">
              Ajustement calendrier hégirien (Nuit du Doute)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: -1, label: '-1 jour' },
                { val: 0, label: 'Standard (0)' },
                { val: 1, label: '+1 jour' },
              ].map((opt) => {
                const active = hijriOffset === opt.val;
                return (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => onChangeHijriOffset(opt.val)}
                    className={`terra-btn min-h-[44px] rounded-xl px-3 text-xs font-semibold ${
                      active ? 'terra-btn-active bg-[#241913] text-[#F3A982]' : 'text-[#A39A93]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ramadan month length */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium tracking-[0.16em] text-[#A39A93] uppercase">
              Durée du mois de Ramadan 1448
            </p>
            <div className="grid grid-cols-2 gap-2">
              {([29, 30] as const).map((len) => {
                const active = monthLength === len;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => onChangeMonthLength(len)}
                    className={`terra-btn min-h-[44px] rounded-xl px-3 text-xs font-semibold ${
                      active ? 'terra-btn-active bg-[#241913] text-[#F3A982]' : 'text-[#A39A93]'
                    }`}
                  >
                    {len} jours
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="terra-btn-primary h-12 w-full rounded-xl text-sm font-semibold"
          >
            Appliquer les réglages
          </button>
        </div>
      </div>
    </div>
  );
}
