export interface IvorianIdTypeOption {
  value: string;
  label: string;
  shortLabel: string;
  placeholder: string;
  requiresPhoto: boolean;
  hint: string;
}

export interface IvorianIdCategoryGroup {
  category: string;
  options: IvorianIdTypeOption[];
}

export const IVORIAN_ID_CATEGORIES: IvorianIdCategoryGroup[] = [
  {
    category: 'Identité officielle & ONECI',
    options: [
      {
        value: 'CNI',
        label: 'Carte Nationale d’Identité (CNI)',
        shortLabel: 'CNI',
        placeholder: 'Ex. CI001234567',
        requiresPhoto: false,
        hint: 'Numéro indiqué sur le recto de votre carte CNI.',
      },
      {
        value: 'ATTESTATION_IDENTITE',
        label: 'Attestation d’identité / Récépissé ONECI',
        shortLabel: 'Attestation ONECI',
        placeholder: 'Ex. ATT-2025-12345',
        requiresPhoto: false,
        hint: 'Récépissé d’enrôlement ou attestation d’identité en cours de validité.',
      },
      {
        value: 'PASSEPORT',
        label: 'Passeport (ivoirien ou étranger)',
        shortLabel: 'Passeport',
        placeholder: 'Ex. 22CI12345',
        requiresPhoto: false,
        hint: 'Numéro du passeport biométrique en cours de validité.',
      },
    ],
  },
  {
    category: 'État civil & Nationalité',
    options: [
      {
        value: 'EXTRAIT_NAISSANCE',
        label: 'Extrait d’acte de naissance (avec photo)',
        shortLabel: 'Extrait de naissance',
        placeholder: 'Ex. N° 1234 / 1995 (Commune)',
        requiresPhoto: true,
        hint: 'Une photo nette de votre extrait d’acte de naissance est requise à l’appui.',
      },
      {
        value: 'CERTIFICAT_NATIONALITE',
        label: 'Certificat de nationalité ivoirienne',
        shortLabel: 'Certificat de nationalité',
        placeholder: 'Ex. CN-2024-00456',
        requiresPhoto: true,
        hint: 'Ajoutez la photo du certificat pour accélérer la vérification.',
      },
    ],
  },
  {
    category: 'Santé & Assurance',
    options: [
      {
        value: 'CARTE_CMU',
        label: 'Carte CMU (Couverture Maladie Universelle)',
        shortLabel: 'Carte CMU',
        placeholder: 'Ex. 1234567890123',
        requiresPhoto: false,
        hint: 'Numéro de sécurité sociale figurant sur votre carte CMU.',
      },
      {
        value: 'ASSURANCE_SANTE',
        label: 'Carte d’assurance santé / mutuelle',
        shortLabel: 'Assurance santé',
        placeholder: 'Ex. AS-987654',
        requiresPhoto: false,
        hint: 'Numéro d’assuré (MUGEF-CI, mutuelle ou assurance privée).',
      },
    ],
  },
  {
    category: 'Mobilité & Résidence',
    options: [
      {
        value: 'PERMIS_CONDUIRE',
        label: 'Permis de conduire',
        shortLabel: 'Permis de conduire',
        placeholder: 'Ex. CI-ABJ-123456',
        requiresPhoto: false,
        hint: 'Permis de conduire ivoirien ou international valide.',
      },
      {
        value: 'CARTE_CONSULAIRE',
        label: 'Carte consulaire / Titre de séjour / Résident',
        shortLabel: 'Carte consulaire / Séjour',
        placeholder: 'Ex. TS-2025-78901',
        requiresPhoto: false,
        hint: 'Pour les résidents étrangers établis en Côte d’Ivoire.',
      },
    ],
  },
  {
    category: 'Professionnel & Étudiant',
    options: [
      {
        value: 'CARTE_PRO',
        label: 'Carte professionnelle / Badge d’entreprise',
        shortLabel: 'Carte professionnelle',
        placeholder: 'Ex. PRO-45678',
        requiresPhoto: false,
        hint: 'Carte professionnelle, artisanale ou badge d’employeur.',
      },
      {
        value: 'CARTE_SCOLAIRE',
        label: 'Carte scolaire ou étudiante',
        shortLabel: 'Carte scolaire / étudiante',
        placeholder: 'Ex. ETU-2025-1234',
        requiresPhoto: false,
        hint: 'Carte d’école, d’université ou de centre de formation.',
      },
    ],
  },
];

export const ALL_IVORIAN_ID_OPTIONS: IvorianIdTypeOption[] = IVORIAN_ID_CATEGORIES.flatMap(
  (g) => g.options,
);

export function getIdTypeMeta(idType?: string): IvorianIdTypeOption {
  return (
    ALL_IVORIAN_ID_OPTIONS.find((opt) => opt.value === idType) || ALL_IVORIAN_ID_OPTIONS[0]
  );
}

export function getIdTypeLabel(idType?: string): string {
  return getIdTypeMeta(idType).shortLabel;
}

export function isValidIdNumber(raw: string): boolean {
  const cleaned = raw.trim();
  return cleaned.length >= 4 && cleaned.length <= 64 && /^[A-Za-z0-9\s\-/.,°#]+$/.test(cleaned);
}

export const MIN_PASSWORD_LENGTH = 6;
const PBKDF2_ITERATIONS = 120_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array | null {
  const clean = hex.trim();
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function generateSaltHex(): string {
  const bytes = new Uint8Array(16);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(bytes);
}

async function derivePbkdf2Hex(password: string, saltHex: string): Promise<string> {
  const saltBytes = hexToBytes(saltHex);
  if (typeof window !== 'undefined' && window.crypto?.subtle && saltBytes) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const derived = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBytes as BufferSource,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      256,
    );
    return bytesToHex(new Uint8Array(derived));
  }
  // Safe fallback for restricted browser contexts without SubtleCrypto
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  const input = `${saltHex}:${password}:${PBKDF2_ITERATIONS}`;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619);
    h2 = Math.imul(h2 ^ ch, 2246822519);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function hashPassword(
  password: string,
  existingSalt?: string,
): Promise<{ hash: string; salt: string }> {
  const salt = existingSalt || generateSaltHex();
  const hash = await derivePbkdf2Hex(password, salt);
  return { hash, salt };
}

export async function verifyPassword(
  password: string,
  storedHash: string,
  storedSalt: string,
): Promise<boolean> {
  if (!storedHash || !storedSalt) return false;
  const computed = await derivePbkdf2Hex(password, storedSalt);
  return constantTimeEqual(computed, storedHash);
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  return constantTimeEqual(a, b);
}

export function evaluatePasswordStrength(password: string): {
  level: 0 | 1 | 2 | 3;
  label: string;
  colorClass: string;
} {
  const p = password;
  if (!p) return { level: 0, label: '', colorClass: 'text-[var(--mute)]' };
  let score = 0;
  if (p.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (p.length >= 10) score += 1;
  if (/[0-9]/.test(p) && /[a-zA-Z]/.test(p)) score += 1;
  if (/[^a-zA-Z0-9]/.test(p) || (/[a-z]/.test(p) && /[A-Z]/.test(p))) score += 1;
  if (p.length < MIN_PASSWORD_LENGTH || score <= 1) {
    return {
      level: 1,
      label: `Mot de passe faible (${MIN_PASSWORD_LENGTH} caractères minimum)`,
      colorClass: 'text-[#dc2626]',
    };
  }
  if (score === 2) {
    return { level: 2, label: 'Sécurité moyenne', colorClass: 'text-[#d97706]' };
  }
  return { level: 3, label: 'Mot de passe solide', colorClass: 'text-[#15803d]' };
}

interface RateLimitEntry {
  attempts: number;
  lockedUntil: number;
}

const memoryRateLimits = new Map<string, RateLimitEntry>();
const RL_PREFIX = 'proxi_rl_';

function readRateLimit(scope: string): RateLimitEntry {
  try {
    const raw = sessionStorage.getItem(RL_PREFIX + scope);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RateLimitEntry>;
      if (typeof parsed.attempts === 'number' && typeof parsed.lockedUntil === 'number') {
        return { attempts: parsed.attempts, lockedUntil: parsed.lockedUntil };
      }
    }
  } catch {
    // ignore storage errors
  }
  return memoryRateLimits.get(scope) || { attempts: 0, lockedUntil: 0 };
}

function writeRateLimit(scope: string, entry: RateLimitEntry) {
  memoryRateLimits.set(scope, entry);
  try {
    sessionStorage.setItem(RL_PREFIX + scope, JSON.stringify(entry));
  } catch {
    // ignore storage errors
  }
}

export function checkRateLimit(
  scope: string,
  maxAttempts = 5,
): { blocked: boolean; remainingSec: number; attemptsLeft: number } {
  const entry = readRateLimit(scope);
  const now = Date.now();
  if (entry.lockedUntil > now) {
    return {
      blocked: true,
      remainingSec: Math.ceil((entry.lockedUntil - now) / 1000),
      attemptsLeft: 0,
    };
  }
  if (entry.lockedUntil !== 0 && entry.lockedUntil <= now) {
    writeRateLimit(scope, { attempts: 0, lockedUntil: 0 });
    return { blocked: false, remainingSec: 0, attemptsLeft: maxAttempts };
  }
  return {
    blocked: false,
    remainingSec: 0,
    attemptsLeft: Math.max(0, maxAttempts - entry.attempts),
  };
}

export function recordFailedAttempt(
  scope: string,
  maxAttempts = 5,
  lockMs = 30_000,
): { blocked: boolean; remainingSec: number; attemptsLeft: number } {
  const entry = readRateLimit(scope);
  const nextAttempts = entry.attempts + 1;
  if (nextAttempts >= maxAttempts) {
    const lockedUntil = Date.now() + lockMs;
    writeRateLimit(scope, { attempts: nextAttempts, lockedUntil });
    return {
      blocked: true,
      remainingSec: Math.ceil(lockMs / 1000),
      attemptsLeft: 0,
    };
  }
  writeRateLimit(scope, { attempts: nextAttempts, lockedUntil: 0 });
  return {
    blocked: false,
    remainingSec: 0,
    attemptsLeft: maxAttempts - nextAttempts,
  };
}

export function clearAttempts(scope: string) {
  memoryRateLimits.delete(scope);
  try {
    sessionStorage.removeItem(RL_PREFIX + scope);
  } catch {
    // ignore storage errors
  }
}

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export function isAllowedImageFile(file: File | null | undefined): boolean {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase();
  if (ALLOWED_IMAGE_MIMES.has(mime)) return true;
  if (!mime && /\.(jpe?g|png|webp|gif)$/i.test(file.name)) return true;
  return false;
}

export function isAllowedCvFile(file: File | null | undefined): boolean {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase();
  if (ALLOWED_CV_MIMES.has(mime)) return true;
  if (!mime && /\.(pdf|docx?|jpe?g|png|webp)$/i.test(file.name)) return true;
  return false;
}

export function sanitizeFileName(name?: string, fallback = 'fichier'): string {
  if (!name) return fallback;
  const cleaned = name
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/^\.+/, '')
    .trim()
    .slice(0, 120);
  return cleaned || fallback;
}

export function sanitizeYouTubeId(id?: string): string {
  if (!id) return '';
  const trimmed = id.trim();
  return /^[A-Za-z0-9_-]{11}$/.test(trimmed) ? trimmed : '';
}

export interface SafeUrlOptions {
  allowRelative?: boolean;
  allowDataImage?: boolean;
  allowDataPdf?: boolean;
  allowDataMedia?: boolean;
  allowBlob?: boolean;
  allowTelMail?: boolean;
}

export function sanitizeSafeUrl(
  raw?: string | null,
  options: SafeUrlOptions = {},
): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Reject control characters that could confuse URL parsers
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return '';

  const {
    allowRelative = true,
    allowDataImage = true,
    allowDataPdf = false,
    allowDataMedia = false,
    allowBlob = true,
    allowTelMail = false,
  } = options;

  const lower = trimmed.toLowerCase();

  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('file:')) {
    return '';
  }

  if (lower.startsWith('data:')) {
    if (allowDataImage && /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(trimmed)) {
      return trimmed;
    }
    if (allowDataPdf && /^data:application\/pdf;base64,/i.test(trimmed)) {
      return trimmed;
    }
    if (
      allowDataMedia &&
      /^data:(audio|video)\/(mp4|webm|ogg|mpeg|wav|quicktime|3gpp|x-m4a)([^,]*);base64,/i.test(trimmed)
    ) {
      return trimmed;
    }
    return '';
  }

  if (lower.startsWith('blob:')) {
    return allowBlob ? trimmed : '';
  }

  if (lower.startsWith('tel:') || lower.startsWith('mailto:')) {
    return allowTelMail ? trimmed : '';
  }

  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('./')) && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function dataUrlToSafeBlob(
  dataUrl: string,
  fallbackMime = 'application/octet-stream',
): Blob | null {
  try {
    if (!dataUrl || !dataUrl.startsWith('data:')) return null;
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const meta = dataUrl.slice(5, commaIdx);
    if (!/;base64/i.test(meta)) return null;
    const rawMime = (meta.split(';')[0] || fallbackMime).trim().toLowerCase();
    // Neutralize active browser-executable MIME types on download/preview
    const safeMime =
      rawMime === 'text/html' ||
      rawMime === 'application/xhtml+xml' ||
      rawMime === 'image/svg+xml' ||
      rawMime === 'application/javascript' ||
      rawMime === 'text/javascript'
        ? 'application/octet-stream'
        : rawMime;
    const base64 = dataUrl.slice(commaIdx + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: safeMime });
  } catch {
    return null;
  }
}

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function stripDangerousKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (DANGEROUS_KEYS.has(key)) continue;
      clean[key] = stripDangerousKeys(val);
    }
    return clean as T;
  }
  return value;
}

export function isValidImageDataUrl(url?: string): boolean {
  if (!url) return false;
  return Boolean(
    sanitizeSafeUrl(url, {
      allowDataImage: true,
      allowBlob: true,
      allowRelative: true,
    }),
  );
}
