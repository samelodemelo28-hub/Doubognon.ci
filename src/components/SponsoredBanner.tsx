import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Crown, X } from 'lucide-react';
import { TRADE_COLORS } from '../data/proxiData';
import { Provider, SiteConfig } from '../types/proxi';

interface SponsoredBannerProps {
  providers: Provider[];
  config: SiteConfig;
  onOpenSponsor: () => void;
  onSelectProvider: (id: number) => void;
  onDismiss: () => void;
}

type BannerSlide =
  | { kind: 'premium' }
  | { kind: 'provider'; provider: Provider };

/**
 * Top auto-scrolling sponsored announcements ticker.
 * Starts with a Premium sponsorship call-to-action, followed by 20+ clickable
 * provider slides featuring a subtle blurred portrait, trade color accent,
 * name, trade, and years of experience.
 */
export function SponsoredBanner({
  providers,
  config,
  onOpenSponsor,
  onSelectProvider,
  onDismiss,
}: SponsoredBannerProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = useMemo<BannerSlide[]>(() => {
    const featured = providers
      .filter((p) => p.id !== 99 || Boolean(p.img))
      .slice(0, 24)
      .map((provider): BannerSlide => ({ kind: 'provider', provider }));
    return [{ kind: 'premium' }, ...featured];
  }, [providers]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const safeIdx = slides.length ? index % slides.length : 0;
  const active = slides[safeIdx];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((i) => (i - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIndex((i) => (i + 1) % slides.length);
  };

  if (!active) return null;

  const isPremium = active.kind === 'premium';
  const tradeColor = isPremium
    ? '#ffd60a'
    : config.tradeColors?.[active.provider.m] ||
      TRADE_COLORS[active.provider.m] ||
      '#d97706';

  const premiumTitle =
    config.promoTitle && !config.promoTitle.startsWith('Annonce sponsorisée · Devenez')
      ? config.promoTitle
      : 'Mettez votre profil devant · Passez Premium';
  const premiumSub =
    config.promoSubtitle && config.promoSubtitle !== 'Recevez des demandes près de chez vous.'
      ? config.promoSubtitle
      : 'Sponsorisez votre annonce pour apparaître en tête auprès de +2 000 clients.';
  const premiumCta =
    config.promoCta && config.promoCta !== 'Je m’inscris'
      ? config.promoCta
      : 'Sponsoriser';

  return (
    <div
      role="region"
      aria-label="Annonces sponsorisées"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      style={{
        backgroundColor: isPremium ? config.promoBg || '#23140c' : '#1b120d',
      }}
      className="proxi-promo-in relative overflow-hidden text-white border-b border-[#6b3e26]/50 pt-[max(0px,env(safe-area-inset-top))]"
    >
      {/* Subtle blurred photo backdrop on provider slides */}
      {!isPremium && active.provider.img && (
        <img
          src={active.provider.img}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25 blur-[2px] scale-110 pointer-events-none"
        />
      )}

      {/* Subtle trade-colored wash overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isPremium
            ? 'linear-gradient(90deg, rgba(107,62,38,0.45) 0%, rgba(255,214,10,0.12) 55%, rgba(35,20,12,0.5) 100%)'
            : `linear-gradient(90deg, ${tradeColor}66 0%, rgba(20,12,8,0.82) 48%, rgba(20,12,8,0.92) 100%)`,
        }}
      />

      {/* Bottom thin trade accent line */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] pointer-events-none"
        style={{ backgroundColor: tradeColor }}
      />

      <div className="relative max-w-6xl mx-auto px-2.5 sm:px-5 py-2 flex items-center justify-between gap-2">
        {/* Previous slide */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Annonce précédente"
          className="hidden sm:flex w-7 h-7 rounded-full hover:bg-white/15 text-white/80 hover:text-white items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Main clickable slide area */}
        <button
          key={isPremium ? 'premium' : active.provider.id}
          type="button"
          onClick={() =>
            isPremium ? onOpenSponsor() : onSelectProvider(active.provider.id)
          }
          className="proxi-ad-slide flex-1 min-w-0 flex items-center justify-between gap-2.5 text-left cursor-pointer group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {isPremium ? (
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#fef08a] via-[#ffd60a] to-[#d97706] text-[#23140c] flex items-center justify-center shrink-0 shadow-sm ring-1 ring-white/40">
                <Crown className="w-5 h-5" aria-hidden="true" />
              </span>
            ) : active.provider.img ? (
              <span className="relative w-9 h-9 rounded-xl overflow-hidden shrink-0 border border-white/30 shadow-sm">
                <img
                  src={active.provider.img}
                  alt={active.provider.nom}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top blur-[1.2px] group-hover:blur-0 transition-all duration-300"
                />
                <span
                  className="absolute inset-x-0 bottom-0 h-1"
                  style={{ backgroundColor: tradeColor }}
                />
              </span>
            ) : (
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-white/25 text-white font-display font-extrabold text-sm shadow-sm"
                style={{ backgroundColor: tradeColor }}
              >
                {active.provider.nom.slice(0, 1).toUpperCase()}
              </span>
            )}

            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center bg-transparent p-0 text-xs sm:text-sm font-black uppercase tracking-wider shrink-0 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                  {isPremium ? 'PREMIUM' : 'SPONSORISÉE'}
                </span>
                <p className="font-display text-xs sm:text-sm font-bold text-white truncate">
                  {isPremium ? premiumTitle : active.provider.nom}
                </p>
              </div>
              <p className="text-[11px] sm:text-xs text-[#f3e3d3]/92 truncate mt-0.5 tabular-nums">
                {isPremium
                  ? premiumSub
                  : `${active.provider.m} · ${active.provider.ans} ans d’exp. · ${active.provider.q}`}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 min-h-[30px] px-2.5 sm:px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-0.5 transition-transform group-hover:scale-[1.03] whitespace-nowrap shadow-xs ${
              isPremium
                ? 'bg-[#ffd60a] text-[#23140c]'
                : 'bg-white text-[#1b1912]'
            }`}
          >
            <span>{isPremium ? premiumCta : 'Voir profil'}</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </span>
        </button>

        {/* Next / Counter / Dismiss */}
        <div className="flex items-center gap-1 shrink-0">
          <span className="hidden md:inline-block text-[10px] font-semibold text-white/65 tabular-nums px-1">
            {safeIdx + 1}/{slides.length}
          </span>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Annonce suivante"
            className="w-7 h-7 rounded-full hover:bg-white/15 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fermer les annonces"
            className="w-7 h-7 rounded-full hover:bg-white/15 text-white/75 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
