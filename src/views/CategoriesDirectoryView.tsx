import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { isProviderPresent, normalizeText, TRADE_COLORS } from '../data/proxiData';
import { Provider } from '../types/proxi';

interface CategoriesDirectoryViewProps {
  categories: string[];
  providers: Provider[];
  onSelectTrade: (trade: string) => void;
  onBack: () => void;
}

type DirectorySort = 'alpha' | 'count';

/**
 * Simple search-first directory displaying ONLY trade names (A → Z, NO icons, NO menu bar),
 * reached via "En savoir plus" buttons on the home page.
 */
export function CategoriesDirectoryView({
  categories,
  providers,
  onSelectTrade,
  onBack,
}: CategoriesDirectoryViewProps) {
  const { config } = useSiteConfig();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<DirectorySort>('alpha');
  const [onlyWithPros, setOnlyWithPros] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of providers) {
      if (!isProviderPresent(p)) continue;
      map.set(p.m, (map.get(p.m) || 0) + 1);
    }
    return map;
  }, [providers]);

  const filtered = useMemo(() => {
    const norm = normalizeText(query.trim());
    return categories
      .filter((t) => {
        if (onlyWithPros && (counts.get(t) || 0) === 0) return false;
        return !norm || normalizeText(t).includes(norm);
      })
      .sort((a, b) =>
        sortBy === 'count'
          ? (counts.get(b) || 0) - (counts.get(a) || 0) || a.localeCompare(b, 'fr')
          : a.localeCompare(b, 'fr'),
      );
  }, [categories, query, sortBy, onlyWithPros, counts]);

  return (
    <div className="space-y-4 pb-10 pt-2">
      {/* Simple top bar: Back arrow + Search bar with filter icon inside (NO menu bar) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Retour"
          className="w-11 h-11 rounded-full bg-white/55 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/15 dark:border-white/15 text-[#4a2511] dark:text-[#fbf2e9] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="relative flex-1 flex items-center">
          <Search
            className="w-4.5 h-4.5 text-[#6b3e26] dark:text-[#ffd60a] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un métier…"
            aria-label="Rechercher un métier"
            className="w-full min-h-[50px] pl-11 pr-20 py-2.5 rounded-full border border-[#4a2511]/20 dark:border-white/20 focus:border-[#6b3e26] bg-[var(--card)] text-[#111111] dark:text-[#fbf2e9] text-sm sm:text-base placeholder:text-[var(--mute)] shadow-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Effacer"
              className="absolute right-12 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[var(--card-subtle)] text-[var(--mute)] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-label="Filtrer les métiers"
            aria-expanded={filtersOpen}
            className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              filtersOpen || sortBy !== 'alpha' || onlyWithPros
                ? 'bg-[#4a2511] text-white border-[#4a2511]'
                : 'bg-white text-[#4a2511] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
            }`}
          >
            <SlidersHorizontal className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {filtersOpen && (
        <div className="rounded-2xl bg-[var(--card)] border border-[var(--line)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--mute)]">
              Tri :
            </span>
            {[
              { key: 'alpha' as const, label: 'A → Z' },
              { key: 'count' as const, label: 'Plus de profils' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key)}
                className={`min-h-[32px] px-3 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                  sortBy === opt.key
                    ? 'bg-[#4a2511] text-white border-[#4a2511]'
                    : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOnlyWithPros((v) => !v)}
            className={`min-h-[32px] px-3 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
              onlyWithPros
                ? 'bg-[#4a2511] text-white border-[#4a2511]'
                : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
            }`}
          >
            Avec profils disponibles uniquement
          </button>
        </div>
      )}

      <div className="flex items-baseline justify-between gap-2 px-1">
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
          Tous les métiers
        </h1>
        <span className="text-xs font-semibold text-[var(--mute)] tabular-nums">
          {filtered.length} catégorie{filtered.length > 1 ? 's' : ''}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((trade) => {
            const color = config.tradeColors?.[trade] || TRADE_COLORS[trade] || '#6b3e26';
            const total = counts.get(trade) || 0;
            return (
              <button
                key={trade}
                type="button"
                onClick={() => onSelectTrade(trade)}
                className="group rounded-2xl p-4 text-left bg-[var(--card)] border border-[var(--line)] hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-2"
                style={{ borderLeftWidth: '5px', borderLeftColor: color }}
              >
                <div className="min-w-0">
                  <h2
                    className="font-display font-extrabold text-sm sm:text-base truncate leading-snug"
                    style={{ color }}
                  >
                    {trade}
                  </h2>
                  <p className="text-[11px] font-semibold text-[var(--mute)] tabular-nums mt-0.5">
                    {total > 0 ? `${total} profil${total > 1 ? 's' : ''}` : 'Découvrir'}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  style={{ color }}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-8 text-center text-sm text-[var(--mute)]">
          Aucune catégorie ne correspond à « {query} ».
        </div>
      )}
    </div>
  );
}
