import { useMemo } from 'react';
import { ArrowLeft, Crown, MapPin, Star } from 'lucide-react';
import { buildTradeBarGradient, compactServiceRate } from '../components/SharedUI';
import { useSiteConfig } from '../context/SiteConfigContext';
import { formatKm, isProviderPresent, TRADE_COLORS } from '../data/proxiData';
import { Provider } from '../types/proxi';

interface HonoredProsViewProps {
  providers: Provider[];
  getStarCount: (id: number) => number;
  getRatingLabel?: (id: number) => string;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  onViewProvider: (id: number) => void;
  onOpenTrade: (trade: string) => void;
  onBack: () => void;
}

export function HonoredProsView({
  providers,
  getStarCount,
  getRatingLabel,
  userCity,
  distanceDeltaMeters = 0,
  onViewProvider,
  onOpenTrade,
  onBack,
}: HonoredProsViewProps) {
  const { config } = useSiteConfig();

  const groupedHonored = useMemo(() => {
    const active = providers.filter(isProviderPresent);
    const map = new Map<string, Provider[]>();
    for (const p of active) {
      const list = map.get(p.m) || [];
      list.push(p);
      map.set(p.m, list);
    }
    return Array.from(map.entries())
      .map(([trade, items]) => {
        const honored = items
          .slice()
          .sort(
            (a, b) =>
              getStarCount(b.id) - getStarCount(a.id) ||
              Number(Boolean(b.img)) - Number(Boolean(a.img)) ||
              b.ans - a.ans,
          )
          .slice(0, 4);
        return { trade, items: honored };
      })
      .sort((a, b) => a.trade.localeCompare(b.trade, 'fr'));
  }, [providers, getStarCount]);

  const totalHonored = groupedHonored.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <div className="space-y-6 pb-12 rounded-3xl bg-[#0a0a0c] text-white px-4 sm:px-6 pt-5 sm:pt-7 border border-[#d4af37]/30 shadow-2xl">
      {/* Royal Black & Gold Honor Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#161410] via-[#0e0c09] to-[#050506] text-white p-5 sm:p-7 shadow-lg border border-[#d4af37]/50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-12 w-48 h-48 rounded-full bg-[#ffd60a]/18 blur-3xl"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-[#ffd60a]/40 text-xs sm:text-sm font-bold text-[#ffd60a] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              Retour
            </button>
            <div className="flex items-center gap-2.5">
              <Crown
                className="w-7 h-7 sm:w-8 sm:h-8 text-[#ffd60a] fill-[#ffd60a]/30 shrink-0"
                aria-hidden="true"
              />
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight text-[#ffd60a]">
                Nos pros d’honneur
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-white/80 max-w-xl">
              Les prestataires et professionnels distingués en or dans chaque catégorie de métier,
              salués pour leur excellence et leur disponibilité.
            </p>
          </div>
          <div className="shrink-0 self-start sm:self-center rounded-2xl bg-[#ffd60a]/12 border border-[#d4af37]/60 px-4 py-2.5 text-center">
            <p className="font-display text-2xl font-black text-[#ffd60a] tabular-nums leading-none">
              {totalHonored}
            </p>
            <p className="text-[11px] font-semibold text-[#f6e29c] mt-1">
              Honneurs d’or
            </p>
          </div>
        </div>
      </section>

      {/* Honored Pros grouped cleanly by trade category on black background with gold borders */}
      <div className="space-y-7">
        {groupedHonored.map(({ trade, items }) => {
          const color = config.tradeColors?.[trade] || TRADE_COLORS[trade] || '#d4af37';
          return (
            <section
              key={`honor-${trade}`}
              className="space-y-3 pt-3 border-t border-white/12"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#ffd60a] proxi-trade-title-in">
                  {trade}
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenTrade(trade)}
                  className="text-xs sm:text-sm font-bold text-[#f6e29c] hover:text-[#ffd60a] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Voir tous →
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {items.map((pro) => {
                  const stars = getStarCount(pro.id);
                  const liveDist = Math.max(150, pro.d + distanceDeltaMeters);
                  const locText = userCity
                    ? `${userCity} · ~${formatKm(liveDist)}`
                    : `${pro.q} · ~${formatKm(liveDist)}`;
                  const initials = pro.nom
                    .split(/\s+/)
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <button
                      key={`honor-card-${pro.id}`}
                      type="button"
                      onClick={() => onViewProvider(pro.id)}
                      className="proxi-honor-shine group relative h-[184px] sm:h-[208px] rounded-2xl overflow-hidden text-left text-white bg-[#141310] border-2 border-[#d4af37] shadow-[0_12px_28px_-10px_rgba(212,175,55,0.45)] hover:-translate-y-1 transition-all cursor-pointer"
                      style={{ background: buildTradeBarGradient(color) }}
                    >
                      {pro.img ? (
                        <img
                          src={pro.img}
                          alt={pro.nom}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-[1.05] transition-transform duration-500"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center pb-14 text-[#ffd60a]">
                          <span className="font-display text-4xl font-black">{initials}</span>
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: `linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0) 36%, color-mix(in srgb, ${color} 68%, transparent) 68%, #141310 100%)`,
                        }}
                      />

                      {/* Top row: Gold Crown + Star count */}
                      <div className="relative z-10 flex items-center justify-between gap-2 p-2.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#ffd60a] via-[#f5c542] to-[#d4af37] text-[#1a1303] px-2 py-0.5 text-[9.5px] font-black uppercase tracking-wide shadow-md">
                          <Crown className="w-3 h-3 fill-[#1a1303]/20 shrink-0" aria-hidden="true" />
                          Honneur
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-xs border border-[#d4af37]/40 px-2 py-0.5 text-[10.5px] font-extrabold text-white tabular-nums">
                          <Star
                            className={`w-3 h-3 shrink-0 ${
                              stars > 0 &&
                              parseFloat(((getRatingLabel?.(pro.id) || '').replace(',', '.').match(/([0-5](?:\.\d+)?)/)?.[1]) || '0') >= 3.5
                                ? 'fill-[#ffd60a] text-[#ffd60a]'
                                : 'fill-none text-white/75'
                            }`}
                            aria-hidden="true"
                          />
                          {stars}
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 z-10 p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display font-extrabold text-sm sm:text-base text-white truncate leading-tight">
                            {pro.nom}
                          </h3>
                          <span className="text-[10px] font-semibold text-white/85 shrink-0 tabular-nums">
                            {pro.ans} ans
                          </span>
                        </div>
                        <div>
                          <span
                            className="inline-flex items-center rounded-sm bg-white/95 px-1.5 py-0.5 text-[10px] font-extrabold leading-none"
                            style={{ color }}
                          >
                            {pro.m}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-1.5 pt-0.5">
                          <span className="inline-flex items-center rounded-sm bg-[#52525b]/90 px-1.5 py-0.5 text-[10.5px] font-extrabold text-[#ffd60a] tabular-nums whitespace-nowrap">
                            {compactServiceRate(pro)}
                          </span>
                          <span className="text-[10px] text-white/85 flex items-center gap-0.5 truncate">
                            <MapPin className="w-2.5 h-2.5 text-[#ffd60a] shrink-0" aria-hidden="true" />
                            <span className="truncate tabular-nums">{locText}</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
