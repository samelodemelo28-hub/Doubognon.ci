import { useEffect, useMemo, useRef, useState } from 'react';
import { sanitizeSafeUrl, sanitizeYouTubeId } from '../lib/security';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Filter,
  MapPin,
  Pause,
  Play,
  Quote,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { HomeStoryScene } from '../components/Illustrations';
import { ScrollReveal } from '../components/ScrollReveal';
import {
  buildTradeBarGradient,
  ProviderCard,
} from '../components/SharedUI';
import { TrustShowcase } from '../components/TrustShowcase';
import { YangoSearchMapCard } from '../components/YangoSearchMapCard';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  formatPrice,
  isProviderPresent,
  formatKm,
  getBaseWorksForProvider,
  normalizeText,
  TRADE_COLORS,
  TRADE_SERVICES,
} from '../data/proxiData';
import { CommentItem, CompletedWork, Provider, ReviewItem, UserRole } from '../types/proxi';
import proAbdoul from '../assets/images/pro_abdoul_agri_1798088255096.jpg';
import proAlain from '../assets/images/pro_alain_locksmith_1798088257441.jpg';
import proAline from '../assets/images/pro_aline_hairstylist_1798090085750.jpg';
import proAminata from '../assets/images/pro_aminata_chef_1798088255969.jpg';
import proClaire from '../assets/images/pro_claire_photo_1798088256040.jpg';
import proFatou from '../assets/images/pro_fatou_cleaning_1798086212388.jpg';
import proIbrahim from '../assets/images/pro_ibrahim_electrician_1798090085282.jpg';
import proJunior from '../assets/images/pro_junior_mechanic_1798088255410.jpg';
import proKoffi from '../assets/images/pro_koffi_plumber_1798086211248.jpg';
import proMariam from '../assets/images/pro_mariam_cleaning_1798090085245.jpg';
import proMoussaCarp from '../assets/images/pro_moussa_carpenter_1798088255187.jpg';
import proSalimata from '../assets/images/pro_salimata_tailor_1798088257591.jpg';
import proSamuel from '../assets/images/pro_samuel_it_1798088255394.jpg';
import proYao from '../assets/images/pro_yao_electrician_1798086212123.jpg';
import workCleaning from '../assets/images/work_cleaning_room_1798091277468.jpg';
import workElectric from '../assets/images/work_electric_panel_1798091276530.jpg';
import workMasonry from '../assets/images/work_masonry_wall_1798091276808.jpg';
import workPlumbing from '../assets/images/work_plumbing_sink_1798091279224.jpg';

interface HomeViewProps {
  providers: Provider[];
  categories: string[];
  role: UserRole | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedFilters: string[];
  onToggleFilter: (cat: string) => void;
  onClearFilters: () => void;
  radius: number;
  onRadiusChange: (r: number) => void;
  selectedMapId: number | null;
  onSelectMapId: (id: number) => void;
  getRatingLabel: (id: number) => string;
  getStarCount: (id: number) => number;
  userCity?: string | null;
  distanceDeltaMeters?: number;
  getProviderName: (id: number) => string;
  getProviderTrade: (id: number) => string;
  onViewProvider: (id: number) => void;
  onOpenTrade: (trade: string) => void;
  onOpenAllCategories: () => void;
  onOpenEmployees?: () => void;
  onOpenProviders?: () => void;
  onOpenHonored: () => void;
  onOpenReviews: () => void;
  onOpenTrust: (index: number) => void;
  allReviews: ReviewItem[];
  latestComments: Array<CommentItem | ReviewItem>;
  filmUrl: string;
  likedIds: number[];
  onToggleLike: (id: number) => void;
  getCommentCount: (id: number) => number;
  onOpenComments: (id: number) => void;
  onOpenChat?: (id: number) => void;
  works?: CompletedWork[];
}

const RADIUS_OPTIONS = [1050, 3000, 30000, 1e9];
const SLOGANS = [
  'Trouver plus de 2000 prestataires à votre proximité',
  'Trouver à votre proximité plus de 2000 professionnels',
];

const PORTRAIT_SERVICE_CARDS = [
  { trade: 'Menuisier', label: 'Menuisier', img: proMoussaCarp, frame: 'rounded-2xl', outfit: 'Atelier bois' },
  { trade: 'Maçon', label: 'Maçon', img: proKoffi, frame: 'rounded-3xl', outfit: 'Gros œuvre & finition' },
  { trade: 'Nettoyeur', label: 'Nettoyeur', img: proFatou, frame: 'rounded-[36px]', outfit: 'Propreté totale' },
  { trade: 'Ménager', label: 'Ménager', img: proMariam, frame: 'rounded-[40px]', outfit: 'Entretien maison' },
  { trade: 'Nounou', label: 'Nounou', img: proAline, frame: 'rounded-2xl', outfit: 'Garde d’enfants' },
  { trade: 'Servant', label: 'Servant', img: proAminata, frame: 'rounded-3xl', outfit: 'Service à domicile' },
  { trade: 'Informaticien', label: 'Informaticien', img: proSamuel, frame: 'rounded-[36px]', outfit: 'Support tech' },
  { trade: 'Développeur', label: 'Développeur', img: proIbrahim, frame: 'rounded-3xl', outfit: 'Web & mobile' },
  { trade: 'Graphiste', label: 'Graphiste', img: proClaire, frame: 'rounded-3xl', outfit: 'Design & identité' },
  { trade: 'Animateur', label: 'Animateur', img: proJunior, frame: 'rounded-[32px]', outfit: 'Événements live' },
  { trade: 'Chantre', label: 'Chantre', img: proSalimata, frame: 'rounded-3xl', outfit: 'Louange & cérémonie' },
  { trade: 'Maître de maison', label: 'Maître de maison', img: proAlain, frame: 'rounded-2xl', outfit: 'Intendance' },
];

const TRADE_POSTER_FALLBACKS: Record<string, string> = {
  Menuisier: proMoussaCarp,
  Maçon: workMasonry,
  Nettoyeur: workCleaning,
  Ménager: workCleaning,
  Nounou: proAline,
  Servant: proAminata,
  Informaticien: workElectric,
  Développeur: proSamuel,
  Graphiste: proClaire,
  Animateur: proJunior,
  Leader: proAlain,
  Pasteur: proAbdoul,
  Instrumentiste: proYao,
  Chantre: proSalimata,
  Pianiste: proIbrahim,
  Dessinateur: workMasonry,
  Professeur: proKoffi,
  'Maître de maison': workPlumbing,
  Formateur: proFatou,
};
const GENERIC_POSTER_POOL = [
  workPlumbing,
  workElectric,
  workMasonry,
  workCleaning,
  proSalimata,
  proKoffi,
  proIbrahim,
  proAline,
  proAminata,
  proMoussaCarp,
];

const YOUTUBE_SHOWCASE_VIDEOS = [
  {
    id: 'macon',
    trade: 'Maçon',
    title: 'Montage de mur & finitions propres à domicile',
    duration: '04:12',
    youtubeId: '',
    thumb: workMasonry,
  },
  {
    id: 'menuisier',
    trade: 'Menuisier',
    title: 'Fabrication de portes et placards sur mesure',
    duration: '03:45',
    youtubeId: '',
    thumb: proMoussaCarp,
  },
  {
    id: 'informaticien',
    trade: 'Informaticien',
    title: 'Installation réseau & dépannage rapide sur site',
    duration: '05:18',
    youtubeId: '',
    thumb: workElectric,
  },
  {
    id: 'menager',
    trade: 'Ménager',
    title: 'Nettoyage complet & organisation intérieure',
    duration: '02:56',
    youtubeId: '',
    thumb: workCleaning,
  },
  {
    id: 'chantre',
    trade: 'Chantre',
    title: 'Prestation vocale et cérémonie en direct',
    duration: '03:20',
    youtubeId: '',
    thumb: proAline,
  },
  {
    id: 'pianiste',
    trade: 'Pianiste',
    title: 'Ambiance musicale et piano live pour réception',
    duration: '04:04',
    youtubeId: '',
    thumb: proYao,
  },
  {
    id: 'nettoyeur',
    trade: 'Nettoyeur',
    title: 'Préparation complète avant emménagement',
    duration: '03:11',
    youtubeId: '',
    thumb: proFatou,
  },
];

export function HomeView({
  providers,
  categories,
  role,
  searchQuery,
  onSearchChange,
  selectedFilters,
  onToggleFilter,
  onClearFilters,
  radius,
  onRadiusChange,
  selectedMapId,
  onSelectMapId,
  getRatingLabel,
  getStarCount,
  userCity,
  distanceDeltaMeters = 0,
  getProviderName,
  getProviderTrade,
  onViewProvider,
  onOpenTrade,
  onOpenAllCategories,
  onOpenEmployees,
  onOpenProviders,
  onOpenHonored,
  onOpenReviews,
  onOpenTrust,
  allReviews,
  latestComments,
  filmUrl,
  likedIds,
  onToggleLike,
  getCommentCount,
  onOpenComments,
  onOpenChat,
  works = [],
}: HomeViewProps) {
  void onToggleFilter;
  void selectedMapId;
  void onSelectMapId;
  const { config } = useSiteConfig();
  const activeSlogans =
    config.homeSlogans && config.homeSlogans.length > 0 ? config.homeSlogans : SLOGANS;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchValidated, setSearchValidated] = useState(false);
  const [tradeQuery, setTradeQuery] = useState('');
  const [searchCollapsed, setSearchCollapsed] = useState(false);
  const [launchedProviderId, setLaunchedProviderId] = useState<number | null>(null);
  const [launchedTerm, setLaunchedTerm] = useState('');
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const [sloganIdx, setSloganIdx] = useState(0);
  const [videoIdx, setVideoIdx] = useState(0);
  const [videoFilter, setVideoFilter] = useState<string>('Tous');
  const [videoFilterOpen, setVideoFilterOpen] = useState(false);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [postersPaused, setPostersPaused] = useState(false);
  const [worksPaused, setWorksPaused] = useState(false);
  const featuredScrollRef = useRef<HTMLDivElement>(null);
  const prosScrollRef = useRef<HTMLDivElement>(null);
  const servicesScrollRef = useRef<HTMLDivElement>(null);
  const modalInputRef = useRef<HTMLInputElement>(null);
  void prosScrollRef;

  const showcaseWorks = useMemo(() => {
    const providerMap = new Map<number, Provider>();
    for (const p of providers) providerMap.set(p.id, p);

    const items: Array<{ work: CompletedWork; provider: Provider }> = [];
    const seenKeys = new Set<string>();

    // 1. Live saved works from state (newest first)
    for (let i = works.length - 1; i >= 0; i--) {
      const w = works[i];
      const prov = providerMap.get(w.p);
      if (!prov || !w.img) continue;
      const key = `${w.id}-${w.title}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      items.push({ work: w, provider: prov });
    }

    // 2. Diverse base works across unique trades (one per trade first, then fill up to 14)
    const seenTradeImg = new Set<string>();
    const baseCandidates: Array<{ work: CompletedWork; provider: Provider }> = [];
    for (const prov of providers) {
      if (prov.id === 99) continue;
      const bWorks = getBaseWorksForProvider(prov);
      for (const bw of bWorks) {
        if (!bw.img) continue;
        const pairKey = `${prov.m}|${bw.title}|${bw.img}`;
        if (seenTradeImg.has(pairKey)) continue;
        seenTradeImg.add(pairKey);
        baseCandidates.push({ work: bw, provider: prov });
      }
    }

    const usedTrades = new Set<string>();
    for (const entry of baseCandidates) {
      if (items.length >= 14) break;
      if (usedTrades.has(entry.provider.m)) continue;
      const key = `${entry.work.id}-${entry.work.title}`;
      if (seenKeys.has(key)) continue;
      usedTrades.add(entry.provider.m);
      seenKeys.add(key);
      items.push(entry);
    }

    for (const entry of baseCandidates) {
      if (items.length >= 14) break;
      const key = `${entry.work.id}-${entry.work.title}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      items.push(entry);
    }

    return items;
  }, [providers, works]);

  const activeVideos = useMemo(() => {
    if (config.videos && config.videos.length > 0) {
      return config.videos.map((v, idx) => ({
        id: v.id || `vid-${idx}`,
        trade: v.trade || 'Service',
        title: v.title || 'Présentation',
        duration: v.duration || '02:00',
        youtubeId: v.youtubeId || '',
        videoUrl: v.videoUrl || '',
        thumb: v.thumb || TRADE_POSTER_FALLBACKS[v.trade] || GENERIC_POSTER_POOL[idx % GENERIC_POSTER_POOL.length],
      }));
    }
    return YOUTUBE_SHOWCASE_VIDEOS.map((v) => ({ ...v, videoUrl: '' }));
  }, [config.videos]);

  const filteredVideos = useMemo(() => {
    if (videoFilter === 'Tous') return activeVideos;
    return activeVideos.filter((v) => v.trade === videoFilter);
  }, [videoFilter, activeVideos]);

  useEffect(() => {
    if (playingVideoId || filmUrl || filteredVideos.length <= 1) return;
    const t = window.setInterval(() => {
      setVideoIdx((i) => (i + 1) % filteredVideos.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, [playingVideoId, filmUrl, filteredVideos.length]);

  useEffect(() => {
    if (!searchModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [searchModalOpen]);

  useEffect(() => {
    const t = window.setInterval(() => {
      setSloganIdx((i) => (i + 1) % activeSlogans.length);
    }, 4500);
    return () => window.clearInterval(t);
  }, [activeSlogans.length]);

  const presentProviders = useMemo(() => providers.filter(isProviderPresent), [providers]);

  // Featured service posters shown in YouTube-style 16:9 auto-scrolling carousel
  const featuredPosters = useMemo(() => {
    const sorted = presentProviders
      .slice()
      .sort(
        (a, b) =>
          Number(Boolean(b.posterImg)) - Number(Boolean(a.posterImg)) ||
          Number(b.id === 99) - Number(a.id === 99) ||
          Number(Boolean(b.img)) - Number(Boolean(a.img)) ||
          b.ans - a.ans,
      );
    const picked: Provider[] = [];
    const seenTrades = new Set<string>();
    for (const p of sorted) {
      if (p.posterImg || !seenTrades.has(p.m)) {
        picked.push(p);
        seenTrades.add(p.m);
      }
      if (picked.length >= 10) break;
    }
    if (picked.length < 6) {
      for (const p of sorted) {
        if (!picked.some((x) => x.id === p.id)) picked.push(p);
        if (picked.length >= 10) break;
      }
    }
    return picked.map((p, idx) => ({
      provider: p,
      poster:
        p.posterImg ||
        p.coverImg ||
        TRADE_POSTER_FALLBACKS[p.m] ||
        p.img ||
        GENERIC_POSTER_POOL[idx % GENERIC_POSTER_POOL.length],
    }));
  }, [presentProviders]);

  useEffect(() => {
    if (postersPaused || featuredPosters.length <= 1) return;
    const timer = window.setInterval(() => {
      const el = featuredScrollRef.current;
      if (!el) return;
      const firstCard = el.firstElementChild as HTMLElement | null;
      const step = firstCard ? firstCard.offsetWidth + 12 : Math.round(el.clientWidth * 0.78);
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3600);
    return () => window.clearInterval(timer);
  }, [postersPaused, featuredPosters.length]);

  const trimmedSearch = searchQuery.trim();
  const isFilterShortcut =
    selectedFilters.length > 0 && searchQuery === selectedFilters.join(', ');
  const rawQuery = isFilterShortcut ? '' : trimmedSearch;
  const isFourLettersReady = rawQuery.length >= 4;

  // Instant matches starting automatically at 4 characters
  const autoMatches = useMemo(() => {
    if (!isFourLettersReady) return [];
    const norm = normalizeText(rawQuery);
    return presentProviders
      .filter((p) => normalizeText(`${p.nom} ${p.m} ${p.sv} ${p.q}`).includes(norm))
      .sort((a, b) => {
        const aStarts = normalizeText(a.nom).startsWith(norm) ? 0 : 1;
        const bStarts = normalizeText(b.nom).startsWith(norm) ? 0 : 1;
        return aStarts - bStarts || a.nom.localeCompare(b.nom, 'fr');
      })
      .slice(0, 6);
  }, [isFourLettersReady, rawQuery, presentProviders]);

  // Catalog listings remain visible by trade categories (A → Z) even after launching a profile search
  const catalogProviders = useMemo(() => {
    const applyLiveFilter = !searchCollapsed && rawQuery.length > 0 && rawQuery.length < 4;
    const norm = applyLiveFilter ? normalizeText(rawQuery) : '';
    return presentProviders
      .filter(
        (p) =>
          (!selectedFilters.length || selectedFilters.includes(p.m)) &&
          p.d <= radius &&
          (!norm || normalizeText(`${p.nom} ${p.m} ${p.sv} ${p.q}`).includes(norm)),
      )
      .sort((a, b) => a.m.localeCompare(b.m, 'fr') || a.nom.localeCompare(b.nom, 'fr'));
  }, [presentProviders, selectedFilters, radius, searchCollapsed, rawQuery]);

  // Sort trades with Couture / Couturier FIRST as requested, then A → Z
  const groupedTrades = useMemo(() => {
    const map = new Map<string, Provider[]>();
    for (const provider of catalogProviders) {
      const list = map.get(provider.m) || [];
      list.push(provider);
      map.set(provider.m, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => {
        const aCouture = a.toLowerCase().startsWith('coutur') ? 0 : 1;
        const bCouture = b.toLowerCase().startsWith('coutur') ? 0 : 1;
        return aCouture - bCouture || a.localeCompare(b, 'fr');
      })
      .map(([trade, items]) => ({
        trade,
        items: [...items].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')),
      }));
  }, [catalogProviders]);

  const featuredProfiles = useMemo(() => {
    if (searchCollapsed && launchedProviderId !== null) {
      const match = presentProviders.find((p) => p.id === launchedProviderId);
      return match ? [match] : [];
    }
    if (searchCollapsed && launchedTerm) {
      const norm = normalizeText(launchedTerm);
      return presentProviders.filter((p) =>
        normalizeText(`${p.nom} ${p.m} ${p.sv} ${p.q}`).includes(norm),
      );
    }
    if (isFourLettersReady) {
      return autoMatches;
    }
    return [];
  }, [searchCollapsed, launchedProviderId, launchedTerm, isFourLettersReady, autoMatches, presentProviders]);

  const combinedReviews = useMemo(() => {
    if (allReviews.length > 0) return allReviews;
    return latestComments.map((c) => ({ p: c.p, note: 5, client: c.client, com: c.com }));
  }, [allReviews, latestComments]);

  useEffect(() => {
    if (reviewsPaused || combinedReviews.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveReviewIdx((i) => (i + 1) % combinedReviews.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reviewsPaused, combinedReviews.length]);

  const safeReviewIdx = combinedReviews.length ? activeReviewIdx % combinedReviews.length : 0;
  const activeReview = combinedReviews[safeReviewIdx];

  const handleLaunchSearch = (explicitProvider?: Provider) => {
    if (explicitProvider) {
      setLaunchedProviderId(explicitProvider.id);
      setLaunchedTerm(explicitProvider.nom);
      onSearchChange(explicitProvider.nom);
      setSearchCollapsed(true);
      return;
    }
    if (!rawQuery) return;
    const first = autoMatches[0] || presentProviders.find((p) =>
      normalizeText(`${p.nom} ${p.m} ${p.sv} ${p.q}`).includes(normalizeText(rawQuery)),
    );
    setLaunchedProviderId(first && autoMatches.length === 1 ? first.id : null);
    setLaunchedTerm(rawQuery);
    setSearchCollapsed(true);
  };

  const handleResetSearchBar = (clearText: boolean) => {
    setSearchCollapsed(false);
    setLaunchedProviderId(null);
    setLaunchedTerm('');
    if (clearText) {
      onSearchChange('');
      if (selectedFilters.length) onClearFilters();
    }
  };

  const handleToggleTradeCategory = (trade: string) => {
    onSearchChange(trade);
    setFiltersOpen(false);
    setSearchCollapsed(false);
    onOpenTrade(trade);
  };

  const visibleCategories = useMemo(() => {
    const norm = normalizeText(tradeQuery.trim());
    if (!norm) return categories;
    return categories.filter((m) => {
      const hay = normalizeText(
        `${m} ${presentProviders
          .filter((p) => p.m === m)
          .map((p) => p.sv)
          .join(' ')} ${(TRADE_SERVICES[m] || []).join(' ')}`,
      );
      return hay.includes(norm);
    });
  }, [categories, tradeQuery, presentProviders]);

  const modalMatches = useMemo(() => {
    const norm = normalizeText(rawQuery);
    if (!norm) return [];
    return presentProviders
      .filter((p) => normalizeText(`${p.nom} ${p.m} ${p.sv} ${p.q}`).includes(norm))
      .sort((a, b) => {
        const aStarts = normalizeText(a.nom).startsWith(norm) ? 0 : 1;
        const bStarts = normalizeText(b.nom).startsWith(norm) ? 0 : 1;
        return aStarts - bStarts || a.nom.localeCompare(b.nom, 'fr');
      });
  }, [rawQuery, presentProviders]);

  const modalTradeMatches = useMemo(() => {
    const norm = normalizeText(rawQuery);
    if (!norm) return categories;
    return categories.filter((t) => normalizeText(t).includes(norm));
  }, [rawQuery, categories]);

  const closeSearchPopupAndClear = () => {
    setSearchModalOpen(false);
    setSearchValidated(false);
    handleResetSearchBar(true);
  };

  const handleValidateModalSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    modalInputRef.current?.blur();
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setSearchValidated(true);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Compact Header + Animation ABOVE Search Bar */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] dark:text-[#fbf2e9] tracking-tight leading-tight">
              {config.homeTitle || 'Réserver un service'}
            </h1>
            <p
              key={sloganIdx}
              className="proxi-slogan-fade text-xs sm:text-sm font-medium text-[#6b3e26] dark:text-[#ffd60a] truncate"
            >
              {activeSlogans[sloganIdx % activeSlogans.length]}
            </p>
          </div>
          {!role && (
            <button
              type="button"
              onClick={onOpenReviews}
              className="min-h-[34px] px-3.5 py-1 rounded-full bg-white/45 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/20 dark:border-white/25 hover:bg-white/70 dark:hover:bg-white/20 text-[11px] font-bold text-[#111111] dark:text-[#fbf2e9] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Star className="w-3 h-3 text-[#4a2511] dark:text-[#ffd60a] fill-none" aria-hidden="true" />
              Avis
            </button>
          )}
        </div>

        {/* Compact, non-clickable, background-free animation with small count bubbles */}
        <HomeStoryScene count={2000} />

        {/* Search bar directly AFTER the animation with embedded right-side Filter ICON */}
        <div className="relative">
          {searchCollapsed ? (
            <div className="w-full min-h-[48px] pl-4 pr-2 py-1.5 rounded-full border border-[#6b3e26] bg-[var(--card)] flex items-center justify-between gap-2 shadow-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Search className="w-4 h-4 text-[#6b3e26] dark:text-[#ffd60a] shrink-0" aria-hidden="true" />
                <span className="text-sm font-medium text-[var(--ink)] truncate">
                  {launchedTerm}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleResetSearchBar(false)}
                  className="min-h-[32px] px-2.5 py-1 rounded-full bg-white/45 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/20 dark:border-white/25 hover:bg-white/70 text-xs font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => handleResetSearchBar(true)}
                  aria-label="Effacer la recherche"
                  className="w-8 h-8 rounded-full bg-white/45 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/20 dark:border-white/25 hover:bg-white/70 text-[var(--mute)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setFiltersOpen((o) => !o)}
                  aria-label="Ouvrir les filtres"
                  aria-expanded={filtersOpen}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    filtersOpen || selectedFilters.length || radius < 1e9
                      ? 'bg-[#d1d5db] text-[#111111] dark:bg-[#404249] dark:text-white'
                      : 'text-[#4b5563] dark:text-[#d4d4d8] hover:bg-[var(--card-subtle)]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchModalOpen(true);
              }}
              className="relative flex items-center"
            >
              <Search
                className="w-4 h-4 text-[#6b3e26] dark:text-[#e0b084] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchModalOpen(true)}
                onClick={() => setSearchModalOpen(true)}
                onChange={(e) => {
                  if (selectedFilters.length) onClearFilters();
                  onSearchChange(e.target.value);
                  setSearchModalOpen(true);
                }}
                placeholder={config.homeSearchPlaceholder || 'Nom ou métier (auto dès 4 lettres)…'}
                aria-label="Rechercher un service ou un nom"
                className="w-full min-h-[44px] pl-10 pr-12 py-2 rounded-full border border-[var(--line)] focus:border-[#6b3e26] bg-[var(--card)] text-[#111111] dark:text-[#fbf2e9] text-sm placeholder:text-[var(--mute)] shadow-xs transition-colors"
              />
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                aria-label="Filtrer par métier"
                aria-expanded={filtersOpen}
                className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  filtersOpen || selectedFilters.length || radius < 1e9
                    ? 'bg-[#d1d5db] text-[#111111] dark:bg-[#404249] dark:text-white'
                    : 'bg-transparent text-[#4b5563] dark:text-[#d4d4d8] hover:bg-[var(--card-subtle)]'
                }`}
              >
                <SlidersHorizontal className="w-4.5 h-4.5" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>

        {/* Live auto-preview at 4+ characters (no launch needed) OR launched profile spotlight */}
        {featuredProfiles.length > 0 && (
          <div className="bg-[var(--card)] border border-[var(--blue)]/40 rounded-2xl p-3.5 sm:p-4 space-y-3 proxi-review-pop">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--blue)]">
                {searchCollapsed
                  ? 'Profil affiché'
                  : `Résultats automatiques (${featuredProfiles.length})`}
              </p>
              {searchCollapsed ? (
                <button
                  type="button"
                  onClick={() => handleResetSearchBar(true)}
                  className="text-xs font-semibold text-[var(--mute)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Fermer
                </button>
              ) : (
                <span className="text-[11px] text-[var(--mute)]">
                  Cliquez un profil pour le fixer
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {featuredProfiles.map((p) => {
                const badgeBg =
                  config.tradeColors?.[p.m] || TRADE_COLORS[p.m] || '#6b3e26';
                return (
                  <div
                    key={p.id}
                    style={{ background: buildTradeBarGradient(badgeBg) }}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-white/20 text-white shadow-xs transition-all"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        searchCollapsed ? onViewProvider(p.id) : handleLaunchSearch(p)
                      }
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      {p.img ? (
                        <img
                          src={p.img}
                          alt={p.nom}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover object-top shrink-0 border border-white/30"
                        />
                      ) : (
                        <span className="w-12 h-12 rounded-xl bg-white/15 border border-white/25 text-white font-display font-black text-sm flex items-center justify-center shrink-0">
                          {p.nom.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold text-sm text-white truncate">
                          {p.nom}
                        </p>
                        <p className="text-xs font-bold text-white/90 truncate">
                          {p.m} · {p.q}
                        </p>
                        <p className="text-xs font-extrabold tabular-nums truncate pt-0.5">
                          <span className="inline-flex rounded-sm bg-[#52525b]/90 px-1.5 py-0.5 text-[#ffd60a]">
                            {formatPrice(p.prix)}
                          </span>
                          <span className="text-white/80 ml-1.5">{getRatingLabel(p.id)}</span>
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewProvider(p.id)}
                      aria-label={`Voir la page de ${p.nom}`}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#ffd60a] hover:bg-[#f2ca00] text-[#111111] text-xs font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      Voir
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {filtersOpen && (
          <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <input
                type="search"
                value={tradeQuery}
                onChange={(e) => setTradeQuery(e.target.value)}
                placeholder="Filtrer les métiers ou services..."
                aria-label="Rechercher un métier"
                className="flex-1 min-h-[44px] px-4 py-2 rounded-full border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] text-sm"
              />
              {selectedFilters.length > 0 && (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="text-sm font-medium text-[var(--blue)] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Tout réinitialiser
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {visibleCategories.map((trade) => {
                const active = searchQuery.trim().toLowerCase() === trade.toLowerCase();
                return (
                  <button
                    key={trade}
                    type="button"
                    onClick={() => handleToggleTradeCategory(trade)}
                    className={`py-1 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap underline-offset-4 hover:underline ${
                      active
                        ? 'text-[#6b3e26] dark:text-[#ffd60a] underline'
                        : 'text-[#111111] dark:text-[#fbf2e9] hover:text-[#6b3e26] dark:hover:text-[#ffd60a]'
                    }`}
                  >
                    {trade}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[var(--line)]">
              <p className="text-xs font-medium text-[var(--mute)] mb-2">Distance maximale</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RADIUS_OPTIONS.map((rVal) => (
                  <button
                    key={rVal}
                    type="button"
                    onClick={() => onRadiusChange(rVal)}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      rVal === radius
                        ? 'border-[var(--blue)] bg-[var(--card-subtle)] text-[var(--blue)] font-semibold'
                        : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--blue)]'
                    }`}
                  >
                    {rVal === 1e9 ? 'Partout' : formatKm(rVal)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* YouTube-style "À la une" 16:9 Service Posters Carousel (auto-scroll + manual swipe/arrows + clickable) */}
      {featuredPosters.length > 0 && (
        <section
          className="space-y-3 pt-1"
          aria-label="À la une"
          onMouseEnter={() => setPostersPaused(true)}
          onMouseLeave={() => setPostersPaused(false)}
          onTouchStart={() => setPostersPaused(true)}
          onTouchEnd={() => window.setTimeout(() => setPostersPaused(false), 1800)}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] dark:text-white tracking-tight">
              {config.featuredTitle || 'À la une'}
            </h2>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const el = featuredScrollRef.current;
                  if (!el) return;
                  const step = Math.round(el.clientWidth * 0.78);
                  el.scrollBy({ left: -step, behavior: 'smooth' });
                }}
                aria-label="Affiche précédente"
                className="w-8 h-8 rounded-full bg-white/55 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/20 dark:border-white/25 text-[#4a2511] dark:text-[#fbf2e9] flex items-center justify-center hover:bg-white/80 dark:hover:bg-white/20 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = featuredScrollRef.current;
                  if (!el) return;
                  const step = Math.round(el.clientWidth * 0.78);
                  el.scrollBy({ left: step, behavior: 'smooth' });
                }}
                aria-label="Affiche suivante"
                className="w-8 h-8 rounded-full bg-white/55 dark:bg-white/10 backdrop-blur-md border border-[#4a2511]/20 dark:border-white/25 text-[#4a2511] dark:text-[#fbf2e9] flex items-center justify-center hover:bg-white/80 dark:hover:bg-white/20 cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={featuredScrollRef}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory touch-auto pb-2 -mx-1 px-1 proxi-hide-scrollbar"
          >
            {featuredPosters.map(({ provider, poster }) => {
              const tradeColor =
                config.tradeColors?.[provider.m] || TRADE_COLORS[provider.m] || '#4a2511';
              const online = isProviderPresent(provider);
              const stars = getStarCount(provider.id);
              const initials = provider.nom.slice(0, 2).toUpperCase();
              return (
                <button
                  key={`poster-${provider.id}`}
                  type="button"
                  onClick={() => onViewProvider(provider.id)}
                  className="group w-[82%] sm:w-[62%] lg:w-[46%] shrink-0 snap-start text-left cursor-pointer space-y-2.5 focus-visible:outline-2 focus-visible:outline-[#ffd60a] rounded-2xl"
                >
                  {/* 16:9 YouTube-style poster thumbnail */}
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#141418] border border-[var(--line)] shadow-sm">
                    <img
                      src={poster}
                      alt={`Affiche de service de ${provider.nom} (${provider.m})`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 pointer-events-none"
                    />
                    <span
                      className="absolute top-2.5 left-2.5 inline-flex items-center rounded-sm bg-white/95 px-2 py-0.5 text-[10px] font-extrabold shadow-xs"
                      style={{ color: tradeColor }}
                    >
                      {provider.m}
                    </span>
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-xs px-2 py-0.5 text-[10px] font-extrabold text-white border border-white/15 shadow-xs">
                      <Star
                        className={`w-3 h-3 shrink-0 ${
                          stars > 0 &&
                          parseFloat((getRatingLabel(provider.id).replace(',', '.').match(/([0-5](?:\.\d+)?)/)?.[1]) || '0') >= 3.5
                            ? 'fill-[#ffd60a] text-[#ffd60a]'
                            : 'fill-none text-white/75'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="tabular-nums text-white">{stars}</span>
                    </span>
                    <span
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums shadow-sm"
                      style={{ backgroundColor: tradeColor }}
                    >
                      {formatPrice(provider.prix)}
                    </span>
                    {online && (
                      <span
                        className="proxi-live-dot absolute bottom-2.5 left-2.5 !w-3 !h-3 ring-2 ring-white/95 shadow-sm"
                        aria-label="En ligne"
                      />
                    )}
                  </div>

                  {/* YouTube-style avatar + title row beneath the thumbnail */}
                  <div className="flex items-start gap-2.5 px-0.5">
                    {provider.img ? (
                      <img
                        src={provider.img}
                        alt={provider.nom}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover object-top shrink-0 border border-[var(--line)]"
                      />
                    ) : (
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-display font-extrabold text-xs shrink-0"
                        style={{ backgroundColor: tradeColor }}
                      >
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display font-extrabold text-sm sm:text-[15px] text-[var(--ink)] truncate leading-snug">
                        {provider.nom} — {provider.sv.split(',')[0]?.trim() || provider.m}
                      </h3>
                      <p className="text-xs text-[var(--mute)] truncate">
                        {provider.q} · {provider.ans} ans d’expérience
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 2: "Professionnels" — 2-column stacked tilted photo/monogram trade cards matching screenshot */}
      {presentProviders.length > 0 && (() => {
        const map = new Map<string, Provider[]>();
        for (const p of presentProviders) {
          const arr = map.get(p.m) || [];
          arr.push(p);
          map.set(p.m, arr);
        }
        const proGroups = Array.from(map.entries())
          .map(([trade, items]) => {
            const withImg = items.find((x) => Boolean(x.img));
            return {
              trade,
              count: items.length,
              photo: withImg?.img || '',
              initials: trade.replace(/[^A-Za-zÀ-ÿ]/g, '').slice(0, 2).toUpperCase(),
            };
          })
          .sort(
            (a, b) =>
              Number(Boolean(b.photo)) - Number(Boolean(a.photo)) ||
              b.count - a.count ||
              a.trade.localeCompare(b.trade, 'fr'),
          )
          .slice(0, 6);

        return (
          <section className="space-y-4 pt-3" aria-label={config.prosSectionTitle || 'Professionnels'}>
            <div className="text-center space-y-1.5 border-b border-[var(--line)] pb-3 max-w-xl mx-auto">
              <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#111111] dark:text-white tracking-tight leading-tight">
                {config.prosSectionTitle || 'Professionnels'}
              </h2>
              <p className="text-xs sm:text-sm text-[#4e433c] dark:text-[#d7c3b2]">
                {config.prosSectionSubtitle || 'Contrats au mois et à l’année'}
              </p>
              <p className="text-[11px] font-semibold text-[#6b5344] dark:text-[#cfb299] tabular-nums">
                {presentProviders.length} profil{presentProviders.length > 1 ? 's' : ''} disponible{presentProviders.length > 1 ? 's' : ''}
              </p>
              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => (onOpenEmployees ? onOpenEmployees() : onOpenAllCategories())}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#ffd60a] hover:bg-[#f2ca00] text-[#111111] font-display text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                >
                  <span>En savoir plus</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {proGroups.map((group) => {
                const baseColor =
                  config.tradeColors?.[group.trade] || TRADE_COLORS[group.trade] || '#4a2511';
                return (
                  <button
                    key={`pro-cat-${group.trade}`}
                    type="button"
                    onClick={() => onOpenTrade(group.trade)}
                    className="card-3d group relative h-[118px] sm:h-[136px] rounded-[22px] overflow-hidden text-left text-white cursor-pointer"
                    style={{
                      background: `linear-gradient(142deg, color-mix(in srgb, ${baseColor} 56%, #d6d3d1) 0%, color-mix(in srgb, ${baseColor} 48%, #312c29) 48%, color-mix(in srgb, ${baseColor} 38%, #161414) 100%)`,
                    }}
                  >
                    {/* Layered curved diagonal wave shapes inside the card */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 220 136"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                    >
                      <path
                        d="M78,0 C112,26 62,88 128,136 L220,136 L220,0 Z"
                        fill="#000000"
                        fillOpacity="0.14"
                      />
                      <path
                        d="M124,0 C148,40 105,94 176,136 L220,136 L220,0 Z"
                        fill="#000000"
                        fillOpacity="0.12"
                      />
                    </svg>

                    {/* Tilted stacked double rounded-square photo/monogram frame on the right */}
                    <div
                      aria-hidden="true"
                      className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-[66px] h-[66px] sm:w-[78px] sm:h-[78px] pointer-events-none"
                    >
                      <div className="absolute inset-0 -translate-x-1.5 rotate-[-7deg] rounded-[18px] border border-white/30 bg-white/10" />
                      <div className="relative w-full h-full rotate-[6deg] rounded-[18px] overflow-hidden border-2 border-white/35 bg-white/22 shadow-md flex items-center justify-center">
                        {group.photo ? (
                          <img
                            src={group.photo}
                            alt=""
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <span className="font-display font-black text-xl sm:text-2xl text-white tracking-tight drop-shadow-xs">
                            {group.initials}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Left bottom-aligned trade title + count */}
                    <div className="relative z-10 h-full flex flex-col justify-end p-3.5 sm:p-4 pr-[78px] sm:pr-[94px]">
                      <h3 className="font-display font-extrabold text-[14px] sm:text-[16px] text-white leading-tight drop-shadow-xs truncate">
                        {group.trade}
                      </h3>
                      <p className="text-[11px] sm:text-xs font-medium text-white/90 mt-0.5 tabular-nums">
                        {group.count} profil{group.count > 1 ? 's' : ''}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Section 3: Centered "Prestataires" heading in black + description + trade rows */}
      {groupedTrades.length > 0 ? (
        <section
          id="services-section"
          className="space-y-5 pt-4 scroll-mt-24"
          aria-label="Prestataires par métier"
        >
          <div className="text-center space-y-1.5 max-w-xl mx-auto">
            <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#111111] dark:text-white tracking-tight leading-tight">
              {config.providersSectionTitle || 'Prestataires'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--mute)]">
              {config.providersSectionSubtitle ||
                'Découvrez nos artisans disponibles par spécialité et réservez en quelques secondes.'}
            </p>
          </div>

          {groupedTrades.slice(0, 6).map(({ trade, items }, idx) => {
            const tradeColor = config.tradeColors?.[trade] || TRADE_COLORS[trade] || '#4a2511';
            return (
              <ScrollReveal key={trade} delay={idx === 0 ? 0 : (idx % 4) * 50}>
                <div className="space-y-2.5 pt-2.5 border-t border-[var(--line)]">
                  <div
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl"
                    style={{
                      background: `linear-gradient(90deg, color-mix(in srgb, ${tradeColor} 16%, transparent) 0%, transparent 85%)`,
                    }}
                  >
                    <h3
                      className="font-display text-xl sm:text-[22px] font-extrabold tracking-tight truncate leading-tight proxi-trade-title-in"
                      style={{ color: tradeColor, animationDelay: `${(idx % 5) * 45}ms` }}
                    >
                      {trade}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onOpenTrade(trade)}
                      className="text-xs sm:text-sm font-bold hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                      style={{ color: tradeColor }}
                    >
                      Voir tout
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory touch-auto pb-1.5 -mx-1 px-1 proxi-hide-scrollbar">
                    {items.slice(0, 6).map((provider) => (
                      <div
                        key={provider.id}
                        className="w-[41%] min-w-[136px] max-w-[168px] sm:w-[188px] sm:max-w-none shrink-0 snap-start"
                      >
                        <ProviderCard
                          provider={provider}
                          ratingLabel={getRatingLabel(provider.id)}
                          starCount={getStarCount(provider.id)}
                          userCity={userCity}
                          distanceDeltaMeters={distanceDeltaMeters}
                          onOpen={onViewProvider}
                          onOpenComments={onOpenComments}
                          onOpenChat={onOpenChat}
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            );
          })}

          <div className="pt-2 flex items-center justify-center">
            <button
              type="button"
              onClick={() => (onOpenProviders ? onOpenProviders() : onOpenAllCategories())}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#ffd60a] hover:bg-[#f2ca00] text-[#111111] font-display font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <span>En savoir plus</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-8 text-center space-y-3">
          <p className="text-base font-medium text-[var(--ink)]">
            Aucun résultat pour cette recherche.
          </p>
          <p className="text-sm text-[var(--mute)]">
            Changez le mot-clé ou élargissez la distance dans les filtres.
          </p>
          <button
            type="button"
            onClick={() => {
              onClearFilters();
              handleResetSearchBar(true);
              onRadiusChange(1e9);
            }}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--sun)] hover:bg-[var(--sun-hover)] text-white font-semibold text-sm cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}

      {/* Auto-scrolling Showcase: "Réalisations" — continuous horizontal marquee of completed provider works */}
      {showcaseWorks.length > 0 && (
        <ScrollReveal>
          <section
            className="space-y-4 pt-4"
            aria-label="Réalisations des prestataires"
          >
            <div className="max-w-xl mx-auto text-center space-y-1.5 px-2">
              <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#111111] dark:text-white tracking-tight leading-tight">
                Réalisations
              </h2>
              <p className="text-xs sm:text-sm text-[var(--mute)]">
                Découvrez en continu les travaux récents accomplis par nos prestataires.
              </p>
              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => setWorksPaused((p) => !p)}
                  aria-pressed={worksPaused}
                  aria-label={worksPaused ? 'Relancer le défilement des réalisations' : 'Mettre en pause le défilement des réalisations'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#e5e7eb] hover:bg-[#d1d5db] dark:bg-[#323338] dark:hover:bg-[#3f4046] text-[#111111] dark:text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {worksPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                      <span>Lecture</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="relative left-1/2 -translate-x-1/2 w-screen overflow-hidden py-1">
              <div
                className={`proxi-works-track ${worksPaused ? 'is-paused' : ''}`}
              >
                {[...showcaseWorks, ...showcaseWorks].map((entry, idx) => {
                  const { work, provider } = entry;
                  const tradeColor =
                    config.tradeColors?.[provider.m] || TRADE_COLORS[provider.m] || '#4a2511';
                  const initials = provider.nom
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const isDuplicate = idx >= showcaseWorks.length;
                  return (
                    <div
                      key={`${work.id}-${idx}`}
                      className="shrink-0 pr-3 sm:pr-4"
                    >
                      <button
                        type="button"
                        tabIndex={isDuplicate ? -1 : 0}
                        aria-hidden={isDuplicate || undefined}
                        onClick={() => onViewProvider(provider.id)}
                        className="group relative w-[256px] sm:w-[300px] aspect-[16/10] rounded-[18px] overflow-hidden bg-[#1a1a1c] text-left shadow-md border border-black/10 dark:border-white/10 cursor-pointer block"
                      >
                        <img
                          src={work.img}
                          alt={work.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/30 to-black/10"
                        />

                        {/* Pure trade-color tag top-left */}
                        <span
                          className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white shadow-xs"
                          style={{ backgroundColor: tradeColor }}
                        >
                          {provider.m}
                        </span>

                        {/* Bottom realization info + provider link */}
                        <div className="absolute inset-x-0 bottom-0 p-3 space-y-1.5 text-white">
                          <p className="font-display font-extrabold text-sm leading-snug line-clamp-2 drop-shadow-xs">
                            {work.title}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              {provider.img ? (
                                <img
                                  src={provider.img}
                                  alt=""
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  className="w-5 h-5 rounded-full object-cover object-top shrink-0 border border-white/60"
                                />
                              ) : (
                                <span
                                  className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold text-white shrink-0 border border-white/50"
                                  style={{ backgroundColor: tradeColor }}
                                >
                                  {initials}
                                </span>
                              )}
                              <span className="text-[11px] font-bold text-white/95 truncate">
                                {provider.nom}
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-white/80 shrink-0 truncate max-w-[100px]">
                              {work.date || work.lieu}
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* Client Testimonials Section — centered "Avis" title ONLY + contained rounded brown spotlight card */}
      {combinedReviews.length > 0 && (
        <ScrollReveal>
          <section
            className="space-y-3 pt-2"
            aria-label="Avis"
            onMouseEnter={() => setReviewsPaused(true)}
            onMouseLeave={() => setReviewsPaused(false)}
            onTouchStart={() => setReviewsPaused(true)}
            onTouchEnd={() => setReviewsPaused(false)}
          >
            <h2 className="text-center font-display text-2xl sm:text-[28px] font-extrabold text-[#111111] dark:text-white tracking-tight">
              Avis
            </h2>

            {activeReview && (
              <div
                key={`${safeReviewIdx}-${activeReview.client}`}
                className="proxi-flask-card proxi-review-pop rounded-2xl bg-[#6b3e26] text-white p-5 sm:p-6 space-y-3 shadow-md hover:brightness-105 transition-all"
              >
                <button
                  type="button"
                  onClick={onOpenReviews}
                  className="w-full text-left space-y-3 cursor-pointer"
                  aria-label="Voir tous les avis clients"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1" aria-label={`Note ${activeReview.note} sur 5`}>
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s < activeReview.note
                              ? 'text-[#ffd60a] fill-[#ffd60a]'
                              : 'text-white/30'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <Quote className="w-6 h-6 text-[#ffd60a]/80 shrink-0" aria-hidden="true" />
                  </div>
                  <p className="font-display text-lg sm:text-xl font-bold leading-snug">
                    « {activeReview.com} »
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/85">
                    <span className="font-semibold text-[#ffd60a]">{activeReview.client}</span>
                    {getProviderName(activeReview.p) && (
                      <span>
                        Prestation : {getProviderName(activeReview.p)}
                        {getProviderTrade(activeReview.p)
                          ? ` · ${getProviderTrade(activeReview.p)}`
                          : ''}
                      </span>
                    )}
                  </div>
                </button>
                {combinedReviews.length > 1 && (
                  <div className="flex items-center gap-1.5 pt-1">
                    {combinedReviews.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveReviewIdx(idx)}
                        aria-label={`Afficher le témoignage ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === safeReviewIdx
                            ? 'w-6 bg-[#ffd60a]'
                            : 'w-1.5 bg-white/35 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </ScrollReveal>
      )}

      {/* Video Showcase — the VIDEO itself fills the full-bleed edge-to-edge section, BROWN-ORANGE play button */}
      <ScrollReveal>
        <section
          className="relative left-1/2 -translate-x-1/2 w-screen bg-black text-white shadow-xl overflow-hidden"
          aria-label={config.videoSectionTitle || 'En vidéo'}
        >
          {/* Floating minimal controls over top edge of the video */}
          <div className="absolute top-0 inset-x-0 z-20 bg-gradient-to-b from-black/75 via-black/35 to-transparent px-4 sm:px-6 pt-3 pb-7 pointer-events-none">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 pointer-events-auto">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight drop-shadow-sm">
                {config.videoSectionTitle || 'En vidéo'}
              </h2>
              {!filmUrl && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setVideoFilterOpen((o) => !o)}
                    aria-expanded={videoFilterOpen}
                    aria-label="Filtrer les vidéos"
                    className={`min-h-[34px] px-3 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      videoFilterOpen || videoFilter !== 'Tous'
                        ? 'bg-[#d1d5db] text-[#111111] border-transparent'
                        : 'bg-black/40 hover:bg-black/60 backdrop-blur-md border-white/30 text-white'
                    }`}
                  >
                    <Filter className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{videoFilter === 'Tous' ? 'Filtre' : videoFilter}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayingVideoId(null);
                      setVideoIdx((i) => (i - 1 + filteredVideos.length) % filteredVideos.length);
                    }}
                    aria-label="Vidéo précédente"
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayingVideoId(null);
                      setVideoIdx((i) => (i + 1) % filteredVideos.length);
                    }}
                    aria-label="Vidéo suivante"
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {!filmUrl && videoFilterOpen && (
              <div className="max-w-6xl mx-auto mt-2 rounded-2xl bg-black/70 backdrop-blur-md border border-white/20 p-2.5 flex flex-wrap gap-2 pointer-events-auto proxi-flask-sheet">
                {['Tous', ...Array.from(new Set(activeVideos.map((v) => v.trade)))].map(
                  (label) => {
                    const active = videoFilter === label;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          setVideoFilter(label);
                          setVideoIdx(0);
                          setPlayingVideoId(null);
                          setVideoFilterOpen(false);
                        }}
                        className={`min-h-[32px] px-3 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#4a2511] text-white border-transparent'
                            : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  },
                )}
              </div>
            )}
          </div>

          {filmUrl && sanitizeSafeUrl(filmUrl, { allowDataMedia: true, allowBlob: true }) ? (
            <video
              src={sanitizeSafeUrl(filmUrl, { allowDataMedia: true, allowBlob: true })}
              autoPlay
              muted
              loop
              playsInline
              controls
              className="w-full aspect-video sm:aspect-[16/7.2] max-h-[460px] object-cover bg-black block"
            />
          ) : (() => {
            const safeVidIdx = filteredVideos.length ? videoIdx % filteredVideos.length : 0;
            const activeVideo = filteredVideos[safeVidIdx] || activeVideos[0];
            if (!activeVideo) return null;
            const isPlaying = playingVideoId === activeVideo.id;
            const tradeColor = config.tradeColors?.[activeVideo.trade] || TRADE_COLORS[activeVideo.trade] || '#4a2511';
            const safeVideoUrl = sanitizeSafeUrl(activeVideo.videoUrl, {
              allowDataMedia: true,
              allowBlob: true,
            });
            const safeYtId = sanitizeYouTubeId(activeVideo.youtubeId);
            return (
              <div className="relative aspect-video sm:aspect-[16/7.2] max-h-[460px] w-full overflow-hidden bg-black">
                {isPlaying ? (
                  safeVideoUrl ? (
                    <video
                      src={safeVideoUrl}
                      autoPlay
                      controls
                      playsInline
                      className="w-full h-full object-cover bg-black"
                    />
                  ) : safeYtId ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${safeYtId}?autoplay=1&rel=0`}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <div className="relative w-full h-full flex flex-col items-center justify-center p-5 text-center gap-3">
                      <img
                        src={activeVideo.thumb}
                        alt=""
                        className="absolute inset-0 w-full h-full object-cover opacity-40 blur-xs"
                      />
                      <div className="relative z-10 max-w-sm space-y-2.5 proxi-flask-sheet">
                        <p className="font-display text-base sm:text-lg font-extrabold text-white">
                          {activeVideo.title}
                        </p>
                        <p className="text-xs sm:text-sm text-white/90">
                          Ajoutez un lien YouTube ou une vidéo MP4 depuis l’administration pour lancer la lecture.
                        </p>
                        <button
                          type="button"
                          onClick={() => setPlayingVideoId(null)}
                          className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-gradient-to-r from-[#ea580c] to-[#7c2d12] hover:brightness-110 text-white text-xs font-extrabold cursor-pointer transition-all"
                        >
                          Fermer l’aperçu
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingVideoId(activeVideo.id)}
                    className="group relative w-full h-full text-left cursor-pointer block"
                  >
                    <img
                      src={activeVideo.thumb}
                      alt={activeVideo.title}
                      className="w-full h-full object-cover opacity-92 group-hover:scale-[1.03] transition-transform duration-700"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/20 to-black/25"
                    />
                    {/* Central Play button in rich BROWN-ORANGE with fluid pulse */}
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="relative flex items-center justify-center">
                        <span
                          aria-hidden="true"
                          className="proxi-play-pulse absolute w-20 h-16 rounded-2xl bg-gradient-to-br from-[#ea580c]/55 to-[#5c2e14]/55"
                        />
                        <span className="relative w-18 h-13 rounded-2xl bg-gradient-to-br from-[#ea580c] via-[#b45309] to-[#5c2e14] group-hover:brightness-110 border border-white/35 text-white flex items-center justify-center shadow-[0_14px_34px_-6px_rgba(234,88,12,0.75)] transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
                          <Play className="w-7 h-7 fill-white ml-0.5" aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 max-w-6xl mx-auto flex items-end justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <span
                          className="inline-flex items-center rounded-sm px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-white/95"
                          style={{ color: tradeColor }}
                        >
                          {activeVideo.trade}
                        </span>
                        <p className="font-display text-base sm:text-lg font-extrabold text-white truncate drop-shadow-sm">
                          {activeVideo.title}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-sm bg-black/70 px-2 py-0.5 text-xs font-bold text-[#ffd60a] tabular-nums">
                        {activeVideo.duration}
                      </span>
                    </div>
                  </button>
                )}
              </div>
            );
          })()}
        </section>
      </ScrollReveal>

      {/* Black & Gold Luxury Showcase: full-bleed "Pro d'honneur" centered like Avis with glued cards matching video overlay style */}
      <ScrollReveal>
        <section
          className="relative left-1/2 -translate-x-1/2 w-screen bg-[#0a0a0c] text-white pt-6 border-y border-[#d4af37]/45 shadow-2xl overflow-hidden"
          aria-label="Pro d’honneur"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-4 text-center space-y-2.5">
            <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#ffd60a] tracking-tight leading-tight">
              {config.honoredTitle || 'Pro d’honneur'}
            </h2>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() =>
                  servicesScrollRef.current?.scrollBy({ left: -260, behavior: 'smooth' })
                }
                aria-label="Défiler les pros d’honneur vers la gauche"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-[#d4af37]/50 text-[#ffd60a] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenHonored}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#ffd60a] hover:bg-[#f2ca00] text-[#111111] font-display text-xs sm:text-sm font-extrabold shadow-md transition-colors cursor-pointer"
              >
                <span>En savoir plus</span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  servicesScrollRef.current?.scrollBy({ left: 260, behavior: 'smooth' })
                }
                aria-label="Défiler les pros d’honneur vers la droite"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-[#d4af37]/50 text-[#ffd60a] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Glued full-bleed cards separated by a thin vertical gold line, video-style overlay info */}
          <div
            ref={servicesScrollRef}
            className="flex gap-0 overflow-x-auto snap-x snap-mandatory border-t border-[#d4af37]/45 proxi-hide-scrollbar"
          >
            {PORTRAIT_SERVICE_CARDS.filter(
              (item) => !(config.hiddenTrades || []).includes(item.trade),
            ).map((item, idx, arr) => {
              const tColor = config.tradeColors?.[item.trade] || TRADE_COLORS[item.trade] || '#4a2511';
              return (
                <button
                  key={item.trade}
                  type="button"
                  onClick={() => {
                    handleToggleTradeCategory(item.trade);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`proxi-honor-shine group relative w-[166px] sm:w-[210px] h-[192px] sm:h-[222px] shrink-0 snap-start overflow-hidden bg-[#141310] rounded-none cursor-pointer text-left ${
                    idx < arr.length - 1 ? 'border-r border-[#d4af37]/60' : ''
                  }`}
                >
                  <img
                    src={item.img}
                    alt={`${item.label} — ${item.outfit}`}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-[1.06] transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/22 to-black/10"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-2 text-white">
                    <div className="space-y-1 min-w-0">
                      <span
                        className="inline-flex items-center rounded-sm bg-white/95 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider leading-none"
                        style={{ color: tColor }}
                      >
                        {item.label}
                      </span>
                      <p className="font-display font-extrabold text-sm text-white leading-tight truncate drop-shadow-sm">
                        {item.outfit}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-sm bg-black/75 px-1.5 py-0.5 text-[9.5px] font-bold text-[#ffd60a]">
                      Pro
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* Full-bleed scroll-driven Material-style "Pourquoi nous faire confiance" showcase */}
      <TrustShowcase onOpenTrust={onOpenTrust} />

      {/* Full-Screen Search Pop-up Overlay (live from 4 chars; validating blurs keyboard & hides home) */}
      {searchModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Recherche de prestataires et métiers"
          className="fixed inset-0 z-50 bg-[var(--bg)] proxi-search-in flex flex-col"
        >
          {/* Edge-to-edge full-bleed animated map ABOVE search bar */}
          <div className="shrink-0 w-full pt-[env(safe-area-inset-top)]">
            <YangoSearchMapCard
              providers={rawQuery.length > 0 ? modalMatches : providers}
              query={rawQuery}
              selectedTrade={selectedFilters[0] || ''}
              userCity={userCity}
              distanceDeltaMeters={distanceDeltaMeters}
              fullBleed
              compact
              onSelectProvider={(id) => {
                setSearchModalOpen(false);
                setSearchValidated(false);
                onViewProvider(id);
              }}
            />
          </div>

          {/* Sticky Top Search Bar inside Pop-up */}
          <form
            onSubmit={handleValidateModalSearch}
            className="shrink-0 border-b border-[var(--line)] bg-[var(--card)]/95 backdrop-blur-md px-3 sm:px-6 py-3"
          >
            <div className="max-w-4xl mx-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchModalOpen(false);
                  setSearchValidated(false);
                }}
                aria-label="Retour à l’accueil"
                className="w-10 h-10 rounded-full bg-[#e5e7eb] hover:bg-[#d1d5db] dark:bg-[#323338] text-[#4a2511] dark:text-[#e0b084] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="relative flex-1 flex items-center">
                <Search
                  className="w-4 h-4 text-[#6b3e26] dark:text-[#e0b084] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={modalInputRef}
                  type="search"
                  autoFocus={!searchValidated}
                  value={searchQuery}
                  onFocus={() => setSearchValidated(false)}
                  onChange={(e) => {
                    if (selectedFilters.length) onClearFilters();
                    onSearchChange(e.target.value);
                    setSearchValidated(false);
                  }}
                  placeholder={config.homeSearchPlaceholder || 'Nom ou métier (auto dès 4 lettres)…'}
                  aria-label="Taper un nom ou un métier"
                  className="w-full min-h-[46px] pl-10 pr-11 py-2 rounded-full border-2 border-[#6b3e26]/70 focus:border-[#6b3e26] bg-[var(--card-subtle)] text-[#111111] dark:text-[#fbf2e9] text-sm sm:text-base placeholder:text-[var(--mute)]"
                />
                <button
                  type="button"
                  onClick={closeSearchPopupAndClear}
                  aria-label="Effacer et retourner à l’accueil"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[var(--line)]/70 hover:bg-[var(--line)] text-[var(--ink)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="submit"
                className="btn-tap-brown !min-h-[46px] !px-5 text-xs sm:text-sm shrink-0 cursor-pointer"
              >
                OK
              </button>
            </div>
          </form>

          {/* Body: live profiles responding to search */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 pb-10">
            <div className="max-w-4xl mx-auto space-y-5">
              {rawQuery.length > 0 ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4a2511] dark:text-[#e0b084]">
                      {modalMatches.length} profil{modalMatches.length > 1 ? 's' : ''} trouvé{modalMatches.length > 1 ? 's' : ''}
                    </p>
                    <button
                      type="button"
                      onClick={closeSearchPopupAndClear}
                      className="text-xs font-semibold text-[var(--mute)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      Effacer & retour
                    </button>
                  </div>

                  {/* Plain clickable matching trade names WITHOUT background/border/pill */}
                  {modalTradeMatches.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-2 border-b border-[var(--line)]">
                      {modalTradeMatches.map((trade) => (
                        <button
                          key={trade}
                          type="button"
                          onClick={() => {
                            if (selectedFilters.length) onClearFilters();
                            onSearchChange(trade);
                            setSearchValidated(true);
                          }}
                          className="bg-transparent border-0 p-0 text-sm font-semibold text-[#111111] dark:text-[#f4f4f6] hover:text-[#4a2511] dark:hover:text-[#e0b084] hover:underline underline-offset-4 cursor-pointer"
                        >
                          {trade}
                        </button>
                      ))}
                    </div>
                  )}

                  {modalMatches.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                      {modalMatches.map((p) => (
                        <ProviderCard
                          key={p.id}
                          provider={p}
                          ratingLabel={getRatingLabel(p.id)}
                          starCount={getStarCount(p.id)}
                          userCity={userCity}
                          distanceDeltaMeters={distanceDeltaMeters}
                          onOpen={(id) => {
                            setSearchModalOpen(false);
                            setSearchValidated(false);
                            onViewProvider(id);
                          }}
                          compact
                          liked={likedIds.includes(p.id)}
                          commentCount={getCommentCount(p.id)}
                          onToggleLike={onToggleLike}
                          onOpenComments={onOpenComments}
                          onOpenChat={(id) => {
                            setSearchModalOpen(false);
                            setSearchValidated(false);
                            onOpenChat?.(id);
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 text-center space-y-1.5">
                      <p className="text-sm font-bold text-[var(--ink)]">
                        Aucun profil ne correspond à « {rawQuery} ».
                      </p>
                      <p className="text-xs text-[var(--mute)]">
                        Essayez un autre nom ou cliquez sur un métier ci-dessous.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-extrabold text-[#111111] dark:text-[#fbf2e9]">
                      Métiers ({categories.length})
                    </h2>
                    <span className="text-xs text-[var(--mute)]">
                      Cliquez sur un nom
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2.5">
                    {categories.map((trade) => (
                      <button
                        key={trade}
                        type="button"
                        onClick={() => {
                          if (selectedFilters.length) onClearFilters();
                          onSearchChange(trade);
                          setSearchValidated(true);
                        }}
                        className="bg-transparent border-0 p-0 text-sm font-medium text-[#111111] dark:text-[#f4f4f6] hover:text-[#4a2511] dark:hover:text-[#e0b084] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {trade}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
