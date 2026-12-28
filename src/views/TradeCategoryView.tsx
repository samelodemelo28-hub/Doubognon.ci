import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Clock,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { ScrollReveal } from '../components/ScrollReveal';
import { ProviderCard } from '../components/SharedUI';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  formatPrice,
  isProviderPresent,
  normalizeText,
  TRADE_COLORS,
  TRADE_PRICES,
  TRADE_SERVICES,
} from '../data/proxiData';
import { Provider } from '../types/proxi';

interface TradeCategoryViewProps {
  trade: string;
  providers: Provider[];
  allCategories: string[];
  getRatingLabel: (id: number) => string;
  getStarCount: (id: number) => number;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  onViewProvider: (id: number) => void;
  onSelectTrade: (trade: string) => void;
  onGoHome: () => void;
  likedIds: number[];
  onToggleLike: (id: number) => void;
  getCommentCount: (id: number) => number;
  onOpenComments: (id: number) => void;
  onOpenChat?: (id: number) => void;
}

type SortKey = 'distance' | 'price' | 'stars';
type RateFilter = 'tous' | 'heure' | 'jour' | 'mission';

function formatTradeRate(baseDaily: number, filter: RateFilter): string {
  if (filter === 'heure') {
    const hourly = Math.max(1000, Math.round(baseDaily / 6 / 500) * 500);
    return `${formatPrice(hourly)} / h`;
  }
  if (filter === 'mission') {
    const mission = Math.max(5000, Math.round((baseDaily * 1.6) / 1000) * 1000);
    return `${formatPrice(mission)} / mission`;
  }
  return `${formatPrice(baseDaily)} / jour`;
}

export function TradeCategoryView({
  trade,
  providers,
  allCategories,
  getRatingLabel,
  getStarCount,
  userCity,
  distanceDeltaMeters = 0,
  onViewProvider,
  onSelectTrade,
  onGoHome,
  likedIds,
  onToggleLike,
  getCommentCount,
  onOpenComments,
  onOpenChat,
}: TradeCategoryViewProps) {
  const { config } = useSiteConfig();
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('distance');
  const [rateFilter, setRateFilter] = useState<RateFilter>('tous');
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const bannerColor = config.tradeColors?.[trade] || TRADE_COLORS[trade] || '#1f5c43';
  const services = TRADE_SERVICES[trade] || [trade];

  const tradeProviders = useMemo(() => {
    const norm = normalizeText(query.trim());
    return providers
      .filter((p) => {
        if (p.m !== trade) return false;
        if (onlyOnline && !isProviderPresent(p)) return false;
        if (!norm) return true;
        return normalizeText(`${p.nom} ${p.sv} ${p.q}`).includes(norm);
      })
      .sort((a, b) => {
        if (sortBy === 'price') return a.prix - b.prix;
        if (sortBy === 'stars') return getStarCount(b.id) - getStarCount(a.id);
        return a.d - b.d;
      });
  }, [providers, trade, query, onlyOnline, sortBy, getStarCount]);

  const startingPrice =
    TRADE_PRICES[trade] ??
    (tradeProviders.length
      ? Math.round(tradeProviders.reduce((sum, p) => sum + p.prix, 0) / tradeProviders.length)
      : 5000);

  const otherTrades = allCategories
    .filter((c) => c !== trade)
    .slice()
    .sort((a, b) => a.localeCompare(b, 'fr'));

  return (
    <div className="space-y-4 pb-10 pt-2">
      {/* Clean minimalist bar: Back arrow + Search bar with filter icon inside (NO menu bar) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onGoHome}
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
            placeholder={`Rechercher un profil ${trade}…`}
            aria-label={`Rechercher un profil ${trade}`}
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
            aria-label="Filtres"
            aria-expanded={filtersOpen}
            className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              filtersOpen || sortBy !== 'distance' || onlyOnline || rateFilter !== 'tous'
                ? 'bg-[#4a2511] text-white border-[#4a2511]'
                : 'bg-white text-[#4a2511] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
            }`}
          >
            <SlidersHorizontal className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Segmented dock matching Prestataires page: white default, brown & white when active */}
      <div
        className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#e6e3df] dark:bg-[#232120] border border-[#4a2511]/12 dark:border-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]"
        role="group"
        aria-label="Tarification"
      >
        {[
          { key: 'tous' as const, label: 'Tous', Icon: LayoutGrid },
          { key: 'heure' as const, label: 'Heure', Icon: Clock },
          { key: 'jour' as const, label: 'Jour', Icon: Sun },
          { key: 'mission' as const, label: 'Mission', Icon: Briefcase },
        ].map(({ key, label, Icon }) => {
          const active = rateFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setRateFilter(key)}
              className={`min-h-[42px] px-1.5 py-1.5 rounded-xl border text-[11.5px] sm:text-xs font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-[#4a2511] text-white border-[#4a2511] shadow-[0_4px_12px_-3px_rgba(74,37,17,0.58)]'
                  : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6] dark:hover:bg-[#323338]'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  active ? 'text-white' : 'text-[#4a2511] dark:text-[#a1a1aa]'
                }`}
                aria-hidden="true"
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Ordered filter drawer */}
      {filtersOpen && (
        <div className="rounded-2xl bg-[var(--card)] border border-[var(--line)] p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--mute)]">
              Trier par :
            </span>
            {[
              { key: 'distance' as const, label: 'Proximité' },
              { key: 'price' as const, label: 'Prix croissant' },
              { key: 'stars' as const, label: 'Meilleures notes' },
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
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--line)]">
            <button
              type="button"
              onClick={() => setOnlyOnline((v) => !v)}
              className={`min-h-[32px] px-3 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                onlyOnline
                  ? 'bg-[#4a2511] text-white border-[#4a2511]'
                  : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
              }`}
            >
              En ligne uniquement
            </button>
          </div>
        </div>
      )}

      {/* Clean typographic header (NO trade icon box) */}
      <section className="space-y-2 border-b border-[var(--line)] pb-3">
        <h1
          className="font-display text-2xl sm:text-3xl font-extrabold leading-tight"
          style={{ color: bannerColor }}
        >
          {trade}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--mute)] tabular-nums">
          {tradeProviders.length} profil{tradeProviders.length > 1 ? 's' : ''} disponible
          {tradeProviders.length > 1 ? 's' : ''} · À partir de{' '}
          <span
            className="inline-flex rounded-md px-2 py-0.5 font-extrabold text-white"
            style={{ backgroundColor: bannerColor }}
          >
            {formatPrice(startingPrice)}
          </span>
        </p>
        {services.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {services.map((service) => (
              <span
                key={service}
                className="px-2.5 py-0.5 rounded-full bg-[var(--card)] border border-[var(--line)] text-[11px] font-semibold"
                style={{ color: bannerColor }}
              >
                {service}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Unified full-bleed profile card grid */}
      {tradeProviders.length > 0 ? (
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4" aria-label={`Prestataires ${trade}`}>
          {tradeProviders.map((provider, idx) => (
            <ScrollReveal key={provider.id} delay={(idx % 4) * 40}>
              <ProviderCard
                provider={provider}
                ratingLabel={getRatingLabel(provider.id)}
                starCount={getStarCount(provider.id)}
                userCity={userCity}
                distanceDeltaMeters={distanceDeltaMeters}
                onOpen={onViewProvider}
                compact
                priceLabelOverride={formatTradeRate(provider.prix, rateFilter)}
                liked={likedIds.includes(provider.id)}
                commentCount={getCommentCount(provider.id)}
                onToggleLike={onToggleLike}
                onOpenComments={onOpenComments}
                onOpenChat={onOpenChat}
              />
            </ScrollReveal>
          ))}
        </section>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6 text-center space-y-2">
          <p className="font-semibold text-[var(--ink)]">
            Aucun prestataire disponible dans « {trade} » pour le moment.
          </p>
        </div>
      )}

      {/* Quick switch to other trades (pure colored names, NO icons or dots) */}
      <ScrollReveal>
        <section className="space-y-3 pt-3 border-t border-[var(--line)]" aria-label="Autres métiers">
          <h2 className="font-display text-base font-extrabold text-[var(--ink)]">
            Autres métiers (A → Z)
          </h2>
          <div className="flex flex-wrap gap-2">
            {otherTrades.map((other) => {
              const otherColor = config.tradeColors?.[other] || TRADE_COLORS[other] || '#6b3e26';
              return (
                <button
                  key={other}
                  type="button"
                  onClick={() => onSelectTrade(other)}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-[var(--card)] hover:bg-[var(--card-subtle)] border border-[var(--line)] text-xs font-bold transition-colors cursor-pointer"
                  style={{ color: otherColor }}
                >
                  {other}
                </button>
              );
            })}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
