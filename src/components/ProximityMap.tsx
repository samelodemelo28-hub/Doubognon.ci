import { useEffect, useMemo, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  Map as GoogleMap,
} from '@vis.gl/react-google-maps';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Star,
} from 'lucide-react';
import { formatKm, formatPrice, TRADE_AD_COLORS } from '../data/proxiData';
import { Provider } from '../types/proxi';

interface ProximityMapProps {
  providers: Provider[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onViewProvider: (id: number) => void;
  getRatingLabel: (id: number) => string;
}

const TRADE_AD_GRADIENTS: Record<string, [string, string, string]> = {
  Plomberie: ['#c92a2a', '#991b1b', '#f97316'],
  Coiffure: ['#7b2cbf', '#4c1d95', '#ec4899'],
  Ménage: ['#0f766e', '#115e59', '#10b981'],
  Électricité: ['#c2410c', '#9a3412', '#f59e0b'],
  Menuiserie: ['#3730a3', '#1e1b4b', '#6366f1'],
  Peinture: ['#be123c', '#881337', '#fb7185'],
  Mécanique: ['#991b1b', '#450a0a', '#ef4444'],
  Couture: ['#6d28d9', '#4c1d95', '#a855f7'],
  Jardinage: ['#15803d', '#14532d', '#4ade80'],
  Climatisation: ['#0e7490', '#164e63', '#22d3ee'],
};

const CI_CENTER = { lat: 7.54, lng: -5.55 };
const ABIDJAN_CENTER = { lat: 5.36, lng: -4.008 };

/** Geographic center points across Côte d'Ivoire (cities/communes for demo map pins) */
function getProviderPosition(p: Provider, fallbackCenter: { lat: number; lng: number }) {
  const qLower = p.q.toLowerCase();
  if (qLower.includes('yamoussoukro')) return { lat: 6.8276, lng: -5.2893 };
  if (qLower.includes('bouaké') || qLower.includes('bouake')) return { lat: 7.6906, lng: -5.0393 };
  if (qLower.includes('korhogo')) return { lat: 9.458, lng: -5.6296 };
  if (qLower.includes('san-pédro') || qLower.includes('san pedro')) return { lat: 4.7485, lng: -6.6363 };
  if (qLower.includes('daloa')) return { lat: 6.8774, lng: -6.4502 };
  if (qLower.includes('grand-bassam')) return { lat: 5.2118, lng: -3.7388 };
  if (qLower.includes('bingerville')) return { lat: 5.3558, lng: -3.8854 };
  if (qLower.includes('yopougon')) return { lat: 5.345 + ((p.id % 5) - 2) * 0.008, lng: -4.08 + ((p.id % 3) - 1) * 0.01 };
  if (qLower.includes('marcory') || qLower.includes('biétry')) return { lat: 5.298 + ((p.id % 4) - 1.5) * 0.006, lng: -3.988 + ((p.id % 3) - 1) * 0.008 };
  if (qLower.includes('plateau')) return { lat: 5.323 + ((p.id % 3) - 1) * 0.005, lng: -4.019 + ((p.id % 3) - 1) * 0.005 };
  if (qLower.includes('abobo')) return { lat: 5.42 + ((p.id % 4) - 1.5) * 0.008, lng: -4.015 + ((p.id % 3) - 1) * 0.008 };
  if (qLower.includes('adjamé') || qLower.includes('adjame')) return { lat: 5.357 + ((p.id % 3) - 1) * 0.005, lng: -4.022 + ((p.id % 3) - 1) * 0.005 };
  if (qLower.includes('koumassi')) return { lat: 5.295, lng: -3.952 };
  if (qLower.includes('treichville')) return { lat: 5.302, lng: -4.013 };
  if (qLower.includes('riviera') || qLower.includes('angré') || qLower.includes('cocody')) {
    const angle = p.id * 1.9;
    const rad = 0.012 + (p.id % 5) * 0.006;
    return {
      lat: fallbackCenter.lat + rad * Math.sin(angle) + 0.012,
      lng: fallbackCenter.lng + rad * Math.cos(angle) + 0.025,
    };
  }
  // Spread any remaining demo profiles neatly around Abidjan on Côte d'Ivoire map
  const angle = p.id * 2.25;
  const distKm = Math.min(Math.max(p.d / 1000, 1.5), 14);
  const deg = distKm / 111;
  return {
    lat: fallbackCenter.lat + deg * Math.sin(angle),
    lng: fallbackCenter.lng + deg * Math.cos(angle),
  };
}

export function ProximityMap({
  providers,
  selectedId,
  onViewProvider,
  getRatingLabel,
}: ProximityMapProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const visible = useMemo(() => providers.slice(0, 12), [providers]);
  const boostedList = useMemo(() => providers.filter((p) => p.boosted), [providers]);

  const slides = useMemo(
    () =>
      (boostedList.length ? boostedList : visible.slice(0, 1))
        .slice()
        .sort((a, b) => {
          if (a.id === 99) return -1;
          if (b.id === 99) return 1;
          if (a.m === 'Menuisier' && b.m !== 'Menuisier') return -1;
          if (b.m === 'Menuisier' && a.m !== 'Menuisier') return 1;
          return a.d - b.d;
        }),
    [boostedList, visible],
  );

  const safeIndex = slides.length ? slideIndex % slides.length : 0;
  const activeSlide = slides[safeIndex];

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (!providers.length || !activeSlide) return null;

  const selectedMapProvider =
    visible.find((p) => p.id === selectedId) ||
    visible.find((p) => p.id === activeSlide.id) ||
    activeSlide;

  const getAdColor = (trade: string) => TRADE_AD_COLORS[trade] || '#c92a2a';
  const getGradient = (trade: string) =>
    TRADE_AD_GRADIENTS[trade] || ['#c92a2a', '#7f1d1d', '#f97316'];

  const handleTouchStart = (e: React.TouchEvent) => {
    setPaused(true);
    setTouchStartX(e.touches[0]?.clientX ?? null);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    setPaused(false);
    if (touchStartX === null || slides.length <= 1) {
      setTouchStartX(null);
      return;
    }
    const endX = e.changedTouches[0]?.clientX ?? touchStartX;
    const deltaX = endX - touchStartX;
    if (Math.abs(deltaX) > 35) {
      if (deltaX < 0) {
        setSlideIndex((prev) => (prev + 1) % slides.length);
      } else {
        setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    }
    setTouchStartX(null);
  };

  return (
    <section
      aria-label="Carte géographique de la Côte d’Ivoire et annonce boostée défilante"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
    >
      {/* Left: Very compact unclickable Google Map without background */}
      <div
        aria-hidden="true"
        className="lg:col-span-6 relative bg-transparent rounded-xl overflow-hidden h-[120px] sm:h-[135px] pointer-events-none select-none"
      >
        {mapsApiKey ? (
          <APIProvider apiKey={mapsApiKey} language="fr" region="CI">
            <div className="w-full h-full pointer-events-none">
              <GoogleMap
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                defaultCenter={CI_CENTER}
                defaultZoom={6}
                gestureHandling="none"
                disableDefaultUI={true}
                clickableIcons={false}
                keyboardShortcuts={false}
                style={{ width: '100%', height: '100%' }}
              >
                {visible.map((p) => {
                  const pos = getProviderPosition(p, ABIDJAN_CENTER);
                  const active = p.id === selectedMapProvider.id;
                  const pinColor = p.boosted ? getAdColor(p.m) : '#7c4d2b';
                  const textColor = '#ffffff';
                  return (
                    <AdvancedMarker key={p.id} position={pos}>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded-full text-[9px] font-bold shadow-md border border-white whitespace-nowrap ${
                          active ? 'scale-110 ring-2 ring-[#5eead4]' : ''
                        }`}
                        style={{ backgroundColor: pinColor, color: textColor }}
                      >
                        {p.nom}
                      </span>
                    </AdvancedMarker>
                  );
                })}
              </GoogleMap>
            </div>
          </APIProvider>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center text-xs text-[var(--mute)]">
            <p className="font-semibold text-[var(--ink)]">Carte de la Côte d’Ivoire</p>
          </div>
        )}
      </div>

      {/* Right: Very compact finger-swipeable Sliding Boosted Ad Card with BIG scroll buttons */}
      <div
        className="lg:col-span-6 relative rounded-2xl overflow-hidden h-[120px] sm:h-[135px] touch-auto shadow-sm"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        aria-roledescription="carrousel"
        aria-label="Annonce boostée"
      >
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
              }
              aria-label="Annonce précédente"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-[#7c4d2b] text-[#1b4332] hover:text-white shadow-lg ring-2 ring-black/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
              aria-label="Annonce suivante"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-[#7c4d2b] text-[#1b4332] hover:text-white shadow-lg ring-2 ring-black/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
            </button>
          </>
        )}

        <div
          className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {slides.map((p) => {
            const [c1, c2, glow] = getGradient(p.m);
            const ratingLabel = getRatingLabel(p.id);

            return (
              <article
                key={p.id}
                className="w-full h-full shrink-0 relative pl-12 pr-12 sm:pl-14 sm:pr-14 py-2 sm:py-2.5 flex flex-col justify-between gap-1 text-white overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${c1} 0%, ${c2} 100%)`,
                }}
              >
                <div
                  className="pointer-events-none absolute -top-8 -right-6 w-24 h-24 rounded-full opacity-30 blur-xl"
                  style={{ backgroundColor: glow }}
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold text-white/95 flex items-center gap-1">
                    <Megaphone className="w-2.5 h-2.5 text-[#99f6e4] shrink-0" aria-hidden="true" />
                    {p.boosted ? 'Sponsorisé' : 'En avant'}
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-2.5 min-w-0">
                  <div className="space-y-0 min-w-0 flex-1 leading-tight">
                    <h3 className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                      {p.nom} <span className="font-medium text-white/80 text-[10px]">· {p.m}</span>
                    </h3>
                    <p className="text-[11px] sm:text-xs font-bold text-[#f3d5b5] tabular-nums">
                      {formatPrice(p.prix)}
                    </p>
                    <p className="text-[10px] text-white/85 truncate flex items-center gap-1 tabular-nums">
                      <span className="truncate">{p.q} · {formatKm(p.d)}</span>
                      <Star
                        className={`w-2.5 h-2.5 shrink-0 ${
                          parseFloat((ratingLabel.replace(',', '.').match(/([0-5](?:\.\d+)?)/)?.[1]) || '0') >= 3.5
                            ? 'fill-[#ffd60a] text-[#ffd60a]'
                            : 'fill-none text-white/70'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="shrink-0">{ratingLabel.split(' ')[0]}</span>
                    </p>
                  </div>

                  <div
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl overflow-hidden ring-2 ring-white/35 flex items-center justify-center shrink-0"
                    style={{
                      background: p.img
                        ? 'transparent'
                        : `linear-gradient(145deg, ${glow} 0%, ${c1} 100%)`,
                    }}
                  >
                    {p.img ? (
                      <img
                        src={p.img}
                        alt={`${p.nom}, ${p.m}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display font-black text-white text-sm">
                        {p.nom.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onViewProvider(p.id)}
                    className="min-h-[26px] px-3 py-0.5 rounded-full bg-[#7c4d2b] hover:bg-[#653c1f] border border-[#e6ccb2]/40 text-white font-bold text-[10px] flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Voir sa page
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>

                  {slides.length > 1 && (
                    <div className="flex items-center gap-1.5" aria-label="Position du carrousel">
                      {slides.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSlideIndex(idx)}
                          aria-label={`Afficher ${item.nom}`}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === safeIndex
                              ? 'w-5 bg-[#99f6e4]'
                              : 'w-1.5 bg-white/45 hover:bg-white/80'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
