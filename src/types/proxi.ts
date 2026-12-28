export type UserRole = 'c' | 'p';

export type ViewName =
  | 'start'
  | 'home'
  | 'avis'
  | 'regc'
  | 'regp'
  | 'voir'
  | 'metier'
  | 'categories'
  | 'page'
  | 'pourquoi'
  | 'admin'
  | 'inscr'
  | 'conn'
  | 'cmds'
  | 'profil'
  | 'dash'
  | 'employes'
  | 'honneur'
  | 'chat';

export type ClientTab =
  | 'Aperçu'
  | 'Discussions'
  | 'Abonnements'
  | 'Publications'
  | 'Mes avis'
  | 'Profil';

export type ProviderTab =
  | 'Stats'
  | 'Discussions'
  | 'Commandes'
  | 'Annulées'
  | 'Avis'
  | 'Mes services'
  | 'Publications';

export type TravelMode = 'pied' | 'véhicule';

export interface Provider {
  id: number;
  nom: string;
  m: string;
  d: number;
  ans: number;
  q: string;
  tel: string;
  wa?: string;
  idType?: string;
  cni?: string;
  idPhoto?: string;
  cvUrl?: string;
  cvName?: string;
  cvMime?: string;
  prix: number;
  bio: string;
  sv: string;
  img?: string;
  coverImg?: string;
  posterImg?: string;
  vu?: number;
  boosted?: boolean;
  subscriptionActive?: boolean;
  subscriptionPrice?: number;
  subscriptionMethod?: 'Wave' | 'Orange Money' | 'MTN MoMo';
  subscriptionPhone?: string;
  subscriptionRef?: string;
  subscriptionExpiresAt?: number;
}

export interface UserAccount {
  role: UserRole;
  nom: string;
  tel: string;
  q: string;
  idType?: string;
  cni?: string;
  idPhoto?: string;
  email?: string;
  mdp?: string; // legacy plaintext only, migrated to mdpHash/mdpSalt on login
  mdpHash?: string;
  mdpSalt?: string;
  rememberDevice?: boolean;
  img?: string;
}

export interface Order {
  id: number;
  p: number;
  e: number; // -2: cancelled by client, -1: refused, 0..4: ETAT_LABELS index
  mine?: boolean;
  client: string;
  note?: number;
  com?: string;
  ref?: number[];
  proofImg?: string;
  proofPlace?: string;
  completedAt?: number;
}

export interface CompletedWork {
  id: number;
  p: number;
  title: string;
  lieu: string;
  img: string;
  date: string;
  orderId?: number;
}

export interface ReviewItem {
  p: number;
  note: number;
  client: string;
  com: string;
}

export interface CommentItem {
  p: number;
  client: string;
  com: string;
}

export interface Publication {
  id: number;
  p: number;
  txt: string;
  img?: string;
}

export interface PublicationComment {
  id: number;
  pub: number;
  client: string;
  com: string;
  rep?: string;
}

export interface HomeScenarioConfig {
  key: string;
  label: string;
  color: string;
  propType?:
    | 'macon'
    | 'nettoyage'
    | 'chauffeur'
    | 'plomberie'
    | 'electricite'
    | 'coiffure'
    | 'peinture'
    | 'jardinage'
    | 'menuiserie'
    | 'livraison';
}

export type FontPreset = 'finary' | 'inter' | 'bricolage' | 'figtree';

export interface VideoItem {
  id: string;
  trade: string;
  title: string;
  duration: string;
  youtubeId?: string;
  videoUrl?: string;
  thumb?: string;
}

export interface AboutItem {
  id: string;
  title: string;
  body: string;
}

export interface SiteConfig {
  brandPart1?: string;
  brandPart2?: string;
  brandColor1?: string;
  brandColor2?: string;
  customLogoUrl?: string;
  fontPreset?: FontPreset;
  primaryColor?: string;
  accentColor?: string;
  pageBgColor?: string;
  inkColor?: string;
  promoEnabled?: boolean;
  promoTitle?: string;
  promoSubtitle?: string;
  promoCta?: string;
  promoBg?: string;
  promoImageUrl?: string;
  welcomeTitle?: string;
  welcomeSubtitle?: string;
  welcomeClientBtn?: string;
  welcomeProviderBtn?: string;
  welcomeBackdropUrl?: string;
  homeTitle?: string;
  homeSlogans?: string[];
  homeSearchPlaceholder?: string;
  featuredTitle?: string;
  prosSectionTitle?: string;
  prosSectionSubtitle?: string;
  providersSectionTitle?: string;
  providersSectionSubtitle?: string;
  reviewsSectionTitle?: string;
  videoSectionTitle?: string;
  honoredTitle?: string;
  trustHeading?: string;
  videos?: VideoItem[];
  aboutItems?: AboutItem[];
  footerText?: string;
  animationEnabled?: boolean;
  animationDurationSec?: number;
  homeScenarios?: HomeScenarioConfig[];
  tradeColors?: Record<string, string>;
  tradeIcons?: Record<string, string>;
  hiddenTrades?: string[];
  hiddenProviderIds?: number[];
  customProviders?: Provider[];
  providerOverrides?: Record<number, Partial<Provider>>;
  deletedInfoPages?: string[];
  hiddenPublicationIds?: number[];
  hiddenReviewKeys?: string[];
  adminPwdHash?: string;
  adminPwdSalt?: string;
}

export type ChatMessageKind = 'text' | 'image' | 'video' | 'file' | 'audio';

export type ChatWallpaper = 'cream' | 'sand' | 'dark';

export interface ChatThreadSettings {
  muted?: boolean;
  blocked?: boolean;
  wallpaper?: ChatWallpaper;
}

export interface ChatMessage {
  id: string;
  providerId: number;
  sender: 'c' | 'p';
  senderName: string;
  senderAvatar?: string;
  text: string;
  createdAt: number;
  kind?: ChatMessageKind;
  mediaUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileMime?: string;
  durationSec?: number;
}

export interface ProxiState {
  u: UserAccount | null;
  actif: boolean;
  o: Order[];
  pro: Provider | null;
  compte?: Partial<Record<UserRole, UserAccount>>;
  fav?: number[];
  com?: CommentItem[];
  cats?: string[];
  pubs?: Publication[];
  pc?: PublicationComment[];
  mode?: TravelMode;
  gps?: boolean;
  txt?: Record<string, string>;
  photos?: string[];
  sansAdmin?: boolean;
  autoLogoutMin?: number;
  works?: CompletedWork[];
  likes?: number[];
  messages?: ChatMessage[];
  chatReadAt?: Record<number, number>;
  chatSettings?: Record<number, ChatThreadSettings>;
  siteConfig?: SiteConfig;
}

export interface HistoryEntry {
  vue: ViewName;
  arg: string | number;
  scrollY?: number;
}

export type PlaceCategory =
  | 'Pharmacies'
  | 'Restaurants'
  | 'Hôtels'
  | 'Supermarchés'
  | 'Hôpitaux';
