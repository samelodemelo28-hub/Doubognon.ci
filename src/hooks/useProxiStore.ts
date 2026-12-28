import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BASE_PROVIDERS,
  BASE_PUBLICATIONS,
  BASE_REVIEWS,
  CORE_TRADES,
  INFO_PAGES,
  isProviderPresent,
  normalizeText,
} from '../data/proxiData';
import { stripDangerousKeys } from '../lib/security';
import {
  Order,
  Provider,
  ProxiState,
  Publication,
  ReviewItem,
  UserRole,
} from '../types/proxi';

const STORAGE_KEY = 'proxi2';
const THEME_KEY = 'proxi-theme';

const DEFAULT_STATE: ProxiState = {
  u: null,
  actif: false,
  o: [],
  pro: null,
  compte: {},
  fav: [],
  com: [],
  cats: [],
  pubs: [],
  pc: [],
  mode: 'pied',
  gps: false,
  txt: {},
  photos: [],
  sansAdmin: false,
  likes: [],
};

function loadInitialState(): ProxiState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = stripDangerousKeys(JSON.parse(raw)) as Partial<ProxiState>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useProxiTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [dark]);

  return { dark, toggleDark: () => setDark((d) => !d) };
}

export function useProxiStore() {
  const [state, setState] = useState<ProxiState>(loadInitialState);

  const updateState = useCallback((updater: (prev: ProxiState) => ProxiState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = stripDangerousKeys(JSON.parse(event.newValue)) as Partial<ProxiState>;
        if (!parsed || typeof parsed !== 'object') return;
        setState((prev) => ({
          ...prev,
          messages: Array.isArray(parsed.messages) ? parsed.messages : prev.messages,
          chatReadAt: parsed.chatReadAt ? { ...(prev.chatReadAt || {}), ...parsed.chatReadAt } : prev.chatReadAt,
          o: Array.isArray(parsed.o) ? parsed.o : prev.o,
        }));
      } catch {
        // ignore malformed cross-tab payloads
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const role: UserRole | null = state.actif && state.u ? state.u.role : null;

  const allProvidersUnfiltered = useMemo<Provider[]>(() => {
    const sc = state.siteConfig;
    const overrides = sc?.providerOverrides || {};
    const custom = sc?.customProviders || [];
    const base = [...BASE_PROVIDERS, ...custom];
    if (state.pro) base.push(state.pro);
    return base.map((p) => (overrides[p.id] ? { ...p, ...overrides[p.id] } : p));
  }, [state.pro, state.siteConfig]);

  const providers = useMemo<Provider[]>(() => {
    const hidden = new Set(state.siteConfig?.hiddenProviderIds || []);
    const hiddenTrades = new Set(state.siteConfig?.hiddenTrades || []);
    return allProvidersUnfiltered.filter(
      (p) => !hidden.has(p.id) && !hiddenTrades.has(p.m),
    );
  }, [allProvidersUnfiltered, state.siteConfig]);

  const getProvider = useCallback(
    (id: number | string) =>
      allProvidersUnfiltered.find((p) => p.id === Number(id)),
    [allProvidersUnfiltered],
  );

  const categories = useMemo<string[]>(() => {
    const hiddenTrades = new Set(state.siteConfig?.hiddenTrades || []);
    const customTrades = (state.siteConfig?.customProviders || []).map((p) => p.m);
    return Array.from(
      new Set([...CORE_TRADES, ...(state.cats || []), ...customTrades]),
    )
      .filter((t) => !hiddenTrades.has(t))
      .sort((a, b) => a.localeCompare(b, 'fr'));
  }, [state.cats, state.siteConfig]);

  const infoPageKeys = useMemo<string[]>(() => {
    const deleted = new Set(state.siteConfig?.deletedInfoPages || []);
    const merged = Array.from(
      new Set([...Object.keys(INFO_PAGES), ...Object.keys(state.txt || {})]),
    );
    return merged.filter((k) => !deleted.has(k));
  }, [state.txt, state.siteConfig]);

  const allPublications = useMemo<Publication[]>(() => {
    const hidden = new Set(state.siteConfig?.hiddenPublicationIds || []);
    return [...BASE_PUBLICATIONS, ...(state.pubs || [])]
      .filter((pub) => !hidden.has(pub.id))
      .reverse();
  }, [state.pubs, state.siteConfig]);

  const getReviewsForProvider = useCallback(
    (id: number): ReviewItem[] => {
      const hidden = new Set(state.siteConfig?.hiddenReviewKeys || []);
      return [
        ...BASE_REVIEWS.filter((r) => r.p === id),
        ...state.o
          .filter((o): o is Order & { note: number } => o.p === id && typeof o.note === 'number')
          .map((o) => ({ p: o.p, note: o.note, client: o.client, com: o.com || '' })),
      ].filter((r) => !hidden.has(`${r.p}::${r.client}::${r.com}`));
    },
    [state.o, state.siteConfig],
  );

  const getAllReviews = useCallback((): ReviewItem[] => {
    const hidden = new Set(state.siteConfig?.hiddenReviewKeys || []);
    return [
      ...BASE_REVIEWS,
      ...state.o
        .filter((o): o is Order & { note: number } => typeof o.note === 'number')
        .map((o) => ({ p: o.p, note: o.note, client: o.client, com: o.com || '' })),
    ]
      .filter((r) => !hidden.has(`${r.p}::${r.client}::${r.com}`))
      .reverse();
  }, [state.o, state.siteConfig]);

  const getRatingSummary = useCallback(
    (id: number): { label: string; avg: number | null; count: number } => {
      const list = getReviewsForProvider(id);
      if (!list.length) return { label: 'Pas encore d’avis', avg: null, count: 0 };
      const avg = list.reduce((sum, item) => sum + item.note, 0) / list.length;
      return {
        label: `${avg.toFixed(1).replace('.', ',')} ★ (${list.length} avis)`,
        avg,
        count: list.length,
      };
    },
    [getReviewsForProvider],
  );

  const getStarCount = useCallback(
    (id: number): number => getReviewsForProvider(id).length,
    [getReviewsForProvider],
  );

  const getPageText = useCallback(
    (key: string): string => (state.txt || {})[key] ?? INFO_PAGES[key] ?? '',
    [state.txt],
  );

  const ensureTradeCategory = useCallback(
    (rawTrade: string, existingCats: string[]): { normalized: string; nextCats: string[] } => {
      const cleaned = rawTrade.replace(/[<>&"'`:]/g, '').trim() || 'Autre';
      const existing = existingCats.find((c) => normalizeText(c) === normalizeText(cleaned));
      if (existing) return { normalized: existing, nextCats: existingCats };
      const capitalized = cleaned[0].toUpperCase() + cleaned.slice(1);
      return { normalized: capitalized, nextCats: [...existingCats, capitalized] };
    },
    [],
  );

  const refuseOrder = useCallback(
    (orderId: number) => {
      updateState((prev) => {
        const order = prev.o.find((o) => o.id === orderId);
        if (!order) return prev;
        const pool = prev.pro ? [...BASE_PROVIDERS, prev.pro] : BASE_PROVIDERS;
        const current = pool.find((p) => p.id === order.p);
        if (!current) return prev;
        const nextProvider = pool
          .filter((q) => isProviderPresent(q) && q.m === current.m && q.id !== current.id)
          .sort((a, b) => a.d - b.d)[0];
        const nextOrders = prev.o.map((item) => {
          if (item.id !== orderId) return item;
          if (item.mine && nextProvider && !(item.ref || []).includes(nextProvider.id)) {
            return {
              ...item,
              ref: [...(item.ref || []), item.p],
              p: nextProvider.id,
            };
          }
          return { ...item, e: -1 };
        });
        return { ...prev, o: nextOrders };
      });
    },
    [updateState],
  );

  const toggleLikeProvider = useCallback(
    (providerId: number) => {
      updateState((prev) => {
        const list = prev.likes || [];
        return {
          ...prev,
          likes: list.includes(providerId)
            ? list.filter((id) => id !== providerId)
            : [...list, providerId],
        };
      });
    },
    [updateState],
  );

  return {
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
  };
}
