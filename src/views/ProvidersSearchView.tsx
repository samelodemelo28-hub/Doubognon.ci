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
import { OrderCard, ProviderCard } from '../components/SharedUI';
import { YangoSearchMapCard } from '../components/YangoSearchMapCard';
import { useSiteConfig } from '../context/SiteConfigContext';
import { formatPrice, isProviderPresent, normalizeText, TRADE_COLORS } from '../data/proxiData';
import { Order, Provider } from '../types/proxi';

interface ProvidersSearchViewProps {
  providers: Provider[];
  categories: string[];
  orders: Order[];
  getProvider: (id: number) => Provider | undefined;
  getRatingLabel: (id: number) => string;
  getStarCount: (id: number) => number;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  onViewProvider: (id: number) => void;
  onAdvanceOrder: (id: number) => void;
  onCancelOrder: (id: number) => void;
  onRateOrder: (id: number, note: number, comment: string) => void;
  onBack: () => void;
  likedIds: number[];
  onToggleLike: (id: number) => void;
  getCommentCount: (id: number) => number;
  onOpenComments: (id: number) => void;
  onOpenChat?: (id: number) => void;
}

type RateFilter = 'tous' | 'heure' | 'jour' | 'mission';
type SortMode = 'distance' | 'price' | 'stars' | 'exp';

function formatProviderRate(baseDaily: number, filter: RateFilter): string {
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

export function ProvidersSearchView({
  providers,
  categories,
  orders,
  getProvider,
  getRatingLabel,
  getStarCount,
  userCity,
  distanceDeltaMeters = 0,
  onViewProvider,
  onAdvanceOrder,
  onCancelOrder,
  onRateOrder,
  onBack,
  likedIds,
  onToggleLike,
  getCommentCount,
  onOpenComments,
  onOpenChat,
}: ProvidersSearchViewProps) {
  const { config } = useSiteConfig();
  const [query, setQuery] = useState('');
  const [selectedTrade, setSelectedTrade] = useState('');
  const [rateFilter, setRateFilter] = useState<RateFilter>('tous');
  const [sortBy, setSortBy] = useState<SortMode>('distance');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showOrders, setShowOrders] = useState(false);

  const myOrders = useMemo(() => orders.filter((o) => o.mine).slice().reverse(), [orders]);

  const filteredProviders = useMemo(() => {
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
        if (sortBy === 'stars') return getStarCount(b.id) - getStarCount(a.id) || onlineDiff;
        if (sortBy === 'exp') return b.ans - a.ans || onlineDiff;
        return onlineDiff || a.d - b.d;
      });
  }, [providers, query, selectedTrade, sortBy, getStarCount]);

  const sortedTrades = useMemo(
    () => categories.slice().sort((a, b) => a.localeCompare(b, 'fr')),
    [categories],
  );

  return (
    <div className="space-y-4 pb-10">
      {/* Edge-to-edge full-bleed animated map placed ABOVE search bar & buttons */}
      <div className="-mx-4 sm:-mx-6 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)]">
        <YangoSearchMapCard
          providers={filteredProviders}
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
            className="w-4.5 h-4.5 text-[#4a2511] dark:text-[#e0b084] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un prestataire, métier, quartier…"
            aria-label="Rechercher un prestataire"
            className="w-full min-h-[50px] pl-11 pr-20 py-2.5 rounded-full border border-[#4a2511]/20 dark:border-white/20 focus:border-[#4a2511] bg-[var(--card)] text-[#111111] dark:text-[#fbf2e9] text-sm sm:text-base placeholder:text-[var(--mute)] shadow-sm"
          />
          {(query || selectedTrade || rateFilter !== 'tous' || sortBy !== 'distance') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedTrade('');
                setRateFilter('tous');
                setSortBy('distance');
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
              filtersOpen || selectedTrade || rateFilter !== 'tous' || sortBy !== 'distance'
                ? 'bg-[#4a2511] text-white border-[#4a2511]'
                : 'bg-white text-[#4a2511] border-[#d1d5db] dark:bg-[#232428] dark:text-[#e5e7eb] dark:border-[#3f4147] hover:bg-[#f3f4f6]'
            }`}
          >
            <SlidersHorizontal className="w-4.5 h-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Distinctive professional segmented dock: Tous (brown default) | Heure | Jour | Mission (grey inactive) */}
      <div
        className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#e6e3df] dark:bg-[#232120] border border-[#4a2511]/12 dark:border-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)]"
        role="group"
        aria-label="Tarification prestataire"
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
              <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-[#4a2511] dark:text-[#a1a1aa]'}`} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {myOrders.length > 0 && (
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => setShowOrders((v) => !v)}
            className="min-h-[32px] px-3.5 rounded-full text-xs font-bold bg-transparent border border-[#4a2511]/25 dark:border-white/25 text-[var(--ink)] cursor-pointer whitespace-nowrap"
          >
            {showOrders ? 'Masquer mes réservations' : `Mes réservations (${myOrders.length})`}
          </button>
        </div>
      )}

      {/* Ordered filter drawer (Sorting + Colored trade names A→Z, NO icons) */}
      {filtersOpen && (
        <div className="rounded-2xl bg-[var(--card)] border border-[var(--line)] p-4 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--mute)]">
              1. Trier par ordre
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'distance' as const, label: 'Plus proche' },
                { key: 'price' as const, label: 'Prix croissant' },
                { key: 'stars' as const, label: 'Meilleures notes' },
                { key: 'exp' as const, label: 'Expérience' },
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
              2. Métiers disponibles A → Z ({sortedTrades.length})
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
              {sortedTrades.map((trade) => {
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
                    className={`bg-transparent border-0 p-0 text-sm cursor-pointer hover:underline underline-offset-4 transition-colors ${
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

      {/* Optional active bookings drawer */}
      {showOrders && myOrders.length > 0 && (
        <section className="space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--card-subtle)] p-4">
          <h2 className="font-display text-base font-extrabold text-[var(--ink)]">
            Mes réservations en cours
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                provider={getProvider(order.p)}
                onAdvance={onAdvanceOrder}
                onRefuse={() => undefined}
                onCancel={onCancelOrder}
                onRate={onRateOrder}
                onOpenProvider={onViewProvider}
              />
            ))}
          </div>
        </section>
      )}

      <p className="text-xs font-semibold text-[var(--mute)] tabular-nums px-1">
        {filteredProviders.length} prestataire{filteredProviders.length > 1 ? 's' : ''} ·{' '}
        {rateFilter === 'tous'
          ? 'Tous les tarifs'
          : rateFilter === 'heure'
          ? 'Tarif à l’heure'
          : rateFilter === 'jour'
          ? 'Tarif à la journée'
          : 'Tarif à la mission'}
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
      {filteredProviders.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProviders.slice(0, 60).map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              ratingLabel={getRatingLabel(provider.id)}
              starCount={getStarCount(provider.id)}
              userCity={userCity}
              distanceDeltaMeters={distanceDeltaMeters}
              onOpen={onViewProvider}
              compact
              priceLabelOverride={formatProviderRate(provider.prix, rateFilter)}
              liked={likedIds.includes(provider.id)}
              commentCount={getCommentCount(provider.id)}
              onToggleLike={onToggleLike}
              onOpenComments={onOpenComments}
              onOpenChat={onOpenChat}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-8 text-center space-y-2">
          <p className="font-display font-bold text-[var(--ink)]">
            Aucun prestataire ne correspond à votre recherche.
          </p>
          <p className="text-xs text-[var(--mute)]">
            Modifiez le filtre ou essayez un autre mot-clé.
          </p>
        </div>
      )}
    </div>
  );
}
