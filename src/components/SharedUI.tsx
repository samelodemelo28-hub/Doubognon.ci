import { useState } from 'react';
import { IvorianIdField } from './IvorianIdField';
import {
  ArrowUpRight,
  Bike,
  Camera,
  Check,
  CheckCircle2,
  Footprints,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
  Star,
} from 'lucide-react';
import {
  estimateTravelMinutes,
  formatDuration,
  formatKm,
  formatPrice,
  isProviderPresent,
  ORDER_STATUS_LABELS,
  resizeImageToDataUrl,
  TRADE_COLORS,
} from '../data/proxiData';
import {
  Order,
  Provider,
  Publication,
  PublicationComment,
  ReviewItem,
  TravelMode,
  UserRole,
} from '../types/proxi';
import { useSiteConfig } from '../context/SiteConfigContext';
import { GeolocationToggle } from './GeolocationToggle';

export function ProxiProWordmark({
  onDark = false,
  className = '',
}: {
  onDark?: boolean;
  className?: string;
}) {
  const { config } = useSiteConfig();
  if (config.customLogoUrl) {
    return (
      <img
        src={config.customLogoUrl}
        alt={`${config.brandPart1 || 'Doubognon'}${config.brandPart2 || ''}`}
        referrerPolicy="no-referrer"
        className={`h-7 sm:h-8 w-auto max-w-[160px] object-contain select-none ${className}`}
      />
    );
  }
  const part1 = config.brandPart1 ?? 'Doubognon';
  const part2 = config.brandPart2 ?? '';
  const style1 = onDark
    ? undefined
    : config.brandColor1
      ? { color: config.brandColor1 }
      : undefined;
  const style2 = onDark
    ? undefined
    : config.brandColor2
      ? { color: config.brandColor2 }
      : undefined;
  return (
    <span
      className={`font-display font-extrabold tracking-tight inline-flex items-baseline select-none ${className}`}
    >
      <span
        style={style1}
        className={onDark ? 'text-white' : 'text-[#4a2511] dark:text-[#e8c39e]'}
      >
        {part1}
      </span>
      {part2 && (
        <span
          style={style2}
          className={onDark ? 'text-[#ffd60a]' : 'text-[#c99600] dark:text-[#ffd60a]'}
        >
          {part2}
        </span>
      )}
    </span>
  );
}

export function parseRatingValue(ratingLabel: string): number {
  const m = ratingLabel.replace(',', '.').match(/([0-5](?:\.\d+)?)/);
  if (!m) return 0;
  const val = parseFloat(m[1]);
  return Number.isFinite(val) ? Math.max(0, Math.min(5, val)) : 0;
}

export function StarRating({
  rating,
  size = 'sm',
  showValue = false,
  light = false,
}: {
  rating: number;
  size?: 'xs' | 'sm' | 'md';
  showValue?: boolean;
  light?: boolean;
}) {
  const rounded = Math.round(rating);
  const cls =
    size === 'xs' ? 'w-2.5 h-2.5' : size === 'md' ? 'w-4 h-4' : 'w-3 h-3';
  return (
    <span
      className="inline-flex items-center gap-[2px] leading-none"
      aria-label={rating > 0 ? `${rating.toFixed(1)} sur 5` : '5 étoiles disponibles'}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = rating > 0 && n <= rounded;
        return (
          <Star
            key={n}
            className={`${cls} ${
              filled
                ? 'fill-[#ffd60a] text-[#e5b800]'
                : light
                ? 'fill-none text-white/60'
                : 'fill-none text-[#d4a000]/65'
            }`}
            aria-hidden="true"
          />
        );
      })}
      {showValue && rating > 0 && (
        <span
          className={`ml-1 font-bold tabular-nums ${
            light ? 'text-white' : 'text-[#2b1810] dark:text-[#fbf2e9]'
          }`}
        >
          {rating.toFixed(1).replace('.', ',')}
        </span>
      )}
    </span>
  );
}

export function FeaturedProCard({
  provider,
  ratingLabel,
  starCount,
  userCity,
  distanceDeltaMeters = 0,
  onOpen,
  variant = 'wide',
}: {
  provider: Provider;
  ratingLabel: string;
  starCount?: number;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  onOpen: (id: number) => void;
  variant?: 'wide' | 'compact';
}) {
  const { config } = useSiteConfig();
  const online = isProviderPresent(provider);
  const accentBg =
    config.tradeColors?.[provider.m] || TRADE_COLORS[provider.m] || '#1d4ed8';
  const tradeGrad = TRADE_PHOTO_GRADIENTS[provider.m] || {
    mid: accentBg,
    bottom: '#0c1f5e',
    tint: '#fde68a',
  };
  const ratingAvg = parseRatingValue(ratingLabel);
  const displayStars =
    typeof starCount === 'number' ? starCount : Math.round(ratingAvg);
  const isWellRated = displayStars > 0 && ratingAvg >= 3.5;
  const liveDist = Math.max(150, provider.d + distanceDeltaMeters);
  const locationText = userCity
    ? `${userCity} · ~${formatKm(liveDist)}`
    : `${provider.q} · ~${formatKm(liveDist)}`;
  const initials = provider.nom
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const isWide = variant === 'wide';

  return (
    <button
      type="button"
      onClick={() => onOpen(provider.id)}
      className={`group relative overflow-hidden text-left rounded-2xl text-white shadow-[0_8px_20px_-10px_rgba(20,16,12,0.52)] hover:shadow-[0_14px_26px_-10px_rgba(20,16,12,0.62)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.985] cursor-pointer w-full border border-white/15 ${
        isWide ? 'h-[196px] sm:h-[216px]' : 'h-[172px] sm:h-[192px]'
      }`}
      style={{
        background: `linear-gradient(155deg, ${accentBg} 0%, ${tradeGrad.bottom} 100%)`,
      }}
    >
      {/* Full-bleed background portrait so the face stays large and clearly visible */}
      {provider.img ? (
        <img
          src={provider.img}
          alt={provider.nom}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.05]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center pb-14 text-white/90"
          style={{
            background: `linear-gradient(155deg, ${accentBg} 0%, ${tradeGrad.mid} 55%, ${tradeGrad.bottom} 100%)`,
          }}
        >
          <span className={`font-display font-black tracking-tight ${isWide ? 'text-5xl' : 'text-4xl'}`}>
            {initials}
          </span>
        </div>
      )}

      {/* Pure portrait above, NO dark gradient covering the person */}
      {/* Top row: golden star & white count on right */}
      <div className="relative z-10 flex items-center justify-end gap-2 p-2.5 sm:p-3">
        <span
          className="inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur-xs px-2 py-0.5 leading-none border border-white/15"
          aria-label={
            displayStars > 0
              ? `${displayStars} étoile${displayStars > 1 ? 's' : ''} reçue${displayStars > 1 ? 's' : ''}`
              : 'Aucune note pour le moment'
          }
        >
          <Star
            className={`w-3 h-3 shrink-0 ${
              isWellRated
                ? 'fill-[#ffd60a] text-[#ffd60a]'
                : 'fill-none text-white/75'
            }`}
            aria-hidden="true"
          />
          <span className="font-extrabold tabular-nums text-white text-[11px]">
            {displayStars}
          </span>
        </span>
      </div>

      {/* Bottom info resting on a pure semi-transparent trade color panel (no gradient, photo visible behind) */}
      <div
        className={`absolute inset-x-0 bottom-0 z-10 space-y-1 ${isWide ? 'p-3' : 'p-2 sm:p-2.5'}`}
        style={{
          backgroundColor: `color-mix(in srgb, ${accentBg} 72%, transparent)`,
        }}
      >
        {online && (
          <span
            className="proxi-live-dot absolute bottom-full left-2.5 mb-2 !w-3 !h-3 ring-2 ring-white/95 shadow-md"
            aria-label="En ligne"
            title="En ligne"
          />
        )}
        <div className="flex items-center justify-between gap-1.5">
          <h3
            className={`font-display font-extrabold text-white truncate leading-tight drop-shadow-sm ${
              isWide ? 'text-base sm:text-lg' : 'text-[13px] sm:text-sm'
            }`}
          >
            {provider.nom}
          </h3>
          <span className="shrink-0 text-[9.5px] font-bold text-white/95 tabular-nums drop-shadow-xs">
            {provider.ans} ans
          </span>
        </div>

        {/* Colored trade name label (sharp legibility on pure trade color) */}
        <div>
          <span
            className="inline-flex items-center rounded-sm bg-white/95 px-1.5 py-0.5 font-extrabold leading-none tracking-tight max-w-full truncate shadow-xs"
            style={{ color: accentBg, fontSize: isWide ? '10.5px' : '9.5px' }}
          >
            {provider.m}
          </span>
        </div>

        {/* Solid brown price pill with bold white FCFA + compact live location */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <span
            className={`inline-flex items-center rounded-md bg-[#4a2511] px-2 py-0.5 font-extrabold tabular-nums text-white whitespace-nowrap leading-tight shadow-sm ${
              isWide ? 'text-[11px]' : 'text-[9.5px]'
            }`}
          >
            {isWide ? formatServiceRate(provider) : compactServiceRate(provider)}
          </span>
          <span className="text-[9px] text-white font-semibold inline-flex items-center gap-0.5 min-w-0 truncate drop-shadow-xs">
            <MapPin className="w-2.5 h-2.5 text-white shrink-0" aria-hidden="true" />
            <span className="truncate tabular-nums">{locationText}</span>
          </span>
        </div>
      </div>
    </button>
  );
}

interface ProviderCardProps {
  provider: Provider;
  ratingLabel: string;
  starCount?: number;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  onOpen: (id: number) => void;
  showOpenHint?: boolean;
  compact?: boolean;
  liked?: boolean;
  likeCount?: number;
  commentCount?: number;
  onToggleLike?: (id: number) => void;
  onOpenComments?: (id: number) => void;
  onOpenChat?: (id: number) => void;
  priceLabelOverride?: string;
}

const HOURLY_TRADES = new Set([
  'Cours particuliers',
  'Livraison',
  'Ménage',
  'Blanchisserie',
  'Bricolage',
  'Cuisine',
]);

export function formatServiceRate(provider: Provider): string {
  const unit = HOURLY_TRADES.has(provider.m) ? '/ h' : '/ jour';
  return `${formatPrice(provider.prix)} ${unit}`;
}

export function compactServiceRate(provider: Provider): string {
  const unit = HOURLY_TRADES.has(provider.m) ? '/h' : '/j';
  const amount = provider.prix.toLocaleString('fr-FR').replace(/\u202f/g, ' ');
  return `FCFA ${amount}${unit}`;
}

export function buildTradeBarGradient(hex: string): string {
  return `linear-gradient(135deg, color-mix(in srgb, ${hex} 78%, #111827) 0%, color-mix(in srgb, ${hex} 48%, #090d16) 100%)`;
}

const TRADE_PHOTO_GRADIENTS: Record<string, { mid: string; bottom: string; tint: string }> = {
  Menuisier: { mid: '#78350f', bottom: '#271104', tint: '#fcd34d' },
  Maçon: { mid: '#b91c1c', bottom: '#3b1106', tint: '#fdba74' },
  Nettoyeur: { mid: '#0284c7', bottom: '#082f49', tint: '#bae6fd' },
  Ménager: { mid: '#059669', bottom: '#022c22', tint: '#a7f3d0' },
  Nounou: { mid: '#db2777', bottom: '#500724', tint: '#fbcfe8' },
  Servant: { mid: '#0d9488', bottom: '#042f2e', tint: '#99f6e4' },
  Informaticien: { mid: '#0e7490', bottom: '#083344', tint: '#cffafe' },
  Développeur: { mid: '#1d4ed8', bottom: '#0c1f5e', tint: '#93c5fd' },
  Graphiste: { mid: '#7c3aed', bottom: '#2e1065', tint: '#ddd6fe' },
  Animateur: { mid: '#c026d3', bottom: '#4a044e', tint: '#f5d0fe' },
  Leader: { mid: '#b45309', bottom: '#451a03', tint: '#fde68a' },
  Pasteur: { mid: '#334155', bottom: '#090d16', tint: '#cbd5e1' },
  Instrumentiste: { mid: '#4338ca', bottom: '#171541', tint: '#e0e7ff' },
  Chantre: { mid: '#9333ea', bottom: '#3b0764', tint: '#e9d5ff' },
  Pianiste: { mid: '#1e293b', bottom: '#020617', tint: '#94a3b8' },
  Dessinateur: { mid: '#9a3412', bottom: '#431407', tint: '#fed7aa' },
  Professeur: { mid: '#4f46e5', bottom: '#1e1b4b', tint: '#c7d2fe' },
  'Maître de maison': { mid: '#6b3e26', bottom: '#231209', tint: '#e5d3c5' },
  Formateur: { mid: '#0f766e', bottom: '#042f2e', tint: '#99f6e4' },
};

export function ProviderCard({
  provider,
  ratingLabel,
  starCount,
  userCity,
  distanceDeltaMeters = 0,
  onOpen,
  onOpenComments,
  compact = false,
  priceLabelOverride,
}: ProviderCardProps) {
  const { config } = useSiteConfig();
  const online = isProviderPresent(provider);
  const priceDisplay =
    priceLabelOverride || (compact ? compactServiceRate(provider) : formatServiceRate(provider));
  const accentBg =
    config.tradeColors?.[provider.m] || TRADE_COLORS[provider.m] || '#3b4a6b';
  const tradeGrad = TRADE_PHOTO_GRADIENTS[provider.m] || {
    mid: accentBg,
    bottom: '#0b1220',
    tint: '#e2e8f0',
  };

  const ratingAvg = parseRatingValue(ratingLabel);
  const displayStars =
    typeof starCount === 'number' ? starCount : Math.round(ratingAvg);
  const isWellRated = displayStars > 0 && ratingAvg >= 3.5;
  const liveDist = Math.max(150, provider.d + distanceDeltaMeters);
  const locationText = userCity
    ? `${userCity} · ~${formatKm(liveDist)}`
    : `${provider.q} · ~${formatKm(liveDist)}`;

  const initials = provider.nom
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const shortService = provider.sv.split(',')[0]?.trim() || provider.m;

  return (
    <article className="group relative flex flex-col gap-2 bg-transparent">
      {/* Top-right: clickable star & real count (filled ONLY when well rated) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onOpenComments) onOpenComments(provider.id);
          else onOpen(provider.id);
        }}
        className="absolute top-2 right-2 z-20 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-xs text-white border border-white/15 inline-flex items-center gap-0.5 font-extrabold tabular-nums px-1.5 py-0.5 text-[9px] shadow-xs cursor-pointer transition-colors"
        aria-label={
          displayStars > 0
            ? `${displayStars} étoile${displayStars > 1 ? 's' : ''} — voir les avis`
            : 'Aucune note — voir les avis'
        }
        title="Voir les avis"
      >
        <Star
          className={`w-2.5 h-2.5 shrink-0 ${
            isWellRated
              ? 'fill-[#ffd60a] text-[#ffd60a]'
              : 'fill-none text-white/75'
          }`}
          aria-hidden="true"
        />
        <span className="text-white">{displayStars}</span>
      </button>

      <button
        type="button"
        onClick={() => onOpen(provider.id)}
        className="w-full text-left cursor-pointer space-y-2 focus-visible:outline-2 focus-visible:outline-[#4a2511] rounded-[18px]"
      >
        {/* Clean rounded-[18px] aspect-[16/10] provider photo frame matching reference screenshot */}
        <div
          className="relative w-full aspect-[16/10] overflow-hidden rounded-[18px] bg-[#1b1a1c] shadow-sm border border-black/8 dark:border-white/10"
          style={{
            background: `linear-gradient(155deg, color-mix(in srgb, ${accentBg} 46%, #403e42) 0%, color-mix(in srgb, ${tradeGrad.bottom} 58%, #1d1b1e) 100%)`,
          }}
        >
          {provider.img ? (
            <img
              src={provider.img}
              alt={`${provider.nom}, ${provider.m}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center text-white/90"
              style={{
                background: `linear-gradient(155deg, color-mix(in srgb, ${accentBg} 52%, #524d4a) 0%, color-mix(in srgb, ${tradeGrad.mid} 44%, #2b292c) 55%, color-mix(in srgb, ${tradeGrad.bottom} 56%, #181719) 100%)`,
              }}
            >
              <span className={`font-display font-black tracking-tight ${compact ? 'text-2xl' : 'text-3xl'}`}>
                {initials}
              </span>
            </div>
          )}

          {/* Subtle bottom scrim for crisp badge legibility only */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10 pointer-events-none"
          />

          {/* Top-left: clean white trade label pill matching reference */}
          <span
            className="absolute top-2 left-2 z-10 inline-flex items-center rounded-md bg-white/95 font-extrabold leading-none truncate shadow-xs px-2 py-1 text-[9px] sm:text-[10px] max-w-[66%]"
            style={{ color: accentBg }}
          >
            {provider.m}
          </span>

          {/* Bottom-left: pulsing green live dot clearly visible on profile photo */}
          {online && (
            <span
              className="proxi-live-dot absolute bottom-2 left-2 z-20 shrink-0 !w-3 !h-3 ring-2 ring-white/95 shadow-md"
              aria-label="En ligne"
              title="En ligne"
            />
          )}

          {/* Bottom-right: solid price pill adapting dynamically to provider's trade color */}
          <span
            className="absolute bottom-2 right-2 z-10 inline-flex items-center rounded-lg font-extrabold text-white tabular-nums whitespace-nowrap shadow-sm px-2 py-0.5 text-[9.5px] sm:text-[10.5px]"
            style={{ backgroundColor: accentBg }}
          >
            {priceDisplay}
          </span>
        </div>

        {/* Clean open info below the photo matching reference screenshot */}
        <div className="px-0.5 space-y-0.5 min-w-0">
          <h3
            className={`font-display font-extrabold text-[#111111] dark:text-white truncate leading-snug ${
              compact ? 'text-[12.5px] sm:text-[13.5px]' : 'text-[13.5px] sm:text-[15px]'
            }`}
          >
            {provider.nom} — {shortService}
          </h3>
          <p className="text-[10.5px] sm:text-[11.5px] text-[#5c626a] dark:text-[#b4b9c0] truncate leading-tight">
            {locationText} · {provider.ans} ans d’expérience
          </p>
        </div>
      </button>
    </article>
  );
}

interface TravelTrackerProps {
  distanceMeters: number;
  mode: TravelMode;
  gpsActive: boolean;
  onModeChange: (mode: TravelMode) => void;
  onToggleGps: () => void;
}

export function TravelTracker({
  distanceMeters,
  mode,
  gpsActive,
  onModeChange,
  onToggleGps,
}: TravelTrackerProps) {
  const minutes = estimateTravelMinutes(distanceMeters, mode);
  const eta = new Date(Date.now() + minutes * 60_000).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-[var(--ink)] flex items-center gap-2">
          <Navigation className="w-4 h-4 text-[var(--blue)]" aria-hidden="true" />
          Trajet
        </h3>
        <span className="text-xs text-[var(--mute)] tabular-nums">{formatKm(distanceMeters)}</span>
      </div>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--card-subtle)] border border-[var(--line)]">
        <button
          type="button"
          onClick={() => onModeChange('pied')}
          className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'pied'
              ? 'bg-[var(--card)] text-[var(--blue)] shadow-xs'
              : 'text-[var(--mute)] hover:text-[var(--ink)]'
          }`}
        >
          <Footprints className="w-4 h-4 shrink-0" aria-hidden="true" />
          À pied
        </button>
        <button
          type="button"
          onClick={() => onModeChange('véhicule')}
          className={`min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'véhicule'
              ? 'bg-[var(--card)] text-[var(--blue)] shadow-xs'
              : 'text-[var(--mute)] hover:text-[var(--ink)]'
          }`}
        >
          <Bike className="w-4 h-4 shrink-0" aria-hidden="true" />
          Véhicule
        </button>
      </div>

      <button
        type="button"
        onClick={onToggleGps}
        className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          gpsActive
            ? 'border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] hover:border-[var(--blue)]'
            : 'bg-[var(--sun)] hover:bg-[var(--sun-hover)] text-white'
        }`}
      >
        {gpsActive ? 'Désactiver le GPS' : 'Activer le GPS'}
      </button>

      <p aria-live="polite" className="text-sm text-[var(--mute)] tabular-nums">
        {gpsActive
          ? `GPS simulé actif · Distance ${formatKm(distanceMeters)} · Environ ${formatDuration(
              minutes,
            )} · Arrivée vers ${eta}.`
          : 'Activez le GPS pour voir la distance et l’heure d’arrivée.'}
      </p>
    </div>
  );
}

interface OrderCardProps {
  order: Order;
  provider?: Provider;
  isProviderSide?: boolean;
  onAdvance: (orderId: number) => void;
  onCompleteWithProof?: (
    orderId: number,
    proof: { img: string; lieu: string; title: string },
  ) => void;
  onRefuse: (orderId: number) => void;
  onCancel: (orderId: number) => void;
  onRate: (orderId: number, note: number, comment: string) => void;
  onOpenProvider?: (providerId: number) => void;
}

export function OrderCard({
  order,
  provider,
  isProviderSide,
  onAdvance,
  onCompleteWithProof,
  onRefuse,
  onCancel,
  onRate,
  onOpenProvider,
}: OrderCardProps) {
  const [draftNote, setDraftNote] = useState(0);
  const [draftComment, setDraftComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [completing, setCompleting] = useState(false);
  const [proofImg, setProofImg] = useState<string>('');
  const [proofPlace, setProofPlace] = useState<string>(provider?.q || '');
  const [proofTitle, setProofTitle] = useState<string>(provider?.m || '');
  const [proofError, setProofError] = useState<string>('');
  const [readingPhoto, setReadingPhoto] = useState(false);

  if (!provider) return null;

  const statusText =
    order.e === -2
      ? 'Annulée par le client'
      : order.e < 0
      ? 'Refusée'
      : ORDER_STATUS_LABELS[order.e] || 'En attente';

  const providerActions = ['Accepter', 'Je suis arrivé', 'Commencer', 'Terminer'];

  const handleProofFile = async (file: File | null) => {
    if (!file) return;
    setReadingPhoto(true);
    setProofError('');
    const dataUrl = await resizeImageToDataUrl(file, 720, 0.72);
    setReadingPhoto(false);
    if (dataUrl) {
      setProofImg(dataUrl);
    } else {
      setProofError('Impossible de lire cette photo. Essayez une autre image.');
    }
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofImg) {
      setProofError('Veuillez prendre ou ajouter la photo du travail et du lieu.');
      return;
    }
    const cleanLieu = proofPlace.trim();
    if (!cleanLieu) {
      setProofError('Veuillez indiquer le lieu où la mission a été effectuée.');
      return;
    }
    setProofError('');
    onCompleteWithProof?.(order.id, {
      img: proofImg,
      lieu: cleanLieu,
      title: proofTitle.trim() || `${provider.m} · Mission terminée`,
    });
    setCompleting(false);
  };

  const canOpenProfile = Boolean(onOpenProvider && !isProviderSide);

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canOpenProfile || !onOpenProvider) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, label, form')) return;
    onOpenProvider(provider.id);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!canOpenProfile || !onOpenProvider) return;
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenProvider(provider.id);
    }
  };

  return (
    <div
      onClick={canOpenProfile ? handleCardClick : undefined}
      onKeyDown={canOpenProfile ? handleCardKeyDown : undefined}
      role={canOpenProfile ? 'button' : undefined}
      tabIndex={canOpenProfile ? 0 : undefined}
      aria-label={canOpenProfile ? `Voir le profil de ${provider.nom}` : undefined}
      className={`bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 space-y-3 ${
        canOpenProfile
          ? 'group cursor-pointer hover:border-[#4a2511]/55 dark:hover:border-[#e0b084]/55 hover:shadow-md transition-all'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-bold text-[var(--ink)] inline-flex items-center gap-1.5 group-hover:text-[#4a2511] dark:group-hover:text-[#e0b084] transition-colors">
            <span>{isProviderSide ? order.client : provider.nom}</span>
            {canOpenProfile && (
              <ArrowUpRight
                className="w-4 h-4 shrink-0 text-[var(--mute)] group-hover:text-[#4a2511] dark:group-hover:text-[#e0b084]"
                aria-hidden="true"
              />
            )}
          </h3>
          <p className="text-xs text-[var(--mute)] tabular-nums mt-0.5">
            {provider.m} · {formatPrice(provider.prix)} · {statusText}
          </p>
        </div>
        {order.e >= 0 && order.e <= 4 && (
          <span className="text-xs font-semibold text-[#4a2511] dark:text-[#e0b084] tabular-nums">
            Étape {order.e + 1} / 5
          </span>
        )}
      </div>

      {order.e >= 0 && order.e <= 4 && (
        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((stepIdx) => (
            <div
              key={stepIdx}
              className={`h-1.5 rounded-full transition-colors ${
                stepIdx <= order.e ? 'bg-[var(--blue)]' : 'bg-[var(--line)]'
              }`}
            />
          ))}
        </div>
      )}

      {isProviderSide ? (
        <>
          {order.e >= 0 && order.e < 4 && !completing && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  if (order.e === 3 && onCompleteWithProof) {
                    setProofPlace(provider.q || '');
                    setProofTitle(provider.m || '');
                    setProofError('');
                    setCompleting(true);
                  } else {
                    onAdvance(order.id);
                  }
                }}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--sun)] hover:bg-[var(--sun-hover)] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
              >
                {order.e === 3 && <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />}
                {order.e === 3 ? 'Terminer (photo obligatoire)' : providerActions[order.e]}
              </button>
              {order.e === 0 && (
                <button
                  type="button"
                  onClick={() => onRefuse(order.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#94a3b8]/60 bg-[var(--grey-btn)] hover:bg-[var(--grey-btn-hover)] text-[var(--ink)] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Refuser
                </button>
              )}
            </div>
          )}

          {order.e === 3 && completing && (
            <form
              onSubmit={handleSubmitProof}
              className="rounded-xl border border-[var(--blue)]/40 bg-[var(--card-subtle)] p-3.5 space-y-3"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[var(--blue)]" aria-hidden="true" />
                  Photo obligatoire après mission
                </p>
                <p className="text-xs text-[var(--mute)]">
                  Prenez en photo l’ouvrage terminé et le lieu d’intervention. Elle s’affichera sur votre page prestataire.
                </p>
              </div>

              <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--line)] hover:border-[var(--blue)] bg-[var(--card)] p-3 cursor-pointer transition-colors">
                {proofImg ? (
                  <img
                    src={proofImg}
                    alt="Aperçu de la mission terminée"
                    className="w-full max-h-48 object-cover rounded-lg"
                  />
                ) : (
                  <div className="py-3 text-center space-y-1">
                    <Camera className="w-7 h-7 mx-auto text-[var(--blue)]" aria-hidden="true" />
                    <p className="text-xs font-semibold text-[var(--ink)]">
                      {readingPhoto ? 'Chargement de la photo...' : 'Prendre ou importer la photo du lieu'}
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleProofFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
                {proofImg && (
                  <span className="text-xs font-medium text-[var(--blue)]">
                    Changer la photo
                  </span>
                )}
              </label>

              <label className="block text-xs font-semibold text-[var(--ink)]">
                Lieu où la mission a été effectuée
                <input
                  type="text"
                  required
                  value={proofPlace}
                  onChange={(e) => setProofPlace(e.target.value)}
                  placeholder="Ex. Riviera 2, Cocody · Villa 14"
                  className="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] text-sm font-normal"
                />
              </label>

              <label className="block text-xs font-semibold text-[var(--ink)]">
                Ouvrage / travail réalisé
                <input
                  type="text"
                  value={proofTitle}
                  onChange={(e) => setProofTitle(e.target.value)}
                  placeholder="Ex. Réparation fuite évier cuisine"
                  className="mt-1 w-full min-h-[42px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] text-sm font-normal"
                />
              </label>

              {proofError && (
                <p role="alert" className="text-xs font-semibold text-[#dc2626]">
                  {proofError}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={readingPhoto}
                  className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#0a8f46] hover:bg-[#08773a] text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Valider et terminer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCompleting(false);
                    setProofError('');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#94a3b8]/60 bg-[var(--grey-btn)] hover:bg-[var(--grey-btn-hover)] text-[var(--ink)] font-semibold text-sm transition-colors cursor-pointer"
                >
                  Annuler
                </button>
              </div>
            </form>
          )}

          {order.e === 4 && order.proofImg && (
            <div className="rounded-xl border border-[#0a8f46]/30 bg-[#0a8f46]/5 p-2.5 flex items-center gap-3">
              <img
                src={order.proofImg}
                alt="Preuve de mission terminée"
                className="w-16 h-16 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0 text-xs space-y-0.5">
                <p className="font-semibold text-[#0a8f46] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Ouvrage enregistré
                </p>
                {order.proofPlace && (
                  <p className="text-[var(--ink)] truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0 text-[var(--blue)]" aria-hidden="true" />
                    {order.proofPlace}
                  </p>
                )}
              </div>
            </div>
          )}

          {order.note && (
            <div className="text-sm text-[var(--ink)] pt-2 border-t border-[var(--line)] flex flex-wrap items-center gap-1.5 tabular-nums">
              <span className="inline-flex items-center gap-0.5" aria-label={`${order.note} sur 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= (order.note || 0)
                        ? 'fill-[#f59e0b] text-[#f59e0b]'
                        : 'fill-none text-[#9ca3af]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </span>
              <span>{order.com}</span>
            </div>
          )}
        </>
      ) : (
        <>
          {order.e >= 0 && order.e < 4 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAdvance(order.id)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] hover:border-[var(--blue)] text-[var(--ink)] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Simuler l’étape suivante
              </button>
              {order.e < 2 && (
                <button
                  type="button"
                  onClick={() => onCancel(order.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#94a3b8]/60 bg-[var(--grey-btn)] hover:bg-[var(--grey-btn-hover)] text-[var(--ink)] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Annuler la commande
                </button>
              )}
            </div>
          )}

          {order.e === 4 && order.proofImg && (
            <div className="rounded-xl border border-[#0a8f46]/30 bg-[#0a8f46]/5 p-2.5 flex items-center gap-3">
              <img
                src={order.proofImg}
                alt="Photo du travail terminé"
                className="w-16 h-16 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0 text-xs space-y-0.5">
                <p className="font-semibold text-[#0a8f46] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Photo du lieu enregistrée
                </p>
                {order.proofPlace && (
                  <p className="text-[var(--ink)] truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0 text-[var(--blue)]" aria-hidden="true" />
                    {order.proofPlace}
                  </p>
                )}
              </div>
            </div>
          )}

          {order.e === 4 &&
            (order.note ? (
              <div className="text-sm text-[var(--ink)] pt-2 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-[var(--mute)]">Votre avis :</span>
                  <span className="inline-flex items-center gap-0.5" aria-label={`${order.note} sur 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= (order.note || 0)
                            ? 'fill-[#f59e0b] text-[#f59e0b]'
                            : 'fill-none text-[#9ca3af]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span className="font-medium text-[var(--ink)]">{order.com}</span>
                </div>
                {canOpenProfile && (
                  <span className="text-[11px] font-bold text-[#4a2511] dark:text-[#e0b084] inline-flex items-center gap-0.5 whitespace-nowrap">
                    Voir le profil
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-[var(--line)]">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#dc2626]">
                  Avis obligatoire pour clôturer la mission
                </p>
                <div className="flex items-center gap-1" role="group" aria-label="Note sur 5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setDraftNote(n);
                        setReviewError('');
                      }}
                      aria-label={`${n} sur 5`}
                      className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer hover:bg-[var(--card-subtle)] transition-colors"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          n <= draftNote
                            ? 'fill-[#d4a000] text-[#b45309] dark:fill-[#ffd60a] dark:text-[#ffd60a]'
                            : 'fill-none text-[#9ca3af]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  value={draftComment}
                  onChange={(e) => {
                    setDraftComment(e.target.value);
                    setReviewError('');
                  }}
                  placeholder="Votre avis obligatoire sur la prestation"
                  rows={2}
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] px-3.5 py-2.5 text-sm resize-y"
                />
                {reviewError && (
                  <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
                    {reviewError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (draftNote < 1) {
                      setReviewError('Choisissez entre 1 et 5 étoiles.');
                      return;
                    }
                    const clean = draftComment.trim();
                    if (!clean) {
                      setReviewError('Écrivez un court avis avant d’envoyer.');
                      return;
                    }
                    setReviewError('');
                    onRate(order.id, draftNote, clean);
                    setDraftComment('');
                    setDraftNote(0);
                  }}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#4a2511] hover:bg-[#381a0b] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Publier mon avis et clôturer
                </button>
              </div>
            ))}
        </>
      )}
    </div>
  );
}

interface PublicationCardProps {
  pub: Publication;
  provider?: Provider;
  comments: PublicationComment[];
  role: UserRole | null;
  onComment: (pubId: number, text: string) => void;
  onReply: (commentId: number, text: string) => void;
}

export function PublicationCard({
  pub,
  provider,
  comments,
  role,
  onComment,
  onReply,
}: PublicationCardProps) {
  const [commentText, setCommentText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);

  const { config } = useSiteConfig();
  if (!provider) return null;
  const isOwner = role === 'p' && provider.id === 99;
  const accentBg =
    config.tradeColors?.[provider.m] || TRADE_COLORS[provider.m] || '#6b3e26';
  const handle = `@${provider.m.toLowerCase().replace(/\s+/g, '')}`;
  const baseLikes = 4 + ((pub.id + provider.id) % 19);

  const handleShare = async () => {
    const shareText = `${provider.nom} (${provider.m}) : ${pub.txt}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: provider.nom, text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Cancelled
    }
  };

  return (
    <article className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 transition-colors hover:border-[#6b3e26]/35">
      <div className="flex gap-3">
        {/* Left circular X/Twitter-style profile avatar */}
        <div className="shrink-0">
          {provider.img ? (
            <img
              src={provider.img}
              alt={provider.nom}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover object-top ring-1 ring-black/10 dark:ring-white/15"
            />
          ) : (
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-display font-extrabold text-sm"
              style={{ backgroundColor: accentBg }}
            >
              {provider.nom.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>

        {/* Right post column */}
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 leading-tight">
            <h4 className="font-display font-extrabold text-[15px] text-[var(--ink)] truncate">
              {provider.nom}
            </h4>
            <span className="text-xs text-[var(--mute)] truncate">
              {handle} · {provider.q}
            </span>
          </div>

          <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-line">
            {pub.txt}
          </p>

          {pub.img && (
            <div className="rounded-2xl overflow-hidden border border-[var(--line)] bg-[var(--card-subtle)] max-w-md">
              <img
                src={pub.img}
                alt="Photo de la publication"
                referrerPolicy="no-referrer"
                className="w-full aspect-square object-cover"
              />
            </div>
          )}

          {/* Twitter / X-style minimal bottom action bar */}
          <div className="flex items-center justify-between max-w-xs pt-1 text-xs text-[var(--mute)]">
            <span className="inline-flex items-center gap-1.5 tabular-nums font-medium">
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              {comments.length}
            </span>
            <button
              type="button"
              onClick={() => setLiked((v) => !v)}
              aria-label={liked ? 'Retirer le j’aime' : 'Aimer cette publication'}
              className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                liked ? 'text-[#dc2626] font-bold' : 'hover:text-[#dc2626]'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${liked ? 'fill-[#dc2626] text-[#dc2626] proxi-like-pop' : ''}`}
                aria-hidden="true"
              />
              <span className="tabular-nums">{baseLikes + (liked ? 1 : 0)}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Partager cette publication"
              className="inline-flex items-center gap-1.5 cursor-pointer hover:text-[#6b3e26] dark:hover:text-[#ffd60a] transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#16a34a]" aria-hidden="true" />
              ) : (
                <Share2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copied ? 'Copié' : 'Partager'}</span>
            </button>
          </div>

          {/* Threaded replies */}
          {comments.length > 0 && (
            <div className="space-y-2.5 pt-2.5 border-t border-[var(--line)]">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className="pl-3 border-l-2 border-[#e4d8cd] dark:border-[#5c3b27] space-y-1.5 text-sm"
                >
                  <p className="text-[var(--ink)] leading-snug">
                    <strong className="font-bold">{c.client}</strong>{' '}
                    <span className="text-[var(--mute)] text-xs">· réponse</span>
                    <br />
                    {c.com}
                  </p>
                  {c.rep ? (
                    <p className="pl-3 text-xs text-[var(--mute)] border-l border-[#6b3e26]/30">
                      <strong className="text-[var(--ink)]">{provider.nom}</strong> : {c.rep}
                    </p>
                  ) : isOwner ? (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={replyDrafts[c.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                        }
                        placeholder="Votre réponse"
                        aria-label="Réponse"
                        className="flex-1 min-h-[38px] px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = (replyDrafts[c.id] || '').trim();
                          if (!val) return;
                          onReply(c.id, val);
                          setReplyDrafts((prev) => ({ ...prev, [c.id]: '' }));
                        }}
                        className="min-h-[38px] px-4 py-1.5 rounded-full border border-[#94a3b8]/60 bg-[var(--grey-btn)] hover:bg-[var(--grey-btn-hover)] text-[var(--ink)] text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Répondre
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}

          {role === 'c' && (
            <div className="flex items-center gap-2 pt-2 border-t border-[var(--line)]">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Répondre à cette publication..."
                aria-label="Commentaire"
                className="flex-1 min-h-[38px] px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const val = commentText.trim();
                  if (!val) return;
                  onComment(pub.id, val);
                  setCommentText('');
                }}
                className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#6b3e26] hover:bg-[#522d1a] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Répondre
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function ReviewList({
  reviews,
  getProviderName,
  onSelectProvider,
}: {
  reviews: ReviewItem[];
  getProviderName: (id: number) => string;
  onSelectProvider?: (id: number) => void;
}) {
  if (!reviews.length) {
    return (
      <div className="bg-[var(--card)] border border-[#ffd60a]/50 rounded-2xl p-6 text-sm text-[var(--mute)]">
        Pas encore d’avis.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {reviews.map((r, idx) => {
        const proName = getProviderName(r.p);
        const content = (
          <>
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-0.5"
                aria-label={`${r.note} sur 5`}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= r.note
                        ? 'fill-[#f59e0b] text-[#f59e0b]'
                        : 'fill-none text-[#9ca3af]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </span>
              {proName && (
                <span className="text-xs font-bold text-[#4a2511] dark:text-[#e0b084] underline-offset-4 group-hover:underline truncate inline-flex items-center gap-0.5">
                  {proName}
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              )}
            </div>
            <p className="text-sm sm:text-[15px] font-medium text-[var(--ink)] leading-relaxed">
              « {r.com || 'Aucun commentaire.'} »
            </p>
            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <span className="font-semibold text-[var(--mute)]">{r.client}</span>
              {onSelectProvider && (
                <span className="text-[11px] font-bold text-[#4a2511] dark:text-[#e0b084]">
                  Voir le profil
                </span>
              )}
            </div>
          </>
        );

        return onSelectProvider ? (
          <button
            key={`${r.p}-${r.client}-${idx}`}
            type="button"
            onClick={() => onSelectProvider(r.p)}
            className="group text-left bg-white dark:bg-[var(--card)] border border-[var(--line)] hover:border-[#4a2511]/55 dark:hover:border-[#e0b084]/55 rounded-2xl p-4 sm:p-5 space-y-2 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            {content}
          </button>
        ) : (
          <article
            key={`${r.p}-${r.client}-${idx}`}
            className="bg-white dark:bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 space-y-2"
          >
            {content}
          </article>
        );
      })}
    </div>
  );
}

export interface ProfileFormValues {
  nom: string;
  tel: string;
  q: string;
  idType?: string;
  cni?: string;
  wa?: string;
  m?: string;
  ans?: string;
  prix?: string;
  sv?: string;
  bio?: string;
  mdp?: string;
}

interface ProfileFieldsProps {
  isProvider: boolean;
  values: ProfileFormValues;
  categories: string[];
  includePassword?: boolean;
  gpsActive?: boolean;
  onActivateGps?: (coords?: string) => void;
  onChange: (patch: Partial<ProfileFormValues>) => void;
  onFileChange?: (file: File | null) => void;
  onCoverFileChange?: (file: File | null) => void;
  onPosterFileChange?: (file: File | null) => void;
  posterRequired?: boolean;
  hasExistingPoster?: boolean;
  existingCoverUrl?: string;
  existingPosterUrl?: string;
  posterError?: string;
  hideIcons?: boolean;
  centered?: boolean;
}

export function ProfileFields({
  isProvider,
  values,
  categories,
  includePassword,
  gpsActive = false,
  onActivateGps,
  onChange,
  onFileChange,
  onCoverFileChange,
  onPosterFileChange,
  posterRequired = false,
  hasExistingPoster = false,
  existingCoverUrl,
  existingPosterUrl,
  posterError,
  hideIcons = false,
  centered = false,
}: ProfileFieldsProps) {
  const inputCls = `wp-input mt-1.5 ${centered ? 'text-center' : ''}`;
  const labelCls = 'wp-field-label';
  const reqStar = <span className="text-[#c2410c]">*</span>;

  return (
    <div className={`space-y-4 ${centered ? 'text-center' : ''}`}>
      <label className={labelCls}>
        Nom complet {reqStar}
        <input
          type="text"
          required
          value={values.nom}
          onChange={(e) => onChange({ nom: e.target.value })}
          className={inputCls}
        />
      </label>

      <label className={labelCls}>
        {isProvider ? 'Numéro d’appel' : 'Téléphone'} {reqStar}
        <input
          type="tel"
          required
          value={values.tel}
          onChange={(e) => onChange({ tel: e.target.value })}
          className={inputCls}
        />
      </label>

      {isProvider && (
        <>
          <IvorianIdField
            idType={values.idType || 'CNI'}
            idNumber={values.cni || ''}
            required
            requirePhotoWhenNeeded={false}
            onChangeType={(nextType) => onChange({ idType: nextType })}
            onChangeNumber={(nextNumber) => onChange({ cni: nextNumber })}
          />
          <label className={labelCls}>
            Numéro WhatsApp avec indicatif (ex. 225…) {reqStar}
            <input
              type="tel"
              required
              value={values.wa || ''}
              onChange={(e) => onChange({ wa: e.target.value })}
              className={inputCls}
            />
          </label>
        </>
      )}

      <label className={labelCls}>
        Quartier {reqStar}
        <input
          type="text"
          required
          value={values.q}
          onChange={(e) => onChange({ q: e.target.value })}
          className={inputCls}
        />
      </label>

      {onActivateGps && (
        <GeolocationToggle
          compact
          hideIcons={hideIcons}
          centered={centered}
          active={gpsActive}
          onActivate={(coords) => {
            onActivateGps(coords);
            if (!values.q.trim() && coords) {
              onChange({ q: coords });
            }
          }}
        />
      )}

      {isProvider && (
        <>
          <label className={labelCls}>
            Métier (choisissez ou ajoutez le vôtre) {reqStar}
            <input
              type="text"
              list="proxi-trade-list"
              required
              value={values.m || ''}
              onChange={(e) => onChange({ m: e.target.value })}
              className={inputCls}
            />
            <datalist id="proxi-trade-list">
              {categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className={labelCls}>
              Années d’expérience {reqStar}
              <input
                type="number"
                min={0}
                required
                value={values.ans || ''}
                onChange={(e) => onChange({ ans: e.target.value })}
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Tarif par mission (FCFA) {reqStar}
              <input
                type="number"
                min={0}
                required
                value={values.prix || ''}
                onChange={(e) => onChange({ prix: e.target.value })}
                className={inputCls}
              />
            </label>
          </div>

          <label className={labelCls}>
            Mes services (séparés par des virgules) {reqStar}
            <input
              type="text"
              required
              value={values.sv || ''}
              onChange={(e) => onChange({ sv: e.target.value })}
              placeholder="Réparer une fuite, Déboucher un évier..."
              className={inputCls}
            />
          </label>

          <label className={labelCls}>
            Parlez de vous
            <textarea
              rows={3}
              value={values.bio || ''}
              onChange={(e) => onChange({ bio: e.target.value })}
              className={`${inputCls} resize-y`}
            />
          </label>
        </>
      )}

      {onFileChange && (
        <label className={`${labelCls} rounded-2xl border border-dashed border-[#4a2511]/30 dark:border-[#d9a06c]/35 bg-[#f8f9fb] dark:bg-[#2a2522] p-3.5`}>
          Photo de profil
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onFileChange(e.target.files?.[0] || null)}
            className="mt-2 block w-full text-xs sm:text-sm font-normal text-[var(--mute)] file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-[#4a2511] file:text-white hover:file:bg-[#381a0b] cursor-pointer"
          />
        </label>
      )}

      {isProvider && onCoverFileChange && (
        <div className="space-y-2 rounded-2xl border border-dashed border-[#4a2511]/30 dark:border-[#d9a06c]/35 bg-[#f8f9fb] dark:bg-[#2a2522] p-3.5">
          <label className={labelCls}>
            Photo de couverture (bannière du profil)
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onCoverFileChange(e.target.files?.[0] || null)}
              className="mt-2 block w-full text-xs sm:text-sm font-normal text-[var(--mute)] file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-white file:text-[#4a2511] file:border file:border-[#4a2511]/25 hover:file:bg-[#f3ede8] cursor-pointer"
            />
          </label>
          {existingCoverUrl && (
            <img
              src={existingCoverUrl}
              alt="Aperçu de la couverture"
              className="w-full h-24 rounded-xl object-cover border border-[var(--line)]"
            />
          )}
        </div>
      )}

      {isProvider && onPosterFileChange && (
        <div className="rounded-2xl border-2 border-[#4a2511]/35 bg-[#f8f5f2] dark:bg-[#2b221c] p-3.5 space-y-2">
          <label className={labelCls}>
            Affiche de votre service {posterRequired && !hasExistingPoster ? reqStar : ''}
            <span className="block text-xs font-normal text-[var(--mute)] mt-0.5">
              Format paysage recommandé (16:9). Cette affiche apparaît dans « À la une » sur l’accueil.
            </span>
            <input
              type="file"
              accept="image/*"
              required={posterRequired && !hasExistingPoster}
              onChange={(e) => onPosterFileChange(e.target.files?.[0] || null)}
              className="mt-2 block w-full text-xs sm:text-sm font-normal text-[var(--mute)] file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-[#4a2511] file:text-white hover:file:bg-[#381a0b] cursor-pointer"
            />
          </label>
          {existingPosterUrl && (
            <img
              src={existingPosterUrl}
              alt="Aperçu de l’affiche du service"
              className="w-full aspect-video rounded-xl object-cover border border-[var(--line)]"
            />
          )}
          {posterError && (
            <p role="alert" className="text-xs font-semibold text-[#dc2626]">
              {posterError}
            </p>
          )}
        </div>
      )}

      {includePassword && (
        <label className={labelCls}>
          Mot de passe {reqStar}
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={4}
            required
            placeholder="4 caractères minimum"
            value={values.mdp || ''}
            onChange={(e) => onChange({ mdp: e.target.value })}
            className={inputCls}
          />
        </label>
      )}
    </div>
  );
}
