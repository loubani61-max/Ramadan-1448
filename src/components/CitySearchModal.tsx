import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, MapPin, Search, X } from 'lucide-react';
import { CITIES, type CityInfo, type CountryCode } from '@/src/data/cities';

interface CitySearchModalProps {
  open: boolean;
  onClose: () => void;
  selectedCity: CityInfo;
  onSelectCity: (city: CityInfo) => void;
}

type CountryFilter = 'ALL' | CountryCode;

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-'’]/g, ' ');
}

export function CitySearchModal({
  open,
  onClose,
  selectedCity,
  onSelectCity,
}: CitySearchModalProps) {
  const [countryFilter, setCountryFilter] = useState<CountryFilter>(selectedCity.country);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const selectedCountryRef = useRef(selectedCity.country);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    selectedCountryRef.current = selectedCity.country;
  }, [selectedCity.country]);

  useEffect(() => {
    if (!open) return;
    setCountryFilter(selectedCountryRef.current);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const counts = useMemo(() => {
    const be = CITIES.filter((c) => c.country === 'BE').length;
    const fr = CITIES.filter((c) => c.country === 'FR').length;
    return { all: CITIES.length, be, fr };
  }, []);

  const filteredCities = useMemo(() => {
    const q = normalizeText(query.trim());
    return CITIES.filter((city) => {
      if (countryFilter !== 'ALL' && city.country !== countryFilter) return false;
      if (!q) return true;
      const haystack = normalizeText(
        [city.name, city.region, city.postalCode, city.countryName, ...(city.aliases ?? [])].join(
          ' '
        )
      );
      return haystack.includes(q);
    }).sort((a, b) => {
      if (a.id === selectedCity.id) return -1;
      if (b.id === selectedCity.id) return 1;
      if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
      return a.name.localeCompare(b.name, 'fr');
    });
  }, [countryFilter, query, selectedCity.id]);

  if (!open) return null;

  const handleChoose = (city: CityInfo) => {
    onSelectCity(city);
    setQuery('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Rechercher une ville en Belgique ou en France"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="terra-card terra-card-active flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-3xl sm:max-w-2xl sm:rounded-3xl">
        {/* Mobile grab bar */}
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-white/15 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 pt-4 pb-4 sm:px-7 sm:pt-6">
          <div>
            <p className="text-xs tracking-[0.2em] text-[#E6855A] uppercase">Rechercher</p>
            <h2 className="font-editorial mt-1 text-2xl font-medium text-[#F5F0EB] sm:text-3xl">
              Choisissez votre <em className="italic text-[#E6855A]">ville</em>
            </h2>
            <p className="mt-1 text-xs text-[#A39A93] sm:text-sm">
              Belgique &amp; France · horaires calculés selon les coordonnées exactes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la recherche"
            className="terra-btn flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#A39A93] hover:text-[#F5F0EB]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Country selector + search input */}
        <div className="space-y-4 border-b border-white/[0.06] px-5 py-4 sm:px-7">
          <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Filtrer par pays">
            {(
              [
                { id: 'BE', label: 'Belgique', code: 'BE', count: counts.be },
                { id: 'FR', label: 'France', code: 'FR', count: counts.fr },
                { id: 'ALL', label: 'Les deux', code: 'BE · FR', count: counts.all },
              ] as const
            ).map((tab) => {
              const active = countryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCountryFilter(tab.id);
                    listRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`terra-btn flex min-h-[44px] flex-col items-center justify-center rounded-xl px-2 py-2 text-center sm:flex-row sm:gap-2 sm:px-4 ${
                    active ? 'terra-btn-active bg-[#1E1713] text-[#F5F0EB]' : 'text-[#A39A93]'
                  }`}
                >
                  <span className="text-sm font-semibold whitespace-nowrap">{tab.label}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#E6855A]">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#A39A93]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                countryFilter === 'BE'
                  ? 'Bruxelles, Anvers, Liège, Charleroi, 1000...'
                  : countryFilter === 'FR'
                    ? 'Paris, Marseille, Lyon, Lille, 75000...'
                    : 'Rechercher une ville ou un code postal...'
              }
              className="h-12 w-full rounded-xl border border-white/10 bg-[#0F0D0B] pr-10 pl-11 text-sm text-[#F5F0EB] placeholder-[#706861] transition focus:border-[#E6855A]/60 focus:shadow-[0_0_24px_-4px_rgba(230,133,90,0.3)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#A39A93] hover:text-[#F5F0EB]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* City list */}
        <div ref={listRef} className="flex-1 overflow-y-auto px-5 py-4 pb-safe sm:px-7">
          {filteredCities.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-editorial text-xl text-[#F5F0EB]">Aucune ville trouvée</p>
              <p className="mt-1 text-sm text-[#A39A93]">
                Essayez un autre nom ou sélectionnez « Les deux » pays.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCountryFilter('ALL');
                }}
                className="terra-btn mt-5 inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-medium"
              >
                Afficher toutes les villes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredCities.map((city) => {
                const isSelected = city.id === selectedCity.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => handleChoose(city)}
                    className={`terra-card flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left ${
                      isSelected ? 'terra-card-active' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isSelected ? 'terra-icon-tile' : 'terra-icon-tile-muted'
                        }`}
                      >
                        <MapPin className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#F5F0EB]">{city.name}</p>
                        <p className="truncate text-xs text-[#A39A93]">
                          {city.countryName} · {city.postalCode}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-[#E6855A]" aria-label="Ville sélectionnée" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
