import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shield,
  SlidersHorizontal,
  Star,
  Trash2,
  Unlock,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { ProxiProWordmark } from '../components/SharedUI';
import { WaveStatCard } from '../components/WaveStatCard';
import {
  DEFAULT_ABOUT_ITEMS,
  DEFAULT_ADMIN_PWD_HASH,
  DEFAULT_HOME_SCENARIOS,
  DEFAULT_SITE_CONFIG,
  extractYouTubeId,
  FONT_PRESET_STACKS,
  sha256Hex,
  useSiteConfig,
} from '../context/SiteConfigContext';
import {
  CORE_TRADES,
  INFO_PAGES,
  normalizeText,
  ORDER_STATUS_LABELS,
  resizeImageToDataUrl,
  TRADE_COLORS,
} from '../data/proxiData';
import {
  checkRateLimit,
  clearAttempts,
  hashPassword,
  isAllowedImageFile,
  MIN_PASSWORD_LENGTH,
  recordFailedAttempt,
  sanitizeSafeUrl,
  stripDangerousKeys,
  timingSafeStringEqual,
  verifyPassword,
} from '../lib/security';
import {
  AboutItem,
  ChatMessage,
  CommentItem,
  FontPreset,
  HomeScenarioConfig,
  Order,
  Provider,
  Publication,
  ReviewItem,
  SiteConfig,
  VideoItem,
} from '../types/proxi';

type AdminTab =
  | 'apercu'
  | 'commandes'
  | 'contenu'
  | 'identite'
  | 'textes'
  | 'medias'
  | 'animation'
  | 'prestataires'
  | 'securite';

const PROP_TYPES: Array<{ value: NonNullable<HomeScenarioConfig['propType']>; label: string }> = [
  { value: 'macon', label: 'Briques (Maçon)' },
  { value: 'nettoyage', label: 'Bulles & éclat' },
  { value: 'chauffeur', label: 'Volant' },
  { value: 'plomberie', label: 'Goutte d’eau' },
  { value: 'electricite', label: 'Ampoule éclair' },
  { value: 'coiffure', label: 'Ciseaux' },
  { value: 'peinture', label: 'Rouleau peinture' },
  { value: 'jardinage', label: 'Plante' },
  { value: 'menuiserie', label: 'Planches bois' },
  { value: 'livraison', label: 'Colis' },
];

interface AdminDashboardViewProps {
  pageTexts: Record<string, string>;
  photos: string[];
  filmUrl: string;
  hideAdminLink: boolean;
  allProviders: Provider[];
  orders?: Order[];
  reviews?: ReviewItem[];
  comments?: CommentItem[];
  publications?: Publication[];
  messages?: ChatMessage[];
  onSavePageTexts: (texts: Record<string, string>) => void;
  onUpdatePhotos: (photos: string[]) => void;
  onChangeFilmUrl: (url: string) => void;
  onToggleHideAdminLink: () => void;
  onAdvanceOrder?: (id: number) => void;
  onRefuseOrder?: (id: number) => void;
  onDeleteOrder?: (id: number) => void;
  onAddOrder?: (draft: { p: number; client: string; e: number }) => void;
  onDeleteComment?: (index: number) => void;
  onDeletePublication?: (id: number) => void;
  onAddPublication?: (p: number, txt: string, img?: string) => void;
  onViewProvider?: (id: number) => void;
  onGoHome: () => void;
}

export function AdminDashboardView({
  pageTexts,
  photos,
  filmUrl,
  hideAdminLink,
  allProviders,
  orders = [],
  reviews = [],
  comments = [],
  publications = [],
  messages = [],
  onSavePageTexts,
  onUpdatePhotos,
  onChangeFilmUrl,
  onToggleHideAdminLink,
  onAdvanceOrder,
  onRefuseOrder,
  onDeleteOrder,
  onAddOrder,
  onDeleteComment,
  onDeletePublication,
  onAddPublication,
  onViewProvider,
  onGoHome,
}: AdminDashboardViewProps) {
  const { config, setConfig, replaceConfig, resetConfig } = useSiteConfig();

  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [checking, setChecking] = useState(false);
  const [tab, setTab] = useState<AdminTab>('apercu');
  const [notice, setNotice] = useState('');

  // Orders tab state
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'active' | 'done' | 'cancelled'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [newOrderDraft, setNewOrderDraft] = useState({
    p: allProviders[0]?.id ?? 1,
    client: '',
    e: 0,
  });

  // Content (publications & reviews) tab state
  const [showAddPub, setShowAddPub] = useState(false);
  const [newPubProviderId, setNewPubProviderId] = useState(allProviders[0]?.id ?? 1);
  const [newPubText, setNewPubText] = useState('');
  const [newPubImg, setNewPubImg] = useState('');
  const [contentSearch, setContentSearch] = useState('');

  // Pages CRUD state
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageBody, setNewPageBody] = useState('');
  const [draftPages, setDraftPages] = useState<Record<string, string>>(() => ({
    ...INFO_PAGES,
    ...pageTexts,
  }));

  // Slogans state
  const [newSlogan, setNewSlogan] = useState('');

  // Animation scenario add state
  const [newScenarioLabel, setNewScenarioLabel] = useState('');
  const [newScenarioColor, setNewScenarioColor] = useState('#b45309');
  const [newScenarioProp, setNewScenarioProp] =
    useState<NonNullable<HomeScenarioConfig['propType']>>('macon');

  // Video URL draft
  const [videoDraft, setVideoDraft] = useState(filmUrl);

  // Videos CRUD drafts
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoTrade, setNewVideoTrade] = useState(CORE_TRADES[0]);
  const [newVideoDuration, setNewVideoDuration] = useState('02:30');
  const [newVideoSource, setNewVideoSource] = useState('');
  const [newVideoThumb, setNewVideoThumb] = useState('');

  // À propos items CRUD drafts
  const [newAboutTitle, setNewAboutTitle] = useState('');
  const [newAboutBody, setNewAboutBody] = useState('');

  // Providers tab state
  const [providerSearch, setProviderSearch] = useState('');
  const [editingProviderId, setEditingProviderId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<Provider>>({});
  const [showAddPro, setShowAddPro] = useState(false);
  const [newProDraft, setNewProDraft] = useState({
    nom: '',
    m: CORE_TRADES[0],
    prix: '10000',
    q: 'Cocody',
    tel: '+225 07 00 00 00 00',
    wa: '2250700000000',
    ans: '5',
    sv: '',
    bio: '',
    img: '',
  });

  // Trade filter search inside Animation & Icônes tab
  const [tradeFilter, setTradeFilter] = useState('');

  // Security tab state
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = checkRateLimit('admin_unlock');
    if (limit.blocked) {
      setAuthError(`Trop de tentatives. Patientez ${limit.remainingSec} s avant de réessayer.`);
      return;
    }
    setChecking(true);
    setAuthError('');
    try {
      let ok = false;
      if (config.adminPwdHash && config.adminPwdSalt) {
        ok = await verifyPassword(passwordInput, config.adminPwdHash, config.adminPwdSalt);
      } else {
        const hashed = await sha256Hex(passwordInput);
        const expected = config.adminPwdHash || DEFAULT_ADMIN_PWD_HASH;
        ok = timingSafeStringEqual(hashed, expected);
        if (ok) {
          // Seamlessly upgrade legacy SHA-256 admin hash to salted PBKDF2
          const upgraded = await hashPassword(passwordInput);
          setConfig({ adminPwdHash: upgraded.hash, adminPwdSalt: upgraded.salt });
        }
      }
      if (ok) {
        clearAttempts('admin_unlock');
        setUnlocked(true);
        setPasswordInput('');
      } else {
        const rl = recordFailedAttempt('admin_unlock');
        setAuthError(
          rl.blocked
            ? `Trop de tentatives. Accès bloqué ${rl.remainingSec} s par sécurité.`
            : `Mot de passe incorrect. ${rl.attemptsLeft} essai${rl.attemptsLeft > 1 ? 's' : ''} restant${rl.attemptsLeft > 1 ? 's' : ''}.`,
        );
      }
    } catch {
      setAuthError('Vérification impossible dans ce navigateur.');
    } finally {
      setChecking(false);
    }
  };

  const handleImageUpload = async (
    file: File | null,
    onDone: (dataUrl: string) => void,
    maxWidth = 960,
  ) => {
    if (!file) return;
    if (!isAllowedImageFile(file)) {
      flashNotice('Format d’image non autorisé (JPG, PNG, WebP ou GIF).');
      return;
    }
    const dataUrl = await resizeImageToDataUrl(file, maxWidth, 0.78);
    if (dataUrl) {
      onDone(dataUrl);
      flashNotice('Image chargée et appliquée.');
    }
  };

  const deletedPages = useMemo(
    () => new Set(config.deletedInfoPages || []),
    [config.deletedInfoPages],
  );
  const visiblePageKeys = useMemo(
    () =>
      Array.from(
        new Set([...Object.keys(INFO_PAGES), ...Object.keys(pageTexts), ...Object.keys(draftPages)]),
      ).filter((k) => !deletedPages.has(k)),
    [pageTexts, draftPages, deletedPages],
  );

  const hiddenProviderSet = useMemo(
    () => new Set(config.hiddenProviderIds || []),
    [config.hiddenProviderIds],
  );
  const hiddenTradeSet = useMemo(
    () => new Set(config.hiddenTrades || []),
    [config.hiddenTrades],
  );

  const filteredProviders = useMemo(() => {
    const q = normalizeText(providerSearch.trim());
    if (!q) return allProviders.slice(0, 40);
    return allProviders
      .filter((p) => normalizeText(`${p.nom} ${p.m} ${p.q} ${p.tel}`).includes(q))
      .slice(0, 40);
  }, [allProviders, providerSearch]);

  const filteredTrades = useMemo(() => {
    const q = normalizeText(tradeFilter.trim());
    if (!q) return CORE_TRADES;
    return CORE_TRADES.filter((t) => normalizeText(t).includes(q));
  }, [tradeFilter]);

  const activeScenarios =
    config.homeScenarios && config.homeScenarios.length > 0
      ? config.homeScenarios
      : DEFAULT_HOME_SCENARIOS;

  const activeSlogans =
    config.homeSlogans && config.homeSlogans.length > 0
      ? config.homeSlogans
      : DEFAULT_SITE_CONFIG.homeSlogans;

  const inputCls =
    'mt-1 w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] text-sm placeholder:text-[var(--mute)]';

  const cardCls =
    'bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 space-y-4';

  const btnPrimaryCls =
    'min-h-[40px] px-4 py-2 rounded-xl bg-[#4a2511] hover:bg-[#3a1c0c] text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap';

  const btnSoftCls =
    'min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#d1d5db] bg-white dark:bg-[var(--card-subtle)] dark:border-[var(--line)] hover:border-[#4a2511] text-[#111111] dark:text-[var(--ink)] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap';

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto py-8 px-2">
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-6 sm:p-7 space-y-5 shadow-lg">
          <div className="text-center space-y-2">
            <span className="w-12 h-12 rounded-2xl bg-[#4a2511] text-white flex items-center justify-center mx-auto shadow-xs">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </span>
            <h1 className="font-display text-2xl font-extrabold text-[var(--ink)]">
              Administration
            </h1>
            <p className="text-sm text-[var(--mute)]">
              Connectez-vous pour modifier les logos, textes, images, animations, icônes et prestataires.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <label className="block text-sm font-medium text-[var(--ink)]">
              Mot de passe administrateur
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Saisir le mot de passe"
                className={inputCls}
              />
            </label>

            {authError && (
              <p role="alert" className="text-xs font-semibold text-[#dc2626]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={checking}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#4a2511] hover:bg-[#3a1c0c] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Unlock className="w-4 h-4" aria-hidden="true" />
              {checking ? 'Vérification…' : 'Entrer dans le tableau de bord'}
            </button>
          </form>

          <button
            type="button"
            onClick={onGoHome}
            className="w-full text-xs font-semibold text-[var(--mute)] hover:text-[var(--ink)] underline underline-offset-2 cursor-pointer"
          >
            Retour à l’accueil
          </button>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Palette }> = [
    { id: 'apercu', label: 'Vue d’ensemble', icon: LayoutDashboard },
    { id: 'commandes', label: `Commandes (${orders.length})`, icon: ClipboardList },
    { id: 'prestataires', label: `Prestataires (${allProviders.length})`, icon: Users },
    { id: 'contenu', label: 'Avis & Publications', icon: MessageSquare },
    { id: 'identite', label: 'Identité & Logos', icon: Palette },
    { id: 'textes', label: 'Textes & Pages', icon: FileText },
    { id: 'medias', label: 'Annonce & Médias', icon: ImageIcon },
    { id: 'animation', label: 'Animation & Icônes', icon: SlidersHorizontal },
    { id: 'securite', label: 'Sécurité & Liens', icon: Shield },
  ];

  const getProviderName = (id: number) =>
    allProviders.find((p) => p.id === id)?.nom || `Prestataire #${id}`;

  const pendingOrdersCount = orders.filter((o) => o.e === 0).length;
  const activeOrdersCount = orders.filter((o) => o.e >= 1 && o.e <= 3).length;
  const doneOrdersCount = orders.filter((o) => o.e === 4).length;
  const cancelledOrdersCount = orders.filter((o) => o.e < 0).length;

  const filteredOrders = orders
    .filter((o) => {
      if (orderFilter === 'pending') return o.e === 0;
      if (orderFilter === 'active') return o.e >= 1 && o.e <= 3;
      if (orderFilter === 'done') return o.e === 4;
      if (orderFilter === 'cancelled') return o.e < 0;
      return true;
    })
    .filter((o) => {
      const q = normalizeText(orderSearch.trim());
      if (!q) return true;
      return normalizeText(`${o.client} ${getProviderName(o.p)} ${ORDER_STATUS_LABELS[o.e] || ''}`).includes(q);
    })
    .slice()
    .reverse();

  const handleHideReview = (r: ReviewItem) => {
    const key = `${r.p}::${r.client}::${r.com}`;
    const current = config.hiddenReviewKeys || [];
    if (!current.includes(key)) {
      setConfig({ hiddenReviewKeys: [...current, key] });
      flashNotice('Avis masqué de la plateforme.');
    }
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddOrder || !newOrderDraft.client.trim()) return;
    onAddOrder({
      p: Number(newOrderDraft.p) || allProviders[0]?.id || 1,
      client: newOrderDraft.client.trim(),
      e: Number(newOrderDraft.e),
    });
    setNewOrderDraft({ p: allProviders[0]?.id ?? 1, client: '', e: 0 });
    setShowAddOrder(false);
    flashNotice('Nouvelle commande ajoutée.');
  };

  const handleCreatePub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddPublication || !newPubText.trim()) return;
    onAddPublication(
      Number(newPubProviderId) || allProviders[0]?.id || 1,
      newPubText.trim(),
      newPubImg || undefined,
    );
    setNewPubText('');
    setNewPubImg('');
    setShowAddPub(false);
    flashNotice('Publication mise en ligne.');
  };

  const handleSaveNewProvider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProDraft.nom.trim()) return;
    const customList = config.customProviders || [];
    const nextId = Math.max(1000, ...allProviders.map((p) => p.id)) + 1;
    const provider: Provider = {
      id: nextId,
      nom: newProDraft.nom.trim(),
      m: newProDraft.m,
      prix: Math.max(0, Number(newProDraft.prix) || 0),
      q: newProDraft.q.trim() || 'Cocody',
      tel: newProDraft.tel.trim(),
      wa: newProDraft.wa.trim(),
      ans: Math.max(0, Number(newProDraft.ans) || 1),
      sv: newProDraft.sv.trim() || newProDraft.m,
      bio: newProDraft.bio.trim() || `Professionnel en ${newProDraft.m}.`,
      d: 850,
      vu: Date.now(),
      img: newProDraft.img || undefined,
    };
    setConfig({ customProviders: [...customList, provider] });
    setNewProDraft({
      nom: '',
      m: CORE_TRADES[0],
      prix: '10000',
      q: 'Cocody',
      tel: '+225 07 00 00 00 00',
      wa: '2250700000000',
      ans: '5',
      sv: '',
      bio: '',
      img: '',
    });
    setShowAddPro(false);
    flashNotice('Nouveau prestataire ajouté et publié.');
  };

  const handleSaveEditProvider = (p: Provider) => {
    const overrides = { ...(config.providerOverrides || {}) };
    overrides[p.id] = { ...(overrides[p.id] || {}), ...editDraft };
    setConfig({ providerOverrides: overrides });
    setEditingProviderId(null);
    setEditDraft({});
    flashNotice(`Modifications enregistrées pour ${p.nom}.`);
  };

  const handleToggleHideProvider = (id: number) => {
    const list = config.hiddenProviderIds || [];
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    setConfig({ hiddenProviderIds: next });
    flashNotice(list.includes(id) ? 'Prestataire restauré.' : 'Prestataire masqué.');
  };

  const handleDeleteCustomProvider = (id: number) => {
    setConfig({
      customProviders: (config.customProviders || []).filter((p) => p.id !== id),
    });
    flashNotice('Prestataire supprimé.');
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      { siteConfig: config, pageTexts: draftPages, photos, filmUrl },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proxipro-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice('Sauvegarde JSON téléchargée.');
  };

  const handleImportJson = async (file: File | null) => {
    if (!file) return;
    setImportError('');
    try {
      const raw = await file.text();
      const parsed = stripDangerousKeys(JSON.parse(raw)) as {
        siteConfig?: SiteConfig;
        pageTexts?: Record<string, string>;
        photos?: string[];
        filmUrl?: string;
      };
      if (!parsed || typeof parsed !== 'object') throw new Error('Format invalide');
      if (parsed.siteConfig && typeof parsed.siteConfig === 'object') {
        // Prevent importing unsafe admin hash overrides without salt sanity or malicious URLs
        const safeConfig: SiteConfig = { ...parsed.siteConfig };
        if (safeConfig.customLogoUrl) {
          safeConfig.customLogoUrl = sanitizeSafeUrl(safeConfig.customLogoUrl, { allowDataImage: true }) || undefined;
        }
        if (safeConfig.promoImageUrl) {
          safeConfig.promoImageUrl = sanitizeSafeUrl(safeConfig.promoImageUrl, { allowDataImage: true }) || undefined;
        }
        if (safeConfig.welcomeBackdropUrl) {
          safeConfig.welcomeBackdropUrl = sanitizeSafeUrl(safeConfig.welcomeBackdropUrl, { allowDataImage: true }) || undefined;
        }
        replaceConfig(safeConfig);
      }
      if (parsed.pageTexts && typeof parsed.pageTexts === 'object') {
        const cleanTexts: Record<string, string> = {};
        for (const [k, v] of Object.entries(parsed.pageTexts)) {
          if (typeof v === 'string') cleanTexts[k] = v;
        }
        setDraftPages(cleanTexts);
        onSavePageTexts(cleanTexts);
      }
      if (Array.isArray(parsed.photos)) {
        const safePhotos = parsed.photos
          .filter((u): u is string => typeof u === 'string')
          .map((u) => sanitizeSafeUrl(u, { allowDataImage: true }))
          .filter(Boolean);
        onUpdatePhotos(safePhotos);
      }
      if (typeof parsed.filmUrl === 'string') {
        const safeFilm = sanitizeSafeUrl(parsed.filmUrl, { allowDataMedia: true, allowBlob: true });
        setVideoDraft(safeFilm);
        onChangeFilmUrl(safeFilm);
      }
      flashNotice('Configuration importée et appliquée.');
    } catch {
      setImportError('Fichier JSON invalide. Utilisez un export provenant de ce tableau de bord.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg('');
    if (newPwd.length < MIN_PASSWORD_LENGTH) {
      setPwdMsg(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`);
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMsg('Les deux mots de passe ne correspondent pas.');
      return;
    }
    const next = await hashPassword(newPwd);
    setConfig({ adminPwdHash: next.hash, adminPwdSalt: next.salt });
    setNewPwd('');
    setConfirmPwd('');
    setPwdMsg('Mot de passe mis à jour et sécurisé (PBKDF2-SHA-256).');
    flashNotice('Nouveau mot de passe enregistré.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-12">
      {/* Header */}
      <div className="bg-[#4a2511] text-white rounded-3xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-white/80 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
            Centre de contrôle administrateur
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold leading-tight">
            Contrôler, modifier et publier
          </h1>
          <p className="text-xs sm:text-sm text-white/80">
            Toutes vos actions sont appliquées immédiatement sur l’application.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white text-[#4a2511] hover:bg-[#f3f4f6] text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Voir le site
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Verrouiller
          </button>
        </div>
      </div>

      {/* Live status toast */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl bg-[#0a8f46] text-white px-4 py-2.5 text-sm font-semibold flex items-center gap-2 shadow-sm"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Horizontal scrollable tab strip */}
      <nav
        aria-label="Sections d’administration"
        className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors border ${
                active
                  ? 'bg-[#4a2511] text-white border-[#4a2511]'
                  : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[var(--card)] dark:text-[var(--ink)] dark:border-[var(--line)] hover:border-[#4a2511]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 0: Vue d'ensemble */}
      {tab === 'apercu' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <WaveStatCard
              id="admin-pros"
              label="Prestataires"
              value={allProviders.length}
              deltaLabel={`${allProviders.length - hiddenProviderSet.size} visibles`}
              actionHint="Gérer les fiches"
              series={[
                Math.max(1, allProviders.length - 8),
                Math.max(1, allProviders.length - 6),
                Math.max(1, allProviders.length - 4),
                Math.max(1, allProviders.length - 2),
                allProviders.length,
              ]}
              tone="brown"
              onClick={() => setTab('prestataires')}
            />
            <WaveStatCard
              id="admin-orders"
              label="Commandes"
              value={orders.length}
              deltaLabel={`${doneOrdersCount} terminées`}
              actionHint="Ouvrir les commandes"
              series={[1, pendingOrdersCount + 1, activeOrdersCount + 2, doneOrdersCount + 2, Math.max(1, orders.length)]}
              tone="up"
              onClick={() => setTab('commandes')}
            />
            <WaveStatCard
              id="admin-reviews"
              label="Avis & Notes"
              value={reviews.length}
              deltaLabel={`${comments.length} commentaires`}
              actionHint="Modérer les avis"
              series={[1, Math.max(1, Math.round(reviews.length * 0.35)), Math.max(1, Math.round(reviews.length * 0.6)), Math.max(1, Math.round(reviews.length * 0.85)), Math.max(1, reviews.length)]}
              tone="up"
              onClick={() => setTab('contenu')}
            />
            <WaveStatCard
              id="admin-pubs"
              label="Publications"
              value={publications.length}
              deltaLabel={`${messages.length} messages`}
              actionHint="Gérer le contenu"
              series={[1, Math.max(1, publications.length - 3), Math.max(1, publications.length - 2), Math.max(1, publications.length - 1), Math.max(1, publications.length)]}
              tone={cancelledOrdersCount > doneOrdersCount ? 'down' : 'brown'}
              onClick={() => setTab('contenu')}
            />
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Actions rapides</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setTab('prestataires');
                  setShowAddPro(true);
                }}
                className={btnPrimaryCls}
              >
                <Plus className="w-4 h-4" /> Prestataire
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('commandes');
                  setShowAddOrder(true);
                }}
                className={btnSoftCls}
              >
                <Plus className="w-4 h-4" /> Commande
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('contenu');
                  setShowAddPub(true);
                }}
                className={btnSoftCls}
              >
                <Plus className="w-4 h-4" /> Publication
              </button>
              <button
                type="button"
                onClick={() => setTab('textes')}
                className={btnSoftCls}
              >
                <FileText className="w-4 h-4" /> Page / Texte
              </button>
            </div>
          </div>

          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Dernières commandes</h2>
              <button
                type="button"
                onClick={() => setTab('commandes')}
                className="text-xs font-bold text-[#4a2511] dark:text-[#e0b084] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                Tout voir <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-sm text-[var(--mute)]">Aucune commande enregistrée.</p>
            ) : (
              <div className="space-y-2">
                {orders
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map((o) => {
                    const statusLabel =
                      o.e === -2
                        ? 'Annulée'
                        : o.e === -1
                        ? 'Refusée'
                        : ORDER_STATUS_LABELS[o.e] || 'En attente';
                    return (
                      <div
                        key={o.id}
                        className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--ink)] truncate">
                            {o.client}
                          </p>
                          <button
                            type="button"
                            onClick={() => onViewProvider?.(o.p)}
                            className="text-xs text-[#4a2511] dark:text-[#e0b084] hover:underline cursor-pointer"
                          >
                            {getProviderName(o.p)}
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              o.e === 4
                                ? 'bg-[#16a34a]/12 text-[#16a34a]'
                                : o.e < 0
                                ? 'bg-[#dc2626]/12 text-[#dc2626]'
                                : 'bg-[#4a2511]/10 text-[#4a2511] dark:text-[#e0b084]'
                            }`}
                          >
                            {statusLabel}
                          </span>
                          {onAdvanceOrder && o.e >= 0 && o.e < 4 && (
                            <button
                              type="button"
                              onClick={() => {
                                onAdvanceOrder(o.id);
                                flashNotice('Statut de commande avancé.');
                              }}
                              className="min-h-[32px] px-2.5 rounded-lg bg-[#4a2511] text-white text-xs font-semibold cursor-pointer"
                            >
                              Avancer
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: Commandes */}
      {tab === 'commandes' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[var(--mute)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Rechercher un client ou un prestataire…"
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
              </div>
              {onAddOrder && (
                <button
                  type="button"
                  onClick={() => setShowAddOrder((v) => !v)}
                  className={btnPrimaryCls}
                >
                  <Plus className="w-4 h-4" />
                  {showAddOrder ? 'Fermer' : 'Ajouter une commande'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `Toutes (${orders.length})` },
                  { id: 'pending', label: `En attente (${pendingOrdersCount})` },
                  { id: 'active', label: `En cours (${activeOrdersCount})` },
                  { id: 'done', label: `Terminées (${doneOrdersCount})` },
                  { id: 'cancelled', label: `Annulées / Refusées (${cancelledOrdersCount})` },
                ] as const
              ).map((f) => {
                const active = orderFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`min-h-[34px] px-3 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#4a2511] text-white border-[#4a2511]'
                        : 'bg-white text-[#111111] border-[#d1d5db] dark:bg-[var(--card-subtle)] dark:text-[var(--ink)] dark:border-[var(--line)]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {showAddOrder && onAddOrder && (
              <form
                onSubmit={handleCreateOrder}
                className="rounded-2xl border border-[#4a2511]/30 bg-[var(--card-subtle)] p-4 space-y-3"
              >
                <h3 className="font-display font-bold text-sm">Nouvelle commande</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    type="text"
                    placeholder="Nom du client"
                    value={newOrderDraft.client}
                    onChange={(e) => setNewOrderDraft((d) => ({ ...d, client: e.target.value }))}
                    className={inputCls}
                  />
                  <select
                    value={newOrderDraft.p}
                    onChange={(e) => setNewOrderDraft((d) => ({ ...d, p: Number(e.target.value) }))}
                    className={inputCls}
                  >
                    {allProviders.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nom} — {p.m}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newOrderDraft.e}
                    onChange={(e) => setNewOrderDraft((d) => ({ ...d, e: Number(e.target.value) }))}
                    className={inputCls}
                  >
                    {ORDER_STATUS_LABELS.map((label, idx) => (
                      <option key={label} value={idx}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className={btnPrimaryCls}>
                  Créer la commande
                </button>
              </form>
            )}

            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {filteredOrders.length === 0 ? (
                <p className="text-sm text-[var(--mute)] py-4 text-center">
                  Aucune commande dans cette catégorie.
                </p>
              ) : (
                filteredOrders.map((o) => {
                  const statusLabel =
                    o.e === -2
                      ? 'Annulée'
                      : o.e === -1
                      ? 'Refusée'
                      : ORDER_STATUS_LABELS[o.e] || 'En attente';
                  return (
                    <div
                      key={o.id}
                      className="rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-bold text-[var(--ink)]">{o.client}</p>
                        <button
                          type="button"
                          onClick={() => onViewProvider?.(o.p)}
                          className="text-xs font-semibold text-[#4a2511] dark:text-[#e0b084] hover:underline cursor-pointer inline-flex items-center gap-1"
                        >
                          {getProviderName(o.p)} <ArrowUpRight className="w-3 h-3" />
                        </button>
                        {typeof o.note === 'number' && (
                          <p className="text-xs text-[var(--mute)]">
                            Note client : {o.note}/5 {o.com ? `— « ${o.com} »` : ''}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            o.e === 4
                              ? 'bg-[#16a34a]/12 text-[#16a34a]'
                              : o.e < 0
                              ? 'bg-[#dc2626]/12 text-[#dc2626]'
                              : 'bg-[#4a2511]/10 text-[#4a2511] dark:text-[#e0b084]'
                          }`}
                        >
                          {statusLabel}
                        </span>
                        {onAdvanceOrder && o.e >= 0 && o.e < 4 && (
                          <button
                            type="button"
                            onClick={() => {
                              onAdvanceOrder(o.id);
                              flashNotice('Étape suivante appliquée.');
                            }}
                            className="min-h-[34px] px-3 rounded-lg bg-[#4a2511] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Étape suivante
                          </button>
                        )}
                        {onRefuseOrder && o.e >= 0 && o.e < 4 && (
                          <button
                            type="button"
                            onClick={() => {
                              onRefuseOrder(o.id);
                              flashNotice('Commande refusée / réaffectée.');
                            }}
                            className="min-h-[34px] px-3 rounded-lg border border-[#d1d5db] bg-white text-[#111111] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Refuser
                          </button>
                        )}
                        {onDeleteOrder && (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteOrder(o.id);
                              flashNotice('Commande supprimée.');
                            }}
                            title="Supprimer"
                            className="w-8 h-8 rounded-lg border border-[#dc2626]/40 text-[#dc2626] flex items-center justify-center cursor-pointer hover:bg-[#dc2626]/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: Avis & Publications */}
      {tab === 'contenu' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[var(--mute)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={contentSearch}
                  onChange={(e) => setContentSearch(e.target.value)}
                  placeholder="Filtrer avis, commentaires ou publications…"
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
              </div>
              {onAddPublication && (
                <button
                  type="button"
                  onClick={() => setShowAddPub((v) => !v)}
                  className={btnPrimaryCls}
                >
                  <Plus className="w-4 h-4" />
                  {showAddPub ? 'Fermer' : 'Publier une annonce'}
                </button>
              )}
            </div>

            {showAddPub && onAddPublication && (
              <form
                onSubmit={handleCreatePub}
                className="rounded-2xl border border-[#4a2511]/30 bg-[var(--card-subtle)] p-4 space-y-3"
              >
                <h3 className="font-display font-bold text-sm">Nouvelle publication</h3>
                <select
                  value={newPubProviderId}
                  onChange={(e) => setNewPubProviderId(Number(e.target.value))}
                  className={inputCls}
                >
                  {allProviders.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom} — {p.m}
                    </option>
                  ))}
                </select>
                <textarea
                  required
                  rows={3}
                  placeholder="Texte de la publication…"
                  value={newPubText}
                  onChange={(e) => setNewPubText(e.target.value)}
                  className={inputCls}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className={btnSoftCls}>
                    <Upload className="w-3.5 h-3.5" /> Image (optionnel)
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0] || null, setNewPubImg, 900)
                      }
                    />
                  </label>
                  <button type="submit" className={btnPrimaryCls}>
                    Publier maintenant
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Publications ({publications.length})</h2>
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {publications
                .filter((pub) => {
                  const q = normalizeText(contentSearch.trim());
                  if (!q) return true;
                  return normalizeText(`${pub.txt} ${getProviderName(pub.p)}`).includes(q);
                })
                .map((pub) => (
                  <div
                    key={pub.id}
                    className="rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <button
                        type="button"
                        onClick={() => onViewProvider?.(pub.p)}
                        className="text-xs font-bold text-[#4a2511] dark:text-[#e0b084] hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        {getProviderName(pub.p)} <ArrowUpRight className="w-3 h-3" />
                      </button>
                      <p className="text-sm text-[var(--ink)]">{pub.txt}</p>
                    </div>
                    {onDeletePublication && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePublication(pub.id);
                          flashNotice('Publication supprimée.');
                        }}
                        title="Supprimer"
                        className="w-8 h-8 rounded-lg border border-[#dc2626]/40 text-[#dc2626] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#dc2626]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Avis & Notes ({reviews.length})</h2>
            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {reviews
                .filter((r) => {
                  const q = normalizeText(contentSearch.trim());
                  if (!q) return true;
                  return normalizeText(`${r.client} ${r.com} ${getProviderName(r.p)}`).includes(q);
                })
                .map((r, idx) => (
                  <div
                    key={`${r.p}-${r.client}-${idx}`}
                    className="rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[var(--ink)]">{r.client}</span>
                        <span className="text-xs text-[var(--mute)]">→</span>
                        <button
                          type="button"
                          onClick={() => onViewProvider?.(r.p)}
                          className="text-xs font-bold text-[#4a2511] dark:text-[#e0b084] hover:underline cursor-pointer"
                        >
                          {getProviderName(r.p)}
                        </button>
                        <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums">
                          <Star
                            className={`w-3.5 h-3.5 ${
                              r.note >= 3.5
                                ? 'text-[#f59e0b] fill-[#f59e0b]'
                                : 'text-[#9ca3af] fill-none'
                            }`}
                          />
                          {r.note}/5
                        </span>
                      </div>
                      {r.com && <p className="text-sm text-[var(--ink)]">{r.com}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleHideReview(r)}
                      title="Masquer cet avis"
                      className="w-8 h-8 rounded-lg border border-[#dc2626]/40 text-[#dc2626] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#dc2626]/10"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Commentaires rapides ({comments.length})</h2>
            {comments.length === 0 ? (
              <p className="text-sm text-[var(--mute)]">Aucun commentaire direct enregistré.</p>
            ) : (
              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {comments.map((c, idx) => (
                  <div
                    key={`${c.p}-${c.client}-${idx}`}
                    className="rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-bold text-[var(--ink)]">
                        {c.client}{' '}
                        <button
                          type="button"
                          onClick={() => onViewProvider?.(c.p)}
                          className="text-[#4a2511] dark:text-[#e0b084] hover:underline cursor-pointer"
                        >
                          ({getProviderName(c.p)})
                        </button>
                      </p>
                      <p className="text-sm text-[var(--ink)]">{c.com}</p>
                    </div>
                    {onDeleteComment && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteComment(idx);
                          flashNotice('Commentaire supprimé.');
                        }}
                        title="Supprimer"
                        className="w-8 h-8 rounded-lg border border-[#dc2626]/40 text-[#dc2626] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#dc2626]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: Identité & Logos */}
      {tab === 'identite' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-lg font-bold">Aperçu du logo actuel</h2>
              <div className="px-4 py-2 rounded-xl bg-[var(--card-subtle)] border border-[var(--line)] text-2xl">
                <ProxiProWordmark />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold">
                Texte partie 1
                <input
                  type="text"
                  value={config.brandPart1 ?? 'Doubognon'}
                  onChange={(e) => setConfig({ brandPart1: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-semibold">
                Texte partie 2 (optionnel)
                <input
                  type="text"
                  value={config.brandPart2 ?? ''}
                  onChange={(e) => setConfig({ brandPart2: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-xs font-semibold">
                <span>Couleur partie 1</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.brandColor1 || '#4a2511'}
                    onChange={(e) => setConfig({ brandColor1: e.target.value })}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  {config.brandColor1 && (
                    <button
                      type="button"
                      onClick={() => setConfig({ brandColor1: undefined })}
                      className="text-[11px] underline text-[var(--mute)] cursor-pointer"
                    >
                      Auto
                    </button>
                  )}
                </div>
              </label>
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-xs font-semibold">
                <span>Couleur partie 2</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.brandColor2 || '#d4a000'}
                    onChange={(e) => setConfig({ brandColor2: e.target.value })}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                  />
                  {config.brandColor2 && (
                    <button
                      type="button"
                      onClick={() => setConfig({ brandColor2: undefined })}
                      className="text-[11px] underline text-[var(--mute)] cursor-pointer"
                    >
                      Auto
                    </button>
                  )}
                </div>
              </label>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--line)]">
              <p className="text-xs font-semibold">Importer un logo personnalisé (image)</p>
              <div className="flex flex-wrap items-center gap-2">
                <label className={btnSoftCls}>
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Choisir un fichier logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleImageUpload(
                        e.target.files?.[0] || null,
                        (url) => setConfig({ customLogoUrl: url }),
                        640,
                      )
                    }
                  />
                </label>
                {config.customLogoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfig({ customLogoUrl: undefined });
                      flashNotice('Logo texte rétabli.');
                    }}
                    className={btnSoftCls}
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Revenir au texte
                  </button>
                )}
              </div>
              <label className="block text-xs font-semibold">
                Ou coller l’URL d’un logo
                <input
                  type="url"
                  value={config.customLogoUrl?.startsWith('data:') ? '' : config.customLogoUrl || ''}
                  onChange={(e) =>
                    setConfig({ customLogoUrl: e.target.value.trim() || undefined })
                  }
                  placeholder="https://.../logo.png"
                  className={inputCls}
                />
              </label>
            </div>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Police d’écriture & couleurs globales</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(FONT_PRESET_STACKS) as FontPreset[]).map((preset) => {
                const active = (config.fontPreset || 'finary') === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setConfig({ fontPreset: preset });
                      flashNotice(`Police « ${preset} » appliquée.`);
                    }}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6b3e26] bg-[#6b3e26]/10 text-[var(--ink)] font-bold'
                        : 'border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] hover:border-[#6b3e26]/60'
                    }`}
                  >
                    <span className="text-xs block">{FONT_PRESET_STACKS[preset].label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                { key: 'primaryColor' as const, label: 'Principale', fallback: '#6b3e26' },
                { key: 'accentColor' as const, label: 'Accent / Or', fallback: '#ffd60a' },
                { key: 'pageBgColor' as const, label: 'Fond (clair)', fallback: '#ffffff' },
                { key: 'inkColor' as const, label: 'Texte (clair)', fallback: '#111111' },
              ].map((item) => (
                <div
                  key={item.key}
                  className="p-2.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] space-y-1.5"
                >
                  <p className="text-[11px] font-semibold">{item.label}</p>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="color"
                      value={config[item.key] || item.fallback}
                      onChange={(e) => setConfig({ [item.key]: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                    />
                    {config[item.key] && (
                      <button
                        type="button"
                        onClick={() => setConfig({ [item.key]: undefined })}
                        className="text-[10px] underline text-[var(--mute)] cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Textes & Pages */}
      {tab === 'textes' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Textes de la première page</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold">
                Titre principal
                <input
                  type="text"
                  value={config.welcomeTitle ?? ''}
                  onChange={(e) => setConfig({ welcomeTitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-semibold">
                Sous-titre
                <input
                  type="text"
                  value={config.welcomeSubtitle ?? ''}
                  onChange={(e) => setConfig({ welcomeSubtitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-semibold">
                Bouton particulier
                <input
                  type="text"
                  value={config.welcomeClientBtn ?? ''}
                  onChange={(e) => setConfig({ welcomeClientBtn: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-semibold">
                Bouton prestataire
                <input
                  type="text"
                  value={config.welcomeProviderBtn ?? ''}
                  onChange={(e) => setConfig({ welcomeProviderBtn: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Textes de l’accueil & slogans</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold">
                Titre accueil
                <input
                  type="text"
                  value={config.homeTitle ?? ''}
                  onChange={(e) => setConfig({ homeTitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-semibold">
                Pied de page
                <input
                  type="text"
                  value={config.footerText ?? ''}
                  onChange={(e) => setConfig({ footerText: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>
            <label className="block text-xs font-semibold">
              Texte indicatif de la barre de recherche
              <input
                type="text"
                value={config.homeSearchPlaceholder ?? ''}
                onChange={(e) => setConfig({ homeSearchPlaceholder: e.target.value })}
                className={inputCls}
              />
            </label>

            <div className="space-y-2 pt-2 border-t border-[var(--line)]">
              <p className="text-xs font-semibold">Slogans rotatifs</p>
              {activeSlogans.map((sl, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={sl}
                    onChange={(e) => {
                      const next = [...activeSlogans];
                      next[idx] = e.target.value;
                      setConfig({ homeSlogans: next });
                    }}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                  />
                  {activeSlogans.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfig({
                          homeSlogans: activeSlogans.filter((_, i) => i !== idx),
                        });
                      }}
                      aria-label="Supprimer le slogan"
                      className="w-9 h-9 rounded-xl border border-[var(--line)] hover:bg-[#dc2626]/10 text-[#dc2626] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSlogan}
                  onChange={(e) => setNewSlogan(e.target.value)}
                  placeholder="Nouveau slogan…"
                  className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSlogan.trim()) return;
                    setConfig({ homeSlogans: [...activeSlogans, newSlogan.trim()] });
                    setNewSlogan('');
                    flashNotice('Slogan ajouté.');
                  }}
                  className={btnSoftCls}
                >
                  <Plus className="w-4 h-4" /> Ajouter
                </button>
              </div>
            </div>
          </div>

          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-lg font-bold">
                Titres des sections de l’accueil
              </h2>
              <span className="text-xs text-[var(--mute)]">Mise à jour instantanée</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { key: 'featuredTitle', label: 'Section affiches', placeholder: 'À la une' },
                  { key: 'prosSectionTitle', label: 'Section Professionnels', placeholder: 'Professionnels' },
                  {
                    key: 'prosSectionSubtitle',
                    label: 'Sous-titre Professionnels',
                    placeholder: 'Contrats au mois et à l’année',
                  },
                  { key: 'providersSectionTitle', label: 'Section Prestataires', placeholder: 'Prestataires' },
                  {
                    key: 'providersSectionSubtitle',
                    label: 'Sous-titre Prestataires',
                    placeholder: 'Découvrez nos artisans disponibles par spécialité et réservez en quelques secondes.',
                  },
                  { key: 'reviewsSectionTitle', label: 'Section Avis', placeholder: 'Avis de nos clients' },
                  { key: 'videoSectionTitle', label: 'Section Vidéo (fond rouge)', placeholder: 'En vidéo' },
                  { key: 'honoredTitle', label: 'Section Pros d’honneur', placeholder: 'Nos pros d’honneur' },
                  {
                    key: 'trustHeading',
                    label: 'Section Confiance',
                    placeholder: 'Pourquoi nous faire confiance',
                  },
                ] as Array<{ key: keyof SiteConfig; label: string; placeholder: string }>
              ).map((field) => (
                <label key={field.key} className="space-y-1 text-xs font-semibold text-[var(--mute)]">
                  <span>{field.label}</span>
                  <input
                    type="text"
                    value={String(config[field.key] ?? '')}
                    onChange={(e) => setConfig({ [field.key]: e.target.value } as Partial<SiteConfig>)}
                    placeholder={field.placeholder}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm text-[var(--ink)] font-normal"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-lg font-bold">
                Blocs « À propos » ({(config.aboutItems?.length ? config.aboutItems : DEFAULT_ABOUT_ITEMS).length})
              </h2>
              {(!config.aboutItems || config.aboutItems.length === 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setConfig({ aboutItems: DEFAULT_ABOUT_ITEMS });
                    flashNotice('5 blocs À propos chargés pour modification.');
                  }}
                  className={btnSoftCls}
                >
                  Charger les 5 blocs par défaut
                </button>
              )}
            </div>
            <div className="space-y-3">
              {(config.aboutItems && config.aboutItems.length > 0
                ? config.aboutItems
                : DEFAULT_ABOUT_ITEMS
              ).map((item: AboutItem, idx: number, list: AboutItem[]) => (
                <div
                  key={item.id || idx}
                  className="p-3 rounded-2xl border border-[var(--line)] bg-[var(--card-subtle)] space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = list.map((entry, i) =>
                          i === idx ? { ...entry, title: e.target.value } : entry,
                        );
                        setConfig({ aboutItems: next });
                      }}
                      placeholder="Titre du bloc…"
                      className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = list.filter((_, i) => i !== idx);
                        setConfig({ aboutItems: next });
                        flashNotice('Bloc À propos supprimé.');
                      }}
                      className="w-9 h-9 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/30"
                      aria-label={`Supprimer ${item.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={item.body}
                    onChange={(e) => {
                      const next = list.map((entry, i) =>
                        i === idx ? { ...entry, body: e.target.value } : entry,
                      );
                      setConfig({ aboutItems: next });
                    }}
                    placeholder="Texte explicatif…"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[var(--line)] space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--mute)]">
                Ajouter un bloc « À propos »
              </p>
              <input
                type="text"
                value={newAboutTitle}
                onChange={(e) => setNewAboutTitle(e.target.value)}
                placeholder="Ex. 6. Nos engagements qualité"
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
              />
              <textarea
                rows={2}
                value={newAboutBody}
                onChange={(e) => setNewAboutBody(e.target.value)}
                placeholder="Description du bloc…"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newAboutTitle.trim() || !newAboutBody.trim()) return;
                  const base =
                    config.aboutItems && config.aboutItems.length > 0
                      ? config.aboutItems
                      : DEFAULT_ABOUT_ITEMS;
                  const nextItem: AboutItem = {
                    id: `about-${Date.now()}`,
                    title: newAboutTitle.trim(),
                    body: newAboutBody.trim(),
                  };
                  setConfig({ aboutItems: [...base, nextItem] });
                  setNewAboutTitle('');
                  setNewAboutBody('');
                  flashNotice('Bloc À propos ajouté.');
                }}
                className={btnPrimaryCls}
              >
                <Plus className="w-4 h-4" /> Ajouter le bloc
              </button>
            </div>
          </div>

          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-lg font-bold">Pages d’information (CRUD)</h2>
              <button
                type="button"
                onClick={() => {
                  onSavePageTexts(draftPages);
                  flashNotice('Toutes les pages ont été publiées.');
                }}
                className={btnPrimaryCls}
              >
                <Save className="w-4 h-4" />
                Enregistrer & publier
              </button>
            </div>

            <div className="space-y-3">
              {visiblePageKeys.map((key) => (
                <div
                  key={key}
                  className="rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{key}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setConfig({
                          deletedInfoPages: [...(config.deletedInfoPages || []), key],
                        });
                        flashNotice(`Page « ${key} » masquée.`);
                      }}
                      className="text-xs font-semibold text-[#dc2626] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Supprimer
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={draftPages[key] ?? INFO_PAGES[key] ?? ''}
                    onChange={(e) =>
                      setDraftPages((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs sm:text-sm"
                  />
                </div>
              ))}
            </div>

            {deletedPages.size > 0 && (
              <div className="pt-2 border-t border-[var(--line)] flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[var(--mute)]">Pages supprimées :</span>
                {Array.from(deletedPages).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() =>
                      setConfig({
                        deletedInfoPages: (config.deletedInfoPages || []).filter((x) => x !== k),
                      })
                    }
                    className="px-2.5 py-1 rounded-full bg-[var(--card-subtle)] border border-[var(--line)] hover:border-[#6b3e26] cursor-pointer"
                  >
                    Restaurer « {k} »
                  </button>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[var(--line)] space-y-2">
              <p className="text-xs font-semibold">Ajouter une nouvelle page</p>
              <input
                type="text"
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.target.value)}
                placeholder="Titre (ex. Partenaires, Tarifs…)"
                className={inputCls}
              />
              <textarea
                rows={2}
                value={newPageBody}
                onChange={(e) => setNewPageBody(e.target.value)}
                placeholder="Contenu de la nouvelle page…"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => {
                  const title = newPageTitle.trim();
                  if (!title) return;
                  const next = { ...draftPages, [title]: newPageBody.trim() };
                  setDraftPages(next);
                  onSavePageTexts(next);
                  setConfig({
                    deletedInfoPages: (config.deletedInfoPages || []).filter((x) => x !== title),
                  });
                  setNewPageTitle('');
                  setNewPageBody('');
                  flashNotice(`Page « ${title} » ajoutée et publiée.`);
                }}
                className={btnSoftCls}
              >
                <Plus className="w-4 h-4" /> Créer la page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Annonce & Médias */}
      {tab === 'medias' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Bannière sponsorisée (haut de page)</h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.promoEnabled !== false}
                  onChange={(e) => setConfig({ promoEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#6b3e26]"
                />
                Active
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-semibold">
                Titre
                <input
                  type="text"
                  value={config.promoTitle ?? ''}
                  onChange={(e) => setConfig({ promoTitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-semibold">
                Sous-titre
                <input
                  type="text"
                  value={config.promoSubtitle ?? ''}
                  onChange={(e) => setConfig({ promoSubtitle: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="block text-xs font-semibold">
                Texte du bouton
                <input
                  type="text"
                  value={config.promoCta ?? ''}
                  onChange={(e) => setConfig({ promoCta: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-xs font-semibold mt-4 sm:mt-0">
                <span>Couleur de fond</span>
                <input
                  type="color"
                  value={config.promoBg || '#23140c'}
                  onChange={(e) => setConfig({ promoBg: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--line)]">
              <label className={btnSoftCls}>
                <Upload className="w-4 h-4" />
                Image sponsorisée (optionnel)
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleImageUpload(
                      e.target.files?.[0] || null,
                      (url) => setConfig({ promoImageUrl: url }),
                      960,
                    )
                  }
                />
              </label>
              {config.promoImageUrl && (
                <button
                  type="button"
                  onClick={() => setConfig({ promoImageUrl: undefined })}
                  className={btnSoftCls}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Retirer l’image
                </button>
              )}
            </div>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Image de fond (première page)</h2>
            <div className="flex flex-wrap items-center gap-3">
              {config.welcomeBackdropUrl && (
                <img
                  src={config.welcomeBackdropUrl}
                  alt="Aperçu fond d’accueil"
                  className="w-24 h-16 rounded-xl object-cover border border-[var(--line)]"
                />
              )}
              <label className={btnSoftCls}>
                <Upload className="w-4 h-4" />
                Changer l’image d’accueil
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleImageUpload(
                      e.target.files?.[0] || null,
                      (url) => setConfig({ welcomeBackdropUrl: url }),
                      1280,
                    )
                  }
                />
              </label>
              {config.welcomeBackdropUrl && (
                <button
                  type="button"
                  onClick={() => setConfig({ welcomeBackdropUrl: undefined })}
                  className={btnSoftCls}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Image par défaut
                </button>
              )}
            </div>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#6b3e26] dark:text-[#ffd60a]" />
              Photos galerie / équipe
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {photos.map((src, i) => (
                <div key={i} className="relative rounded-xl overflow-hidden border border-[var(--line)]">
                  <img src={src} alt={`Photo ${i + 1}`} className="w-full h-24 object-cover" />
                  <button
                    type="button"
                    onClick={() => onUpdatePhotos(photos.filter((_, idx) => idx !== i))}
                    aria-label="Supprimer cette photo"
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <label className={btnSoftCls}>
              <Plus className="w-4 h-4" />
              Ajouter une photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) =>
                  handleImageUpload(
                    e.target.files?.[0] || null,
                    (url) => onUpdatePhotos([...photos, url]),
                    960,
                  )
                }
              />
            </label>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Film className="w-5 h-5 text-[#6b3e26] dark:text-[#ffd60a]" />
              Vidéo de présentation (« Comment ça se passe »)
            </h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={videoDraft}
                onChange={(e) => setVideoDraft(e.target.value)}
                placeholder="https://.../video.mp4"
                className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  onChangeFilmUrl(videoDraft.trim());
                  flashNotice('Vidéo mise à jour.');
                }}
                className={btnPrimaryCls}
              >
                Appliquer
              </button>
              {filmUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setVideoDraft('');
                    onChangeFilmUrl('');
                    flashNotice('Vidéo retirée (animation restaurée).');
                  }}
                  className={btnSoftCls}
                >
                  Retirer
                </button>
              )}
            </div>
          </div>

          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Film className="w-5 h-5 text-[#b91c1c] dark:text-[#ffd60a]" />
                Catalogue des vidéos (Section rouge « En vidéo »)
              </h2>
              <span className="text-xs text-[var(--mute)]">
                {(config.videos || []).length} vidéo(s) personnalisée(s)
              </span>
            </div>
            <p className="text-xs text-[var(--mute)]">
              Ajoutez ici vos propres vidéos (lien YouTube ou URL directe MP4). Si la liste est vide, les vidéos de démonstration s’affichent automatiquement.
            </p>

            {(config.videos || []).length > 0 && (
              <div className="space-y-3">
                {(config.videos || []).map((vid: VideoItem, idx: number) => (
                  <div
                    key={vid.id || idx}
                    className="p-3 rounded-2xl border border-[var(--line)] bg-[var(--card-subtle)] space-y-2.5"
                  >
                    <div className="flex items-start gap-3">
                      {vid.thumb ? (
                        <img
                          src={vid.thumb}
                          alt={vid.title}
                          className="w-24 aspect-video rounded-xl object-cover border border-[var(--line)] shrink-0"
                        />
                      ) : (
                        <div className="w-24 aspect-video rounded-xl bg-[#b91c1c]/15 text-[#b91c1c] flex items-center justify-center shrink-0">
                          <Film className="w-5 h-5" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={vid.title}
                          onChange={(e) => {
                            const next = (config.videos || []).map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item,
                            );
                            setConfig({ videos: next });
                          }}
                          placeholder="Titre de la vidéo"
                          className="sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm font-semibold"
                        />
                        <input
                          type="text"
                          value={vid.duration}
                          onChange={(e) => {
                            const next = (config.videos || []).map((item, i) =>
                              i === idx ? { ...item, duration: e.target.value } : item,
                            );
                            setConfig({ videos: next });
                          }}
                          placeholder="02:30"
                          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm"
                        />
                        <input
                          type="text"
                          value={vid.trade}
                          onChange={(e) => {
                            const next = (config.videos || []).map((item, i) =>
                              i === idx ? { ...item, trade: e.target.value } : item,
                            );
                            setConfig({ videos: next });
                          }}
                          placeholder="Métier / catégorie"
                          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm"
                        />
                        <input
                          type="text"
                          value={vid.videoUrl || vid.youtubeId || ''}
                          onChange={(e) => {
                            const raw = e.target.value.trim();
                            const yt = extractYouTubeId(raw);
                            const next = (config.videos || []).map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    youtubeId: yt || '',
                                    videoUrl: yt ? '' : raw,
                                  }
                                : item,
                            );
                            setConfig({ videos: next });
                          }}
                          placeholder="Lien YouTube ou MP4…"
                          className="sm:col-span-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = (config.videos || []).filter((_, i) => i !== idx);
                          setConfig({ videos: next });
                          flashNotice('Vidéo supprimée.');
                        }}
                        className="w-9 h-9 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/30"
                        aria-label={`Supprimer ${vid.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-[var(--line)] space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--mute)]">
                Ajouter une vidéo
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newVideoTitle}
                  onChange={(e) => setNewVideoTitle(e.target.value)}
                  placeholder="Titre (ex. Réparation électrique)"
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
                <input
                  type="text"
                  value={newVideoTrade}
                  onChange={(e) => setNewVideoTrade(e.target.value)}
                  list="admin-video-trades"
                  placeholder="Métier / catégorie"
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
                <datalist id="admin-video-trades">
                  {CORE_TRADES.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
                <input
                  type="text"
                  value={newVideoSource}
                  onChange={(e) => setNewVideoSource(e.target.value)}
                  placeholder="Lien YouTube, ID YouTube ou URL .mp4"
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
                <input
                  type="text"
                  value={newVideoDuration}
                  onChange={(e) => setNewVideoDuration(e.target.value)}
                  placeholder="Durée (ex. 02:45)"
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className={btnSoftCls + ' cursor-pointer'}>
                  <Upload className="w-4 h-4" />
                  <span>{newVideoThumb ? 'Changer la miniature' : 'Miniature (optionnel)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleImageUpload(
                        e.target.files?.[0] || null,
                        (url) => setNewVideoThumb(url),
                        960,
                      )
                    }
                  />
                </label>
                {newVideoThumb && (
                  <img
                    src={newVideoThumb}
                    alt="Aperçu miniature"
                    className="h-9 w-16 rounded-lg object-cover border border-[var(--line)]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (!newVideoTitle.trim() || !newVideoSource.trim()) return;
                    const raw = newVideoSource.trim();
                    const yt = extractYouTubeId(raw);
                    const nextVideo: VideoItem = {
                      id: `vid-${Date.now()}`,
                      title: newVideoTitle.trim(),
                      trade: newVideoTrade.trim() || 'Service',
                      duration: newVideoDuration.trim() || '02:00',
                      youtubeId: yt || '',
                      videoUrl: yt ? '' : raw,
                      thumb: newVideoThumb || '',
                    };
                    setConfig({ videos: [...(config.videos || []), nextVideo] });
                    setNewVideoTitle('');
                    setNewVideoSource('');
                    setNewVideoDuration('02:30');
                    setNewVideoThumb('');
                    flashNotice('Vidéo ajoutée à la section « En vidéo ».');
                  }}
                  className={btnPrimaryCls}
                >
                  <Plus className="w-4 h-4" /> Ajouter la vidéo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Animation & Icônes */}
      {tab === 'animation' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Animation d’accueil (véhicule & métiers)</h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.animationEnabled !== false}
                  onChange={(e) => setConfig({ animationEnabled: e.target.checked })}
                  className="w-4 h-4 accent-[#6b3e26]"
                />
                Activée
              </label>
            </div>

            <label className="block text-xs font-semibold">
              Durée par scénario : {config.animationDurationSec || 9} secondes
              <input
                type="range"
                min={4}
                max={16}
                step={1}
                value={config.animationDurationSec || 9}
                onChange={(e) =>
                  setConfig({ animationDurationSec: Number(e.target.value) })
                }
                className="w-full mt-2 accent-[#6b3e26]"
              />
            </label>

            <div className="space-y-2 pt-2 border-t border-[var(--line)]">
              <p className="text-xs font-semibold">Scénarios ({activeScenarios.length})</p>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {activeScenarios.map((sc, idx) => (
                  <div
                    key={`${sc.key}-${idx}`}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_auto_140px_auto] gap-2 items-center p-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)]"
                  >
                    <input
                      type="text"
                      value={sc.label}
                      onChange={(e) => {
                        const next = [...activeScenarios];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setConfig({ homeScenarios: next });
                      }}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[var(--line)] bg-[var(--card)] text-xs font-bold"
                    />
                    <input
                      type="color"
                      value={sc.color}
                      onChange={(e) => {
                        const next = [...activeScenarios];
                        next[idx] = { ...next[idx], color: e.target.value };
                        setConfig({ homeScenarios: next });
                      }}
                      className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <select
                      value={sc.propType || 'macon'}
                      onChange={(e) => {
                        const next = [...activeScenarios];
                        next[idx] = {
                          ...next[idx],
                          propType: e.target.value as NonNullable<HomeScenarioConfig['propType']>,
                        };
                        setConfig({ homeScenarios: next });
                      }}
                      className="min-h-[36px] px-2 rounded-lg border border-[var(--line)] bg-[var(--card)] text-xs"
                    >
                      {PROP_TYPES.map((pt) => (
                        <option key={pt.value} value={pt.value}>
                          {pt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={activeScenarios.length <= 1}
                      onClick={() =>
                        setConfig({
                          homeScenarios: activeScenarios.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Supprimer le scénario"
                      className="w-8 h-8 rounded-lg hover:bg-[#dc2626]/10 text-[#dc2626] disabled:opacity-30 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_140px_auto] gap-2 items-center pt-2 border-t border-[var(--line)]">
                <input
                  type="text"
                  value={newScenarioLabel}
                  onChange={(e) => setNewScenarioLabel(e.target.value)}
                  placeholder="Nouveau métier (ex. SOUDEUR)"
                  className="min-h-[38px] px-3 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-xs"
                />
                <input
                  type="color"
                  value={newScenarioColor}
                  onChange={(e) => setNewScenarioColor(e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
                <select
                  value={newScenarioProp}
                  onChange={(e) =>
                    setNewScenarioProp(e.target.value as NonNullable<HomeScenarioConfig['propType']>)
                  }
                  className="min-h-[38px] px-2 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-xs"
                >
                  {PROP_TYPES.map((pt) => (
                    <option key={pt.value} value={pt.value}>
                      {pt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const label = newScenarioLabel.trim().toUpperCase();
                    if (!label) return;
                    setConfig({
                      homeScenarios: [
                        ...activeScenarios,
                        {
                          key: `${Date.now()}`,
                          label,
                          color: newScenarioColor,
                          propType: newScenarioProp,
                        },
                      ],
                    });
                    setNewScenarioLabel('');
                    flashNotice(`Scénario « ${label} » ajouté.`);
                  }}
                  className={btnPrimaryCls}
                >
                  <Plus className="w-4 h-4" /> Ajouter
                </button>
              </div>
            </div>
          </div>

          <div className={cardCls}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Icônes & couleurs des métiers</h2>
              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-[var(--mute)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={tradeFilter}
                  onChange={(e) => setTradeFilter(e.target.value)}
                  placeholder="Filtrer un métier…"
                  className="w-full min-h-[36px] pl-8 pr-3 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
              {filteredTrades.map((trade) => {
                const isHidden = hiddenTradeSet.has(trade);
                const customIcon = config.tradeIcons?.[trade];
                return (
                  <div
                    key={trade}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] ${
                      isHidden ? 'opacity-55' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-md shrink-0 border border-black/15"
                        style={{ backgroundColor: config.tradeColors?.[trade] || TRADE_COLORS[trade] || '#6b3e26' }}
                        aria-hidden="true"
                      />
                      <span
                        className="text-xs font-extrabold truncate"
                        style={{ color: config.tradeColors?.[trade] || TRADE_COLORS[trade] || '#6b3e26' }}
                      >
                        {trade}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="color"
                        value={config.tradeColors?.[trade] || TRADE_COLORS[trade] || '#6b3e26'}
                        onChange={(e) =>
                          setConfig({
                            tradeColors: {
                              ...(config.tradeColors || {}),
                              [trade]: e.target.value,
                            },
                          })
                        }
                        aria-label={`Couleur ${trade}`}
                        className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <label
                        title="Importer une icône personnalisée"
                        className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--card)] hover:border-[#6b3e26] flex items-center justify-center cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            handleImageUpload(
                              e.target.files?.[0] || null,
                              (url) =>
                                setConfig({
                                  tradeIcons: { ...(config.tradeIcons || {}), [trade]: url },
                                }),
                              256,
                            )
                          }
                        />
                      </label>
                      {customIcon && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = { ...(config.tradeIcons || {}) };
                            delete next[trade];
                            setConfig({ tradeIcons: next });
                          }}
                          title="Réinitialiser l’icône"
                          className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const list = config.hiddenTrades || [];
                          setConfig({
                            hiddenTrades: isHidden
                              ? list.filter((t) => t !== trade)
                              : [...list, trade],
                          });
                        }}
                        title={isHidden ? 'Afficher' : 'Masquer'}
                        className="w-8 h-8 rounded-lg border border-[var(--line)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                      >
                        {isHidden ? (
                          <Eye className="w-3.5 h-3.5 text-[#16a34a]" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-[var(--mute)]" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Prestataires */}
      {tab === 'prestataires' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[var(--mute)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={providerSearch}
                  onChange={(e) => setProviderSearch(e.target.value)}
                  placeholder="Rechercher un prestataire…"
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAddPro((v) => !v)}
                className={btnPrimaryCls}
              >
                <Plus className="w-4 h-4" />
                {showAddPro ? 'Fermer' : 'Ajouter un prestataire'}
              </button>
            </div>

            {showAddPro && (
              <form
                onSubmit={handleSaveNewProvider}
                className="rounded-2xl border border-[#6b3e26]/35 bg-[var(--card-subtle)] p-4 space-y-3"
              >
                <h3 className="font-display font-bold text-sm">Nouveau prestataire</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    placeholder="Nom complet"
                    value={newProDraft.nom}
                    onChange={(e) => setNewProDraft((d) => ({ ...d, nom: e.target.value }))}
                    className={inputCls}
                  />
                  <select
                    value={newProDraft.m}
                    onChange={(e) => setNewProDraft((d) => ({ ...d, m: e.target.value }))}
                    className={inputCls}
                  >
                    {CORE_TRADES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Tarif (FCFA)"
                    value={newProDraft.prix}
                    onChange={(e) => setNewProDraft((d) => ({ ...d, prix: e.target.value }))}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Quartier"
                    value={newProDraft.q}
                    onChange={(e) => setNewProDraft((d) => ({ ...d, q: e.target.value }))}
                    className={inputCls}
                  />
                  <input
                    type="tel"
                    placeholder="Téléphone"
                    value={newProDraft.tel}
                    onChange={(e) => setNewProDraft((d) => ({ ...d, tel: e.target.value }))}
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="WhatsApp (sans +)"
                    value={newProDraft.wa}
                    onChange={(e) => setNewProDraft((d) => ({ ...d, wa: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Présentation / bio…"
                  value={newProDraft.bio}
                  onChange={(e) => setNewProDraft((d) => ({ ...d, bio: e.target.value }))}
                  className={inputCls}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className={btnSoftCls}>
                    <Upload className="w-3.5 h-3.5" /> Photo de profil
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        handleImageUpload(
                          e.target.files?.[0] || null,
                          (url) => setNewProDraft((d) => ({ ...d, img: url })),
                          480,
                        )
                      }
                    />
                  </label>
                  <button type="submit" className={btnPrimaryCls}>
                    Enregistrer & publier
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredProviders.map((p) => {
                const isCustom = (config.customProviders || []).some((cp) => cp.id === p.id);
                const isHidden = hiddenProviderSet.has(p.id);
                const isEditing = editingProviderId === p.id;
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] p-3 space-y-2.5 ${
                      isHidden ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {p.img ? (
                          <img
                            src={p.img}
                            alt={p.nom}
                            className="w-10 h-10 rounded-full object-cover object-top shrink-0"
                          />
                        ) : (
                          <span className="w-10 h-10 rounded-full bg-[#4a2511] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                            {p.nom.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate">
                            {p.nom} {isCustom && <span className="text-[10px] text-[#0a8f46]">· Ajouté</span>}
                          </p>
                          <p className="text-xs text-[var(--mute)] truncate">
                            {p.m} · {p.q} · {p.prix} FCFA
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingProviderId(null);
                            } else {
                              setEditingProviderId(p.id);
                              setEditDraft({
                                nom: p.nom,
                                m: p.m,
                                prix: p.prix,
                                q: p.q,
                                tel: p.tel,
                                wa: p.wa,
                                bio: p.bio,
                                img: p.img,
                              });
                            }
                          }}
                          className={btnSoftCls}
                        >
                          {isEditing ? 'Fermer' : 'Modifier'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleHideProvider(p.id)}
                          title={isHidden ? 'Restaurer' : 'Masquer'}
                          className="w-9 h-9 rounded-xl border border-[var(--line)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                        >
                          {isHidden ? (
                            <Eye className="w-4 h-4 text-[#16a34a]" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-[var(--mute)]" />
                          )}
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomProvider(p.id)}
                            aria-label="Supprimer ce prestataire"
                            className="w-9 h-9 rounded-xl border border-[var(--line)] bg-[var(--card)] text-[#dc2626] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[var(--line)]">
                        <input
                          type="text"
                          value={editDraft.nom ?? ''}
                          onChange={(e) => setEditDraft((d) => ({ ...d, nom: e.target.value }))}
                          placeholder="Nom"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={editDraft.m ?? ''}
                          onChange={(e) => setEditDraft((d) => ({ ...d, m: e.target.value }))}
                          placeholder="Métier"
                          className={inputCls}
                        />
                        <input
                          type="number"
                          value={editDraft.prix ?? 0}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, prix: Number(e.target.value) || 0 }))
                          }
                          placeholder="Prix"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={editDraft.q ?? ''}
                          onChange={(e) => setEditDraft((d) => ({ ...d, q: e.target.value }))}
                          placeholder="Quartier"
                          className={inputCls}
                        />
                        <input
                          type="tel"
                          value={editDraft.tel ?? ''}
                          onChange={(e) => setEditDraft((d) => ({ ...d, tel: e.target.value }))}
                          placeholder="Téléphone"
                          className={inputCls}
                        />
                        <input
                          type="text"
                          value={editDraft.wa ?? ''}
                          onChange={(e) => setEditDraft((d) => ({ ...d, wa: e.target.value }))}
                          placeholder="WhatsApp"
                          className={inputCls}
                        />
                        <textarea
                          rows={2}
                          value={editDraft.bio ?? ''}
                          onChange={(e) => setEditDraft((d) => ({ ...d, bio: e.target.value }))}
                          placeholder="Bio"
                          className={`${inputCls} sm:col-span-2`}
                        />
                        <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
                          <label className={btnSoftCls}>
                            <Upload className="w-3.5 h-3.5" /> Photo
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) =>
                                handleImageUpload(
                                  e.target.files?.[0] || null,
                                  (url) => setEditDraft((d) => ({ ...d, img: url })),
                                  480,
                                )
                              }
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleSaveEditProvider(p)}
                            className={btnPrimaryCls}
                          >
                            <Save className="w-3.5 h-3.5" /> Enregistrer
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Sécurité & Liens */}
      {tab === 'securite' && (
        <div className="space-y-4">
          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Visibilité & mot de passe</h2>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-sm font-medium cursor-pointer">
              <span>Masquer le lien « Administration » dans le menu</span>
              <input
                type="checkbox"
                checked={hideAdminLink}
                onChange={onToggleHideAdminLink}
                className="w-4 h-4 accent-[#6b3e26]"
              />
            </label>

            <form onSubmit={handleChangePassword} className="space-y-3 pt-2 border-t border-[var(--line)]">
              <p className="text-xs font-semibold">Changer le mot de passe administrateur</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="Nouveau mot de passe"
                  className={inputCls}
                />
                <input
                  type="password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  placeholder="Confirmer le mot de passe"
                  className={inputCls}
                />
              </div>
              {pwdMsg && <p className="text-xs font-semibold text-[var(--blue)]">{pwdMsg}</p>}
              <button type="submit" className={btnSoftCls}>
                <Lock className="w-3.5 h-3.5" /> Mettre à jour le mot de passe
              </button>
            </form>
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Sauvegarde & réinitialisation</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleExportJson} className={btnPrimaryCls}>
                <Download className="w-4 h-4" /> Exporter JSON
              </button>
              <label className={btnSoftCls}>
                <Upload className="w-4 h-4" /> Importer JSON
                <input
                  type="file"
                  accept="application/json"
                  className="sr-only"
                  onChange={(e) => handleImportJson(e.target.files?.[0] || null)}
                />
              </label>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[#dc2626]/40 text-[#dc2626] hover:bg-[#dc2626]/10 text-xs sm:text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> Tout réinitialiser
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-[#dc2626]/50 bg-[#dc2626]/10 px-3 py-1.5">
                  <span className="text-xs font-semibold text-[#dc2626]">Confirmer ?</span>
                  <button
                    type="button"
                    onClick={() => {
                      resetConfig();
                      setConfirmReset(false);
                      flashNotice('Paramètres remis par défaut.');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#dc2626] text-white text-xs font-bold cursor-pointer"
                  >
                    Oui
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 rounded-lg bg-[var(--card)] text-[var(--ink)] text-xs font-semibold cursor-pointer"
                  >
                    Non
                  </button>
                </div>
              )}
            </div>
            {importError && <p className="text-xs font-semibold text-[#dc2626]">{importError}</p>}
          </div>

          <div className={cardCls}>
            <h2 className="font-display text-lg font-bold">Connecter GitHub, Supabase & Vercel</h2>
            <div className="space-y-3 text-sm text-[var(--mute)] leading-relaxed">
              <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] space-y-1.5">
                <p className="font-bold text-[var(--ink)]">1. GitHub (code source)</p>
                <p className="text-xs">
                  Utilisez le bouton <strong>GitHub</strong> affiché dans le chat pour synchroniser automatiquement votre projet vers un dépôt GitHub.
                </p>
                <a
                  href="https://github.com/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6b3e26] dark:text-[#ffd60a] hover:underline"
                >
                  Ouvrir GitHub <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] space-y-1.5">
                <p className="font-bold text-[var(--ink)]">2. Vercel (mise en ligne)</p>
                <p className="text-xs">
                  Une fois synchronisé sur GitHub, importez le dépôt dans Vercel (preset <strong>Vite</strong>, commande build <code>npm run build</code>, dossier <code>dist</code>).
                </p>
                <a
                  href="https://vercel.com/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6b3e26] dark:text-[#ffd60a] hover:underline"
                >
                  Ouvrir Vercel <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] space-y-1.5">
                <p className="font-bold text-[var(--ink)]">3. Supabase (base de données & comptes cloud)</p>
                <p className="text-xs">
                  Créez un projet Supabase, puis ajoutez vos variables publiques <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> dans Vercel pour partager vos modifications en temps réel entre tous les utilisateurs.
                </p>
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6b3e26] dark:text-[#ffd60a] hover:underline"
                >
                  Ouvrir Supabase <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
