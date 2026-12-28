import { useMemo } from 'react';
import { Clock, MapPin, Navigation } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  formatKm,
  formatPrice,
  isProviderPresent,
  TRADE_COLORS,
} from '../data/proxiData';
import { Provider } from '../types/proxi';

interface YangoSearchMapCardProps {
  providers: Provider[];
  query?: string;
  selectedTrade?: string;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  onSelectProvider: (id: number) => void;
  compact?: boolean;
  fullBleed?: boolean;
  mini?: boolean;
}

interface PinSlot {
  x: number;
  y: number;
}

const PIN_SLOTS: PinSlot[] = [
  { x: 68, y: 31 },
  { x: 24, y: 34 },
  { x: 78, y: 61 },
  { x: 22, y: 64 },
  { x: 42, y: 24 },
  { x: 59, y: 71 },
];

export function YangoSearchMapCard({
  providers,
  query = '',
  selectedTrade = '',
  userCity,
  distanceDeltaMeters = 0,
  onSelectProvider,
  compact = false,
  fullBleed = false,
  mini = false,
}: YangoSearchMapCardProps) {
  const { config } = useSiteConfig();

  const displayedProviders = useMemo(() => providers.slice(0, 6), [providers]);

  const closest = displayedProviders[0];
  const onlineCount = useMemo(
    () => providers.filter((p) => isProviderPresent(p)).length,
    [providers],
  );

  const primaryColor = useMemo(() => {
    if (selectedTrade) {
      return config.tradeColors?.[selectedTrade] || TRADE_COLORS[selectedTrade] || '#4a2511';
    }
    if (closest) {
      return config.tradeColors?.[closest.m] || TRADE_COLORS[closest.m] || '#4a2511';
    }
    return '#4a2511';
  }, [selectedTrade, closest, config.tradeColors]);

  const liveDistance = closest ? Math.max(180, closest.d + distanceDeltaMeters) : 0;
  const etaMinutes = closest ? Math.max(3, Math.round(liveDistance / 210)) : 0;

  const userX = 50;
  const userY = 51;
  const targetSlot = PIN_SLOTS[0];
  const ctrlX = (userX + targetSlot.x) / 2 - 4;
  const ctrlY = Math.min(userY, targetSlot.y) - 12;
  const routePath = `M ${userX} ${userY} Q ${ctrlX} ${ctrlY} ${targetSlot.x} ${targetSlot.y}`;

  const cleanLabel = selectedTrade || query.trim() || 'Autour de vous';

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#eeece8] dark:bg-[#1f1f24] ${
        fullBleed
          ? 'rounded-none border-b border-[#4a2511]/12 dark:border-white/10'
          : mini
          ? 'rounded-2xl border border-[#4a2511]/15 dark:border-white/15 shadow-xs'
          : 'rounded-3xl border border-[#4a2511]/15 dark:border-white/15 shadow-[0_14px_30px_-14px_rgba(35,14,5,0.32)]'
      } ${
        mini
          ? 'h-[124px] sm:h-[138px]'
          : compact
          ? 'h-[196px] sm:h-[222px]'
          : 'h-[214px] sm:h-[246px]'
      }`}
      aria-label="Carte animée des résultats de recherche"
    >
      {/* Yango-style clean vector urban map background */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        aria-hidden="true"
      >
        {/* Urban park pockets */}
        <path
          d="M 0 12 Q 16 14 22 28 Q 14 38 0 36 Z"
          className="fill-[#d7ead2] dark:fill-[#1d3122]"
        />
        <path
          d="M 80 68 Q 92 64 100 72 L 100 100 L 76 100 Q 74 82 80 68 Z"
          className="fill-[#d7ead2] dark:fill-[#1d3122]"
        />
        <circle cx="52" cy="14" r="7" className="fill-[#dcedd7] dark:fill-[#1f3425]" />

        {/* Subtle lagoon / river curve */}
        <path
          d="M -4 82 Q 24 72 48 84 T 104 76 L 104 92 Q 72 98 46 92 T -4 96 Z"
          className="fill-[#cfe3f5] dark:fill-[#1c2f44]"
        />

        {/* City blocks filling edge-to-edge */}
        <rect x="-2" y="42" width="24" height="15" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />
        <rect x="28" y="40" width="14" height="18" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />
        <rect x="57" y="41" width="16" height="13" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />
        <rect x="78" y="22" width="20" height="22" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />
        <rect x="28" y="16" width="14" height="16" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />
        <rect x="58" y="16" width="14" height="16" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />
        <rect x="6" y="64" width="16" height="14" rx="2" className="fill-[#e2ddd5] dark:fill-[#26262d]" />
        <rect x="82" y="48" width="18" height="14" rx="2" className="fill-[#e2ddd5] dark:fill-[#26262d]" />
        <rect x="4" y="-2" width="20" height="12" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />
        <rect x="76" y="-2" width="20" height="16" rx="2" className="fill-[#e3dfd9] dark:fill-[#292930]" />

        {/* Secondary street grid */}
        <g className="stroke-white/85 dark:stroke-white/10" strokeWidth="1.2">
          <line x1="0" y1="36" x2="100" y2="36" />
          <line x1="0" y1="62" x2="100" y2="62" />
          <line x1="25" y1="0" x2="25" y2="100" />
          <line x1="50" y1="0" x2="50" y2="100" />
          <line x1="76" y1="0" x2="76" y2="100" />
        </g>

        {/* Major Yango-style arterial boulevards */}
        <g fill="none" strokeLinecap="round">
          <path
            d="M -2 51 Q 26 48 50 51 T 102 44"
            className="stroke-white dark:stroke-[#383842]"
            strokeWidth="3.2"
          />
          <path
            d="M 18 -2 Q 36 30 50 51 T 72 102"
            className="stroke-white dark:stroke-[#383842]"
            strokeWidth="2.8"
          />
          <path
            d="M 88 -2 Q 70 28 66 56 T 42 102"
            className="stroke-[#f7f4ef] dark:stroke-[#32323b]"
            strokeWidth="2.1"
          />
        </g>

        {/* Animated route arc to closest matching provider */}
        {closest && (
          <>
            <path
              d={routePath}
              fill="none"
              stroke={primaryColor}
              strokeOpacity="0.22"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d={routePath}
              fill="none"
              stroke={primaryColor}
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeDasharray="2.5 2.5"
              className="yango-route-flow"
            />
            <circle r="1.8" fill="#ffffff" stroke={primaryColor} strokeWidth="0.9">
              <animateMotion
                dur="3.6s"
                repeatCount="indefinite"
                path={routePath}
                keyPoints="1;0"
                keyTimes="0;1"
              />
            </circle>
          </>
        )}
      </svg>

      {/* Soft subtle vignette for clean label contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 40%, rgba(25,18,14,0.16) 100%)',
        }}
      />

      {/* Top left dynamic search pill */}
      <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-[#1f1c1a]/95 backdrop-blur-md px-3 py-1.5 border border-[#4a2511]/15 dark:border-white/15 shadow-sm max-w-[68%]">
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            onlineCount > 0 ? 'bg-[#16a34a] yango-radar-dot' : 'bg-[#ea580c]'
          }`}
          aria-hidden="true"
        />
        <span className="text-[11px] font-extrabold text-[#1f1b18] dark:text-white truncate">
          {cleanLabel}
        </span>
        <span className="text-[10.5px] font-bold text-[#6b5344] dark:text-[#d9bfa8] tabular-nums shrink-0">
          · {providers.length}
        </span>
      </div>

      {/* Top right live city badge */}
      <div className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-[#4a2511]/92 text-white px-2.5 py-1 text-[10px] font-bold shadow-sm">
        <Navigation className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
        <span className="truncate max-w-[92px]">{userCity || 'À proximité'}</span>
      </div>

      {/* User pulsing radar location marker */}
      <div
        className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${userX}%`, top: `${userY}%` }}
        aria-hidden="true"
      >
        <span
          className="absolute -inset-4 rounded-full yango-radar-ring"
          style={{ backgroundColor: `${primaryColor}35` }}
        />
        <span
          className="absolute -inset-2 rounded-full yango-radar-ring"
          style={{ backgroundColor: `${primaryColor}45`, animationDelay: '0.8s' }}
        />
        <span className="relative flex w-4.5 h-4.5 items-center justify-center rounded-full bg-white shadow-md ring-2 ring-[#4a2511]">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: primaryColor }}
          />
        </span>
      </div>

      {/* Dynamic animated provider pins responding to search */}
      {displayedProviders.map((p, idx) => {
        const slot = PIN_SLOTS[idx];
        const pinColor = config.tradeColors?.[p.m] || TRADE_COLORS[p.m] || '#4a2511';
        const isFirst = idx === 0;
        const online = isProviderPresent(p);
        return (
          <button
            key={`${p.id}-${query}-${selectedTrade}`}
            type="button"
            onClick={() => onSelectProvider(p.id)}
            style={{
              left: `${slot.x}%`,
              top: `${slot.y}%`,
              animationDelay: `${idx * 90}ms`,
            }}
            aria-label={`Voir ${p.nom} (${p.m})`}
            className="yango-pin-pop group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4a2511]"
          >
            {isFirst && (
              <span
                className="mb-1 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold text-white shadow-md whitespace-nowrap tabular-nums"
                style={{ backgroundColor: pinColor }}
              >
                {p.nom.split(' ')[0]} · {formatPrice(p.prix)}
              </span>
            )}
            <span
              className={`relative rounded-full flex items-center justify-center border-2 border-white shadow-md transition-transform group-hover:scale-115 group-active:scale-95 ${
                isFirst ? 'w-8 h-8' : 'w-6.5 h-6.5'
              }`}
              style={{ backgroundColor: pinColor }}
            >
              {p.img ? (
                <img
                  src={p.img}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover object-top"
                />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              )}
              {online && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22c55e] border-[1.5px] border-white" />
              )}
            </span>
          </button>
        );
      })}

      {/* Backgroundless floating bottom ETA & dispatch info (no white card wrapper, no Voir button) */}
      <div className="absolute inset-x-3 bottom-2.5 z-20 flex items-center gap-2 pointer-events-auto">
        {closest ? (
          <button
            type="button"
            onClick={() => onSelectProvider(closest.id)}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
          >
            <span
              className="w-8 h-8 rounded-full text-white flex items-center justify-center shrink-0 font-display font-extrabold text-[11px] shadow-md ring-2 ring-white/90"
              style={{ backgroundColor: primaryColor }}
            >
              {etaMinutes}’
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-extrabold text-[#1f1b18] dark:text-white truncate leading-tight drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] group-hover:underline">
                {closest.nom} · {closest.m}
              </p>
              <p className="text-[10.5px] font-bold text-[#4a2511] dark:text-[#ffd60a] truncate flex items-center gap-1 tabular-nums drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>
                  ~{etaMinutes} min · {formatKm(liveDistance)}
                </span>
              </p>
            </div>
          </button>
        ) : (
          <p className="text-[11.5px] font-bold text-[#4a2511] dark:text-[#ffd60a] mx-auto drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]">
            Aucun profil trouvé pour « {query} »
          </p>
        )}
      </div>
    </div>
  );
}
