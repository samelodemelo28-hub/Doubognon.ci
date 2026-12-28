import { createContext, useContext, ReactNode } from 'react';
import { AboutItem, FontPreset, HomeScenarioConfig, SiteConfig } from '../types/proxi';

export const DEFAULT_ADMIN_PWD_HASH =
  '50b309c13c66c99c7f86b46b66ab19eac6e0b1c257a4c47c640be4a60f5b753e';

export const FONT_PRESET_STACKS: Record<FontPreset, { label: string; stack: string }> = {
  finary: {
    label: 'Finary (PP Neue Montreal / Plus Jakarta Sans)',
    stack:
      '"PP Neue Montreal", "Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  inter: {
    label: 'Inter (Moderne & épurée)',
    stack: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  bricolage: {
    label: 'Bricolage Grotesque (Expressive)',
    stack: '"Bricolage Grotesque", system-ui, sans-serif',
  },
  figtree: {
    label: 'Figtree (Douce & lisible)',
    stack: '"Figtree", system-ui, sans-serif',
  },
};

export const DEFAULT_HOME_SCENARIOS: HomeScenarioConfig[] = [
  { key: 'macon', label: 'MAÇON', color: '#b45309', propType: 'macon' },
  { key: 'nettoyage', label: 'NETTOYAGE', color: '#0284c7', propType: 'nettoyage' },
  { key: 'chauffeur', label: 'CHAUFFEUR', color: '#15803d', propType: 'chauffeur' },
  { key: 'plomberie', label: 'PLOMBERIE', color: '#0369a1', propType: 'plomberie' },
  { key: 'electricite', label: 'ÉLECTRICITÉ', color: '#ca8a04', propType: 'electricite' },
  { key: 'coiffure', label: 'COIFFURE', color: '#be185d', propType: 'coiffure' },
  { key: 'peinture', label: 'PEINTURE', color: '#7c3aed', propType: 'peinture' },
  { key: 'jardinage', label: 'JARDINAGE', color: '#16a34a', propType: 'jardinage' },
  { key: 'menuiserie', label: 'MENUISERIE', color: '#92400e', propType: 'menuiserie' },
  { key: 'livraison', label: 'LIVRAISON', color: '#ea580c', propType: 'livraison' },
];

export const DEFAULT_ABOUT_ITEMS: AboutItem[] = [
  {
    id: 'mission',
    title: '1. Qui sommes-nous ?',
    body: 'Doubognon est une plateforme locale conçue pour relier rapidement les particuliers aux prestataires et professionnels qualifiés de leur quartier.',
  },
  {
    id: 'how',
    title: '2. Comment ça marche ?',
    body: 'Recherchez un métier ou un nom, consultez les profils et leurs affiches de service, puis contactez directement ou réservez votre prestation en quelques secondes.',
  },
  {
    id: 'trust',
    title: '3. Confiance & transparence',
    body: 'Les tarifs indicatifs, l’expérience, les réalisations et les avis clients sont affichés clairement pour vous aider à choisir en toute sérénité.',
  },
  {
    id: 'pros',
    title: '4. Pour les prestataires & professionnels',
    body: 'Chaque artisan et technicien peut créer sa vitrine avec photo de profil, photo de couverture et affiche de service pour être visible dans la section « À la une ».',
  },
  {
    id: 'proximity',
    title: '5. Proximité & disponibilité',
    body: 'Grâce au classement par métier et à la localisation, trouvez facilement des intervenants disponibles pour une mission ponctuelle comme pour un contrat mensuel ou annuel.',
  },
];

export function extractYouTubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{6,})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return /^[a-zA-Z0-9_-]{11}$/.test(trimmed) ? trimmed : '';
}

export const DEFAULT_SITE_CONFIG: Required<
  Pick<
    SiteConfig,
    | 'brandPart1'
    | 'brandPart2'
    | 'fontPreset'
    | 'promoEnabled'
    | 'promoTitle'
    | 'promoSubtitle'
    | 'promoCta'
    | 'promoBg'
    | 'welcomeTitle'
    | 'welcomeSubtitle'
    | 'welcomeClientBtn'
    | 'welcomeProviderBtn'
    | 'homeTitle'
    | 'homeSlogans'
    | 'homeSearchPlaceholder'
    | 'footerText'
    | 'animationEnabled'
    | 'animationDurationSec'
    | 'homeScenarios'
  >
> &
  SiteConfig = {
  brandPart1: 'Doubognon',
  brandPart2: '',
  brandColor1: '#4a2511',
  fontPreset: 'finary',
  promoEnabled: true,
  promoTitle: 'Annonce sponsorisée · Devenez prestataire',
  promoSubtitle: 'Recevez des demandes près de chez vous.',
  promoCta: 'Je m’inscris',
  promoBg: '#23140c',
  welcomeTitle: 'Le service vient à vous',
  welcomeSubtitle: 'Qui êtes-vous ?',
  welcomeClientBtn: 'Réserver un service',
  welcomeProviderBtn: 'Prestataire',
  homeTitle: 'Réserver un service',
  homeSlogans: [
    'Trouver plus de 2000 prestataires à votre proximité',
    'Trouver à votre proximité plus de 2000 professionnels',
  ],
  homeSearchPlaceholder: 'Nom ou métier (auto dès 4 lettres)…',
  featuredTitle: 'À la une',
  prosSectionTitle: 'Professionnels',
  prosSectionSubtitle: 'Contrats au mois et à l’année',
  providersSectionTitle: 'Prestataires',
  providersSectionSubtitle: 'Artisans disponibles près de chez vous.',
  reviewsSectionTitle: 'Avis de nos clients',
  videoSectionTitle: 'En vidéo',
  honoredTitle: 'Pro d’honneur',
  trustHeading: 'Pourquoi nous faire confiance',
  aboutItems: DEFAULT_ABOUT_ITEMS,
  footerText: 'Des prestataires et professionnels près de chez vous.',
  animationEnabled: true,
  animationDurationSec: 9,
  homeScenarios: DEFAULT_HOME_SCENARIOS,
  tradeColors: {},
  tradeIcons: {},
  hiddenTrades: [],
  hiddenProviderIds: [],
  customProviders: [],
  providerOverrides: {},
  deletedInfoPages: [],
};

export async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback only if SubtleCrypto is unavailable
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

interface SiteConfigContextValue {
  config: SiteConfig;
  setConfig: (patch: Partial<SiteConfig>) => void;
  replaceConfig: (next: SiteConfig) => void;
  resetConfig: () => void;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  config: DEFAULT_SITE_CONFIG,
  setConfig: () => undefined,
  replaceConfig: () => undefined,
  resetConfig: () => undefined,
});

export function SiteConfigProvider({
  config,
  onChange,
  children,
}: {
  config?: SiteConfig;
  onChange: (next: SiteConfig) => void;
  children: ReactNode;
}) {
  const raw = config || {};
  const isLegacyBrand =
    (raw.brandPart1 === 'PROXI' && raw.brandPart2 === 'PRO') ||
    (raw.brandPart1 === 'Doob' && raw.brandPart2 === 'ollon');
  const merged: SiteConfig = {
    ...DEFAULT_SITE_CONFIG,
    ...raw,
    ...(isLegacyBrand ? { brandPart1: 'Doubognon', brandPart2: '', brandColor1: '#4a2511' } : {}),
  };

  const setConfig = (patch: Partial<SiteConfig>) => {
    onChange({ ...(config || {}), ...patch });
  };

  const replaceConfig = (next: SiteConfig) => {
    onChange(next);
  };

  const resetConfig = () => {
    onChange({});
  };

  return (
    <SiteConfigContext.Provider
      value={{ config: merged, setConfig, replaceConfig, resetConfig }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
