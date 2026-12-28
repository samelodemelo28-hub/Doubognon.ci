import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CalendarRange,
  FileSignature,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ProviderCard } from '../components/SharedUI';
import { YangoSearchMapCard } from '../components/YangoSearchMapCard';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  formatPrice,
  isProviderPresent,
  normalizeText,
  TRADE_COLORS,
} from '../data/proxiData';
import { Provider } from '../types/proxi';

interface EmployeesViewProps {
  providers: Provider[];
  categories: string[];
  getRatingLabel: (id: number) => string;
  getStarCount: (id: number) => number;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  onViewProvider: (id: number) => void;
  onBack?: () => void;
  likedIds: number[];
  onToggleLike: (id: number) => void;
  getCommentCount: (id: number) => number;
  onOpenComments: (id: number) => void;
  onOpenChat?: (id: number) => void;
}

type ContractFilter = 'tous' | 'mois' | 'contrat' | 'an';
type SortMode = 'exp' | 'price' | 'distance' | 'stars';

function formatContractSalary(baseDaily: number, filter: ContractFilter): string {
  const monthly = Math.max(45000, Math.round((baseDaily * 18) / 5000) * 5000);
  if (filter === 'contrat') {
    return `${formatPrice(monthly * 6)} / contrat`;
  }
  if (filter === 'an') {
    return `${formatPrice(monthly * 12)} / an`;
  }
  return `${formatPrice(monthly)} / mois`;
}

export function EmployeesView({
  providers,
  categories,
  getRatingLabel,
  getStarCount,
  userCity,
  distanceDeltaMeters = 0,
  onViewProvider,
  onBack,
  likedIds,
  onToggleLike,
  getCommentCount,
  onOpenComments,
  onOpenChat,
}: EmployeesViewProps) {
  const { config } = useSiteConfig();
  const [contractFilter, setContractFilter] = useState<ContractFilter>('tous');
  const [sortBy, setSortBy] = useState<SortMode>('exp');
  const [query, setQuery] = useState('');
  const [selectedTrade, setSelectedTrade] = useState<string>('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const onlineWorkers = useMemo(() => {
    const norm = normalizeText(query.trim());
    return providers
      .filter((p) => {
        if (selectedTrade && p.m !== selectedTrade) return false;
        if (!norm) return true;
        return normalizeText(`${p.nom} ${p.m} ${p.sv} ${p.q}`).includes(norm);
      })
      .sort((a, b) => {
        const onlineDiff = Number(isProviderPresent(b)) - Number(isProviderPresent(a));
        if (sortBy === 'price') return a.prix - b.prix || onlineDiff;
        if (sortBy === 'distance') return a.d - b.d || onlineDiff;
        if (sortBy === 'stars') return getStarCount(b.id) - getStarCount(a.id) || onlineDiff;
        return onlineDiff || b.ans - a.ans || a.d - b.d;
      });
  }, [providers, query, selectedTrade, sortBy, getStarCount]);

  const topTrades = useMemo(
    () => categories.slice().sort((a, b) => a.localeCompare(b, 'fr')),
    [categories],
  );

  return (
    <div className="space-y-4 pb-10">
      {/* Edge-to-edge full-bleed animated map placed ABOVE search bar & buttons */}
      <div className="-mx-4 sm:-mx-6 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)]">
        <YangoSearchMapCard
          providers={onlineWorkers}
          query={query}
          selectedTrade={selectedTrade}
          userCity={userCity}
          distanceDeltaMeters={distanceDeltaMeters}
          onSelectProvider={onViewProvider}
          fullBleed
          compact
        />
      </div>

      {/* Ultra-simple top bar: Back arrow + Big full-width search bar with filter icon inside */}
      <div className="flex items-center gap-2">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Retour"
            className="w-11 h-11 rounded-full bg-white/55 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/15 dark:border-white/15 text-[#4a2511] dark:text-[#fbf2e9] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        <div className="relative flex-1 flex items-center">
          <Search
            className="w-4.5 h-4.5 text-[#4a2511] dark:text-[#e0b084] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Rechercher un professionnel${
              contractFilter === 'tous'
                ? ''
                : ` (${contractFilter === 'mois' ? 'mois' : contractFilter === 'contrat' ? 'contrat' : 'année'})`
            }…`}
            aria-label="Rechercher un professionnel"
            className="w-full min-h-[50px] pl-11 pr-20 py-2.5 rounded-full border border-[#4a2511]/20 dark:border-white/20 focus:border-[#4a2511] bg-[var(--card)] text-[#111111] dark:text-[#fbf2e9] text-sm sm:text-base placeholder:text-[var(--mute)] shadow-sm"
          />
          {(query || selectedTrade || contractFilter !== 'tous' || sortBy !== 'exp') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedTrade('');
                setContractFilter('tous');
                setSortBy('exp');
              }}
              aria-label="Effacer"
              className="absolute right-12 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[var(--card-subtle)] text-[var(--mute)] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-label="Filtres"
            aria-expanded={filtersOpen}
            className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              filtersOpen || selectedTrade || contractFilter !== 'tous' || sortBy !== 'exp'
                ? 'bg-[#4a2511] text-white border-[#4a2511]'
                : 'bg-white text-[#4a2511] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
            }`}
          >
            <SlidersHorizontal className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Segmented dock matching Prestataires page, tailored to Professionnel contracts: Tous | Mois | Contrat | Année */}
      <div
        className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#e6e3df] dark:bg-[#232120] border border-[#4a2511]/12 dark:border-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]"
        role="group"
        aria-label="Durée du contrat"
      >
        {[
          { key: 'tous' as const, label: 'Tous', hint: 'Complet', Icon: LayoutGrid },
          { key: 'mois' as const, label: 'Mois', hint: '30 jours', Icon: CalendarDays },
          { key: 'contrat' as const, label: 'Contrat', hint: '6 mois', Icon: FileSignature },
          { key: 'an' as const, label: 'Année', hint: '12 mois', Icon: CalendarRange },
        ].map(({ key, label, hint, Icon }) => {
          const active = contractFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setContractFilter(key)}
              className={`min-h-[46px] px-1.5 py-1.5 rounded-xl border flex flex-col items-center justify-center leading-tight whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[#4a2511] text-white border-[#4a2511] shadow-[0_4px_12px_-3px_rgba(74,37,17,0.58)]'
                  : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6] dark:hover:bg-[#323338]'
              }`}
            >
              <span className="inline-flex items-center gap-1 text-[11.5px] sm:text-xs font-extrabold">
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active ? 'text-white' : 'text-[#4a2511] dark:text-[#a1a1aa]'
                  }`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </span>
              <span
                className={`text-[9.5px] font-semibold mt-0.5 ${
                  active ? 'text-white/80' : 'text-[#6b7280] dark:text-[#a1a1aa]'
                }`}
              >
                {hint}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ordered filter drawer (Sorting + Colored trade names A→Z, NO icons) */}
      {filtersOpen && (
        <div className="rounded-2xl bg-[var(--card)] border border-[var(--line)] p-4 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--mute)]">
              1. Trier par ordre
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'exp' as const, label: 'Expérience' },
                { key: 'stars' as const, label: 'Meilleures notes' },
                { key: 'price' as const, label: 'Prix croissant' },
                { key: 'distance' as const, label: 'Plus proche' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSortBy(opt.key)}
                  className={`min-h-[32px] px-3 rounded-full border text-xs font-bold cursor-pointer transition-colors ${
                    sortBy === opt.key
                      ? 'bg-[#4a2511] text-white border-[#4a2511]'
                      : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[var(--line)]">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--mute)]">
              2. Métiers disponibles A → Z ({topTrades.length})
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 max-h-56 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedTrade('');
                  setQuery('');
                  setFiltersOpen(false);
                }}
                className={`bg-transparent border-0 p-0 text-sm cursor-pointer hover:underline underline-offset-4 ${
                  !selectedTrade && !query
                    ? 'font-extrabold text-[#4a2511] dark:text-[#e0b084] underline'
                    : 'font-semibold text-[#111111] dark:text-[#e5e7eb]'
                }`}
              >
                Tous les métiers
              </button>
              {topTrades.map((trade) => {
                const active = selectedTrade === trade || query === trade;
                return (
                  <button
                    key={trade}
                    type="button"
                    onClick={() => {
                      setSelectedTrade(active ? '' : trade);
                      setQuery(active ? '' : trade);
                      setFiltersOpen(false);
                    }}
                    className={`bg-transparent border-0 p-0 text-sm cursor-pointer hover:underline underline-offset-4 transition-all ${
                      active
                        ? 'font-extrabold text-[#4a2511] dark:text-[#e0b084] underline'
                        : 'font-medium text-[#111111] dark:text-[#e5e7eb]'
                    }`}
                  >
                    {trade}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <p className="text-xs font-semibold text-[var(--mute)] tabular-nums px-1">
        {onlineWorkers.length} professionnel{onlineWorkers.length > 1 ? 's' : ''} ·{' '}
        {contractFilter === 'tous'
          ? 'Tous les contrats'
          : contractFilter === 'mois'
          ? 'Par mois'
          : contractFilter === 'contrat'
          ? 'Contrat (6 mois)'
          : 'À l’année'}
        {selectedTrade && (
          <span
            className="font-extrabold"
            style={{ color: config.tradeColors?.[selectedTrade] || TRADE_COLORS[selectedTrade] || '#6b3e26' }}
          >
            {' '}· {selectedTrade}
          </span>
        )}
      </p>

      {/* Unified full-bleed profile card grid */}
      {onlineWorkers.length > 0 ? (
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {onlineWorkers.slice(0, 48).map((worker, idx) => (
            <div
              key={worker.id}
              style={{ animationDelay: `${Math.min(idx * 40, 320)}ms` }}
              className="proxi-emp-in"
            >
              <ProviderCard
                provider={worker}
                ratingLabel={getRatingLabel(worker.id)}
                starCount={getStarCount(worker.id)}
                userCity={userCity}
                distanceDeltaMeters={distanceDeltaMeters}
                onOpen={onViewProvider}
                compact
                priceLabelOverride={formatContractSalary(worker.prix, contractFilter)}
                liked={likedIds.includes(worker.id)}
                commentCount={getCommentCount(worker.id)}
                onToggleLike={onToggleLike}
                onOpenComments={onOpenComments}
                onOpenChat={onOpenChat}
              />
            </div>
          ))}
        </section>
      ) : (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-8 text-center space-y-2">
          <p className="font-display font-bold text-[#111111] dark:text-[#fbf2e9]">
            Aucun professionnel ne correspond à cette recherche.
          </p>
          <p className="text-xs text-[var(--mute)]">
            Essayez un autre métier ou réinitialisez les filtres.
          </p>
        </div>
      )}
    </div>
  );
}
