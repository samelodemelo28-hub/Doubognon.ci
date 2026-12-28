import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  ChevronRight,
  Crown,
  Eye,
  Grid3x3,
  Home,
  Info,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  MoreVertical,
  Pencil,
  Shield,
  Star,
  Sun,
  Trash2,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  GlassWorkerIcon,
} from './components/Glass3DIcons';
import { ChatAttachmentPayload, ChatThreadModal } from './components/ChatThreadModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallUI';
import { QuickCommentsModal } from './components/QuickCommentsModal';
import { ProfileFormValues, ProxiProWordmark, ReviewList } from './components/SharedUI';
import { hashPassword } from './lib/security';
import { auth, logOutFirebase } from './lib/firebase';
import {
  deleteCloudAccount,
  fetchCloudMessages,
  fetchCloudStateSnapshot,
  sendCloudMessage,
  syncProviderProfileToCloud,
  syncStateSnapshotToCloud,
  syncUserProfileToCloud,
} from './lib/cloudSync';
import {
  FONT_PRESET_STACKS,
  SiteConfigProvider,
} from './context/SiteConfigContext';
import { BASE_REVIEWS, getBaseWorksForProvider } from './data/proxiData';
import { useProxiStore, useProxiTheme } from './hooks/useProxiStore';
import { useUserLocation } from './hooks/useUserLocation';
import {
  ChatThreadSettings,
  ClientTab,
  HistoryEntry,
  ProviderTab,
  UserRole,
  ViewName,
} from './types/proxi';
import {
  ClientSignupWizard,
  LoginView,
  ProviderSignupView,
  RolePickerView,
} from './views/AuthViews';
import { CategoriesDirectoryView } from './views/CategoriesDirectoryView';
import { ClientDashboardView } from './views/ClientDashboardView';
import { EmployeesView } from './views/EmployeesView';
import { HomeView } from './views/HomeView';
import { HonoredProsView } from './views/HonoredProsView';
import { ProviderDashboardView } from './views/ProviderDashboardView';
import { ProviderDetailView } from './views/ProviderDetailView';
import { ProvidersSearchView } from './views/ProvidersSearchView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { InfoPageView, TrustDetailView } from './views/UtilityViews';
import { TradeCategoryView } from './views/TradeCategoryView';
import { WelcomeView } from './views/WelcomeView';

export default function App() {
  const { dark, toggleDark } = useProxiTheme();
  const {
    state,
    updateState,
    role,
    providers,
    allProvidersUnfiltered,
    getProvider,
    categories,
    infoPageKeys,
    allPublications,
    getReviewsForProvider,
    getAllReviews,
    getRatingSummary,
    getStarCount,
    getPageText,
    ensureTradeCategory,
    refuseOrder,
    toggleLikeProvider,
  } = useProxiStore();

  const { cityLabel: userCity, distanceDeltaMeters } = useUserLocation(Boolean(state.gps));

  const [vue, setVue] = useState<ViewName>(() =>
    window.location.hash === '#admin' ? 'admin' : 'start',
  );
  const [arg, setArg] = useState<string | number>(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [radius, setRadius] = useState<number>(1e9);
  const [selectedMapId, setSelectedMapId] = useState<number | null>(null);

  const [signupStep, setSignupStep] = useState(0);
  const [signupDraft, setSignupDraft] = useState<{
    nom: string;
    tel: string;
    q: string;
    idType?: string;
    cni?: string;
    idPhoto?: string;
    email: string;
    mdp: string;
    rememberDevice: boolean;
  }>({
    nom: '',
    tel: '',
    q: '',
    idType: 'CNI',
    cni: '',
    idPhoto: '',
    email: '',
    mdp: '',
    rememberDevice: false,
  });
  const [loginRole, setLoginRole] = useState<UserRole>('c');
  const [clientTab, setClientTab] = useState<ClientTab>('Aperçu');
  const [providerTab, setProviderTab] = useState<ProviderTab>('Stats');
  const [filmUrl, setFilmUrl] = useState('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pageMenuOpen, setPageMenuOpen] = useState(false);
  const [confirmDeleteFromMenu, setConfirmDeleteFromMenu] = useState(false);
  const [commentModalId, setCommentModalId] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    setHeaderHidden(false);
    setPageMenuOpen(false);
    setConfirmDeleteFromMenu(false);
    lastScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
  }, [vue]);

  const stateRef = useRef(state);
  stateRef.current = state;
  const syncSignature = `${state.actif ? 1 : 0}|${state.u?.role || ''}|${state.u?.nom || ''}|${state.u?.tel || ''}|${state.u?.q || ''}|${state.u?.idType || ''}|${(state.fav || []).join(',')}|${(state.likes || []).join(',')}|${state.o.map((o) => `${o.id}:${o.e}:${o.note || ''}`).join(',')}|${state.pro?.nom || ''}:${state.pro?.prix || 0}`;

  useEffect(() => {
    if (!state.actif || !auth.currentUser) return;
    const timerId = window.setTimeout(() => {
      syncStateSnapshotToCloud(stateRef.current).catch(() => undefined);
    }, 1500);
    return () => window.clearTimeout(timerId);
  }, [state.actif, syncSignature]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      const delta = y - lastScrollYRef.current;
      if (y <= 6) {
        setHeaderHidden(false);
      } else if (delta > 2 && y > 10) {
        setHeaderHidden(true);
      } else if (delta < -2) {
        setHeaderHidden(false);
      }
      lastScrollYRef.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [vue]);

  useEffect(() => {
    const root = document.documentElement.style;
    const sc = state.siteConfig;
    const fontStack =
      FONT_PRESET_STACKS[sc?.fontPreset || 'finary']?.stack || FONT_PRESET_STACKS.finary.stack;
    root.setProperty('--font-body', fontStack);
    root.setProperty('--font-display', fontStack);

    if (sc?.primaryColor) {
      root.setProperty('--blue', sc.primaryColor);
      root.setProperty('--brown', sc.primaryColor);
      root.setProperty('--sun', sc.primaryColor);
      root.setProperty('--sky-green', sc.primaryColor);
    } else {
      root.removeProperty('--blue');
      root.removeProperty('--brown');
      root.removeProperty('--sun');
      root.removeProperty('--sky-green');
    }

    if (sc?.accentColor) {
      root.setProperty('--gold', sc.accentColor);
    } else {
      root.removeProperty('--gold');
    }

    if (!dark && sc?.pageBgColor) {
      root.setProperty('--bg', sc.pageBgColor);
    } else {
      root.removeProperty('--bg');
    }

    if (!dark && sc?.inkColor) {
      root.setProperty('--ink', sc.inkColor);
    } else {
      root.removeProperty('--ink');
    }
  }, [state.siteConfig, dark]);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const navigate = useCallback(
    (nextVue: ViewName, nextArg: string | number = 0, pushHistory = true) => {
      let effectiveVue: ViewName = nextVue;
      if (nextVue === 'dash' && (role !== 'p' || !state.pro)) {
        setLoginRole('p');
        effectiveVue = 'conn';
      } else if (nextVue === 'profil' && (role !== 'c' || !state.u)) {
        setLoginRole('c');
        effectiveVue = 'conn';
      } else if (!role && (nextVue === 'cmds' || nextVue === 'chat')) {
        setLoginRole('c');
        effectiveVue = 'conn';
      }
      if (pushHistory && (effectiveVue !== vue || nextArg !== arg)) {
        const currentScroll = typeof window !== 'undefined' ? window.scrollY : 0;
        setHistory((prev) => [...prev, { vue, arg, scrollY: currentScroll }]);
      }
      setVue(effectiveVue);
      setArg(effectiveVue === 'conn' ? 0 : nextArg);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [vue, arg, role, state.pro, state.u],
  );

  useEffect(() => {
    if (vue === 'dash' && (role !== 'p' || !state.pro)) {
      setLoginRole('p');
      setVue('conn');
      setArg(0);
    } else if (vue === 'profil' && (role !== 'c' || !state.u)) {
      setLoginRole('c');
      setVue('conn');
      setArg(0);
    }
  }, [vue, role, state.pro, state.u]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        navigate('admin', 0, true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [navigate]);

  const handleBack = () => {
    if (vue === 'regc' && signupStep > 0) {
      setSignupStep((s) => s - 1);
      return;
    }
    if (vue === 'dash' || vue === 'profil') {
      navigate('home', 0, false);
      return;
    }
    if (vue === 'home') {
      setHistory([]);
      setVue('start');
      setArg(0);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const prev = history[history.length - 1];
    if (prev) {
      const targetY = prev.scrollY ?? 0;
      setHistory((h) => h.slice(0, -1));
      setVue(prev.vue);
      setArg(prev.arg);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        });
      });
    } else {
      setVue('start');
      setArg(0);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleSelectRole = (targetRole: UserRole) => {
    setLoginRole(targetRole);
    setSignupStep(0);
    setSignupDraft({
      nom: '',
      tel: '',
      q: '',
      email: '',
      mdp: '',
      rememberDevice: false,
    });
    const existing = state.u?.role === targetRole ? state.u : state.compte?.[targetRole];
    if (existing && (targetRole === 'c' || state.pro)) {
      // Strict role-specific login: never auto-reconnect without phone/Gmail + password
      updateState((prev) => ({ ...prev, actif: false }));
      navigate('conn', 0, true);
    } else {
      updateState((prev) => ({ ...prev, actif: false }));
      navigate(targetRole === 'p' ? 'regp' : 'regc', 0, true);
    }
  };

  const handleCompleteClientSignup = async () => {
    const { hash: mdpHash, salt: mdpSalt } = await hashPassword(signupDraft.mdp.trim());
    const newUser = {
      role: 'c' as const,
      nom: signupDraft.nom.trim(),
      tel: signupDraft.tel.trim(),
      q: signupDraft.q.trim(),
      idType: signupDraft.idType || 'CNI',
      cni: (signupDraft.cni || '').trim() || undefined,
      idPhoto: signupDraft.idPhoto || undefined,
      email: signupDraft.email.trim(),
      mdpHash,
      mdpSalt,
      rememberDevice: signupDraft.rememberDevice,
    };
    updateState((prev) => ({
      ...prev,
      u: newUser,
      compte: { ...prev.compte, c: newUser },
      actif: true,
    }));
    setSignupDraft({
      nom: '',
      tel: '',
      q: '',
      idType: 'CNI',
      cni: '',
      idPhoto: '',
      email: '',
      mdp: '',
      rememberDevice: false,
    });
    setSignupStep(0);
    setClientTab('Aperçu');
    setHistory([{ vue: 'start', arg: 0 }]);
    setVue('profil');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCreateProviderAccount = async (
    values: ProfileFormValues & { email?: string; rememberDevice?: boolean },
    imgUrl?: string,
    coverImgUrl?: string,
    posterImgUrl?: string,
    extra?: {
      idPhoto?: string;
      cvUrl?: string;
      cvName?: string;
      cvMime?: string;
      subscriptionMethod?: 'Wave' | 'Orange Money' | 'MTN MoMo';
      subscriptionPhone?: string;
      subscriptionRef?: string;
    },
  ) => {
    const { hash: mdpHash, salt: mdpSalt } = await hashPassword((values.mdp || '').trim());
    updateState((prev) => {
      const { normalized, nextCats } = ensureTradeCategory(values.m || '', prev.cats || []);
      const newPro = {
        id: 99,
        d: 300,
        nom: values.nom.trim(),
        tel: values.tel.trim(),
        q: values.q.trim(),
        idType: values.idType || 'CNI',
        cni: (values.cni || '').trim(),
        idPhoto: extra?.idPhoto,
        cvUrl: extra?.cvUrl,
        cvName: extra?.cvName,
        cvMime: extra?.cvMime,
        wa: (values.wa || '').trim(),
        m: normalized,
        ans: Number(values.ans || 0),
        prix: Number(values.prix || 0),
        sv: (values.sv || '').trim(),
        bio: (values.bio || '').trim(),
        img: imgUrl,
        coverImg: coverImgUrl || posterImgUrl,
        posterImg: posterImgUrl,
        vu: Date.now(),
        boosted: true,
        subscriptionActive: true,
        subscriptionPrice: 2000,
        subscriptionMethod: extra?.subscriptionMethod || 'Wave',
        subscriptionPhone: extra?.subscriptionPhone || '',
        subscriptionRef: extra?.subscriptionRef || '',
        subscriptionExpiresAt: Date.now() + 30 * 86_400_000,
      };
      const newUser = {
        role: 'p' as const,
        nom: newPro.nom,
        tel: newPro.tel,
        q: newPro.q,
        idType: newPro.idType,
        cni: newPro.cni || undefined,
        idPhoto: newPro.idPhoto,
        email: (values.email || '').trim(),
        mdpHash,
        mdpSalt,
        rememberDevice: values.rememberDevice !== false,
      };
      return {
        ...prev,
        pro: newPro,
        u: newUser,
        compte: { ...prev.compte, p: newUser },
        cats: nextCats,
        o: prev.o.filter((o) => o.p !== 99),
        actif: true,
      };
    });
    setProviderTab('Stats');
    setHistory([{ vue: 'start', arg: 0 }]);
    setVue('dash');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleUpdateClientProfile = (
    values: ProfileFormValues,
    imgUrl?: string | null,
    idPhotoUrl?: string | null,
  ) => {
    updateState((prev) => {
      if (!prev.u) return prev;
      const updated = {
        ...prev.u,
        nom: values.nom.trim(),
        tel: values.tel.trim(),
        q: values.q.trim(),
        idType: values.idType ?? prev.u.idType,
        cni: values.cni !== undefined ? values.cni.trim() || undefined : prev.u.cni,
        idPhoto: idPhotoUrl === null ? undefined : (idPhotoUrl ?? prev.u.idPhoto),
        img: imgUrl === null ? undefined : (imgUrl ?? prev.u.img),
      };
      return {
        ...prev,
        u: updated,
        compte: { ...prev.compte, c: updated },
      };
    });
  };

  const handleUpdateProviderProfile = (
    values: ProfileFormValues,
    imgUrl?: string,
    coverImgUrl?: string,
    posterImgUrl?: string,
  ) => {
    updateState((prev) => {
      if (!prev.pro) return prev;
      const { normalized, nextCats } = ensureTradeCategory(values.m || '', prev.cats || []);
      const updatedPro = {
        ...prev.pro,
        nom: values.nom.trim(),
        tel: values.tel.trim(),
        q: values.q.trim(),
        idType: values.idType ?? prev.pro.idType ?? 'CNI',
        cni: (values.cni || '').trim(),
        wa: (values.wa || '').trim(),
        m: normalized,
        ans: Number(values.ans || 0),
        prix: Number(values.prix || 0),
        sv: (values.sv || '').trim(),
        bio: (values.bio || '').trim(),
        img: imgUrl ?? prev.pro.img,
        coverImg: coverImgUrl ?? prev.pro.coverImg,
        posterImg: posterImgUrl ?? prev.pro.posterImg,
      };
      const existingAuth = prev.compte?.p ?? prev.u;
      const updatedUser = {
        role: 'p' as const,
        nom: updatedPro.nom,
        tel: updatedPro.tel,
        q: updatedPro.q,
        idType: updatedPro.idType,
        cni: updatedPro.cni || undefined,
        idPhoto: updatedPro.idPhoto,
        email: existingAuth?.email,
        mdpHash: existingAuth?.mdpHash,
        mdpSalt: existingAuth?.mdpSalt,
        mdp: existingAuth?.mdpHash ? undefined : existingAuth?.mdp,
        rememberDevice: existingAuth?.rememberDevice,
      };
      return {
        ...prev,
        pro: updatedPro,
        u: updatedUser,
        compte: { ...prev.compte, p: updatedUser },
        cats: nextCats,
      };
    });
  };

  const handleLogout = useCallback(() => {
    setLoginRole(role === 'p' ? 'p' : 'c');
    logOutFirebase().catch(() => undefined);
    updateState((prev) => ({ ...prev, actif: false }));
    setHistory([]);
    setVue('conn');
    setArg(0);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [updateState, role]);

  const handleDeleteClientAccount = () => {
    deleteCloudAccount().catch(() => undefined);
    logOutFirebase().catch(() => undefined);
    updateState((prev) => ({
      ...prev,
      u: null,
      actif: false,
      compte: { ...prev.compte, c: undefined },
      o: prev.o.filter((o) => !o.mine),
      fav: [],
    }));
    setClientTab('Aperçu');
    setHistory([]);
    setVue('start');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleDeleteProviderAccount = () => {
    updateState((prev) => ({
      ...prev,
      pro: null,
      actif: false,
      compte: { ...prev.compte, p: undefined },
    }));
    setProviderTab('Stats');
    setHistory([]);
    setVue('start');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    const minutes = state.autoLogoutMin || 0;
    if (!role || minutes <= 0) return;

    const timeoutMs = minutes * 60_000;
    let timerId = window.setTimeout(handleLogout, timeoutMs);

    const resetTimer = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(handleLogout, timeoutMs);
    };

    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'scroll',
      'touchstart',
    ];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));

    return () => {
      window.clearTimeout(timerId);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [role, state.autoLogoutMin, handleLogout]);

  const handleToggleFilter = (cat: string) => {
    setSelectedFilters((prev) => {
      const next = prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat];
      setSearchQuery(next.join(', '));
      return next;
    });
  };

  const handleClearFilters = () => {
    setSelectedFilters([]);
    setSearchQuery('');
  };

  const handleOrder = (providerId: number) => {
    if (role !== 'c' || !state.u) {
      navigate('regc', 0, true);
      return;
    }
    updateState((prev) => ({
      ...prev,
      o: [
        ...prev.o,
        { id: Date.now(), p: providerId, e: 0, mine: true, client: prev.u!.nom },
      ],
    }));
    navigate('cmds', 0, true);
  };

  const handleAdvanceOrder = (orderId: number) => {
    updateState((prev) => ({
      ...prev,
      o: prev.o.map((o) => (o.id === orderId ? { ...o, e: o.e + 1 } : o)),
    }));
  };

  const handleCompleteOrderWithProof = (
    orderId: number,
    proof: { img: string; lieu: string; title: string },
  ) => {
    const now = Date.now();
    const dateLabel = new Date(now).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    updateState((prev) => {
      const targetOrder = prev.o.find((o) => o.id === orderId);
      const providerId = targetOrder?.p ?? prev.pro?.id ?? 99;
      return {
        ...prev,
        o: prev.o.map((o) =>
          o.id === orderId
            ? {
                ...o,
                e: 4,
                proofImg: proof.img,
                proofPlace: proof.lieu,
                completedAt: now,
              }
            : o,
        ),
        works: [
          {
            id: now,
            p: providerId,
            title: proof.title,
            lieu: proof.lieu,
            img: proof.img,
            date: dateLabel,
            orderId,
          },
          ...(prev.works || []),
        ],
      };
    });
  };

  const handleCancelOrder = (orderId: number) => {
    updateState((prev) => ({
      ...prev,
      o: prev.o.map((o) => (o.id === orderId ? { ...o, e: -2 } : o)),
    }));
  };

  const handleRateOrder = (orderId: number, note: number, com: string) => {
    updateState((prev) => ({
      ...prev,
      o: prev.o.map((o) => (o.id === orderId ? { ...o, note, com } : o)),
    }));
  };

  const handleSendChatMessage = (
    providerId: number,
    text: string,
    attachment?: ChatAttachmentPayload,
  ) => {
    const clean = text.trim();
    if (!clean && !attachment?.mediaUrl) return;
    const sender: 'c' | 'p' = role === 'p' ? 'p' : 'c';
    const senderName =
      sender === 'p'
        ? state.pro?.nom || getProvider(providerId)?.nom || 'Prestataire'
        : state.u?.nom || 'Vous';
    const senderAvatar =
      sender === 'p'
        ? state.pro?.img || state.u?.img || undefined
        : state.u?.img || undefined;
    const now = Date.now();
    const localId = `${now}-${Math.random().toString(36).slice(2, 7)}`;
    updateState((prev) => ({
      ...prev,
      chatReadAt: {
        ...(prev.chatReadAt || {}),
        [providerId]: now,
      },
      messages: [
        ...(prev.messages || []),
        {
          id: localId,
          providerId,
          sender,
          senderName,
          senderAvatar,
          text: clean,
          createdAt: now,
          kind: attachment?.kind || 'text',
          mediaUrl: attachment?.mediaUrl,
          fileName: attachment?.fileName,
          fileSize: attachment?.fileSize,
          fileMime: attachment?.fileMime,
          durationSec: attachment?.durationSec,
        },
      ],
    }));

    const cloudBody =
      clean ||
      (attachment?.kind === 'audio'
        ? 'Message vocal'
        : attachment?.kind === 'image'
          ? 'Photo partagée'
          : attachment?.kind === 'video'
            ? 'Vidéo partagée'
            : attachment?.fileName || 'Fichier partagé');

    if (auth.currentUser) {
      sendCloudMessage({
        threadProviderId: providerId,
        senderRole: sender,
        senderName,
        senderAvatar,
        kind: attachment?.kind || 'text',
        body: cloudBody,
        fileName: attachment?.fileName,
        fileMime: attachment?.fileMime,
        fileSize: attachment?.fileSize,
        durationSec: attachment?.durationSec,
      })
        .then((saved) => {
          if (!saved) return;
          updateState((prev) => ({
            ...prev,
            messages: (prev.messages || []).map((m) =>
              m.id === localId
                ? {
                    ...m,
                    id: saved.id,
                    senderAvatar: m.senderAvatar || saved.senderAvatar,
                  }
                : m,
            ),
          }));
        })
        .catch(() => undefined);
    }
  };

  const handleClearChatMessages = (providerId: number) => {
    updateState((prev) => ({
      ...prev,
      messages: (prev.messages || []).filter((m) => m.providerId !== providerId),
    }));
  };

  const handleUpdateChatSettings = (
    providerId: number,
    patch: Partial<ChatThreadSettings>,
  ) => {
    updateState((prev) => ({
      ...prev,
      chatSettings: {
        ...(prev.chatSettings || {}),
        [providerId]: {
          ...((prev.chatSettings || {})[providerId] || {}),
          ...patch,
        },
      },
    }));
  };

  const showBottomBar =
    Boolean(role) &&
    !['start', 'inscr', 'conn', 'regc', 'regp', 'admin', 'chat'].includes(vue);

  const selectedProvider = vue === 'voir' ? getProvider(arg) : undefined;
  const latestComments = [
    ...(state.com || []).slice().reverse(),
    ...BASE_REVIEWS,
  ].slice(0, 3);

  const likedIds = state.likes || [];
  const favIds = state.fav || [];
  const unfinishedTxCount =
    role === 'p' && state.pro
      ? state.o.filter((o) => o.p === state.pro!.id && o.e >= 0 && o.e < 4).length
      : state.o.filter(
          (o) =>
            o.mine &&
            ((o.e >= 0 && o.e < 4) || (o.e === 4 && typeof o.note !== 'number')),
        ).length;
  const getCommentCount = useCallback(
    (providerId: number) =>
      getReviewsForProvider(providerId).length +
      (state.com || []).filter((c) => c.p === providerId).length,
    [getReviewsForProvider, state.com],
  );
  const commentModalProvider =
    commentModalId !== null ? getProvider(commentModalId) : undefined;
  const chatPageProvider = vue === 'chat' ? getProvider(arg) : undefined;
  const chatPageMsgCount = chatPageProvider
    ? (state.messages || []).filter((m) => m.providerId === chatPageProvider.id).length
    : 0;
  useEffect(() => {
    if (vue !== 'chat' || !chatPageProvider) return;
    const pid = chatPageProvider.id;
    updateState((prev) => {
      const latestMsg = (prev.messages || [])
        .filter((m) => m.providerId === pid)
        .reduce((max, m) => Math.max(max, m.createdAt), 0);
      const prevRead = (prev.chatReadAt || {})[pid] || 0;
      const target = Math.max(Date.now(), latestMsg);
      if (prevRead >= latestMsg && prevRead > 0 && latestMsg > 0) return prev;
      if (prevRead > 0 && latestMsg === 0) return prev;
      return {
        ...prev,
        chatReadAt: {
          ...(prev.chatReadAt || {}),
          [pid]: target,
        },
      };
    });
  }, [vue, chatPageProvider, chatPageMsgCount, updateState]);

  const chatPollProviderId = vue === 'chat' && chatPageProvider ? chatPageProvider.id : undefined;
  useEffect(() => {
    if (!state.actif || !['chat', 'dash', 'profil'].includes(vue)) return;
    let cancelled = false;

    const pullMessages = async () => {
      if (!auth.currentUser) return;
      const remote = await fetchCloudMessages(chatPollProviderId);
      if (cancelled || !remote || remote.length === 0) return;

      updateState((prev) => {
        const existing = prev.messages || [];
        const existingById = new Set(existing.map((m) => m.id));
        const added: typeof existing = [];
        let changed = false;

        for (const r of remote) {
          if (existingById.has(r.id)) continue;
          const dupIdx = existing.findIndex(
            (m) =>
              !m.id.startsWith('db-') &&
              m.providerId === r.providerId &&
              m.sender === r.sender &&
              m.text === r.text &&
              Math.abs(m.createdAt - r.createdAt) < 15_000,
          );
          if (dupIdx >= 0) continue;
          added.push(r);
          changed = true;
        }

        if (!changed) return prev;
        const merged = [...existing, ...added].sort((a, b) => a.createdAt - b.createdAt);
        return { ...prev, messages: merged };
      });
    };

    pullMessages().catch(() => undefined);
    const intervalId = window.setInterval(() => {
      pullMessages().catch(() => undefined);
    }, 4000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [state.actif, vue, chatPollProviderId, updateState]);

  const chatPageOrder = chatPageProvider
    ? state.o
        .slice()
        .reverse()
        .find((o) => o.p === chatPageProvider.id && o.e >= 0) ||
      state.o
        .slice()
        .reverse()
        .find((o) => o.p === chatPageProvider.id)
    : undefined;
  const closeMenuAndGo = (nextVue: ViewName, nextArg: string | number = 0) => {
    setMenuOpen(false);
    navigate(nextVue, nextArg, true);
  };

  const isDashboardView = vue === 'dash' || vue === 'profil';
  const hideTopHeader = vue !== 'home';

  const handleGoogleLogin = async (
    targetRole: UserRole,
    profile: { email: string; displayName: string; photoURL?: string },
  ) => {
    const cloudSnapshot = await fetchCloudStateSnapshot();
    const existingCandidate = state.compte?.[targetRole];
    const isSameAccount =
      existingCandidate &&
      (!existingCandidate.email ||
        !profile.email ||
        existingCandidate.email.toLowerCase() === profile.email.toLowerCase());
    const existingAcc = isSameAccount ? existingCandidate : undefined;
    const mergedAcc = {
      role: targetRole,
      nom: existingAcc?.nom || profile.displayName,
      tel: existingAcc?.tel || '',
      q: existingAcc?.q || '',
      idType: existingAcc?.idType || 'CNI',
      cni: existingAcc?.cni,
      idPhoto: existingAcc?.idPhoto,
      email: profile.email || existingAcc?.email,
      img: profile.photoURL || existingAcc?.img,
      mdpHash: existingAcc?.mdpHash,
      mdpSalt: existingAcc?.mdpSalt,
      rememberDevice: true,
    };
    updateState((prev) => ({
      ...prev,
      ...(cloudSnapshot?.fav ? { fav: cloudSnapshot.fav } : {}),
      ...(cloudSnapshot?.likes ? { likes: cloudSnapshot.likes } : {}),
      ...(cloudSnapshot?.o?.length && !prev.o.length ? { o: cloudSnapshot.o } : {}),
      u: mergedAcc,
      compte: { ...prev.compte, [targetRole]: mergedAcc },
      actif: true,
    }));
    syncUserProfileToCloud(mergedAcc).catch(() => undefined);
    if (targetRole === 'p' && state.pro) {
      syncProviderProfileToCloud(state.pro).catch(() => undefined);
    }
    setHistory([{ vue: 'start', arg: 0 }]);
    if (targetRole === 'p') {
      setProviderTab('Stats');
      setVue(state.pro ? 'dash' : 'regp');
    } else {
      setClientTab('Aperçu');
      setVue('profil');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (vue === 'start') {
    return (
      <SiteConfigProvider
        config={state.siteConfig}
        onChange={(next) => updateState((prev) => ({ ...prev, siteConfig: next }))}
      >
        <WelcomeView
          infoPageKeys={infoPageKeys}
          onSelectRole={handleSelectRole}
          onOpenSignup={() => navigate('inscr', 0, true)}
          onOpenLogin={() => {
            setLoginRole('c');
            navigate('conn', 0, true);
          }}
          onGoogleLogin={handleGoogleLogin}
          onBrowseGuest={() => navigate('home', 0, true)}
          onOpenInfoPage={(key) => navigate('page', key, true)}
        />
      </SiteConfigProvider>
    );
  }

  return (
    <SiteConfigProvider
      config={state.siteConfig}
      onChange={(next) => updateState((prev) => ({ ...prev, siteConfig: next }))}
    >
      <div className="min-h-screen overflow-x-clip text-[var(--ink)]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <OfflineIndicator />
      {/* Finary-inspired floating rounded glass pill header hiding immediately on scroll down */}
      {!hideTopHeader && (
        <header
          className={`sticky top-0 z-30 pt-[max(0px,env(safe-area-inset-top))] transition-all duration-250 ease-out ${
            headerHidden
              ? '-translate-y-[120%] opacity-0 pointer-events-none'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <div
            className={`mx-2 sm:mx-4 mt-2 max-w-6xl lg:mx-auto rounded-2xl bg-[#f1f2f4]/90 dark:bg-[#161618]/90 backdrop-blur-xl border border-[#4a2511]/12 dark:border-white/12 px-4 sm:px-6 h-14 sm:h-[60px] flex items-center justify-between gap-4 transition-shadow duration-300 ${
              scrolled
                ? 'shadow-[0_12px_32px_-12px_rgba(31,27,24,0.28)]'
                : 'shadow-[0_6px_22px_-12px_rgba(31,27,24,0.16)]'
            }`}
          >
            {/* Left: Bold unbordered Doubognon wordmark in brown */}
            <button
              type="button"
              onClick={() => navigate('home', 0, true)}
              aria-label="Doubognon — Accueil"
              className="bg-transparent leading-none hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap text-2xl sm:text-[26px] tracking-tight"
            >
              <ProxiProWordmark />
            </button>

            {/* Desktop centered navigation links */}
            <nav
              aria-label="Navigation principale"
              className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#4a2511] dark:text-[#fbf2e9]"
            >
              <button
                type="button"
                onClick={() => navigate('home', 0, true)}
                className={`hover:text-[#4a2511] dark:hover:text-[#ffd60a] transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-1 ${
                  vue === 'home'
                    ? 'border-b-2 border-[#4a2511] dark:border-[#ffd60a] font-bold'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                Prestataires
              </button>
              <button
                type="button"
                onClick={() => navigate('employes', 0, true)}
                className="hover:text-[#4a2511] dark:hover:text-[#ffd60a] transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-1 opacity-75 hover:opacity-100"
              >
                Professionnels
              </button>
              <button
                type="button"
                onClick={() => navigate('avis', 0, true)}
                className="hover:text-[#4a2511] dark:hover:text-[#ffd60a] transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-1 opacity-75 hover:opacity-100"
              >
                Avis
              </button>
            </nav>

            {/* Right: Frosted transparent moon/sun toggle + clean 3-bar hamburger menu */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleDark}
                aria-label={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
                className="w-10 h-10 rounded-full bg-white/55 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/15 dark:border-white/20 text-[#4a2511] dark:text-[#ffd60a] flex items-center justify-center hover:bg-white/80 dark:hover:bg-white/20 transition-colors cursor-pointer shrink-0"
              >
                {dark ? (
                  <Sun className="w-4.5 h-4.5" strokeWidth={2.1} />
                ) : (
                  <Moon className="w-4.5 h-4.5" strokeWidth={2.1} />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Ouvrir le menu"
                aria-expanded={menuOpen}
                className="w-10 h-10 bg-transparent hover:bg-[#4a2511]/8 dark:hover:bg-white/10 rounded-xl text-[#4a2511] dark:text-[#fbf2e9] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Menu className="w-6 h-6 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main
        className={`max-w-6xl mx-auto px-4 sm:px-6 ${hideTopHeader ? 'pt-2' : 'pt-3'} ${
          showBottomBar ? 'pb-24 md:pb-10' : 'pb-10'
        }`}
      >
        {(vue === 'cmds' ||
          vue === 'employes' ||
          vue === 'metier' ||
          vue === 'profil' ||
          vue === 'dash') && (
          <div className="mb-3 pt-1 flex items-center justify-between gap-3 relative">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111111] dark:text-white tracking-tight text-left leading-tight">
              {vue === 'cmds'
                ? 'Prestataire'
                : vue === 'employes' || vue === 'metier'
                ? 'Professionnel'
                : 'Profil'}
            </h1>
            <div className="flex items-center gap-2 shrink-0 relative">
              {(vue === 'profil' || vue === 'dash') && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="shrink-0 min-h-[36px] px-3.5 rounded-full border border-[#d1d5db] dark:border-[#45474e] bg-white/85 dark:bg-[#232428] hover:bg-[#f3f4f6] dark:hover:bg-[#323338] text-[#111111] dark:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Retour
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteFromMenu(false);
                  setPageMenuOpen((prev) => !prev);
                }}
                aria-label="Options de la page"
                aria-expanded={pageMenuOpen}
                className="w-9 h-9 rounded-full bg-transparent hover:bg-[#4a2511]/10 dark:hover:bg-white/10 text-[#4a2511] dark:text-[#e0b084] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <MoreVertical className="w-5 h-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
              </button>

              {pageMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Fermer le menu"
                    onClick={() => {
                      setPageMenuOpen(false);
                      setConfirmDeleteFromMenu(false);
                    }}
                    className="fixed inset-0 z-40 cursor-default"
                  />
                  <div
                    role="menu"
                    aria-label="Actions contextuelles"
                    className="absolute right-0 top-11 z-50 w-64 rounded-2xl bg-white dark:bg-[#23150e] border border-[#e4d8cd] dark:border-[#5c3b27] shadow-2xl py-2 text-sm text-[#111111] dark:text-[#fbf2e9]"
                  >
                    {/* Context: Page Prestataire */}
                    {vue === 'cmds' && (
                      <>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate('employes', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <Briefcase className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                          <span>Voir les Professionnels</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate('categories', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <Grid3x3 className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                          <span>Tous les métiers</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate('avis', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <Star className="w-4 h-4 text-[#d4a000] shrink-0" aria-hidden="true" />
                          <span>Avis des clients</span>
                        </button>
                        <div className="my-1 border-t border-[#e4d8cd] dark:border-[#5c3b27]" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate(role ? (role === 'p' ? 'dash' : 'profil') : 'conn', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <User className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                          <span>{role ? 'Mon profil' : 'Se connecter'}</span>
                        </button>
                      </>
                    )}

                    {/* Context: Page Professionnel / Métier */}
                    {(vue === 'employes' || vue === 'metier') && (
                      <>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate('cmds', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <Briefcase className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                          <span>Voir les Prestataires</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate('honneur', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <Crown className="w-4 h-4 text-[#d4a000] shrink-0" aria-hidden="true" />
                          <span>Nos pros d’honneur</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate('categories', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <Grid3x3 className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                          <span>Tous les métiers</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate('avis', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <Star className="w-4 h-4 text-[#d4a000] shrink-0" aria-hidden="true" />
                          <span>Avis des clients</span>
                        </button>
                        <div className="my-1 border-t border-[#e4d8cd] dark:border-[#5c3b27]" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            navigate(role ? (role === 'p' ? 'dash' : 'profil') : 'conn', 0, true);
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          <User className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                          <span>{role ? 'Mon profil' : 'Se connecter'}</span>
                        </button>
                      </>
                    )}

                    {/* Context: Page Profil (Client ou Prestataire) */}
                    {(vue === 'profil' || vue === 'dash') && (
                      <>
                        {confirmDeleteFromMenu ? (
                          <div className="px-4 py-3 space-y-2.5">
                            <p className="text-xs font-bold text-red-600 dark:text-red-400 leading-snug">
                              Voulez-vous vraiment supprimer votre compte ? Cette action est définitive.
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFromMenu(false)}
                                className="flex-1 min-h-[36px] rounded-xl border border-[#e4d8cd] dark:border-[#5c3b27] text-xs font-semibold cursor-pointer"
                              >
                                Annuler
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPageMenuOpen(false);
                                  setConfirmDeleteFromMenu(false);
                                  if (vue === 'dash' || role === 'p') {
                                    handleDeleteProviderAccount();
                                  } else {
                                    handleDeleteClientAccount();
                                  }
                                }}
                                className="flex-1 min-h-[36px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                              >
                                Supprimer
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setPageMenuOpen(false);
                                if (vue === 'dash' || role === 'p') {
                                  setProviderTab('Mes services');
                                } else {
                                  setClientTab('Profil');
                                }
                              }}
                              className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                              <span>Modifier mon compte</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setPageMenuOpen(false);
                                if (vue === 'dash' || role === 'p') {
                                  setProviderTab('Discussions');
                                } else {
                                  setClientTab('Discussions');
                                }
                              }}
                              className="w-full px-4 py-2.5 text-left font-semibold flex items-center justify-between gap-2 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                            >
                              <span className="flex items-center gap-3">
                                <MessageCircle className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                                <span>Discussions</span>
                              </span>
                              {unfinishedTxCount > 0 && (
                                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#dc2626] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                                  {unfinishedTxCount}
                                </span>
                              )}
                            </button>
                            {vue === 'dash' && state.pro && (
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setPageMenuOpen(false);
                                  navigate('voir', state.pro!.id, true);
                                }}
                                className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                              >
                                <Eye className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                                <span>Voir ma fiche publique</span>
                              </button>
                            )}
                            <div className="my-1 border-t border-[#e4d8cd] dark:border-[#5c3b27]" />
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setPageMenuOpen(false);
                                handleLogout();
                              }}
                              className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                            >
                              <LogOut className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" aria-hidden="true" />
                              <span>Se déconnecter</span>
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => setConfirmDeleteFromMenu(true)}
                              className="w-full px-4 py-2.5 text-left font-semibold text-red-600 dark:text-red-400 flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-950/35 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Supprimer mon compte</span>
                            </button>
                          </>
                        )}
                      </>
                    )}

                    {/* Common theme switch at bottom (hidden during delete confirmation) */}
                    {!confirmDeleteFromMenu && (
                      <>
                        <div className="my-1 border-t border-[#e4d8cd] dark:border-[#5c3b27]" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setPageMenuOpen(false);
                            toggleDark();
                          }}
                          className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] cursor-pointer"
                        >
                          {dark ? (
                            <Sun className="w-4 h-4 text-[#ffd60a] shrink-0" aria-hidden="true" />
                          ) : (
                            <Moon className="w-4 h-4 text-[#4a2511] shrink-0" aria-hidden="true" />
                          )}
                          <span>{dark ? 'Mode clair' : 'Mode sombre'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {vue === 'home' && (
          <HomeView
            providers={providers}
            categories={categories}
            role={role}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedFilters={selectedFilters}
            onToggleFilter={handleToggleFilter}
            onClearFilters={handleClearFilters}
            radius={radius}
            onRadiusChange={setRadius}
            selectedMapId={selectedMapId}
            onSelectMapId={setSelectedMapId}
            getRatingLabel={(id) => getRatingSummary(id).label}
            getStarCount={getStarCount}
            userCity={userCity}
            distanceDeltaMeters={distanceDeltaMeters}
            getProviderName={(id) => getProvider(id)?.nom || ''}
            getProviderTrade={(id) => getProvider(id)?.m || ''}
            onViewProvider={(id) => navigate('voir', id, true)}
            onOpenTrade={(trade) => navigate('metier', trade, true)}
            onOpenAllCategories={() => navigate('categories', 0, true)}
            onOpenEmployees={() => navigate('employes', 0, true)}
            onOpenProviders={() => navigate('cmds', 0, true)}
            onOpenHonored={() => navigate('honneur', 0, true)}
            onOpenReviews={() => navigate('avis', 0, true)}
            onOpenTrust={(idx) => navigate('pourquoi', idx, true)}
            allReviews={getAllReviews()}
            latestComments={latestComments}
            filmUrl={filmUrl}
            likedIds={likedIds}
            onToggleLike={toggleLikeProvider}
            getCommentCount={getCommentCount}
            onOpenComments={(id) => setCommentModalId(id)}
            onOpenChat={(id) => navigate('chat', id, true)}
            works={state.works || []}
          />
        )}

        {vue === 'honneur' && (
          <HonoredProsView
            providers={providers}
            getStarCount={getStarCount}
            getRatingLabel={(id) => getRatingSummary(id).label}
            userCity={userCity}
            distanceDeltaMeters={distanceDeltaMeters}
            onViewProvider={(id) => navigate('voir', id, true)}
            onOpenTrade={(trade) => navigate('metier', trade, true)}
            onBack={handleBack}
          />
        )}

        {vue === 'employes' && (
          <EmployeesView
            providers={providers}
            categories={categories}
            getRatingLabel={(id) => getRatingSummary(id).label}
            getStarCount={getStarCount}
            userCity={userCity}
            distanceDeltaMeters={distanceDeltaMeters}
            onViewProvider={(id) => navigate('voir', id, true)}
            likedIds={likedIds}
            onToggleLike={toggleLikeProvider}
            getCommentCount={getCommentCount}
            onOpenComments={(id) => setCommentModalId(id)}
            onOpenChat={(id) => navigate('chat', id, true)}
            onBack={handleBack}
          />
        )}

        {vue === 'categories' && (
          <CategoriesDirectoryView
            categories={categories}
            providers={providers}
            onSelectTrade={(trade) => navigate('metier', trade, true)}
            onBack={handleBack}
          />
        )}

        {vue === 'metier' && (
          <TradeCategoryView
            trade={String(arg)}
            providers={providers}
            allCategories={categories}
            getRatingLabel={(id) => getRatingSummary(id).label}
            getStarCount={getStarCount}
            userCity={userCity}
            distanceDeltaMeters={distanceDeltaMeters}
            onViewProvider={(id) => navigate('voir', id, true)}
            onSelectTrade={(trade) => navigate('metier', trade, true)}
            onGoHome={handleBack}
            likedIds={likedIds}
            onToggleLike={toggleLikeProvider}
            getCommentCount={getCommentCount}
            onOpenComments={(id) => setCommentModalId(id)}
            onOpenChat={(id) => navigate('chat', id, true)}
          />
        )}

        {vue === 'avis' && (
          <div className="space-y-5 pb-8">
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6b3e26] dark:text-[#ffd60a] hover:underline underline-offset-4 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                Retour
              </button>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#d4a000] dark:text-[#ffd60a]">
                Avis des clients
              </h1>
              <p className="text-sm font-semibold text-[#b45309] dark:text-[#ffd60a]/85 mt-1 tabular-nums">
                {getAllReviews().length} avis publiés
              </p>
            </div>
            <ReviewList
              reviews={getAllReviews()}
              getProviderName={(id) => getProvider(id)?.nom || ''}
              onSelectProvider={(id) => navigate('voir', id, true)}
            />
          </div>
        )}

        {vue === 'regc' && (
          <ClientSignupWizard
            step={signupStep}
            draft={signupDraft}
            gpsActive={Boolean(state.gps)}
            onActivateGps={() => updateState((prev) => ({ ...prev, gps: true }))}
            onStepChange={setSignupStep}
            onDraftChange={(patch) => setSignupDraft((prev) => ({ ...prev, ...patch }))}
            onComplete={handleCompleteClientSignup}
            onSkip={() => navigate('home', 0, true)}
            onClose={handleBack}
          />
        )}

        {vue === 'regp' && (
          <ProviderSignupView
            categories={categories}
            gpsActive={Boolean(state.gps)}
            onActivateGps={() => updateState((prev) => ({ ...prev, gps: true }))}
            onCreate={handleCreateProviderAccount}
            onClose={handleBack}
          />
        )}

        {vue === 'inscr' && (
          <RolePickerView
            onSelectRole={(targetRole) => {
              setLoginRole(targetRole);
              if (targetRole === 'c') setSignupStep(0);
              navigate(targetRole === 'p' ? 'regp' : 'regc', 0, true);
            }}
            onClose={handleBack}
          />
        )}

        {vue === 'conn' && (
          <LoginView
            accounts={state.compte || {}}
            requiredRole={loginRole}
            onSwitchRole={setLoginRole}
            onLoginSuccess={async (acc, enteredPassword, rememberDevice) => {
              let mdpHash = acc.mdpHash;
              let mdpSalt = acc.mdpSalt;
              if ((!mdpHash || !mdpSalt) && enteredPassword) {
                const derived = await hashPassword(enteredPassword);
                mdpHash = derived.hash;
                mdpSalt = derived.salt;
              }
              const lockedAcc = {
                ...acc,
                mdp: undefined,
                mdpHash,
                mdpSalt,
                rememberDevice: rememberDevice ?? acc.rememberDevice,
              };
              updateState((prev) => ({
                ...prev,
                u: lockedAcc,
                compte: { ...prev.compte, [lockedAcc.role]: lockedAcc },
                actif: true,
              }));
              setHistory([{ vue: 'start', arg: 0 }]);
              if (lockedAcc.role === 'p') {
                setProviderTab('Stats');
                setVue('dash');
              } else {
                setClientTab('Aperçu');
                setVue('profil');
              }
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onGoogleLogin={handleGoogleLogin}
            onGoSignup={(targetRole) => {
              if (targetRole === 'c') setSignupStep(0);
              navigate(targetRole === 'p' ? 'regp' : 'regc', 0, true);
            }}
            onClose={() => {
              setHistory([]);
              setVue('start');
              setArg(0);
            }}
          />
        )}

        {vue === 'voir' && selectedProvider && (
          <ProviderDetailView
            provider={selectedProvider}
            ratingLabel={getRatingSummary(selectedProvider.id).label}
            reviews={getReviewsForProvider(selectedProvider.id)}
            comments={(state.com || []).filter((c) => c.p === selectedProvider.id)}
            publications={allPublications.filter((p) => p.p === selectedProvider.id)}
            pubComments={state.pc || []}
            works={[
              ...(state.works || []).filter((w) => w.p === selectedProvider.id),
              ...getBaseWorksForProvider(selectedProvider),
            ]}
            role={role}
            isFollowed={(state.fav || []).includes(selectedProvider.id)}
            mode={state.mode || 'pied'}
            gpsActive={Boolean(state.gps)}
            onModeChange={(mode) => updateState((prev) => ({ ...prev, mode }))}
            onToggleGps={() => updateState((prev) => ({ ...prev, gps: !prev.gps }))}
            onToggleFollow={(id) =>
              updateState((prev) => {
                const favs = prev.fav || [];
                return {
                  ...prev,
                  fav: favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id],
                };
              })
            }
            onAddComment={(p, com) =>
              updateState((prev) => ({
                ...prev,
                com: [...(prev.com || []), { p, client: prev.u?.nom || 'Client', com }],
              }))
            }
            onAddPubComment={(pubId, com) =>
              updateState((prev) => ({
                ...prev,
                pc: [
                  ...(prev.pc || []),
                  { id: Date.now(), pub: pubId, client: prev.u?.nom || 'Client', com },
                ],
              }))
            }
            onReplyPubComment={(commentId, rep) =>
              updateState((prev) => ({
                ...prev,
                pc: (prev.pc || []).map((c) => (c.id === commentId ? { ...c, rep } : c)),
              }))
            }
            onOrder={handleOrder}
            liked={likedIds.includes(selectedProvider.id)}
            likeCount={likedIds.includes(selectedProvider.id) ? 1 : 0}
            followCount={favIds.includes(selectedProvider.id) ? 1 : 0}
            commentCount={getCommentCount(selectedProvider.id)}
            onToggleLike={toggleLikeProvider}
            onOpenComments={(id) => setCommentModalId(id)}
            onOpenChat={(id) => navigate('chat', id, true)}
            onBack={handleBack}
          />
        )}

        {vue === 'cmds' && (
          <ProvidersSearchView
            providers={providers}
            categories={categories}
            orders={state.o}
            getProvider={getProvider}
            getRatingLabel={(id) => getRatingSummary(id).label}
            getStarCount={getStarCount}
            userCity={userCity}
            distanceDeltaMeters={distanceDeltaMeters}
            onViewProvider={(id) => navigate('voir', id, true)}
            onAdvanceOrder={handleAdvanceOrder}
            onCancelOrder={handleCancelOrder}
            onRateOrder={handleRateOrder}
            onBack={handleBack}
            likedIds={likedIds}
            onToggleLike={toggleLikeProvider}
            getCommentCount={getCommentCount}
            onOpenComments={(id) => setCommentModalId(id)}
            onOpenChat={(id) => navigate('chat', id, true)}
          />
        )}

        {vue === 'profil' && role === 'c' && state.u && (
          <ClientDashboardView
            user={state.u}
            activeTab={clientTab}
            onTabChange={setClientTab}
            orders={state.o}
            providers={providers}
            favorites={state.fav || []}
            publications={allPublications}
            pubComments={state.pc || []}
            autoLogoutMin={state.autoLogoutMin || 0}
            getProvider={getProvider}
            getRatingLabel={(id) => getRatingSummary(id).label}
            onOpenOrders={() => navigate('cmds', 0, true)}
            onViewProvider={(id) => navigate('voir', id, true)}
            onAdvanceOrder={handleAdvanceOrder}
            onCancelOrder={handleCancelOrder}
            onRateOrder={handleRateOrder}
            onAddPubComment={(pubId, com) =>
              updateState((prev) => ({
                ...prev,
                pc: [
                  ...(prev.pc || []),
                  { id: Date.now(), pub: pubId, client: prev.u?.nom || 'Client', com },
                ],
              }))
            }
            onUpdateProfile={handleUpdateClientProfile}
            onAutoLogoutChange={(minutes) =>
              updateState((prev) => ({ ...prev, autoLogoutMin: minutes }))
            }
            onDeleteAccount={handleDeleteClientAccount}
            onLogout={handleLogout}
            messages={state.messages || []}
            chatReadAt={state.chatReadAt || {}}
            onOpenChat={(id) => navigate('chat', id, true)}
          />
        )}

        {vue === 'dash' && role === 'p' && state.pro && (
          <ProviderDashboardView
            provider={state.pro}
            activeTab={providerTab}
            onTabChange={setProviderTab}
            orders={state.o}
            reviews={getReviewsForProvider(state.pro.id)}
            comments={(state.com || []).filter((c) => c.p === state.pro!.id)}
            publications={allPublications}
            pubComments={state.pc || []}
            works={(state.works || []).filter((w) => w.p === state.pro!.id)}
            categories={categories}
            favorites={state.fav || []}
            ratingLabel={getRatingSummary(state.pro.id).label}
            mode={state.mode || 'pied'}
            gpsActive={Boolean(state.gps)}
            onModeChange={(mode) => updateState((prev) => ({ ...prev, mode }))}
            onToggleGps={() => updateState((prev) => ({ ...prev, gps: !prev.gps }))}
            onSetPresence={(present) =>
              updateState((prev) => {
                if (!prev.pro) return prev;
                return {
                  ...prev,
                  pro: { ...prev.pro, vu: present ? Date.now() : 0 },
                };
              })
            }
            onToggleBoost={() =>
              updateState((prev) => {
                if (!prev.pro) return prev;
                return {
                  ...prev,
                  pro: { ...prev.pro, boosted: !prev.pro.boosted },
                };
              })
            }
            onCreateTestOrder={() =>
              updateState((prev) => ({
                ...prev,
                o: [
                  ...prev.o,
                  { id: Date.now(), p: 99, e: 0, client: 'Client Démo (fictif)' },
                ],
              }))
            }
            onAdvanceOrder={handleAdvanceOrder}
            onCompleteOrderWithProof={handleCompleteOrderWithProof}
            onRefuseOrder={refuseOrder}
            onPublishPost={(txt, img) =>
              updateState((prev) => ({
                ...prev,
                pubs: [...(prev.pubs || []), { id: Date.now(), p: 99, txt, img }],
              }))
            }
            onReplyPubComment={(commentId, rep) =>
              updateState((prev) => ({
                ...prev,
                pc: (prev.pc || []).map((c) => (c.id === commentId ? { ...c, rep } : c)),
              }))
            }
            onUpdateProfile={handleUpdateProviderProfile}
            onLogout={handleLogout}
            getProvider={getProvider}
            messages={state.messages || []}
            chatReadAt={state.chatReadAt || {}}
            onOpenChat={(id) => navigate('chat', id, true)}
            onViewProfile={(id) => navigate('voir', id, true)}
            onOpenProviders={() => navigate('cmds', 0, true)}
            onOpenEmployees={() => navigate('employes', 0, true)}
          />
        )}

        {vue === 'page' && (
          <InfoPageView
            title={String(arg)}
            content={getPageText(String(arg))}
            photos={state.photos || []}
            onBack={handleBack}
          />
        )}
        {vue === 'pourquoi' && (
          <TrustDetailView
            index={Number(arg)}
            onBack={handleBack}
          />
        )}
        {vue === 'admin' && (
          <AdminDashboardView
            pageTexts={state.txt || {}}
            photos={state.photos || []}
            filmUrl={filmUrl}
            hideAdminLink={Boolean(state.sansAdmin)}
            allProviders={allProvidersUnfiltered}
            orders={state.o}
            reviews={getAllReviews()}
            comments={state.com || []}
            publications={allPublications}
            messages={state.messages || []}
            onSavePageTexts={(texts) =>
              updateState((prev) => ({ ...prev, txt: texts }))
            }
            onUpdatePhotos={(nextPhotos) =>
              updateState((prev) => ({ ...prev, photos: nextPhotos }))
            }
            onChangeFilmUrl={(url) => setFilmUrl(url)}
            onToggleHideAdminLink={() =>
              updateState((prev) => ({ ...prev, sansAdmin: !prev.sansAdmin }))
            }
            onAdvanceOrder={handleAdvanceOrder}
            onRefuseOrder={refuseOrder}
            onDeleteOrder={(id) =>
              updateState((prev) => ({
                ...prev,
                o: prev.o.filter((item) => item.id !== id),
              }))
            }
            onAddOrder={({ p, client, e }) =>
              updateState((prev) => ({
                ...prev,
                o: [...prev.o, { id: Date.now(), p, client, e }],
              }))
            }
            onDeleteComment={(index) =>
              updateState((prev) => ({
                ...prev,
                com: (prev.com || []).filter((_, i) => i !== index),
              }))
            }
            onDeletePublication={(id) =>
              updateState((prev) => {
                const existsInCustom = (prev.pubs || []).some((pub) => pub.id === id);
                if (existsInCustom) {
                  return { ...prev, pubs: (prev.pubs || []).filter((pub) => pub.id !== id) };
                }
                const hidden = prev.siteConfig?.hiddenPublicationIds || [];
                return {
                  ...prev,
                  siteConfig: {
                    ...(prev.siteConfig || {}),
                    hiddenPublicationIds: hidden.includes(id) ? hidden : [...hidden, id],
                  },
                };
              })
            }
            onAddPublication={(p, txt, img) =>
              updateState((prev) => ({
                ...prev,
                pubs: [...(prev.pubs || []), { id: Date.now(), p, txt, img }],
              }))
            }
            onViewProvider={(id) => navigate('voir', id, true)}
            onGoHome={() => navigate('home', 0, true)}
          />
        )}
      </main>

      {/* Compact Footer right after TrustShowcase */}
      {!hideTopHeader &&
        !['admin', 'inscr', 'conn', 'regc', 'regp', 'start'].includes(vue) && (
          <footer
            className={`border-t border-[var(--line)] bg-[var(--card-subtle)]/65 ${
              showBottomBar ? 'pb-24 md:pb-5' : 'pb-5'
            }`}
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-2 space-y-3 text-center">
              <p className="text-xs sm:text-[13px] text-[var(--mute)] max-w-md mx-auto leading-snug">
                {state.siteConfig?.footerText ||
                  'Des prestataires et professionnels près de chez vous.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-semibold text-[#111111] dark:text-[#fbf2e9]">
                <button
                  type="button"
                  onClick={() => navigate('home', 0, true)}
                  className="hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Accueil
                </button>
                <button
                  type="button"
                  onClick={() => navigate('cmds', 0, true)}
                  className="hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Prestataires
                </button>
                <button
                  type="button"
                  onClick={() => navigate('employes', 0, true)}
                  className="hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Professionnels
                </button>
                <button
                  type="button"
                  onClick={() => navigate('avis', 0, true)}
                  className="hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Avis
                </button>
                <button
                  type="button"
                  onClick={() => navigate('page', 'À propos', true)}
                  className="hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  À propos
                </button>
                <button
                  type="button"
                  onClick={() => navigate('page', 'Contact', true)}
                  className="hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Contact
                </button>
                {!state.sansAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('admin', 0, true)}
                    className="text-[var(--mute)] hover:text-[var(--ink)] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Admin
                  </button>
                )}
              </div>

              <div className="flex justify-center pt-1">
                <PWAInstallButton variant="pill" />
              </div>

              <p className="text-[10.5px] text-[var(--mute)]">© 2026</p>
            </div>
          </footer>
        )}

      {/* Clean Mobile Bottom Navigation Bar — 4 backgroundless 3D brown/white/grey icons */}
      {showBottomBar && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden fixed bottom-0 left-0 right-0 z-20 px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pointer-events-none"
        >
          <div className="pointer-events-auto rounded-2xl bg-[#f1f2f4]/95 dark:bg-[#161618]/95 backdrop-blur-xl border border-[#4a2511]/12 dark:border-white/15 shadow-[0_10px_30px_-10px_rgba(31,27,24,0.28)] grid grid-cols-4 items-center h-16 max-w-lg mx-auto px-1.5">
            {[
              {
                key: 'home' as const,
                label: 'Accueil',
                active: vue === 'home',
                onClick: () => navigate('home', 0, true),
              },
              {
                key: 'cmds' as const,
                label: 'Prestataires',
                active: vue === 'cmds',
                onClick: () => navigate('cmds', 0, true),
              },
              {
                key: 'employes' as const,
                label: 'Professionnels',
                active: vue === 'employes' || vue === 'metier',
                onClick: () => navigate('employes', 0, true),
              },
              {
                key: 'profil' as const,
                label: 'Profil',
                active: vue === 'profil' || vue === 'dash',
                onClick: () => {
                  setProviderTab('Stats');
                  navigate(role === 'p' ? 'dash' : 'profil', 0, true);
                },
              },
            ].map((item) => {
              const userAvatar = role === 'p' ? state.pro?.img : state.u?.img;
              const isActive = item.active;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex flex-col items-center justify-center gap-1 min-h-[44px] h-full px-1 bg-transparent border-0 text-[10px] leading-tight transition-all cursor-pointer active:scale-95 ${
                    isActive
                      ? 'text-[#4a2511] dark:text-white font-extrabold'
                      : 'text-[#6b7280] dark:text-[#d1d5db] font-medium hover:text-[#4a2511]'
                  }`}
                >
                  {/* No background container — pure floating 3D-sculpted brown / white / grey glyph */}
                  <span
                    className={`relative flex items-center justify-center bg-transparent transition-transform duration-150 group-active:scale-90 ${
                      isActive
                        ? 'drop-shadow-[0_3px_4px_rgba(17,17,17,0.34)] -translate-y-[1px]'
                        : 'drop-shadow-[0_2.5px_2px_rgba(74,37,17,0.28)]'
                    }`}
                  >
                    {item.key === 'profil' && unfinishedTxCount > 0 && (
                      <span
                        className="absolute -top-1.5 -right-2.5 z-10 min-w-[16px] h-4 px-1 rounded-full bg-[#dc2626] text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums leading-none ring-2 ring-[#f1f2f4] dark:ring-[#161618]"
                        aria-label={`${unfinishedTxCount} transaction${unfinishedTxCount > 1 ? 's' : ''} non terminée${unfinishedTxCount > 1 ? 's' : ''}`}
                      >
                        {unfinishedTxCount > 99 ? '99+' : unfinishedTxCount}
                      </span>
                    )}
                    {item.key === 'profil' && userAvatar ? (
                      <span
                        className={`w-6.5 h-6.5 rounded-full overflow-hidden border-2 shadow-sm ${
                          isActive ? 'border-[#4a2511] ring-2 ring-white' : 'border-[#d1d5db]'
                        }`}
                      >
                        <img
                          src={userAvatar}
                          alt="Profil"
                          className="w-full h-full object-cover object-top"
                        />
                      </span>
                    ) : item.key === 'home' ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-6.5 h-6.5"
                        aria-hidden="true"
                      >
                        {/* 3D offset grey shadow bevel */}
                        <path
                          d="M3 11.4 12 3.8l9 7.6v9.1a1.2 1.2 0 0 1-1.2 1.2H4.2A1.2 1.2 0 0 1 3 20.5v-9.1Z"
                          fill="#9ca3af"
                          opacity={isActive ? '0.45' : '0.35'}
                        />
                        {isActive ? (
                          <>
                            <path
                              d="M3 10.6 12 2.8l9 7.8v9a1.1 1.1 0 0 1-1.1 1.1H4.1A1.1 1.1 0 0 1 3 19.6v-9Z"
                              fill="#ffffff"
                              stroke="#4a2511"
                              strokeWidth="1.5"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M9.4 20.7v-5.9a.9.9 0 0 1 .9-.9h3.4a.9.9 0 0 1 .9.9v5.9h-5.2Z"
                              fill="#4a2511"
                            />
                          </>
                        ) : (
                          <>
                            <path
                              d="M3 10.6 12 2.8l9 7.8v9a1.1 1.1 0 0 1-1.1 1.1H4.1A1.1 1.1 0 0 1 3 19.6v-9Z"
                              fill="#4a2511"
                              stroke="#d1d5db"
                              strokeWidth="0.7"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M9.4 20.7v-5.9a.9.9 0 0 1 .9-.9h3.4a.9.9 0 0 1 .9.9v5.9h-5.2Z"
                              fill="#ffffff"
                            />
                          </>
                        )}
                      </svg>
                    ) : item.key === 'cmds' ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-6.5 h-6.5"
                        aria-hidden="true"
                      >
                        <rect x="5" y="5.2" width="14" height="16.3" rx="2.3" fill="#9ca3af" opacity="0.38" />
                        {isActive ? (
                          <>
                            <rect x="5" y="4.2" width="14" height="16.3" rx="2.2" fill="#ffffff" stroke="#4a2511" strokeWidth="1.5" />
                            <rect x="8.5" y="2.2" width="7" height="3.8" rx="1.2" fill="#4a2511" stroke="#ffffff" strokeWidth="0.9" />
                            <rect x="8" y="9.8" width="8" height="1.8" rx="0.9" fill="#4a2511" />
                            <rect x="8" y="13.3" width="8" height="1.8" rx="0.9" fill="#4a2511" />
                            <rect x="8" y="16.8" width="5" height="1.8" rx="0.9" fill="#4a2511" />
                          </>
                        ) : (
                          <>
                            <rect x="5" y="4.2" width="14" height="16.3" rx="2.2" fill="#4a2511" stroke="#d1d5db" strokeWidth="0.7" />
                            <rect x="8.5" y="2.2" width="7" height="3.8" rx="1.2" fill="#ffffff" stroke="#4a2511" strokeWidth="1.2" />
                            <rect x="8" y="9.8" width="8" height="1.8" rx="0.9" fill="#ffffff" />
                            <rect x="8" y="13.3" width="8" height="1.8" rx="0.9" fill="#ffffff" />
                            <rect x="8" y="16.8" width="5" height="1.8" rx="0.9" fill="#ffffff" />
                          </>
                        )}
                      </svg>
                    ) : item.key === 'employes' ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-6.5 h-6.5"
                        aria-hidden="true"
                      >
                        <path d="M4 16.2a8 8 0 0 1 16 0v1.6H4v-1.6Z" fill="#9ca3af" opacity="0.38" />
                        <rect x="2.2" y="17.8" width="19.6" height="2.8" rx="1.4" fill="#9ca3af" opacity="0.38" />
                        {isActive ? (
                          <>
                            <path
                              d="M4 15.2a8 8 0 0 1 16 0v1.5H4v-1.5Z"
                              fill="#ffffff"
                              stroke="#4a2511"
                              strokeWidth="1.5"
                              strokeLinejoin="round"
                            />
                            <rect x="2.2" y="16.6" width="19.6" height="2.8" rx="1.4" fill="#ffffff" stroke="#4a2511" strokeWidth="1.4" />
                            <rect x="10.8" y="7.4" width="2.4" height="7" rx="1.1" fill="#4a2511" />
                            <rect x="5" y="15.3" width="14" height="1.2" rx="0.6" fill="#4a2511" />
                          </>
                        ) : (
                          <>
                            <path
                              d="M4 15.2a8 8 0 0 1 16 0v1.5H4v-1.5Z"
                              fill="#4a2511"
                              stroke="#d1d5db"
                              strokeWidth="0.7"
                              strokeLinejoin="round"
                            />
                            <rect x="2.2" y="16.6" width="19.6" height="2.8" rx="1.4" fill="#4a2511" stroke="#d1d5db" strokeWidth="0.7" />
                            <rect x="10.8" y="7.4" width="2.4" height="7" rx="1.1" fill="#ffffff" />
                            <rect x="5" y="15.3" width="14" height="1.2" rx="0.6" fill="#ffffff" />
                          </>
                        )}
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-6.5 h-6.5"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8.9" r="4.1" fill="#9ca3af" opacity="0.38" />
                        <path d="M4.5 20.8c0-3.6 3.3-6.2 7.5-6.2s7.5 2.6 7.5 6.2a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Z" fill="#9ca3af" opacity="0.38" />
                        {isActive ? (
                          <>
                            <circle cx="12" cy="8" r="4" fill="#ffffff" stroke="#4a2511" strokeWidth="1.5" />
                            <path
                              d="M4.5 19.9c0-3.5 3.3-6.1 7.5-6.1s7.5 2.6 7.5 6.1a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Z"
                              fill="#ffffff"
                              stroke="#4a2511"
                              strokeWidth="1.5"
                            />
                            <circle cx="12" cy="8" r="1.4" fill="#4a2511" />
                          </>
                        ) : (
                          <>
                            <circle cx="12" cy="8" r="4" fill="#4a2511" stroke="#d1d5db" strokeWidth="0.7" />
                            <path
                              d="M4.5 19.9c0-3.5 3.3-6.1 7.5-6.1s7.5 2.6 7.5 6.1a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1Z"
                              fill="#4a2511"
                              stroke="#d1d5db"
                              strokeWidth="0.7"
                            />
                            <circle cx="12" cy="8" r="1.4" fill="#ffffff" />
                          </>
                        )}
                      </svg>
                    )}
                  </span>
                  <span className="whitespace-nowrap tracking-tight truncate max-w-full">
                    {item.label}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 w-4 h-0.5 rounded-full bg-[#4a2511] dark:bg-white"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Slide-over 3-bar Menu Drawer (Home page) */}
      {menuOpen && !hideTopHeader && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu principal"
        >
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px] cursor-pointer"
          />
          <aside className="relative z-10 w-[82%] max-w-[310px] h-full bg-white dark:bg-[#23150e] text-[#111111] dark:text-[#fbf2e9] shadow-2xl flex flex-col proxi-drawer-in">
            <div className="bg-[#6b3e26] px-4 py-4 flex items-center justify-between pt-[max(1rem,env(safe-area-inset-top))]">
              <button
                type="button"
                onClick={() => closeMenuAndGo('home', 0)}
                className="text-xl leading-none cursor-pointer"
              >
                <ProxiProWordmark onDark />
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Fermer"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">

              {/* Contextual Back */}
              {vue !== 'home' && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleBack();
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 rounded-xl border border-[#e4d8cd] dark:border-[#5c3b27] text-[#111111] dark:text-[#fbf2e9] text-sm font-medium flex items-center gap-2.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  {isDashboardView ? 'Retour à l’accueil' : 'Page précédente'}
                </button>
              )}

              {/* Primary Navigation */}
              <div className="space-y-1">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#4e433c] dark:text-[#cfb299] mb-1.5">
                  Navigation
                </p>
                <button
                  type="button"
                  onClick={() => closeMenuAndGo('home', 0)}
                  className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                >
                  <Home className="w-4 h-4 text-[#4a2511] dark:text-[#ffd60a]" />
                  Accueil & prestataires
                </button>
                <button
                  type="button"
                  onClick={() => closeMenuAndGo('employes', 0)}
                  className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                >
                  <GlassWorkerIcon className="w-4 h-4 shrink-0" />
                  Professionnels (mensuel / annuel)
                </button>
                <button
                  type="button"
                  onClick={() => closeMenuAndGo('categories', 0)}
                  className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-[#4a2511] dark:text-[#ffd60a]" />
                  Parcourir tous les métiers
                </button>
                <button
                  type="button"
                  onClick={() => closeMenuAndGo('avis', 0)}
                  className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                >
                  <Star className="w-4 h-4 text-[#d4a000]" />
                  Avis des clients
                </button>
                {role ? (
                  <button
                    type="button"
                    onClick={() => {
                      setProviderTab('Stats');
                      closeMenuAndGo(role === 'p' ? 'dash' : 'profil', 0);
                    }}
                    className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                  >
                    <User className="w-4 h-4 text-[#6b3e26] dark:text-[#ffd60a]" />
                    Mon profil
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => closeMenuAndGo('inscr', 0)}
                      className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-[#6b3e26] dark:text-[#ffd60a]" />
                      Inscription
                    </button>
                    <button
                      type="button"
                      onClick={() => closeMenuAndGo('conn', 0)}
                      className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 text-[#6b3e26] dark:text-[#ffd60a]" />
                      Se connecter
                    </button>
                  </>
                )}
              </div>

              {/* Info Pages (moved from footer) */}
              <div className="space-y-1 pt-3 border-t border-[#e4d8cd] dark:border-[#5c3b27]">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#4e433c] dark:text-[#cfb299] mb-1.5">
                  Informations & pages
                </p>
                {infoPageKeys.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => closeMenuAndGo('page', key)}
                    className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-medium flex items-center gap-3 cursor-pointer text-left"
                  >
                    <Info className="w-4 h-4 text-[#6b3e26]/80 dark:text-[#e0b084] shrink-0" />
                    <span className="truncate">{key}</span>
                  </button>
                ))}
                {!state.sansAdmin && (
                  <button
                    type="button"
                    onClick={() => closeMenuAndGo('admin', 0)}
                    className="w-full min-h-[40px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-medium flex items-center gap-3 cursor-pointer text-[#4e433c] dark:text-[#cfb299]"
                  >
                    <Shield className="w-4 h-4 shrink-0" />
                    <span>Administration</span>
                  </button>
                )}
              </div>

              {/* Mobile App Install + Theme Toggle inside drawer */}
              <div className="pt-3 border-t border-[#e4d8cd] dark:border-[#5c3b27] space-y-2">
                <PWAInstallButton variant="menu" />
                <button
                  type="button"
                  onClick={toggleDark}
                  className="w-full min-h-[42px] px-3 rounded-xl hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a] text-sm font-semibold flex items-center gap-3 cursor-pointer"
                >
                  {dark ? (
                    <Sun className="w-4 h-4 text-[#ffd60a]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#6b3e26]" />
                  )}
                  {dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
                </button>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#e4d8cd] dark:border-[#5c3b27] text-[11px] text-[#4e433c] dark:text-[#cfb299] text-center pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              Doubognon · © 2026
            </div>
          </aside>
        </div>
      )}

      {/* Twitter-style quick comments & reviews sheet */}
      {commentModalProvider && (
        <QuickCommentsModal
          provider={commentModalProvider}
          reviews={getReviewsForProvider(commentModalProvider.id)}
          comments={(state.com || []).filter((c) => c.p === commentModalProvider.id)}
          liked={likedIds.includes(commentModalProvider.id)}
          likeCount={likedIds.includes(commentModalProvider.id) ? 1 : 0}
          isFollowed={favIds.includes(commentModalProvider.id)}
          followCount={favIds.includes(commentModalProvider.id) ? 1 : 0}
          ratingLabel={getRatingSummary(commentModalProvider.id).label}
          onClose={() => setCommentModalId(null)}
          onToggleLike={toggleLikeProvider}
          onToggleFollow={(id) =>
            updateState((prev) => {
              const favs = prev.fav || [];
              return {
                ...prev,
                fav: favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id],
              };
            })
          }
          onAddComment={(p, com) =>
            updateState((prev) => ({
              ...prev,
              com: [...(prev.com || []), { p, client: prev.u?.nom || 'Visiteur', com }],
            }))
          }
          onOpenProfile={(id) => navigate('voir', id, true)}
        />
      )}

      {/* Full-page discussion with files, photos, voice notes, video/voice call & thread settings */}
      {vue === 'chat' && chatPageProvider && role && (
        <ChatThreadModal
          fullPage
          provider={chatPageProvider}
          role={role}
          currentUserName={
            role === 'p' ? state.pro?.nom || 'Prestataire' : state.u?.nom || 'Vous'
          }
          currentUserAvatar={role === 'p' ? state.pro?.img : state.u?.img}
          currentUserPhone={role === 'p' ? state.pro?.tel : state.u?.tel}
          currentUserQuarter={role === 'p' ? state.pro?.q : state.u?.q}
          clientAvatar={role === 'c' ? state.u?.img : state.compte?.c?.img}
          messages={(state.messages || []).filter(
            (m) => m.providerId === chatPageProvider.id,
          )}
          order={chatPageOrder}
          settings={(state.chatSettings || {})[chatPageProvider.id]}
          onSendMessage={handleSendChatMessage}
          onClearMessages={handleClearChatMessages}
          onUpdateSettings={handleUpdateChatSettings}
          onCreateOrder={(pid) => {
            if (role !== 'c' || !state.u) {
              navigate('conn', 0, true);
              return;
            }
            updateState((prev) => ({
              ...prev,
              o: [
                ...prev.o,
                { id: Date.now(), p: pid, e: 0, mine: true, client: prev.u!.nom },
              ],
            }));
          }}
          onAdvanceOrder={handleAdvanceOrder}
          onRateOrder={handleRateOrder}
          onOpenProfile={(id) => navigate('voir', id, true)}
          onClose={handleBack}
        />
      )}
      </div>
    </SiteConfigProvider>
  );
}
