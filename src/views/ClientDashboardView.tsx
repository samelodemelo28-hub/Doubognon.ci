import { useRef, useState } from 'react';
import { ArrowUpRight, Camera, Clock, LogOut, MessageCircle, Trash2, User } from 'lucide-react';
import { IvorianIdField } from '../components/IvorianIdField';
import {
  OrderCard,
  ProfileFormValues,
  ProviderCard,
  PublicationCard,
} from '../components/SharedUI';
import { WaveStatCard } from '../components/WaveStatCard';
import {
  cropImageToDataUrl,
  isProviderPresent,
  ORDER_STATUS_LABELS,
} from '../data/proxiData';
import { isValidIdNumber } from '../lib/security';
import {
  ChatMessage,
  ClientTab,
  Order,
  Provider,
  Publication,
  PublicationComment,
  UserAccount,
} from '../types/proxi';

interface ClientOrdersViewProps {
  orders: Order[];
  getProvider: (id: number) => Provider | undefined;
  onAdvanceOrder: (id: number) => void;
  onCancelOrder: (id: number) => void;
  onRateOrder: (id: number, note: number, comment: string) => void;
  onOpenChat?: (providerId: number) => void;
}

export function ClientOrdersView({
  orders,
  getProvider,
  onAdvanceOrder,
  onCancelOrder,
  onRateOrder,
}: ClientOrdersViewProps) {
  const mine = orders.filter((o) => o.mine).slice().reverse();

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          Mes réservations
        </h1>
        <p className="text-sm text-[var(--mute)] mt-1 tabular-nums">
          {mine.length} service{mine.length > 1 ? 's' : ''} · Tarif à l’heure ou à la journée
        </p>
      </div>

      {mine.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mine.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              provider={getProvider(order.p)}
              onAdvance={onAdvanceOrder}
              onRefuse={() => undefined}
              onCancel={onCancelOrder}
              onRate={onRateOrder}
            />
          ))}
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6 text-sm text-[var(--mute)]">
          Aucun service réservé pour l’instant. Choisissez un prestataire (à l’heure ou à la journée) sur l’accueil.
        </div>
      )}
    </div>
  );
}

interface ClientDashboardProps {
  user: UserAccount;
  activeTab: ClientTab;
  onTabChange: (tab: ClientTab) => void;
  orders: Order[];
  providers: Provider[];
  favorites: number[];
  publications: Publication[];
  pubComments: PublicationComment[];
  autoLogoutMin: number;
  onAutoLogoutChange: (minutes: number) => void;
  getProvider: (id: number) => Provider | undefined;
  getRatingLabel: (id: number) => string;
  onOpenOrders: () => void;
  onViewProvider: (id: number) => void;
  onAdvanceOrder: (id: number) => void;
  onCancelOrder: (id: number) => void;
  onRateOrder: (id: number, note: number, comment: string) => void;
  onAddPubComment: (pubId: number, text: string) => void;
  onUpdateProfile: (
    values: ProfileFormValues,
    imgUrl?: string | null,
    idPhotoUrl?: string | null,
  ) => void;
  onDeleteAccount: () => void;
  onLogout: () => void;
  messages?: ChatMessage[];
  chatReadAt?: Record<number, number>;
  onOpenChat?: (providerId: number) => void;
}

const CLIENT_TABS: ClientTab[] = [
  'Aperçu',
  'Discussions',
  'Abonnements',
  'Publications',
  'Mes avis',
  'Profil',
];
const AUTO_LOGOUT_OPTIONS = [
  { value: 0, label: 'Désactivée' },
  { value: 1, label: '1 minute' },
  { value: 5, label: '5 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
];

export function ClientDashboardView({
  user,
  activeTab,
  onTabChange,
  orders,
  providers,
  favorites,
  publications,
  pubComments,
  autoLogoutMin,
  onAutoLogoutChange,
  getProvider,
  getRatingLabel,
  onOpenOrders,
  onViewProvider,
  onAdvanceOrder,
  onCancelOrder,
  onRateOrder,
  onAddPubComment,
  onUpdateProfile,
  onDeleteAccount,
  onLogout,
  messages = [],
  chatReadAt = {},
  onOpenChat,
}: ClientDashboardProps) {
  const [formValues, setFormValues] = useState<ProfileFormValues>({
    nom: user.nom,
    tel: user.tel,
    q: user.q,
    idType: user.idType || 'CNI',
    cni: user.cni || '',
  });
  const [idPhotoDraft, setIdPhotoDraft] = useState<string | null | undefined>(undefined);
  const [idError, setIdError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const orderedProfilesRef = useRef<HTMLElement>(null);
  const trackingRef = useRef<HTMLDivElement>(null);

  const myOrders = orders.filter((o) => o.mine).slice().reverse();
  const activeCount = myOrders.filter((o) => o.e >= 0 && o.e < 4).length;
  const pendingReviewCount = myOrders.filter((o) => o.e === 4 && typeof o.note !== 'number').length;
  const attentionCount = activeCount + pendingReviewCount;
  const finishedOrders = myOrders.filter((o) => o.e === 4);
  const followedProviders = providers.filter((p) => favorites.includes(p.id));
  const presentFollowed = followedProviders.filter(isProviderPresent);

  const orderedProviders = (() => {
    const map = new Map<number, { prov: Provider; count: number; latestStatus: number }>();
    for (const o of myOrders) {
      const prov = getProvider(o.p);
      if (!prov) continue;
      const existing = map.get(prov.id);
      if (existing) existing.count += 1;
      else map.set(prov.id, { prov, count: 1, latestStatus: o.e });
    }
    return Array.from(map.values());
  })();

  const trackedThreads = (() => {
    const ids = new Set<number>();
    for (const o of myOrders) ids.add(o.p);
    for (const m of messages) ids.add(m.providerId);
    return Array.from(ids)
      .map((pid) => {
        const prov = getProvider(pid);
        if (!prov) return null;
        const order = myOrders.find((o) => o.p === pid && o.e >= 0) || myOrders.find((o) => o.p === pid);
        const threadMsgs = messages.filter((m) => m.providerId === pid);
        const lastMsg = threadMsgs.slice(-1)[0];
        const readAt = chatReadAt[pid] || 0;
        const unreadCount = threadMsgs.filter(
          (m) => m.sender === 'p' && m.createdAt > readAt,
        ).length;
        return { prov, order, lastMsg, unreadCount };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => (b.lastMsg?.createdAt || 0) - (a.lastMsg?.createdAt || 0));
  })();

  const renderTrackingPanel = (expanded = false) => (
    <section className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-extrabold text-[var(--ink)] flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" />
          Discussions & suivis
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--mute)] tabular-nums">
            {trackedThreads.length}
          </span>
          {!expanded && trackedThreads.length > 0 && (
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
      {trackedThreads.length > 0 ? (
        <div className="divide-y divide-[var(--line)]">
          {(expanded ? trackedThreads : trackedThreads.slice(0, 4)).map(
            ({ prov, order, lastMsg, unreadCount }) => {
              const online = isProviderPresent(prov);
              const statusText =
                order && order.e >= 0
                  ? ORDER_STATUS_LABELS[order.e] || 'En attente'
                  : order?.e === -1
                    ? 'Refusée'
                    : order?.e === -2
                      ? 'Annulée'
                      : prov.m;
              const timeStr = lastMsg
                ? new Date(lastMsg.createdAt).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '';
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => onOpenChat?.(prov.id)}
                  className="group w-full text-left py-3 first:pt-1 last:pb-1 flex items-center gap-3 hover:bg-[var(--card-subtle)] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="relative shrink-0">
                    {prov.img ? (
                      <img
                        src={prov.img}
                        alt={prov.nom}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover object-top"
                      />
                    ) : (
                      <span className="w-11 h-11 rounded-full bg-[#4a2511] text-white font-display font-extrabold text-xs flex items-center justify-center">
                        {prov.nom.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    {online && (
                      <span
                        className="proxi-live-dot !w-2.5 !h-2.5 absolute bottom-0 left-0 ring-2 ring-[var(--card)]"
                        aria-label="En ligne"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-[var(--ink)] truncate group-hover:text-[#4a2511] dark:group-hover:text-[#e0b084]">
                        {prov.nom}
                      </p>
                      {timeStr && (
                        <span className="text-[11px] text-[var(--mute)] tabular-nums shrink-0">
                          {timeStr}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-[var(--mute)] truncate">
                        {lastMsg ? lastMsg.text : `${statusText} · ${prov.q}`}
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {order && order.e === 4 && typeof order.note !== 'number' && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full bg-[#dc2626] text-white text-[10px] font-bold px-2 py-0.5 whitespace-nowrap"
                            title="Avis obligatoire pour clôturer la mission"
                          >
                            Avis requis
                          </span>
                        )}
                        {order && order.e >= 0 && order.e < 4 && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full bg-[#dc2626] text-white text-[10px] font-bold px-2 py-0.5 whitespace-nowrap"
                            title="Transaction non terminée"
                          >
                            En cours
                          </span>
                        )}
                        {unreadCount > 0 && (
                          <span
                            className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#16a34a] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shrink-0"
                            aria-label={`${unreadCount} message${unreadCount > 1 ? 's' : ''} non lu${unreadCount > 1 ? 's' : ''}`}
                          >
                            {unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            },
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs text-[var(--mute)]">
            Aucune discussion pour le moment. Touchez « Discuter maintenant » sur un profil pour démarrer un échange.
          </p>
          {expanded && (
            <button
              type="button"
              onClick={onOpenOrders}
              className="min-h-[40px] px-4 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Choisir un prestataire
            </button>
          )}
        </div>
      )}
    </section>
  );

  const orderedPubs = [
    ...publications.filter((x) => followedProviders.some((p) => p.id === x.p)),
    ...publications.filter((x) => !followedProviders.some((p) => p.id === x.p)),
  ];

  const handleInstantPhoto = async (file: File | null) => {
    if (!file) return;
    const imgUrl = await cropImageToDataUrl(file, 500, 0.8);
    if (!imgUrl) return;
    onUpdateProfile(formValues, imgUrl);
    setSavedMsg('Photo de profil enregistrée.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleRemovePhoto = () => {
    onUpdateProfile(formValues, null);
    setSavedMsg('Photo de profil supprimée.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedId = (formValues.cni || '').trim();
    if (cleanedId && !isValidIdNumber(cleanedId)) {
      setIdError('Le numéro de document contient des caractères invalides (4 à 64 caractères).');
      return;
    }
    setIdError('');
    onUpdateProfile(
      {
        nom: formValues.nom.trim() || 'Particulier',
        tel: formValues.tel.trim(),
        q: formValues.q.trim(),
        idType: formValues.idType || 'CNI',
        cni: cleanedId,
      },
      undefined,
      idPhotoDraft,
    );
    setIdPhotoDraft(undefined);
    setSavedMsg('Profil mis à jour.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const clearField = (field: 'nom' | 'tel' | 'q') => {
    setFormValues((prev) => ({ ...prev, [field]: '' }));
  };

  const inputCls =
    'flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] text-sm placeholder:text-[var(--mute)]';

  return (
    <div className="space-y-6 pb-8">
      {/* Header with quick avatar add/change/remove & logout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label={user.img ? 'Changer ma photo de profil' : 'Ajouter une photo de profil'}
              className="w-20 h-20 rounded-full overflow-hidden border-2 border-[var(--line)] bg-[var(--card)] hover:border-[var(--blue)] flex items-center justify-center transition-colors cursor-pointer"
            >
              {user.img ? (
                <img
                  src={user.img}
                  alt="Ma photo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-[var(--mute)]" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Choisir une photo"
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--sun)] hover:bg-[var(--sun-hover)] text-white flex items-center justify-center border-2 border-[var(--bg)] shadow-xs cursor-pointer"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleInstantPhoto(e.target.files?.[0] || null);
                e.target.value = '';
              }}
            />
          </div>

          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
              Mon tableau de bord
            </h1>
            <p className="text-sm text-[var(--mute)] mt-0.5 truncate">
              {user.nom}
              {user.q ? ` · ${user.q}` : ''}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-1.5">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="text-xs font-semibold text-[var(--blue)] hover:underline cursor-pointer"
              >
                {user.img ? 'Changer la photo' : 'Ajouter une photo'}
              </button>
              {user.img && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Supprimer la photo
                </button>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="self-start sm:self-auto min-h-[42px] px-4 py-2 rounded-xl border border-[#94a3b8]/60 bg-[var(--grey-btn)] hover:bg-[var(--grey-btn-hover)] text-sm font-semibold text-[var(--ink)] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          Se déconnecter
        </button>
      </div>

      {savedMsg && activeTab !== 'Profil' && (
        <p aria-live="polite" className="text-sm text-[#0a8f46] font-medium">
          {savedMsg}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--card)] border border-[var(--line)]">
        {CLIENT_TABS.map((tab) => {
          const badgeCount =
            tab === 'Discussions'
              ? attentionCount
              : tab === 'Mes avis'
                ? pendingReviewCount
                : 0;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              aria-label={
                badgeCount > 0
                  ? `${tab} (${badgeCount} action${badgeCount > 1 ? 's' : ''} en attente)`
                  : tab
              }
              className={`flex-1 min-w-[96px] min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                tab === activeTab
                  ? 'bg-[var(--blue)] text-white dark:text-[#0f172a] font-semibold'
                  : 'text-[var(--mute)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{tab}</span>
              {badgeCount > 0 && (
                <span
                  className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#dc2626] text-white text-[10px] font-extrabold inline-flex items-center justify-center tabular-nums leading-none shadow-xs"
                  title={
                    tab === 'Mes avis'
                      ? `${badgeCount} avis obligatoire${badgeCount > 1 ? 's' : ''} en attente`
                      : `${badgeCount} mission${badgeCount > 1 ? 's' : ''} ou avis en attente`
                  }
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'Aperçu' && (
        <div className="space-y-4">
          {/* 2x2 clickable stock-wave metric cards redirecting straight to ordered profiles, discussions, followed pros & reviews */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <WaveStatCard
              id="client-orders"
              label="Commandes"
              value={myOrders.length}
              deltaLabel={myOrders.length > 0 ? `${orderedProviders.length} profil${orderedProviders.length > 1 ? 's' : ''}` : '0'}
              actionHint="Voir profils"
              series={[1, 2, 2, 4, 3, 5, Math.max(2, myOrders.length + 2)]}
              tone="brown"
              onClick={() => {
                if (orderedProfilesRef.current) {
                  orderedProfilesRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                  onOpenOrders();
                }
              }}
            />
            <WaveStatCard
              id="client-active"
              label="En cours"
              value={activeCount}
              deltaLabel={activeCount > 0 ? 'Actif' : 'Aucun'}
              actionHint="Suivre"
              series={[1, 1, 2, 3, 2, 4, Math.max(2, activeCount + 2)]}
              tone="up"
              onClick={() =>
                trackingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }
            />
            <WaveStatCard
              id="client-followed"
              label="Prestataires suivis"
              value={followedProviders.length}
              deltaLabel={`+${Math.max(4, followedProviders.length * 8)}%`}
              actionHint="Profils"
              series={[1, 2, 3, 2, 4, 5, Math.max(2, followedProviders.length + 2)]}
              tone="brown"
              onClick={() => onTabChange('Abonnements')}
            />
            <WaveStatCard
              id="client-reviews"
              label="À noter / Avis"
              value={finishedOrders.length}
              deltaLabel={finishedOrders.length > 0 ? 'Noter' : '0'}
              actionHint="Mes avis"
              series={[1, 2, 2, 3, 4, 4, Math.max(2, finishedOrders.length + 2)]}
              tone="up"
              onClick={() => onTabChange('Mes avis')}
            />
          </div>

          {/* Clickable ordered provider profiles so tapping 'Commandes' leads directly to each profile to recommend / re-order */}
          <section
            ref={orderedProfilesRef}
            className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold text-[var(--ink)]">
                Profils commandés
              </h2>
              <button
                type="button"
                onClick={onOpenOrders}
                className="text-xs font-bold text-[#4a2511] dark:text-[#e0b084] hover:underline underline-offset-2 cursor-pointer"
              >
                Tout voir ({myOrders.length})
              </button>
            </div>
            {orderedProviders.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {orderedProviders.map(({ prov, count, latestStatus }) => (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => onViewProvider(prov.id)}
                    className="group w-full text-left flex items-center gap-3 p-2.5 rounded-xl border border-[var(--line)] hover:border-[#4a2511]/40 bg-transparent hover:bg-[var(--card-subtle)] transition-all cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-[#4a2511] shrink-0 flex items-center justify-center text-white font-display font-black text-sm">
                      {prov.img ? (
                        <img
                          src={prov.img}
                          alt={prov.nom}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        prov.nom.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-[var(--ink)] truncate group-hover:text-[#4a2511] dark:group-hover:text-[#e0b084]">
                        {prov.nom}
                      </p>
                      <p className="text-[11px] text-[var(--mute)] truncate">
                        {prov.m} · {count} commande{count > 1 ? 's' : ''} ·{' '}
                        {ORDER_STATUS_LABELS[latestStatus] || 'Suivi'}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-[var(--mute)] group-hover:text-[#4a2511] dark:group-hover:text-[#e0b084] shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--mute)]">
                Aucune commande passée pour l’instant. Choisissez un prestataire pour le retrouver ici.
              </p>
            )}
          </section>

          <div ref={trackingRef}>{renderTrackingPanel()}</div>

          {/* Discreet ad banner supporting free client access */}
          <aside
            aria-label="Publicité"
            className="rounded-2xl border border-[#d8c9ba] dark:border-[#49372e] bg-[#f5efe8] dark:bg-[#231914] p-4 flex items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6b4630] dark:text-[#d9bfa8]">
                Publicité · Accès gratuit
              </p>
              <p className="text-xs sm:text-sm font-bold text-[var(--ink)] truncate">
                Besoin d’un prestataire vérifié aujourd’hui ? Comparez les profils près de vous.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenOrders}
              className="shrink-0 px-3.5 py-2 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Découvrir
            </button>
          </aside>

          <button
            type="button"
            onClick={onOpenOrders}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Rechercher un prestataire
          </button>
        </div>
      )}

      {activeTab === 'Discussions' && (
        <div className="space-y-4">{renderTrackingPanel(true)}</div>
      )}

      {activeTab === 'Abonnements' &&
        (presentFollowed.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {presentFollowed.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                ratingLabel={getRatingLabel(provider.id)}
                onOpen={onViewProvider}
                onOpenChat={onOpenChat}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6 text-sm text-[var(--mute)]">
            Aucun prestataire suivi présent. Touchez « Suivre » sur une page.
          </div>
        ))}

      {activeTab === 'Publications' && (
        <div className="space-y-4">
          {orderedPubs.map((pub) => (
            <PublicationCard
              key={pub.id}
              pub={pub}
              provider={getProvider(pub.p)}
              comments={pubComments.filter((c) => c.pub === pub.id)}
              role="c"
              onComment={onAddPubComment}
              onReply={() => undefined}
            />
          ))}
        </div>
      )}

      {activeTab === 'Mes avis' &&
        (myOrders.some((o) => o.e === 4) ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myOrders
              .filter((o) => o.e === 4)
              .map((order) => (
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
        ) : (
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-6 text-sm text-[var(--mute)]">
            Vous pourrez donner votre avis après une prestation terminée.
          </div>
        ))}

      {activeTab === 'Profil' && (
        <div className="max-w-xl space-y-4">
          {renderTrackingPanel()}

          <form
            onSubmit={handleSaveProfile}
            className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">
              Mes informations
            </h2>

            <label className="block text-sm font-medium text-[var(--ink)]">
              Nom complet
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={formValues.nom}
                  onChange={(e) => setFormValues((prev) => ({ ...prev, nom: e.target.value }))}
                  placeholder="Votre nom"
                  className={inputCls}
                />
                {formValues.nom && (
                  <button
                    type="button"
                    onClick={() => clearField('nom')}
                    aria-label="Effacer le nom"
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] hover:border-red-500 text-[var(--mute)] hover:text-red-600 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </label>

            <label className="block text-sm font-medium text-[var(--ink)]">
              Téléphone
              <div className="mt-1.5 flex gap-2">
                <input
                  type="tel"
                  value={formValues.tel}
                  onChange={(e) => setFormValues((prev) => ({ ...prev, tel: e.target.value }))}
                  placeholder="Ajouter un numéro"
                  className={inputCls}
                />
                {formValues.tel && (
                  <button
                    type="button"
                    onClick={() => clearField('tel')}
                    aria-label="Supprimer le téléphone"
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] hover:border-red-500 text-[var(--mute)] hover:text-red-600 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </label>

            <label className="block text-sm font-medium text-[var(--ink)]">
              Quartier
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={formValues.q}
                  onChange={(e) => setFormValues((prev) => ({ ...prev, q: e.target.value }))}
                  placeholder="Ajouter un quartier"
                  className={inputCls}
                />
                {formValues.q && (
                  <button
                    type="button"
                    onClick={() => clearField('q')}
                    aria-label="Supprimer le quartier"
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] hover:border-red-500 text-[var(--mute)] hover:text-red-600 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </label>

            <div className="pt-3 border-t border-[var(--line)] space-y-2">
              <IvorianIdField
                idType={formValues.idType || 'CNI'}
                idNumber={formValues.cni || ''}
                hasPhoto={Boolean(idPhotoDraft === undefined ? user.idPhoto : idPhotoDraft)}
                required={false}
                requirePhotoWhenNeeded={false}
                onChangeType={(nextType) =>
                  setFormValues((prev) => ({ ...prev, idType: nextType }))
                }
                onChangeNumber={(nextNumber) => {
                  setIdError('');
                  setFormValues((prev) => ({ ...prev, cni: nextNumber }));
                }}
                onPhotoSelect={async (f) => {
                  if (!f) {
                    setIdPhotoDraft(null);
                    return;
                  }
                  const url = await cropImageToDataUrl(f, 800, 0.75);
                  if (url) setIdPhotoDraft(url);
                }}
                onValidationError={setIdError}
              />
              {idError && (
                <p role="alert" className="text-xs font-semibold text-[#dc2626]">
                  {idError}
                </p>
              )}
            </div>

            {savedMsg && <p className="text-sm text-[#0a8f46] font-medium">{savedMsg}</p>}
            <button
              type="submit"
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[var(--sun)] hover:bg-[var(--sun-hover)] text-white font-semibold text-sm cursor-pointer"
            >
              Enregistrer
            </button>
          </form>

          {/* Auto-logout setting */}
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[var(--ink)] flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 rounded-full shrink-0 transition-colors ${
                  autoLogoutMin > 0 ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
                }`}
              />
              <Clock className="w-4 h-4 text-[var(--blue)]" aria-hidden="true" />
              Déconnexion automatique
            </h2>
            <p className="text-xs text-[var(--mute)]">
              Déconnecte automatiquement votre compte après une période d’inactivité.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {AUTO_LOGOUT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onAutoLogoutChange(opt.value)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    autoLogoutMin === opt.value
                      ? 'border-[var(--blue)] bg-[var(--blue)] text-white dark:text-[#0f172a]'
                      : 'border-[#94a3b8]/60 bg-[var(--grey-btn)] text-[var(--ink)] hover:bg-[var(--grey-btn-hover)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-[#94a3b8]/60 bg-[var(--grey-btn)] hover:bg-[var(--grey-btn-hover)] text-[var(--ink)] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Se déconnecter
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-red-300 dark:border-red-800 bg-[var(--card)] hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Supprimer mon compte
              </button>
            ) : (
              <div className="bg-[var(--card)] border border-red-400 rounded-2xl p-4 space-y-3">
                <p className="text-sm text-[var(--ink)]">
                  Confirmer la suppression de votre compte et de vos informations sur cet appareil ?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-[var(--line)] text-sm font-medium text-[var(--ink)] cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={onDeleteAccount}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
