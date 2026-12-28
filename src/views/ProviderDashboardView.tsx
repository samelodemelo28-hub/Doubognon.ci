import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  LogOut,
  Megaphone,
  MessageCircle,
  Plus,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { buildSmoothWavePaths, WaveStatCard } from '../components/WaveStatCard';
import {
  OrderCard,
  ProfileFields,
  ProfileFormValues,
  ProviderCard,
  PublicationCard,
  ReviewList,
  TravelTracker,
} from '../components/SharedUI';
import {
  cropImageToDataUrl,
  formatPrice,
  getRemainingPresenceLabel,
  isProviderPresent,
  ORDER_STATUS_LABELS,
  PRESENCE_TTL_MS,
  resizeImageToDataUrl,
} from '../data/proxiData';
import {
  ChatMessage,
  CommentItem,
  CompletedWork,
  Order,
  Provider,
  ProviderTab,
  Publication,
  PublicationComment,
  ReviewItem,
  TravelMode,
} from '../types/proxi';

interface ProviderDashboardProps {
  provider: Provider;
  activeTab: ProviderTab;
  onTabChange: (tab: ProviderTab) => void;
  orders: Order[];
  reviews: ReviewItem[];
  comments: CommentItem[];
  publications: Publication[];
  pubComments: PublicationComment[];
  works: CompletedWork[];
  categories: string[];
  favorites: number[];
  ratingLabel: string;
  mode: TravelMode;
  gpsActive: boolean;
  onModeChange: (m: TravelMode) => void;
  onToggleGps: () => void;
  onSetPresence: (present: boolean) => void;
  onToggleBoost: () => void;
  onCreateTestOrder: () => void;
  onAdvanceOrder: (id: number) => void;
  onCompleteOrderWithProof: (
    id: number,
    proof: { img: string; lieu: string; title: string },
  ) => void;
  onRefuseOrder: (id: number) => void;
  onPublishPost: (text: string, imgUrl?: string) => void;
  onReplyPubComment: (commentId: number, text: string) => void;
  onUpdateProfile: (
    values: ProfileFormValues,
    imgUrl?: string,
    coverImgUrl?: string,
    posterImgUrl?: string,
  ) => void;
  onLogout: () => void;
  getProvider: (id: number) => Provider | undefined;
  messages?: ChatMessage[];
  chatReadAt?: Record<number, number>;
  onOpenChat?: (providerId: number) => void;
  onViewProfile?: (providerId: number) => void;
  onOpenProviders?: () => void;
  onOpenEmployees?: () => void;
}

const PROVIDER_TABS: ProviderTab[] = [
  'Stats',
  'Discussions',
  'Commandes',
  'Annulées',
  'Avis',
  'Mes services',
  'Publications',
];

export function ProviderDashboardView({
  provider,
  activeTab,
  onTabChange,
  orders,
  reviews,
  comments,
  publications,
  pubComments,
  works,
  categories,
  favorites,
  ratingLabel,
  mode,
  gpsActive,
  onModeChange,
  onToggleGps,
  onSetPresence,
  onToggleBoost,
  onCreateTestOrder,
  onAdvanceOrder,
  onCompleteOrderWithProof,
  onRefuseOrder,
  onPublishPost,
  onReplyPubComment,
  onUpdateProfile,
  onLogout,
  getProvider,
  messages = [],
  chatReadAt = {},
  onOpenChat,
  onViewProfile,
  onOpenProviders,
  onOpenEmployees,
}: ProviderDashboardProps) {
  const [postText, setPostText] = useState('');
  const [postFile, setPostFile] = useState<File | null>(null);
  const [publishing, setPublishing] = useState(false);

  const [formValues, setFormValues] = useState<ProfileFormValues>({
    nom: provider.nom,
    tel: provider.tel,
    idType: provider.idType || 'CNI',
    cni: provider.cni || '',
    wa: provider.wa || '',
    q: provider.q,
    m: provider.m,
    ans: String(provider.ans),
    prix: String(provider.prix),
    sv: provider.sv,
    bio: provider.bio,
  });
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterError, setPosterError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const quickProfileInputRef = useRef<HTMLInputElement>(null);
  const quickCoverInputRef = useRef<HTMLInputElement>(null);
  const quickPosterInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const present = isProviderPresent(provider, now);
  const related = orders
    .filter((o) => o.p === provider.id || (o.ref || []).includes(provider.id))
    .slice()
    .reverse();
  const mine = related.filter((o) => o.p === provider.id);
  const finished = mine.filter((o) => o.e === 4);
  const cancelledOrRefused = related.filter((o) => o.e < 0 || o.p !== provider.id);
  const myPublications = publications.filter((pub) => pub.p === provider.id);
  const myThreadMessages = messages.filter((m) => m.providerId === provider.id);
  const activeClientOrders = mine.filter((o) => o.e >= 0);
  const unfinishedCount = mine.filter((o) => o.e >= 0 && o.e < 4).length;

  const providerThreads = (() => {
    const map = new Map<
      number,
      {
        providerId: number;
        title: string;
        subtitle: string;
        lastText: string;
        lastAt: number;
        unreadCount: number;
        img?: string;
        online: boolean;
      }
    >();

    for (const order of activeClientOrders) {
      const threadMsgs = messages.filter((m) => m.providerId === order.p);
      const lastMsg = threadMsgs[threadMsgs.length - 1];
      const prov = getProvider(order.p);
      const clientSender = [...threadMsgs].reverse().find((m) => m.sender === 'c' && m.senderAvatar);
      const readAt = chatReadAt[order.p] || 0;
      const unreadCount = threadMsgs.filter(
        (m) => m.sender === 'c' && m.createdAt > readAt,
      ).length;
      map.set(order.p, {
        providerId: order.p,
        title: order.client,
        subtitle: order.e < 4 ? 'En cours' : ORDER_STATUS_LABELS[order.e] || 'Terminée',
        lastText: lastMsg ? lastMsg.text : `Suivi commande · Étape ${order.e + 1} / 5`,
        lastAt: lastMsg?.createdAt || 0,
        unreadCount,
        img: clientSender?.senderAvatar,
        online: prov ? isProviderPresent(prov) : present,
      });
    }

    for (const msg of messages) {
      if (map.has(msg.providerId)) continue;
      const threadMsgs = messages.filter((m) => m.providerId === msg.providerId);
      const lastMsg = threadMsgs[threadMsgs.length - 1];
      const prov = getProvider(msg.providerId);
      const clientSender = [...threadMsgs].reverse().find((m) => m.sender === 'c');
      const clientAvatar = [...threadMsgs]
        .reverse()
        .find((m) => m.sender === 'c' && m.senderAvatar)?.senderAvatar;
      const readAt = chatReadAt[msg.providerId] || 0;
      const unreadCount = threadMsgs.filter(
        (m) => m.sender === 'c' && m.createdAt > readAt,
      ).length;
      map.set(msg.providerId, {
        providerId: msg.providerId,
        title: clientSender?.senderName || prov?.nom || `Discussion #${msg.providerId}`,
        subtitle: prov?.m || 'Discussion ouverte',
        lastText: lastMsg ? lastMsg.text : 'Message reçu',
        lastAt: lastMsg?.createdAt || 0,
        unreadCount,
        img: clientAvatar,
        online: prov ? isProviderPresent(prov) : false,
      });
    }

    return Array.from(map.values()).sort((a, b) => b.lastAt - a.lastAt);
  })();

  const renderTrackingPanel = (expanded = false) => (
    <section className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-extrabold text-[var(--ink)] flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" />
          Discussions & suivis clients
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--mute)] tabular-nums">
            {providerThreads.length}
          </span>
          {!expanded && providerThreads.length > 0 && (
            <button
              type="button"
              onClick={() => onTabChange('Discussions')}
              className="text-xs font-bold text-[#4a2511] dark:text-[#e0b084] hover:underline cursor-pointer"
            >
              Tout voir
            </button>
          )}
        </div>
      </div>
      {providerThreads.length > 0 ? (
        <div className="divide-y divide-[var(--line)]">
          {(expanded ? providerThreads : providerThreads.slice(0, 4)).map((thread) => {
            const timeStr = thread.lastAt
              ? new Date(thread.lastAt).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '';
            return (
              <button
                key={`${thread.providerId}-${thread.title}`}
                type="button"
                onClick={() => onOpenChat?.(thread.providerId)}
                className="group w-full text-left py-3 first:pt-1 last:pb-1 flex items-center gap-3 hover:bg-[var(--card-subtle)] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
              >
                <div className="relative shrink-0">
                  {thread.img ? (
                    <img
                      src={thread.img}
                      alt={thread.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover object-top border-2 border-[#60a5fa]"
                    />
                  ) : (
                    <span className="w-11 h-11 rounded-full bg-[#1e40af] text-white border-2 border-[#60a5fa] font-display font-extrabold text-xs flex items-center justify-center">
                      {thread.title
                        .trim()
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                  )}
                  {thread.online && (
                    <span
                      className="proxi-live-dot !w-2.5 !h-2.5 absolute bottom-0 left-0 ring-2 ring-[var(--card)]"
                      aria-label="En ligne"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-[var(--ink)] truncate group-hover:text-[#4a2511] dark:group-hover:text-[#e0b084]">
                      {thread.title}
                    </p>
                    {timeStr && (
                      <span className="text-[11px] text-[var(--mute)] tabular-nums shrink-0">
                        {timeStr}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-[var(--mute)] truncate">{thread.lastText}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {thread.subtitle === 'En cours' && (
                        <span
                          className="inline-flex items-center rounded-full bg-[#dc2626] text-white text-[10px] font-bold px-2 py-0.5 whitespace-nowrap"
                          title="Transaction non terminée"
                        >
                          En cours
                        </span>
                      )}
                      {thread.unreadCount > 0 && (
                        <span
                          className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#16a34a] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shrink-0"
                          aria-label={`${thread.unreadCount} message${thread.unreadCount > 1 ? 's' : ''} non lu${thread.unreadCount > 1 ? 's' : ''}`}
                        >
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs text-[var(--mute)]">
            Aucune discussion active pour le moment. Ouvrez votre fil pour échanger avec vos clients.
          </p>
          <button
            type="button"
            onClick={() => onOpenChat?.(provider.id)}
            className="min-h-[38px] px-4 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Ouvrir ma discussion
          </button>
        </div>
      )}
    </section>
  );

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const txt = postText.trim();
    if (!txt) return;
    setPublishing(true);
    const imgUrl = postFile
      ? (await resizeImageToDataUrl(postFile, 600, 0.7)) || undefined
      : undefined;
    setPublishing(false);
    onPublishPost(txt, imgUrl);
    setPostText('');
    setPostFile(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!posterFile && !provider.posterImg) {
      setPosterError('Ajoutez une affiche de votre service (obligatoire pour la section À la une).');
      return;
    }
    setPosterError('');
    const [imgUrl, coverImgUrl, posterImgUrl] = await Promise.all([
      profileFile ? cropImageToDataUrl(profileFile, 500, 0.8) : Promise.resolve(null),
      coverFile ? cropImageToDataUrl(coverFile, 900, 0.78) : Promise.resolve(null),
      posterFile ? cropImageToDataUrl(posterFile, 960, 0.8) : Promise.resolve(null),
    ]);
    onUpdateProfile(
      formValues,
      imgUrl || undefined,
      coverImgUrl || undefined,
      posterImgUrl || undefined,
    );
    setCoverFile(null);
    setPosterFile(null);
    setSavedMsg('Page mise à jour.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const visibleUntil = new Date((provider.vu || 0) + PRESENCE_TTL_MS).toLocaleString('fr-FR', {
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
  const remainingLabel = getRemainingPresenceLabel(provider.vu, now);

  const handleQuickImageUpload = async (
    kind: 'profile' | 'cover' | 'poster',
    file: File | null,
  ) => {
    if (!file) return;
    const size = kind === 'profile' ? 500 : kind === 'cover' ? 900 : 960;
    const dataUrl = await cropImageToDataUrl(file, size, 0.8);
    if (!dataUrl) return;
    if (kind === 'profile') {
      onUpdateProfile(formValues, dataUrl, undefined, undefined);
      setSavedMsg('Photo de profil mise à jour.');
    } else if (kind === 'cover') {
      onUpdateProfile(formValues, undefined, dataUrl, dataUrl);
      setSavedMsg('Photo de couverture & affiche à la une mises à jour.');
    } else {
      onUpdateProfile(formValues, undefined, dataUrl, dataUrl);
      setSavedMsg('Affiche à la une & couverture mises à jour.');
      setPosterError('');
    }
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* X-inspired Dashboard Profile Header — crisp cover, overlapping avatar, handle & fluid WordPress-style pill buttons */}
      <section className="rounded-2xl overflow-hidden bg-[var(--card)] border border-[var(--line)]">
        <div className="relative h-36 sm:h-48 w-full bg-[#2a1d15] overflow-hidden">
          {(provider.coverImg || provider.posterImg) && (
            <img
              src={provider.coverImg || provider.posterImg}
              alt="Photo de couverture"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-90"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
          />
          <div className="absolute top-3 right-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => quickCoverInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-sm text-white text-xs font-semibold cursor-pointer transition-all duration-150 active:scale-[0.97]"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              Couverture
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-sm text-white text-xs font-semibold cursor-pointer transition-all duration-150 active:scale-[0.97]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Quitter
            </button>
          </div>
          <input
            ref={quickCoverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleQuickImageUpload('cover', e.target.files?.[0] || null);
              e.target.value = '';
            }}
          />
        </div>

        <div className="px-4 sm:px-6 pb-3">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 -mt-12 sm:-mt-14 relative z-10">
            <div className="flex items-end gap-3.5 min-w-0">
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => quickProfileInputRef.current?.click()}
                  aria-label="Modifier ma photo de profil"
                  className="w-24 h-24 sm:w-26 sm:h-26 rounded-full overflow-hidden border-4 border-[var(--card)] bg-[#4a2511] shadow-sm flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-[0.98]"
                >
                  {provider.img ? (
                    <img
                      src={provider.img}
                      alt={provider.nom}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <span className="font-display font-black text-white text-2xl">
                      {provider.nom.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => quickProfileInputRef.current?.click()}
                  aria-label="Changer photo de profil"
                  className="absolute bottom-0.5 right-0.5 w-7 h-7 rounded-full bg-white hover:bg-[#f3f4f6] text-[#111111] border border-[#d1d5db] flex items-center justify-center cursor-pointer shadow-xs transition-transform duration-150 active:scale-95"
                >
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <input
                  ref={quickProfileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleQuickImageUpload('profile', e.target.files?.[0] || null);
                    e.target.value = '';
                  }}
                />
              </div>

              <div className="min-w-0 pb-1 space-y-0.5">
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)] tracking-tight truncate">
                  {provider.nom}
                </h1>
                <p className="text-xs sm:text-sm text-[var(--mute)] truncate">
                  @{provider.m.toLowerCase().replace(/[^a-z0-9]/g, '') || 'pro'} · {provider.m} · {provider.q}
                </p>
              </div>
            </div>

            {/* Crisp X / WordPress-style rounded-full action buttons */}
            <div className="flex flex-wrap items-center gap-2 pb-1">
              {onViewProfile && (
                <button
                  type="button"
                  onClick={() => onViewProfile(provider.id)}
                  className="min-h-[34px] px-4 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all duration-150 active:scale-[0.97]"
                >
                  Voir ma fiche
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onTabChange('Mes services')}
                className="min-h-[34px] px-4 rounded-full border border-[#d1d5db] dark:border-[#45474e] bg-white dark:bg-[#232428] hover:bg-[#f3f4f6] dark:hover:bg-[#323338] text-[#111111] dark:text-white text-xs font-bold cursor-pointer transition-all duration-150 active:scale-[0.97]"
              >
                Éditer le profil
              </button>
              <button
                type="button"
                onClick={() => quickPosterInputRef.current?.click()}
                className="min-h-[34px] px-4 rounded-full border border-[#d1d5db] dark:border-[#45474e] bg-transparent hover:bg-[#f3f4f6] dark:hover:bg-[#323338] text-[#4a2511] dark:text-[#e0b084] text-xs font-bold cursor-pointer transition-all duration-150 active:scale-[0.97]"
              >
                {provider.posterImg ? 'Affiche à la une ✓' : 'Affiche à la une'}
              </button>
              <input
                ref={quickPosterInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleQuickImageUpload('poster', e.target.files?.[0] || null);
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {provider.bio && (
            <p className="mt-3 text-sm text-[var(--ink)] leading-relaxed max-w-2xl">
              {provider.bio}
            </p>
          )}

          {/* Clickable X-style profile stats line */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--mute)]">
            <button
              type="button"
              onClick={() => onTabChange('Publications')}
              className="tabular-nums hover:underline underline-offset-2 cursor-pointer"
            >
              <strong className="text-[var(--ink)]">{myPublications.length}</strong> publications
            </button>
            <button
              type="button"
              onClick={() =>
                onViewProfile ? onViewProfile(provider.id) : onTabChange('Stats')
              }
              className="tabular-nums hover:underline underline-offset-2 cursor-pointer"
            >
              <strong className="text-[var(--ink)]">{works.length}</strong> photos
            </button>
            <button
              type="button"
              onClick={() => onTabChange('Commandes')}
              className="tabular-nums hover:underline underline-offset-2 cursor-pointer"
            >
              <strong className="text-[var(--ink)]">{finished.length}</strong> terminées
            </button>
            <button
              type="button"
              onClick={() => onTabChange('Avis')}
              className="tabular-nums hover:underline underline-offset-2 cursor-pointer"
            >
              <strong className="text-[var(--ink)]">{reviews.length}</strong> avis
            </button>
          </div>

          {/* Direct access to both Prestataires & Professionnels pages (sober outline style) */}
          {(onOpenProviders || onOpenEmployees) && (
            <div className="mt-3 pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
              {onOpenProviders && (
                <button
                  type="button"
                  onClick={onOpenProviders}
                  className="px-3.5 py-1.5 rounded-lg border border-[#d1d5db] dark:border-[#45474e] bg-transparent hover:bg-[#f3f4f6] dark:hover:bg-[#323338] text-[#4a2511] dark:text-[#e0b084] text-xs font-semibold cursor-pointer transition-colors"
                >
                  Page Prestataires
                </button>
              )}
              {onOpenEmployees && (
                <button
                  type="button"
                  onClick={onOpenEmployees}
                  className="px-3.5 py-1.5 rounded-lg border border-[#d1d5db] dark:border-[#45474e] bg-transparent hover:bg-[#f3f4f6] dark:hover:bg-[#323338] text-[#111111] dark:text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Page Professionnels
                </button>
              )}
            </div>
          )}

          {savedMsg && (
            <p aria-live="polite" className="mt-2 text-xs font-bold text-[#0a8f46]">
              {savedMsg}
            </p>
          )}
        </div>

        {/* Facebook / X-style horizontal underlined navigation tabs */}
        <div className="border-t border-[var(--line)] flex items-center overflow-x-auto proxi-hide-scrollbar px-2 sm:px-4">
          {PROVIDER_TABS.map((tab) => {
            const active = tab === activeTab;
            const badgeCount =
              tab === 'Discussions' || tab === 'Commandes' ? unfinishedCount : 0;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                aria-label={
                  badgeCount > 0
                    ? `${tab} (${badgeCount} transaction${badgeCount > 1 ? 's' : ''} non terminée${badgeCount > 1 ? 's' : ''})`
                    : tab
                }
                className={`relative shrink-0 px-3.5 sm:px-5 py-3 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? 'text-[#4a2511] dark:text-[#e0b084] font-extrabold'
                    : 'text-[var(--mute)] hover:text-[var(--ink)]'
                }`}
              >
                <span>{tab}</span>
                {badgeCount > 0 && (
                  <span
                    className="min-w-[19px] h-[19px] px-1.5 rounded-full bg-[#dc2626] text-white text-[10px] font-extrabold inline-flex items-center justify-center tabular-nums leading-none shadow-xs"
                    title={`${badgeCount} transaction${badgeCount > 1 ? 's' : ''} non terminée${badgeCount > 1 ? 's' : ''}`}
                  >
                    {badgeCount}
                  </span>
                )}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-[#4a2511] dark:bg-[#e0b084]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Check / Uncheck Toggle Switch for Présence / Absence (Green when checked, Red when unchecked) + Violet Boost */}
      <section
        aria-live="polite"
        className={`bg-[var(--card)] border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
          present ? 'border-[#16a34a]/45' : 'border-[#dc2626]/45'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          {/* Interactive Check / Uncheck Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={present}
            aria-label={present ? 'Présent — appuyer pour passer absent' : 'Absent — appuyer pour passer présent'}
            onClick={() => onSetPresence(!present)}
            className={`relative shrink-0 mt-0.5 w-16 h-9 rounded-full transition-colors duration-200 cursor-pointer flex items-center p-1 shadow-inner ${
              present ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-full bg-white shadow-md flex items-center justify-center transition-transform duration-200 ${
                present ? 'translate-x-7 text-[#16a34a]' : 'translate-x-0 text-[#dc2626]'
              }`}
            >
              {present ? (
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4" aria-hidden="true" />
              )}
            </span>
          </button>

          <div className="space-y-0.5 min-w-0">
            <p className="font-display text-base sm:text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
              <span className={present ? 'text-[#16a34a]' : 'text-[#dc2626]'}>
                {present ? 'Présent (coché)' : 'Absent (décoché)'}
              </span>
            </p>
            <p className="text-xs sm:text-sm text-[var(--mute)]">
              {present
                ? `Visible jusqu’à ${visibleUntil} (${remainingLabel}). Décochez pour vous mettre absent.`
                : 'Masqué de la recherche. Cochez l’interrupteur pour redevenir visible 24 h.'}
            </p>
          </div>
        </div>

        <div className="shrink-0 min-h-[38px] px-3.5 py-2 rounded-xl border border-[#16a34a]/40 bg-[#dcfce7] dark:bg-[#143d25] text-[#15803d] dark:text-[#86efac] font-bold text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>2 000 FCFA / mois · À la une incluse</span>
        </div>
      </section>

      {activeTab === 'Stats' && (() => {
        const revValue = finished.length * provider.prix;
        const ordersWave = [2, 3, 2, 5, 4, 6, Math.max(3, related.length + 3)];
        const doneWave = [1, 2, 2, 3, 4, 5, Math.max(2, finished.length + 2)];
        const chatWave = [1, 3, 2, 4, 5, 4, Math.max(3, myThreadMessages.length + 2)];
        const cancelWave = [4, 3, 4, 2, 3, 1, Math.max(1, cancelledOrRefused.length)];
        const revenueWave = [
          12,
          20,
          17,
          30,
          26,
          41,
          36,
          52,
          49,
          Math.max(58, 42 + finished.length * 10),
        ];
        const heroPaths = buildSmoothWavePaths(revenueWave, 420, 96, 12);
        const recentTx = related.slice(0, 3);
        return (
          <div className="space-y-4">
            {/* 2x2 clickable stock-wave metric cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <WaveStatCard
                id="orders"
                label="Réservations"
                value={related.length}
                deltaLabel={`+${Math.max(8, related.length * 6)}%`}
                actionHint="Commandes"
                series={ordersWave}
                tone="brown"
                onClick={() => onTabChange('Commandes')}
              />
              <WaveStatCard
                id="done"
                label="Terminées"
                value={finished.length}
                deltaLabel={`+${Math.max(12, finished.length * 10)}%`}
                actionHint="Voir avis"
                series={doneWave}
                tone="up"
                onClick={() => onTabChange('Avis')}
              />
              <WaveStatCard
                id="chats"
                label="Conversations"
                value={providerThreads.length || myThreadMessages.length}
                deltaLabel={`+${Math.max(5, myThreadMessages.length * 8)}%`}
                actionHint="Discussions"
                series={chatWave}
                tone="up"
                onClick={() => onTabChange('Discussions')}
              />
              <WaveStatCard
                id="cancelled"
                label="Annulées"
                value={cancelledOrRefused.length}
                deltaLabel={cancelledOrRefused.length > 0 ? `${cancelledOrRefused.length} cas` : '0%'}
                actionHint="Détails"
                series={cancelWave}
                tone={cancelledOrRefused.length > 0 ? 'down' : 'brown'}
                onClick={() => onTabChange('Annulées')}
              />
            </div>

            {/* Wide featured stock-market wave card for revenue & transaction redirects */}
            <section className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-4 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--mute)]">
                    Évolution des revenus & activité
                  </p>
                  <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                    <p className="font-display text-3xl font-extrabold text-[var(--ink)] tabular-nums">
                      {formatPrice(revValue)}
                    </p>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold text-[#16a34a] bg-[#16a34a]/10">
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      En hausse
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onViewProfile ? onViewProfile(provider.id) : onTabChange('Avis')
                  }
                  className="self-start sm:self-center shrink-0 min-h-[36px] px-4 rounded-full border border-[#d1d5db] dark:border-[#45474e] bg-transparent hover:bg-[#f3f4f6] dark:hover:bg-[#323338] text-[#4a2511] dark:text-[#e0b084] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  Voir le profil & noter
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div
                onClick={() =>
                  onViewProfile ? onViewProfile(provider.id) : onTabChange('Commandes')
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (onViewProfile) onViewProfile(provider.id);
                    else onTabChange('Commandes');
                  }
                }}
                aria-label="Ouvrir la fiche du profil pour consulter et noter les transactions"
                className="w-full h-28 sm:h-32 overflow-hidden cursor-pointer rounded-xl bg-[#f7f7f8] dark:bg-[#1c1d20] border border-[var(--line)]/70 p-2"
              >
                <svg
                  viewBox="0 0 420 96"
                  preserveAspectRatio="none"
                  className="w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="proxi-wave-hero" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16a34a" stopOpacity="0.28" />
                      <stop offset="65%" stopColor="#4a2511" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#4a2511" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Subtle stock-chart wind reference lines */}
                  <line x1="0" y1="24" x2="420" y2="24" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="4 4" />
                  <line x1="0" y1="52" x2="420" y2="52" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="4 4" />
                  <line x1="0" y1="80" x2="420" y2="80" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="4 4" />
                  <g className="proxi-wave-wind">
                    <path d={heroPaths.area} fill="url(#proxi-wave-hero)" className="proxi-wave-area" />
                    <path
                      d={heroPaths.line}
                      fill="none"
                      stroke="#16a34a"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="proxi-wave-line"
                    />
                  </g>
                  <circle
                    cx={heroPaths.endX}
                    cy={heroPaths.endY}
                    r="6"
                    fill="#16a34a"
                    opacity="0.35"
                    className="proxi-wave-dot"
                  />
                  <circle cx={heroPaths.endX} cy={heroPaths.endY} r="3.6" fill="#16a34a" />
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[var(--mute)] tabular-nums">
                  <button
                    type="button"
                    onClick={() => onTabChange('Avis')}
                    className="hover:text-[#4a2511] dark:hover:text-[#e0b084] hover:underline underline-offset-2 cursor-pointer"
                  >
                    {ratingLabel} · {reviews.length} avis
                  </button>
                  <button
                    type="button"
                    onClick={() => onTabChange('Publications')}
                    className="hover:text-[#4a2511] dark:hover:text-[#e0b084] hover:underline underline-offset-2 cursor-pointer"
                  >
                    {myPublications.length} publication{myPublications.length > 1 ? 's' : ''}
                  </button>
                </div>
                {recentTx.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {recentTx.map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() =>
                          order.e === 4 && onViewProfile
                            ? onViewProfile(provider.id)
                            : onOpenChat?.(order.p)
                        }
                        className="px-2.5 py-1 rounded-full border border-[var(--line)] hover:border-[#4a2511]/40 bg-transparent text-[11px] font-semibold text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        {order.client}
                        <ArrowUpRight className="w-3 h-3 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>

          {renderTrackingPanel()}

          <section className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--ink)] flex items-center gap-2">
                <Camera className="w-4 h-4 text-[var(--blue)]" aria-hidden="true" />
                Mes ouvrages terminés
              </h2>
              <span className="text-xs text-[var(--mute)] tabular-nums">
                {works.length} photo{works.length > 1 ? 's' : ''}
              </span>
            </div>
            {works.length ? (
              <div className="grid grid-cols-3 gap-[2px] rounded-xl overflow-hidden bg-[var(--line)]/60">
                {works.map((w) => (
                  <article
                    key={w.id}
                    className="group relative aspect-square overflow-hidden bg-neutral-200 dark:bg-neutral-800"
                    title={`${w.title} · ${w.lieu}`}
                  >
                    <img
                      src={w.img}
                      alt={w.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
                    />
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--mute)]">
                Après chaque mission dans l’onglet <strong>Commandes</strong>, prenez la photo de l’ouvrage et du lieu : elle s’affichera automatiquement ici et sur votre fiche prestataire.
              </p>
            )}
          </section>
        </div>
        );
      })()}

      {activeTab === 'Discussions' && (
        <div className="space-y-4">{renderTrackingPanel(true)}</div>
      )}

      {activeTab === 'Commandes' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <TravelTracker
                distanceMeters={provider.d}
                mode={mode}
                gpsActive={gpsActive}
                onModeChange={onModeChange}
                onToggleGps={onToggleGps}
              />
              <button
                type="button"
                onClick={onCreateTestOrder}
                className="w-full min-h-[42px] px-4 py-2 rounded-lg border border-[#d1d5db] dark:border-[#45474e] bg-[var(--card)] hover:bg-[#f3f4f6] dark:hover:bg-[#323338] text-[#4a2511] dark:text-[#e0b084] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Recevoir une commande test
              </button>
              {renderTrackingPanel()}
            </div>

            <div className="lg:col-span-7 space-y-3">
              {mine.filter((o) => o.e >= 0).length ? (
                mine
                  .filter((o) => o.e >= 0)
                  .map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      provider={getProvider(order.p)}
                      isProviderSide
                      onAdvance={onAdvanceOrder}
                      onCompleteWithProof={onCompleteOrderWithProof}
                      onRefuse={onRefuseOrder}
                      onCancel={() => undefined}
                      onRate={() => undefined}
                    />
                  ))
              ) : (
                <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6 text-sm text-[var(--mute)]">
                  Aucune commande active pour le moment.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Annulées' &&
        (cancelledOrRefused.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {cancelledOrRefused.map((order) => (
              <div
                key={order.id}
                className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-1"
              >
                <h3 className="font-display font-bold text-base text-[var(--ink)]">
                  {order.client}
                </h3>
                <p className="text-sm text-[var(--mute)]">
                  {order.e === -2 ? 'Annulée par le client' : 'Refusée par vous'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6 text-sm text-[var(--mute)]">
            Aucune commande annulée.
          </div>
        ))}

      {activeTab === 'Avis' && (
        <div className="space-y-4">
          <ReviewList
            reviews={reviews}
            getProviderName={(id) => getProvider(id)?.nom || ''}
            onSelectProvider={onViewProfile}
          />
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-2">
            <h3 className="font-display text-lg font-bold text-[var(--ink)]">Commentaires</h3>
            {comments.length ? (
              comments.map((c, idx) => (
                <p key={`${c.client}-${idx}`} className="text-sm text-[var(--ink)]">
                  <strong>{c.client}</strong> : {c.com}
                </p>
              ))
            ) : (
              <p className="text-sm text-[var(--mute)]">Pas encore de commentaire.</p>
            )}
          </div>
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 text-sm text-[var(--ink)]">
            {favorites.includes(provider.id)
              ? 'Un client vous a ajouté à ses favoris.'
              : 'Pas encore dans les favoris.'}
          </div>
        </div>
      )}

      {activeTab === 'Mes services' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-2">
              {provider.sv
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
                .map((service) => (
                  <div
                    key={service}
                    className="bg-[var(--card)] border border-[var(--line)] rounded-xl px-4 py-3 text-sm font-medium text-[var(--ink)]"
                  >
                    {service}
                  </div>
                ))}
            </div>
            <ProviderCard
              provider={provider}
              ratingLabel={ratingLabel}
              onOpen={() => undefined}
              onOpenChat={onOpenChat}
            />
          </div>

          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <h3 className="font-display text-xl font-bold text-[var(--ink)]">Modifier ma page</h3>
            <ProfileFields
              isProvider
              values={formValues}
              categories={categories}
              onChange={(patch) => setFormValues((prev) => ({ ...prev, ...patch }))}
              onFileChange={setProfileFile}
              onCoverFileChange={setCoverFile}
              onPosterFileChange={(f) => {
                setPosterFile(f);
                if (f) setPosterError('');
              }}
              posterRequired
              hasExistingPoster={Boolean(provider.posterImg || posterFile)}
              existingCoverUrl={provider.coverImg}
              existingPosterUrl={provider.posterImg}
              posterError={posterError}
            />
            {savedMsg && <p className="text-sm text-[#0a8f46] font-medium">{savedMsg}</p>}
            <button
              type="submit"
              className="w-full min-h-[42px] rounded-lg border border-[#4a2511] bg-transparent hover:bg-[#4a2511] text-[#4a2511] hover:text-white dark:border-[#e0b084] dark:text-[#e0b084] dark:hover:bg-[#4a2511] dark:hover:text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Mettre à jour ma page
            </button>
          </form>
        </div>
      )}

      {activeTab === 'Publications' && (
        <div className="space-y-5">
          <form
            onSubmit={handlePublish}
            className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-4 max-w-2xl"
          >
            <textarea
              required
              rows={3}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Partagez une réalisation ou une offre"
              aria-label="Publication"
              className="wp-input resize-y"
            />
            <label className="wp-field-label">
              Photo (optionnelle)
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPostFile(e.target.files?.[0] || null)}
                className="mt-2 block w-full text-xs sm:text-sm font-normal text-[var(--mute)] file:mr-3 file:py-1.5 file:px-3.5 file:rounded-lg file:border file:border-[#d1d5db] file:text-xs file:font-semibold file:bg-[#f3f4f6] file:text-[#111111] hover:file:bg-[#e5e7eb] cursor-pointer"
              />
            </label>
            <button
              type="submit"
              disabled={publishing}
              className="min-h-[40px] min-w-[140px] px-5 rounded-lg border border-[#4a2511] bg-transparent hover:bg-[#4a2511] text-[#4a2511] hover:text-white dark:border-[#e0b084] dark:text-[#e0b084] font-semibold text-sm transition-colors cursor-pointer"
            >
              {publishing ? 'Publication...' : 'Publier'}
            </button>
          </form>

          <div className="space-y-4">
            {myPublications.length ? (
              myPublications.map((pub) => (
                <PublicationCard
                  key={pub.id}
                  pub={pub}
                  provider={provider}
                  comments={pubComments.filter((c) => c.pub === pub.id)}
                  role="p"
                  onComment={() => undefined}
                  onReply={onReplyPubComment}
                />
              ))
            ) : (
              <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6 text-sm text-[var(--mute)]">
                Aucune publication.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
