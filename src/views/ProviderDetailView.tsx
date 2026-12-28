import { useMemo, useState } from 'react';
import {
  dataUrlToSafeBlob,
  getIdTypeLabel,
  sanitizeFileName,
  sanitizeSafeUrl,
} from '../lib/security';
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Grid3x3,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import { GeolocationToggle } from '../components/GeolocationToggle';
import { ScrollReveal } from '../components/ScrollReveal';
import { YangoSearchMapCard } from '../components/YangoSearchMapCard';
import {
  buildTradeBarGradient,
  formatServiceRate,
  parseRatingValue,
  PublicationCard,
  StarRating,
  TravelTracker,
} from '../components/SharedUI';
import { useSiteConfig } from '../context/SiteConfigContext';
import { formatCompactCount, formatKm, isProviderPresent, TRADE_COLORS, zoneOf } from '../data/proxiData';
import {
  CommentItem,
  CompletedWork,
  Provider,
  Publication,
  PublicationComment,
  ReviewItem,
  TravelMode,
  UserRole,
} from '../types/proxi';

interface ProviderDetailViewProps {
  provider: Provider;
  ratingLabel: string;
  reviews: ReviewItem[];
  comments: CommentItem[];
  publications: Publication[];
  pubComments: PublicationComment[];
  works: CompletedWork[];
  role: UserRole | null;
  isFollowed: boolean;
  mode: TravelMode;
  gpsActive: boolean;
  onModeChange: (mode: TravelMode) => void;
  onToggleGps: () => void;
  onToggleFollow: (providerId: number) => void;
  onAddComment: (providerId: number, text: string) => void;
  onAddPubComment: (pubId: number, text: string) => void;
  onReplyPubComment: (commentId: number, text: string) => void;
  onOrder: (providerId: number) => void;
  liked?: boolean;
  likeCount?: number;
  followCount?: number;
  commentCount?: number;
  onToggleLike?: (providerId: number) => void;
  onOpenComments?: (providerId: number) => void;
  onOpenChat?: (providerId: number) => void;
  onBack?: () => void;
}

export function ProviderDetailView({
  provider,
  ratingLabel,
  reviews,
  comments,
  publications,
  pubComments,
  works,
  role,
  isFollowed,
  mode,
  gpsActive,
  onModeChange,
  onToggleGps,
  onToggleFollow,
  onAddComment,
  onAddPubComment,
  onReplyPubComment,
  onOrder,
  liked = false,
  likeCount = 0,
  followCount = 0,
  commentCount = 0,
  onToggleLike,
  onOpenComments,
  onOpenChat,
  onBack,
}: ProviderDetailViewProps) {
  const { config } = useSiteConfig();
  const [commentDraft, setCommentDraft] = useState('');
  const [activeWorkIdx, setActiveWorkIdx] = useState<number | null>(null);
  const [fictifCall, setFictifCall] = useState(false);

  const present = isProviderPresent(provider);
  const accentBg =
    config.tradeColors?.[provider.m] || TRADE_COLORS[provider.m] || '#6b3e26';
  const coverPhoto = provider.coverImg || provider.posterImg || works[0]?.img;
  const ratingVal = parseRatingValue(ratingLabel);
  const isRealUser = provider.id === 99;
  const cleanTel = provider.tel.replace(/[^0-9+]/g, '');
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Je vous recommande ${provider.nom}, ${provider.m}, sur Doubognon.`,
  )}`;

  // Deduplicate comments & reviews cleanly into one unified feed
  const unifiedFeedback = useMemo(() => {
    const items: Array<{ key: string; client: string; text: string; note?: number }> = [];
    const seen = new Set<string>();
    for (const r of reviews) {
      const sig = `${r.client.trim().toLowerCase()}::${r.com.trim().toLowerCase()}`;
      if (seen.has(sig)) continue;
      seen.add(sig);
      items.push({ key: `r-${items.length}`, client: r.client, text: r.com, note: r.note });
    }
    for (const c of comments) {
      const sig = `${c.client.trim().toLowerCase()}::${c.com.trim().toLowerCase()}`;
      if (seen.has(sig)) continue;
      seen.add(sig);
      items.push({ key: `c-${items.length}`, client: c.client, text: c.com });
    }
    return items;
  }, [reviews, comments]);

  const activeWork = activeWorkIdx !== null ? works[activeWorkIdx] : null;

  return (
    <div className="space-y-5 pb-10">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4a2511] dark:text-[#ffd60a] hover:underline underline-offset-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          Retour
        </button>
      )}

      {/* X-style Profile Header: Cover Banner + Round Overlapping Avatar + Handle + Stats + 4-box Works */}
      <section className="rounded-3xl overflow-hidden bg-[var(--card)] border border-[var(--line)] shadow-sm">
        <div
          className="relative h-40 sm:h-56 w-full overflow-hidden"
          style={{ background: buildTradeBarGradient(accentBg) }}
        >
          {coverPhoto && (
            <img
              src={coverPhoto}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-65"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
          />

          {!present && (
            <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold text-white shadow-sm bg-[#dc2626]/90">
              <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Absent</span>
            </span>
          )}
        </div>

        <div className="px-4 sm:px-6 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3.5 min-w-0">
              {/* X-style Round Overlapping Profile Photo with bottom-left green online dot */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                <div
                  className="w-full h-full rounded-full overflow-hidden border-4 border-[var(--card)] shadow-md flex items-center justify-center"
                  style={{ backgroundColor: accentBg }}
                >
                  {provider.img ? (
                    <img
                      src={provider.img}
                      alt={provider.nom}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="font-display font-black text-white text-3xl">
                      {provider.nom.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                {present && (
                  <span
                    className="proxi-live-dot !w-4 !h-4 ring-2 ring-white/95 absolute bottom-1.5 left-1.5 z-20 shadow-md"
                    aria-label="En ligne"
                    title="En ligne"
                  />
                )}
              </div>

              <div className="min-w-0 sm:pb-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] leading-tight tracking-tight">
                    {provider.nom}
                  </h1>
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-white"
                    style={{ backgroundColor: accentBg }}
                  >
                    {provider.m}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-medium text-[var(--mute)]">
                  @{provider.m.toLowerCase().replace(/[^a-z0-9]/g, '') || 'pro'} · {provider.q} · {formatKm(provider.d)} · {provider.ans} ans d’exp.
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--mute)] pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <StarRating rating={ratingVal} size="sm" showValue />
                  </span>
                  <span className="tabular-nums">
                    <strong className="text-[var(--ink)]">{publications.length}</strong> publications
                  </span>
                  <span className="tabular-nums">
                    <strong className="text-[var(--ink)]">{works.length}</strong> œuvres
                  </span>
                  <span className="tabular-nums">
                    <strong className="text-[var(--ink)]">{unifiedFeedback.length}</strong> avis
                  </span>
                </div>
              </div>
            </div>

            {/* Clean flat trade-colored price badge */}
            <div
              className="self-start sm:self-end rounded-xl px-4 py-2 text-white shadow-xs shrink-0"
              style={{ backgroundColor: accentBg }}
            >
              <p className="text-[10px] uppercase tracking-wider text-white/85 font-medium">
                Tarif indicatif
              </p>
              <p className="font-display font-extrabold text-lg sm:text-xl text-white tabular-nums leading-tight">
                {formatServiceRate(provider)}
              </p>
            </div>
          </div>

          {provider.bio && (
            <p className="mt-3 text-sm text-[var(--ink)] leading-relaxed max-w-2xl">
              {provider.bio}
            </p>
          )}

          {/* Fluid WordPress / X-style Action Bar */}
          <div className="mt-4 pt-3.5 border-t border-[var(--line)] space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {isRealUser ? (
                <a
                  href={`tel:${cleanTel}`}
                  className="min-h-[42px] px-4 rounded-full border border-[#d1d5db] dark:border-[#45474e] bg-white dark:bg-[#232428] hover:bg-[#f3f4f6] dark:hover:bg-[#2e3036] text-[#111111] dark:text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.98] whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" />
                  <span>Appeler</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setFictifCall((v) => !v)}
                  className="min-h-[42px] px-4 rounded-full border border-[#d1d5db] dark:border-[#45474e] bg-white dark:bg-[#232428] hover:bg-[#f3f4f6] dark:hover:bg-[#2e3036] text-[#111111] dark:text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" />
                  <span>{fictifCall ? 'Démo' : 'Appeler'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenChat?.(provider.id)}
                className="min-h-[42px] px-4 rounded-full bg-[#25D366] hover:bg-[#1ea952] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap shadow-xs"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Discuter</span>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-nowrap overflow-x-auto proxi-hide-scrollbar">
              <button
                type="button"
                onClick={() => onToggleLike?.(provider.id)}
                aria-label={liked ? 'Retirer j’aime' : 'J’aime'}
                title={liked ? 'Aimé' : 'J’aime'}
                className={`min-h-[38px] px-3 rounded-full border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 flex-1 ${
                  liked
                    ? 'border-[#dc2626]/35 bg-[#dc2626]/8 text-[#dc2626]'
                    : 'border-[var(--line)] bg-transparent text-[var(--ink)] hover:bg-[#f3f4f6] dark:hover:bg-[#2e3036]'
                }`}
              >
                <Heart className={`w-4 h-4 shrink-0 ${liked ? 'fill-[#dc2626] text-[#dc2626]' : ''}`} aria-hidden="true" />
                <span className="tabular-nums">{formatCompactCount(likeCount)}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenComments?.(provider.id)}
                aria-label="Commentaires et avis"
                title="Commentaires et avis"
                className="min-h-[38px] px-3 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer hover:border-[#4a2511] whitespace-nowrap shrink-0 flex-1"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">{formatCompactCount(commentCount)}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFollow(provider.id)}
                aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
                title={isFollowed ? 'Abonné' : 'Suivre'}
                className={`min-h-[38px] px-3 rounded-full border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 flex-1 ${
                  isFollowed
                    ? 'border-[#4a2511] bg-[#4a2511] text-white'
                    : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--card-subtle)]'
                }`}
              >
                {isFollowed ? (
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="tabular-nums">{formatCompactCount(followCount)}</span>
              </button>

              <a
                href={waShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Partager"
                title="Partager"
                className="min-h-[38px] px-3 rounded-full border border-[var(--line)] bg-[var(--card)] hover:bg-[var(--card-subtle)] text-[var(--ink)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {/* Small compact animated map card showing provider position */}
            <div className="pt-1.5">
              <YangoSearchMapCard
                providers={[provider]}
                selectedTrade={provider.m}
                userCity={provider.q}
                onSelectProvider={() => undefined}
                mini
              />
            </div>
          </div>
        </div>
      </section>

      {/* Facebook / Instagram-style Photos Grid directly BELOW the profile informations */}
      <ScrollReveal>
        <section className="rounded-3xl overflow-hidden bg-[var(--card)] border border-[var(--line)] shadow-sm">
          <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-[var(--line)]">
            <div className="flex items-center gap-2">
              <Grid3x3 className="w-4 h-4 text-[#4a2511] dark:text-[#ffd60a] shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--ink)]">
                Photos & Réalisations
              </h2>
            </div>
            <span className="text-xs font-bold text-[var(--mute)] tabular-nums">
              {works.length} photo{works.length > 1 ? 's' : ''}
            </span>
          </div>

          {works.length > 0 ? (
            <div className="grid grid-cols-3 gap-[2px] bg-[var(--line)]/60">
              {works.map((work, idx) => (
                <button
                  key={`insta-grid-${work.id}`}
                  type="button"
                  onClick={() => setActiveWorkIdx(idx)}
                  aria-label={`Voir la photo : ${work.title}`}
                  className="group relative aspect-square overflow-hidden bg-neutral-200 dark:bg-neutral-800 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4a2511]"
                >
                  <img
                    src={work.img}
                    alt={work.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-[var(--mute)] flex flex-col items-center gap-2">
              <Camera className="w-6 h-6 text-[var(--mute)]/60" aria-hidden="true" />
              <p>Aucune photo publiée pour le moment.</p>
            </div>
          )}
        </section>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Booking + Travel Tracker + About */}
        <div className="lg:col-span-4 space-y-4">
          {role !== 'p' && (
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 space-y-3">
              <GeolocationToggle
                compact
                active={gpsActive}
                onActivate={() => {
                  if (!gpsActive) onToggleGps();
                }}
                label="Activer GPS"
              />
              <button
                type="button"
                onClick={() => onOpenChat?.(provider.id)}
                className="w-full min-h-[48px] px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1ea952] active:scale-[0.99] text-white font-bold text-sm sm:text-base transition-all cursor-pointer whitespace-nowrap shadow-sm inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Discuter maintenant</span>
              </button>
            </div>
          )}

          <TravelTracker
            distanceMeters={provider.d}
            mode={mode}
            gpsActive={gpsActive}
            onModeChange={onModeChange}
            onToggleGps={onToggleGps}
          />

          <section className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">À propos</h2>
              <p className="text-sm text-[var(--mute)] mt-1 leading-relaxed">{provider.bio}</p>
            </div>

            <div className="pt-3 border-t border-[var(--line)]">
              <h3 className="font-display text-base font-bold text-[var(--ink)]">Services</h3>
              <p className="text-sm text-[var(--ink)] mt-1">{provider.sv}</p>
            </div>

            {(provider.cni || provider.idPhoto || provider.cvUrl) && (
              <div className="pt-3 border-t border-[var(--line)] space-y-2">
                <h3 className="font-display text-sm font-bold text-[var(--ink)] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#16a34a]" aria-hidden="true" />
                  Fiabilité & vérifications
                </h3>
                <ul className="space-y-1.5 text-xs text-[var(--ink)]">
                  {provider.cni && (
                    <li className="flex items-center gap-2 text-[#15803d] dark:text-[#86efac] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Pièce renseignée ({getIdTypeLabel(provider.idType)}) — non publique
                    </li>
                  )}
                  {provider.idPhoto && (
                    <li className="flex items-center gap-2 text-[#15803d] dark:text-[#86efac] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      Photo de pièce fournie (protégée)
                    </li>
                  )}
                  {provider.cvUrl && (() => {
                    const safeCvUrl = sanitizeSafeUrl(provider.cvUrl, {
                      allowDataImage: true,
                      allowDataPdf: true,
                      allowBlob: true,
                    });
                    if (!safeCvUrl) return null;
                    const safeName = sanitizeFileName(
                      provider.cvName,
                      `cv-${provider.nom}.pdf`,
                    );
                    return (
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            const blob = dataUrlToSafeBlob(safeCvUrl, provider.cvMime);
                            const href = blob ? URL.createObjectURL(blob) : safeCvUrl;
                            const link = document.createElement('a');
                            link.href = href;
                            link.download = safeName;
                            link.rel = 'noopener noreferrer';
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            if (blob) {
                              window.setTimeout(() => URL.revokeObjectURL(href), 2000);
                            }
                          }}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#f5efe8] dark:bg-[#2e221c] border border-[#d8c9ba] dark:border-[#49372e] text-[#4a2511] dark:text-[#f0ccb0] font-bold hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate max-w-[170px]">
                            {safeName || 'Télécharger le CV'}
                          </span>
                          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })()}
                </ul>
              </div>
            )}

            <p className="pt-2 border-t border-[var(--line)] text-xs text-[var(--mute)] tabular-nums">
              Base : {provider.q} · {formatKm(provider.d)} · {zoneOf(provider).toLowerCase()}
            </p>
          </section>
        </div>

        {/* Right column: Publications + Unified Avis & Commentaires */}
        <div className="lg:col-span-8 space-y-5">

          <ScrollReveal>
            <section className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">Publications</h2>
              {publications.length ? (
                publications.map((pub) => (
                  <PublicationCard
                    key={pub.id}
                    pub={pub}
                    provider={provider}
                    comments={pubComments.filter((c) => c.pub === pub.id)}
                    role={role}
                    onComment={onAddPubComment}
                    onReply={onReplyPubComment}
                  />
                ))
              ) : (
                <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 text-sm text-[var(--mute)]">
                  Aucune publication.
                </div>
              )}
            </section>
          </ScrollReveal>

          {/* Single Unified Reviews & Comments Section (zero duplicates) */}
          <ScrollReveal>
            <section className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[var(--ink)] flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-[var(--blue)]" aria-hidden="true" />
                  Avis & Commentaires
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--mute)] tabular-nums">
                  <StarRating rating={ratingVal} size="xs" />
                  {unifiedFeedback.length}
                </span>
              </div>

              {unifiedFeedback.length ? (
                <div className="divide-y divide-[var(--line)]">
                  {unifiedFeedback.map((entry) => (
                    <article key={entry.key} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sm font-bold text-[var(--ink)]">
                          {entry.client}
                        </strong>
                        {typeof entry.note === 'number' && (
                          <StarRating rating={entry.note} size="xs" />
                        )}
                      </div>
                      <p className="text-sm text-[var(--mute)] leading-relaxed">{entry.text}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--mute)]">Pas encore d’avis ni de commentaire.</p>
              )}

              {role === 'c' ? (
                <div className="space-y-2 pt-3 border-t border-[var(--line)]">
                  <textarea
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="Écrire un avis ou commentaire..."
                    rows={2}
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] px-3.5 py-2.5 text-sm resize-y"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = commentDraft.trim();
                      if (!val) return;
                      onAddComment(provider.id, val);
                      setCommentDraft('');
                    }}
                    className="min-h-[42px] px-6 py-2 rounded-full bg-[#4a2511] hover:bg-[#381a0b] dark:bg-[#ffd60a] dark:hover:bg-[#f2ca00] text-white dark:text-[#1b1912] font-bold text-sm cursor-pointer"
                  >
                    Publier
                  </button>
                </div>
              ) : !role ? (
                <p className="text-xs text-[var(--mute)] pt-2 border-t border-[var(--line)]">
                  Créez un compte particulier pour publier un avis.
                </p>
              ) : null}
            </section>
          </ScrollReveal>
        </div>
      </div>

      {/* Facebook / Instagram-style Photo Lightbox (full clean photo on top, profile & info below) */}
      {activeWork && activeWorkIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeWork.title}
          onClick={() => setActiveWorkIdx(null)}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm p-2 sm:p-5 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl overflow-hidden bg-[var(--card)] text-[var(--ink)] border border-[var(--line)] shadow-2xl flex flex-col max-h-[92dvh]"
          >
            {/* Top photo viewer (full unobstructed natural color) */}
            <div className="relative bg-black flex items-center justify-center shrink-0">
              <img
                src={activeWork.img}
                alt={activeWork.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[58vh] object-contain"
              />
              <button
                type="button"
                onClick={() => setActiveWorkIdx(null)}
                aria-label="Fermer la photo"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 text-white hover:bg-white hover:text-black flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              {works.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveWorkIdx((activeWorkIdx - 1 + works.length) % works.length)
                    }
                    aria-label="Photo précédente"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 text-white hover:bg-white hover:text-black flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveWorkIdx((activeWorkIdx + 1) % works.length)}
                    aria-label="Photo suivante"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 text-white hover:bg-white hover:text-black flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <span className="absolute bottom-2.5 right-3 rounded-full bg-black/70 text-white text-[11px] font-bold px-2.5 py-0.5 tabular-nums">
                {activeWorkIdx + 1} / {works.length}
              </span>
            </div>

            {/* Bottom Facebook / Instagram-style info & caption block */}
            <div className="p-4 space-y-2.5 overflow-y-auto bg-[var(--card)]">
              <div className="flex items-center gap-2.5">
                {provider.img ? (
                  <img
                    src={provider.img}
                    alt={provider.nom}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover object-top ring-1 ring-[#4a2511]/20 shrink-0"
                  />
                ) : (
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white font-display font-bold text-xs shrink-0"
                    style={{ backgroundColor: accentBg }}
                  >
                    {provider.nom.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-display font-extrabold text-sm text-[var(--ink)] truncate">
                    {provider.nom}
                  </p>
                  <p className="text-[11px] text-[var(--mute)] truncate">
                    {provider.m} · {activeWork.lieu}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#4a2511] text-white px-2.5 py-1 text-[10px] font-bold shrink-0">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Terminée
                </span>
              </div>

              <h3 className="font-display text-base font-bold text-[var(--ink)] leading-snug">
                {activeWork.title}
              </h3>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--line)] text-xs text-[var(--mute)]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {activeWork.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {activeWork.lieu}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleLike?.(provider.id)}
                  className={`inline-flex items-center gap-1 font-bold cursor-pointer ${
                    liked ? 'text-[#dc2626]' : 'text-[var(--ink)] hover:text-[#dc2626]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${liked ? 'fill-[#dc2626] text-[#dc2626]' : ''}`} aria-hidden="true" />
                  <span>{liked ? 'Aimé' : 'J’aime'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
