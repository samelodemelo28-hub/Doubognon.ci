import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Bell,
  BellOff,
  Briefcase,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  MapPin,
  Mic,
  MicOff,
  MoreVertical,
  Music,
  Palette,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Receipt,
  RefreshCw,
  Search,
  Send,
  Star,
  Trash2,
  User,
  Video,
  VideoOff,
  Volume2,
  X,
} from 'lucide-react';
import {
  cropImageToDataUrl,
  isProviderPresent,
  normalizeText,
  ORDER_STATUS_LABELS,
  TRADE_COLORS,
} from '../data/proxiData';
import {
  dataUrlToSafeBlob,
  isAllowedImageFile,
  sanitizeFileName,
  sanitizeSafeUrl,
} from '../lib/security';
import {
  ChatMessage,
  ChatMessageKind,
  ChatThreadSettings,
  ChatWallpaper,
  Order,
  Provider,
  UserRole,
} from '../types/proxi';

export interface ChatAttachmentPayload {
  kind?: ChatMessageKind;
  mediaUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileMime?: string;
  durationSec?: number;
}

interface ChatThreadModalProps {
  provider: Provider;
  role: UserRole | null;
  currentUserName: string;
  currentUserAvatar?: string;
  currentUserPhone?: string;
  currentUserQuarter?: string;
  clientAvatar?: string;
  messages: ChatMessage[];
  order?: Order;
  settings?: ChatThreadSettings;
  onSendMessage: (
    providerId: number,
    text: string,
    attachment?: ChatAttachmentPayload,
  ) => void;
  onClearMessages?: (providerId: number) => void;
  onUpdateSettings?: (providerId: number, patch: Partial<ChatThreadSettings>) => void;
  onCreateOrder: (providerId: number) => void;
  onAdvanceOrder: (orderId: number) => void;
  onRateOrder?: (orderId: number, note: number, comment: string) => void;
  onOpenProfile: (providerId: number) => void;
  onClose: () => void;
  fullPage?: boolean;
}

const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024; // 4 Mo limit for local device storage

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 Ko';
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function pickAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  const candidates = [
    'audio/mp4',
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

function dataUrlToBlob(dataUrl: string, fallbackMime = 'application/octet-stream'): Blob | null {
  return dataUrlToSafeBlob(dataUrl, fallbackMime);
}

function triggerFileDownload(mediaUrl: string, fileName: string, mime?: string) {
  const safeName = sanitizeFileName(fileName, 'fichier');
  const blob = dataUrlToSafeBlob(mediaUrl, mime);
  const safeFallback = sanitizeSafeUrl(mediaUrl, {
    allowDataImage: true,
    allowDataPdf: true,
    allowDataMedia: true,
    allowBlob: true,
  });
  const href = blob ? URL.createObjectURL(blob) : safeFallback;
  if (!href) return;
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
}

function readFileAsDataUrl(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

function getFileExtensionLabel(fileName?: string, fileMime?: string): string {
  const ext = fileName?.includes('.') ? fileName.split('.').pop()?.toUpperCase() : '';
  if (ext && ext.length <= 5) return ext;
  if (fileMime?.includes('pdf')) return 'PDF';
  if (fileMime?.includes('word') || fileMime?.includes('document')) return 'DOC';
  if (fileMime?.includes('sheet') || fileMime?.includes('excel')) return 'XLS';
  if (fileMime?.includes('presentation') || fileMime?.includes('powerpoint')) return 'PPT';
  if (fileMime?.includes('zip') || fileMime?.includes('compressed')) return 'ZIP';
  if (fileMime?.startsWith('text/')) return 'TXT';
  return 'DOC';
}

function decodeTextPreview(dataUrl: string, fileMime?: string, fileName?: string): string | null {
  const isText =
    Boolean(fileMime?.startsWith('text/')) ||
    Boolean(fileMime?.includes('json')) ||
    /\.(txt|csv|md|json|log)$/i.test(fileName || '');
  if (!isText) return null;
  try {
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const raw = atob(dataUrl.slice(commaIdx + 1));
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes).slice(0, 6000);
  } catch {
    return null;
  }
}

function SenderAvatar({
  src,
  name,
  isProvider,
  onClick,
}: {
  src?: string;
  name: string;
  isProvider: boolean;
  onClick?: () => void;
}) {
  const safeSrc = useMemo(
    () => (src ? sanitizeSafeUrl(src, { allowDataImage: true }) : null),
    [src],
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  const initials = (name || (isProvider ? 'PR' : 'CL'))
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const inner = (
    <span className="relative inline-flex shrink-0">
      <span
        className={`w-9 h-9 rounded-full overflow-hidden flex items-center justify-center font-display text-[11px] font-extrabold shadow-sm border-2 ${
          isProvider
            ? 'border-[#ffd60a] bg-[#4a2511] text-[#ffd60a]'
            : 'border-[#60a5fa] bg-[#1e40af] text-white'
        }`}
      >
        {safeSrc && !failed ? (
          <img
            src={safeSrc}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <span>{initials || (isProvider ? 'PR' : 'CL')}</span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-[#f5efe6] dark:ring-[#15110e] shadow-xs ${
          isProvider
            ? 'bg-[#ffd60a] text-[#4a2511]'
            : 'bg-[#1e3a8a] text-[#bfdbfe]'
        }`}
      >
        {isProvider ? (
          <Briefcase className="w-2.5 h-2.5" strokeWidth={2.5} />
        ) : (
          <User className="w-2.5 h-2.5" strokeWidth={2.5} />
        )}
      </span>
    </span>
  );

  if (isProvider && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Voir le profil du prestataire ${name}`}
        title={`Voir le profil de ${name}`}
        className="shrink-0 cursor-pointer transition-transform active:scale-90 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#ffd60a] rounded-full"
      >
        {inner}
      </button>
    );
  }

  return (
    <span
      title={`${name} (${isProvider ? 'Prestataire' : 'Réservateur'})`}
      aria-label={`Avatar de ${name}`}
      className="shrink-0"
    >
      {inner}
    </span>
  );
}

function VoiceNoteBubble({
  src,
  fileName,
  fileMime,
  durationSec,
  isProviderSender,
}: {
  src: string;
  fileName?: string;
  fileMime?: string;
  durationSec?: number;
  isProviderSender: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [total, setTotal] = useState(durationSec || 0);
  const [playError, setPlayError] = useState('');

  const playableSrc = useMemo(() => {
    const blob = dataUrlToBlob(src, fileMime || 'audio/webm');
    return blob ? URL.createObjectURL(blob) : src;
  }, [src, fileMime]);

  useEffect(() => {
    return () => {
      if (playableSrc.startsWith('blob:')) URL.revokeObjectURL(playableSrc);
    };
  }, [playableSrc]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      setElapsed(audio.currentTime || 0);
      const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : total;
      if (dur > 0) setProgress(Math.min(100, (audio.currentTime / dur) * 100));
    };
    const onMeta = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setTotal(audio.duration);
      }
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
      setElapsed(0);
    };
    const onErr = () => {
      setPlaying(false);
      setPlayError('Lecture impossible sur cet appareil. Téléchargez le vocal.');
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onErr);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onErr);
    };
  }, [total]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setPlayError('');
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false);
          setPlayError('Format audio non lisible ici. Utilisez Télécharger.');
        });
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : total;
    if (!dur || dur <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * dur;
    setProgress(ratio * 100);
    setElapsed(audio.currentTime);
  };

  return (
    <div className="space-y-1 min-w-[205px] sm:min-w-[235px]">
      <div className="flex items-center gap-2.5 py-0.5">
        <audio ref={audioRef} src={playableSrc} preload="metadata" className="hidden" />
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Mettre en pause le message vocal' : 'Écouter le message vocal'}
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95 ${
            isProviderSender
              ? 'bg-[#ffd60a] text-[#4a2511]'
              : 'bg-white text-[#1e40af]'
          }`}
        >
          {playing ? (
            <Pause className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
          )}
        </button>
        <div className="flex-1 min-w-0 space-y-1">
          <div
            onClick={handleSeek}
            role="slider"
            aria-label="Position de lecture"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            className="h-2 rounded-full overflow-hidden cursor-pointer bg-white/25"
          >
            <div
              className={`h-full rounded-full transition-all ${
                isProviderSender ? 'bg-[#ffd60a]' : 'bg-[#bfdbfe]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] tabular-nums text-white/85">
            <span>Message vocal</span>
            <span>{formatDuration(playing ? elapsed : total || durationSec || 0)}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => triggerFileDownload(src, fileName || 'vocal.webm', fileMime)}
          aria-label="Télécharger le vocal"
          title="Télécharger"
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:bg-white/20 text-white/90"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
      {playError && (
        <p className={`text-[10px] font-semibold ${isProviderSender ? 'text-[#ffd60a]' : 'text-[#dc2626]'}`}>
          {playError}
        </p>
      )}
    </div>
  );
}

const WALLPAPER_STYLES: Record<ChatWallpaper, { label: string; cls: string }> = {
  cream: {
    label: 'Crème',
    cls: 'bg-[#f5efe8] dark:bg-[#16110e]',
  },
  sand: {
    label: 'Sable',
    cls: 'bg-[#eadccf] dark:bg-[#221914]',
  },
  dark: {
    label: 'Nuit',
    cls: 'bg-[#2a201b] dark:bg-[#0e0a08]',
  },
};

export function ChatThreadModal({
  provider,
  role,
  currentUserAvatar,
  currentUserPhone,
  currentUserQuarter,
  clientAvatar,
  messages,
  order,
  settings,
  onSendMessage,
  onClearMessages,
  onUpdateSettings,
  onCreateOrder,
  onAdvanceOrder,
  onRateOrder,
  onOpenProfile,
  onClose,
  fullPage = false,
}: ChatThreadModalProps) {
  const [draft, setDraft] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [attachOpen, setAttachOpen] = useState(false);
  const [attachTab, setAttachTab] = useState<'send' | 'shared'>('send');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<ChatMessage | null>(null);
  const [copiedTel, setCopiedTel] = useState(false);

  // Mandatory review state
  const [reviewStars, setReviewStars] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordStreamRef = useRef<MediaStream | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartRef = useRef<number>(0);
  const cancelRecordRef = useRef<boolean>(false);

  // Call overlay state (voice or video)
  const [callMode, setCallMode] = useState<'voice' | 'video' | null>(null);
  const [callSec, setCallSec] = useState(0);
  const [callConnected, setCallConnected] = useState(false);
  const [callMuted, setCallMuted] = useState(false);
  const [callCamOff, setCallCamOff] = useState(false);
  const [callSpeaker, setCallSpeaker] = useState(false);
  const [callFacing, setCallFacing] = useState<'user' | 'environment'>('user');
  const [callNote, setCallNote] = useState('');
  const [callRetryTick, setCallRetryTick] = useState(0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const callStreamRef = useRef<MediaStream | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);
  const reviewFormRef = useRef<HTMLFormElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const nativeAudioInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isMuted = Boolean(settings?.muted);
  const isBlocked = Boolean(settings?.blocked);
  const wallpaper: ChatWallpaper = settings?.wallpaper || 'cream';

  const online = isProviderPresent(provider);
  const cleanTel = provider.tel.replace(/[^0-9+]/g, '');
  const waDigits = (provider.wa || provider.tel).replace(/[^0-9]/g, '');
  const tradeColor = TRADE_COLORS[provider.m] || '#4a2511';
  const handle = normalizeText(provider.m).replace(/[^a-z0-9]/g, '') || 'service';
  const needsMandatoryReview =
    Boolean(order) && order!.e === 4 && typeof order!.note !== 'number' && role !== 'p';

  const threadMessages = useMemo<ChatMessage[]>(() => {
    if (messages.length > 0) return messages;
    return [
      {
        id: `seed-${provider.id}`,
        providerId: provider.id,
        sender: 'p',
        senderName: provider.nom,
        text: `Bonjour ! Je suis disponible pour vos besoins en ${provider.m} à ${provider.q}. Décrivez votre besoin ici pour échanger ou lancer un suivi.`,
        createdAt: Date.now() - 120_000,
      },
    ];
  }, [messages, provider.id, provider.m, provider.nom, provider.q]);

  const visibleMessages = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    if (!searchOpen || !q) return threadMessages;
    return threadMessages.filter(
      (m) =>
        normalizeText(m.text).includes(q) ||
        normalizeText(m.fileName || '').includes(q),
    );
  }, [searchOpen, searchQuery, threadMessages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (lightboxImg) {
        setLightboxImg(null);
      } else if (callMode) {
        endCall();
      } else if (attachOpen) {
        setAttachOpen(false);
      } else if (menuOpen) {
        setMenuOpen(false);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (scrollRef.current && !searchOpen) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [threadMessages.length, searchOpen]);

  useEffect(() => {
    if (needsMandatoryReview && reviewFormRef.current) {
      reviewFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [needsMandatoryReview]);

  // Cleanup recording & call media streams on unmount
  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      recordStreamRef.current?.getTracks().forEach((t) => t.stop());
      callStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const sharedAttachments = useMemo(
    () =>
      threadMessages.filter(
        (m) =>
          (m.kind === 'image' ||
            m.kind === 'video' ||
            m.kind === 'file' ||
            m.kind === 'audio') &&
          Boolean(m.mediaUrl),
      ),
    [threadMessages],
  );

  // Keep preview video element synced with active stream even after cam toggle or switch
  useEffect(() => {
    if (callMode === 'video' && !callCamOff && localVideoRef.current && callStreamRef.current) {
      localVideoRef.current.srcObject = callStreamRef.current;
      localVideoRef.current.play().catch(() => undefined);
    }
  }, [callMode, callCamOff]);

  // Call timer + gentle ringback tone + robust mic/camera stream acquisition
  useEffect(() => {
    if (!callMode) {
      setCallSec(0);
      setCallConnected(false);
      setCallMuted(false);
      setCallCamOff(false);
      setCallNote('');
      setCopiedTel(false);
      callStreamRef.current?.getTracks().forEach((t) => t.stop());
      callStreamRef.current = null;
      return;
    }

    let cancelled = false;
    const timer = window.setInterval(() => setCallSec((s) => s + 1), 1000);
    const connectTimer = window.setTimeout(() => {
      if (!cancelled) setCallConnected(true);
    }, 2200);

    // Subtle Web Audio ringback beep during the short ringing phase
    let audioCtx: AudioContext | null = null;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 440;
        gain.gain.value = 0.03;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.55);
      }
    } catch {
      // Ignore if browser blocks autoplay audio
    }

    const startMedia = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCallNote(
          callMode === 'video'
            ? 'Caméra indisponible dans ce navigateur. Utilisez « Appeler par téléphone » ou WhatsApp ci-dessous.'
            : 'Micro navigateur indisponible. Touchez « Appeler par téléphone » pour un appel direct.',
        );
        return;
      }

      if (callMode === 'video') {
        const attempts: MediaStreamConstraints[] = [
          { video: { facingMode: callFacing }, audio: true },
          { video: { facingMode: callFacing }, audio: false },
          { video: true, audio: false },
        ];
        let stream: MediaStream | null = null;
        let hasAudio = false;
        for (const constraints of attempts) {
          try {
            stream = await navigator.mediaDevices.getUserMedia(constraints);
            hasAudio = Boolean(constraints.audio) && stream.getAudioTracks().length > 0;
            break;
          } catch {
            // try next fallback constraint
          }
        }
        if (cancelled) {
          stream?.getTracks().forEach((t) => t.stop());
          return;
        }
        if (stream) {
          callStreamRef.current?.getTracks().forEach((t) => t.stop());
          callStreamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
            localVideoRef.current.play().catch(() => undefined);
          }
          setCallNote(
            hasAudio
              ? 'Caméra et micro actifs (aperçu local — pour joindre le correspondant sur son téléphone, utilisez Appel direct ou WhatsApp).'
              : 'Caméra active sans micro (micro non autorisé ou absent).',
          );
        } else {
          setCallNote(
            'Accès caméra refusé ou introuvable. Autorisez la caméra dans le navigateur ou appelez par téléphone.',
          );
        }
      } else {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          callStreamRef.current?.getTracks().forEach((t) => t.stop());
          callStreamRef.current = stream;
          setCallNote(
            'Micro actif. Pour un vrai appel GSM, touchez « Appeler par téléphone » ci-dessous.',
          );
        } catch {
          if (!cancelled) {
            setCallNote(
              'Micro non autorisé ici. Touchez « Appeler par téléphone » pour appeler directement.',
            );
          }
        }
      }
    };

    startMedia();

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearTimeout(connectTimer);
      audioCtx?.close().catch(() => undefined);
    };
  }, [callMode, callFacing, callRetryTick]);

  const endCall = () => {
    callStreamRef.current?.getTracks().forEach((t) => t.stop());
    callStreamRef.current = null;
    setCallMode(null);
  };

  const toggleCallMute = () => {
    const next = !callMuted;
    setCallMuted(next);
    callStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
  };

  const toggleCallCam = () => {
    const next = !callCamOff;
    setCallCamOff(next);
    callStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) return;
    const text = draft.trim();
    if (!text) return;
    setMediaError('');
    onSendMessage(provider.id, text);
    setDraft('');
  };

  const handleImagePicked = async (file: File | null) => {
    setAttachOpen(false);
    if (!file || isBlocked) return;
    setMediaError('');
    if (!isAllowedImageFile(file)) {
      setMediaError('Format non autorisé. Choisissez une image JPG, PNG, WebP ou GIF.');
      return;
    }
    const dataUrl = await cropImageToDataUrl(file, 960, 0.78);
    if (!dataUrl) {
      setMediaError('Impossible de charger cette photo. Essayez une autre image.');
      return;
    }
    onSendMessage(provider.id, draft.trim(), {
      kind: 'image',
      mediaUrl: dataUrl,
      fileName: sanitizeFileName(file.name, 'photo.jpg'),
      fileSize: file.size,
      fileMime: file.type,
    });
    setDraft('');
  };

  const handleFilePicked = async (file: File | null) => {
    setAttachOpen(false);
    if (!file || isBlocked) return;
    setMediaError('');
    const lowerMime = (file.type || '').toLowerCase();
    const safeName = sanitizeFileName(file.name, 'document');
    if (
      lowerMime === 'image/svg+xml' ||
      lowerMime === 'text/html' ||
      lowerMime === 'application/xhtml+xml' ||
      /\.(html?|xhtml|svg|exe|bat|cmd|sh|js|mjs)$/i.test(safeName)
    ) {
      setMediaError('Ce type de fichier est bloqué pour votre sécurité.');
      return;
    }
    if (lowerMime.startsWith('image/')) {
      await handleImagePicked(file);
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setMediaError('Fichier trop lourd (maximum 4 Mo pour l’enregistrement local).');
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    if (!dataUrl) {
      setMediaError('Impossible de lire ce fichier. Essayez un autre format.');
      return;
    }
    if (lowerMime.startsWith('video/')) {
      onSendMessage(provider.id, draft.trim() || safeName, {
        kind: 'video',
        mediaUrl: dataUrl,
        fileName: safeName,
        fileSize: file.size,
        fileMime: file.type,
      });
      setDraft('');
      return;
    }
    if (lowerMime.startsWith('audio/')) {
      onSendMessage(provider.id, 'Message audio', {
        kind: 'audio',
        mediaUrl: dataUrl,
        fileName: safeName,
        fileSize: file.size,
        fileMime: file.type,
      });
      return;
    }
    onSendMessage(provider.id, safeName, {
      kind: 'file',
      mediaUrl: dataUrl,
      fileName: safeName,
      fileSize: file.size,
      fileMime: file.type || 'application/octet-stream',
    });
  };

  const handleShareLocation = () => {
    setAttachOpen(false);
    if (isBlocked) return;
    setMediaError('');
    const fallbackLabel = currentUserQuarter
      ? `Ma position / quartier : ${currentUserQuarter}`
      : `Quartier : ${provider.q}`;
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(5);
          const lng = pos.coords.longitude.toFixed(5);
          onSendMessage(
            provider.id,
            `Ma position actuelle : ${currentUserQuarter ? `${currentUserQuarter} ` : ''}(${lat}, ${lng})\nhttps://maps.google.com/?q=${lat},${lng}`,
          );
        },
        () => {
          onSendMessage(provider.id, fallbackLabel);
        },
        { timeout: 5000, enableHighAccuracy: false },
      );
    } else {
      onSendMessage(provider.id, fallbackLabel);
    }
  };

  const handleShareContact = () => {
    setAttachOpen(false);
    if (isBlocked) return;
    const tel = currentUserPhone || provider.tel;
    onSendMessage(
      provider.id,
      `Mon contact direct : ${tel}${currentUserQuarter ? `\nQuartier : ${currentUserQuarter}` : ''}`,
    );
  };

  const handleQuickQuoteTemplate = () => {
    setAttachOpen(false);
    setDraft(
      `Demande de devis (${provider.m}) — Lieu : ${currentUserQuarter || provider.q} | Date souhaitée : ... | Détails du besoin : ...`,
    );
    replyInputRef.current?.focus();
  };

  const startRecording = async () => {
    if (isBlocked || isRecording) return;
    setAttachOpen(false);
    setMediaError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMediaError(
        'Enregistrement direct non pris en charge ici. Vous pouvez importer un vocal depuis le dossier.',
      );
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
      } catch (firstErr) {
        const firstName = firstErr instanceof Error ? firstErr.name : '';
        if (firstName === 'NotAllowedError' || firstName === 'PermissionDeniedError') {
          throw firstErr;
        }
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      recordStreamRef.current = stream;
      const mimeType = pickAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recordChunksRef.current = [];
      cancelRecordRef.current = false;
      recordStartRef.current = Date.now();
      setRecordSec(0);
      setIsRecording(true);

      recordTimerRef.current = window.setInterval(() => {
        setRecordSec(Math.floor((Date.now() - recordStartRef.current) / 1000));
      }, 250);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordChunksRef.current.push(ev.data);
      };

      recorder.onerror = () => {
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        recordStreamRef.current = null;
        setIsRecording(false);
        setRecordSec(0);
        setMediaError('Erreur pendant l’enregistrement vocal. Réessayez.');
      };

      recorder.onstop = () => {
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        recordStreamRef.current = null;
        const durationSec = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000));
        setIsRecording(false);
        setRecordSec(0);
        if (cancelRecordRef.current) return;
        if (!recordChunksRef.current.length) {
          setMediaError('Audio trop court ou vide. Maintenez quelques secondes avant d’envoyer.');
          return;
        }
        const resolvedMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(recordChunksRef.current, { type: resolvedMime });
        if (blob.size > MAX_ATTACHMENT_BYTES) {
          setMediaError('Message vocal trop long (maximum 4 Mo).');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const ext = resolvedMime.includes('mp4')
              ? 'm4a'
              : resolvedMime.includes('ogg')
                ? 'ogg'
                : 'webm';
            onSendMessage(provider.id, 'Message vocal', {
              kind: 'audio',
              mediaUrl: reader.result,
              fileName: `vocal-${Date.now()}.${ext}`,
              fileSize: blob.size,
              fileMime: resolvedMime,
              durationSec,
            });
          } else {
            setMediaError('Impossible de sauvegarder le vocal.');
          }
        };
        reader.onerror = () => setMediaError('Impossible de lire le message vocal.');
        reader.readAsDataURL(blob);
      };

      recorder.start(200);
    } catch (err) {
      recordStreamRef.current?.getTracks().forEach((t) => t.stop());
      recordStreamRef.current = null;
      setIsRecording(false);
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMediaError(
          'Micro refusé. Autorisez le microphone dans les réglages du navigateur (ou importez un fichier audio via le dossier).',
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setMediaError(
          'Aucun microphone détecté sur cet appareil. Vous pouvez importer un vocal depuis le dossier.',
        );
      } else {
        setMediaError(
          'Impossible d’activer le microphone ici. Vérifiez les permissions ou utilisez « Audio » dans le dossier.',
        );
      }
    }
  };

  const stopRecording = (cancel = false) => {
    cancelRecordRef.current = cancel;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        if (!cancel && typeof mediaRecorderRef.current.requestData === 'function') {
          mediaRecorderRef.current.requestData();
        }
      } catch {
        // ignore
      }
      mediaRecorderRef.current.stop();
    } else {
      if (recordTimerRef.current) {
        window.clearInterval(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      recordStreamRef.current?.getTracks().forEach((t) => t.stop());
      recordStreamRef.current = null;
      setIsRecording(false);
      setRecordSec(0);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !onRateOrder) return;
    if (reviewStars < 1 || reviewStars > 5) {
      setReviewError('Choisissez librement entre 1 et 5 étoiles.');
      return;
    }
    const clean = reviewComment.trim();
    if (!clean) {
      setReviewError('Écrivez un court avis pour clôturer la mission.');
      return;
    }
    setReviewError('');
    onRateOrder(order.id, reviewStars, clean);
    setReviewStars(0);
    setReviewComment('');
  };

  const cycleWallpaper = () => {
    const orderList: ChatWallpaper[] = ['cream', 'sand', 'dark'];
    const next = orderList[(orderList.indexOf(wallpaper) + 1) % orderList.length];
    onUpdateSettings?.(provider.id, { wallpaper: next });
  };

  const activeStep = order && order.e >= 0 ? Math.min(4, order.e) : -1;
  const statusLabel =
    order && order.e >= 0
      ? ORDER_STATUS_LABELS[order.e] || 'En attente'
      : order?.e === -1
        ? 'Refusée'
        : order?.e === -2
          ? 'Annulée'
          : 'Aucun suivi actif';

  const initials = provider.nom
    .split(/\s+/)
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const outerCls = fullPage
    ? 'fixed inset-0 z-40 flex flex-col bg-[#f5efe8] dark:bg-[#16110e]'
    : 'fixed inset-0 z-50 flex items-center justify-center bg-[#1a0e08]/65 backdrop-blur-xs p-3 sm:p-4';

  const frameCls = fullPage
    ? 'w-full h-full flex flex-col bg-[#f5efe8] dark:bg-[#16110e]'
    : 'wp-form-popup w-full max-w-lg max-h-[86dvh] h-[80dvh] sm:h-[76dvh] flex flex-col';

  return (
    <div
      className={outerCls}
      role={fullPage ? 'region' : 'dialog'}
      aria-modal={fullPage ? undefined : true}
      aria-label={`Discussion avec ${provider.nom}`}
      onClick={fullPage ? undefined : onClose}
    >
      <div
        className={`${frameCls} relative`}
        onClick={fullPage ? undefined : (e) => e.stopPropagation()}
      >
        {/* Top Header in Doubognon Brown Gradient with Video Call, Voice Call & Settings */}
        <div
          className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 pb-3 bg-gradient-to-r from-[#4a2511] to-[#6b3e26] text-white shrink-0 relative z-20 ${
            fullPage ? 'pt-[max(0.75rem,env(safe-area-inset-top))]' : 'pt-3'
          }`}
        >
          {fullPage && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Retour"
              className="w-9 h-9 rounded-full hover:bg-white/15 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfile(provider.id);
            }}
            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
          >
            <div className="relative shrink-0">
              {provider.img ? (
                <img
                  src={provider.img}
                  alt={provider.nom}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-white/30"
                />
              ) : (
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-display font-extrabold text-xs ring-2 ring-white/30"
                  style={{ backgroundColor: tradeColor }}
                >
                  {initials}
                </span>
              )}
              {online && (
                <span
                  className="proxi-live-dot !w-2.5 !h-2.5 absolute -bottom-0.5 -left-0.5 ring-2 ring-[#4a2511]"
                  aria-label="En ligne"
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h3 className="font-display font-extrabold text-sm text-white truncate group-hover:underline">
                  {provider.nom}
                </h3>
                {isMuted && (
                  <BellOff className="w-3.5 h-3.5 text-white/75 shrink-0" aria-label="Muet" />
                )}
              </div>
              <p className="text-[11px] text-white/80 truncate">
                {isBlocked
                  ? 'Bloqué'
                  : `${online ? 'En ligne' : 'Hors ligne'} · @${handle}`}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setCallMode('video')}
              aria-label="Appel vidéo"
              title="Appel vidéo"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Video className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setCallMode('voice')}
              aria-label="Appel vocal"
              title="Appel vocal"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAttachOpen(false);
                  setMenuOpen((v) => !v);
                  setConfirmClear(false);
                }}
                aria-label="Paramètres de la discussion"
                aria-expanded={menuOpen}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <MoreVertical className="w-4 h-4" aria-hidden="true" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-[#241d19] border border-[var(--line)] shadow-xl py-1.5 z-20 text-sm text-[var(--ink)]">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onClose();
                        onOpenProfile(provider.id);
                      }}
                      className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f5efe8] dark:hover:bg-[#35261e] cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084]" />
                      Voir le profil
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setSearchOpen((v) => !v);
                        setSearchQuery('');
                      }}
                      className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f5efe8] dark:hover:bg-[#35261e] cursor-pointer"
                    >
                      <Search className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084]" />
                      Rechercher
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSettings?.(provider.id, { muted: !isMuted });
                        setMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-[#f5efe8] dark:hover:bg-[#35261e] cursor-pointer"
                    >
                      {isMuted ? (
                        <Bell className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084]" />
                      ) : (
                        <BellOff className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084]" />
                      )}
                      {isMuted ? 'Activer notifications' : 'Mettre en sourdine'}
                    </button>
                    <button
                      type="button"
                      onClick={cycleWallpaper}
                      className="w-full px-4 py-2.5 text-left font-semibold flex items-center justify-between gap-2 hover:bg-[#f5efe8] dark:hover:bg-[#35261e] cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Palette className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084]" />
                        Fond d’écran
                      </span>
                      <span className="text-[11px] text-[var(--mute)]">
                        {WALLPAPER_STYLES[wallpaper].label}
                      </span>
                    </button>
                    <div className="my-1 border-t border-[var(--line)]" />
                    {!confirmClear ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-950/30 text-[#dc2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        Effacer la discussion
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onClearMessages?.(provider.id);
                          setConfirmClear(false);
                          setMenuOpen(false);
                        }}
                        className="w-full px-4 py-2.5 text-left font-extrabold flex items-center gap-3 bg-[#dc2626] text-white cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        Confirmer la suppression
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSettings?.(provider.id, { blocked: !isBlocked });
                        setMenuOpen(false);
                      }}
                      className="w-full px-4 py-2.5 text-left font-semibold flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-950/30 text-[#b91c1c] dark:text-red-400 cursor-pointer"
                    >
                      <Ban className="w-4 h-4" />
                      {isBlocked ? 'Débloquer le contact' : 'Bloquer le contact'}
                    </button>
                  </div>
                </>
              )}
            </div>

            {!fullPage && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la discussion"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Inline search bar inside discussion */}
        {searchOpen && (
          <div className="px-3 py-2 bg-[#ede3d7] dark:bg-[#231914] border-b border-[var(--line)] flex items-center gap-2 shrink-0">
            <Search className="w-4 h-4 text-[#4a2511] dark:text-[#e0b084] shrink-0" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un message ou un fichier…"
              className="flex-1 min-w-0 min-h-[36px] px-3 rounded-full bg-white dark:bg-[#2e221c] text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[#4a2511]/40"
            />
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery('');
              }}
              aria-label="Fermer la recherche"
              className="w-8 h-8 rounded-full hover:bg-black/10 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Live Mission Tracking Banner inside Discussion (Red while unfinished, Green when completed, clickable to profile) */}
        {(() => {
          const isTrackingActive = Boolean(
            order && order.e >= 0 && (order.e < 4 || needsMandatoryReview),
          );
          const isTrackingDone = Boolean(
            order && order.e === 4 && !needsMandatoryReview,
          );
          const bannerBg = isTrackingActive
            ? 'bg-[#fee2e2] dark:bg-[#4a1818] border-[#dc2626]/45'
            : isTrackingDone
              ? 'bg-[#dcfce7] dark:bg-[#143d25] border-[#16a34a]/45'
              : 'bg-[var(--card-subtle)] border-[var(--line)]';
          const barActiveCls = isTrackingActive
            ? 'bg-[#dc2626] dark:bg-[#ef4444]'
            : isTrackingDone
              ? 'bg-[#16a34a] dark:bg-[#22c55e]'
              : 'bg-[#4a2511] dark:bg-[#e0b084]';
          const iconColorCls = isTrackingActive
            ? 'text-[#b91c1c] dark:text-[#fca5a5]'
            : isTrackingDone
              ? 'text-[#15803d] dark:text-[#86efac]'
              : 'text-[#4a2511] dark:text-[#e0b084]';
          const textMainCls = isTrackingActive
            ? 'text-[#7f1d1d] dark:text-[#fee2e2]'
            : isTrackingDone
              ? 'text-[#14532d] dark:text-[#dcfce7]'
              : 'text-[#111111] dark:text-white';
          const textSubCls = isTrackingActive
            ? 'text-[#991b1b]/80 dark:text-[#fecaca]/85'
            : isTrackingDone
              ? 'text-[#166534]/85 dark:text-[#bbf7d0]/85'
              : 'text-[var(--mute)]';

          return (
            <div
              className={`px-4 py-2.5 border-b space-y-2 shrink-0 transition-colors cursor-pointer ${bannerBg}`}
              role="button"
              tabIndex={0}
              aria-label={`Voir le profil de ${provider.nom} — ${statusLabel}`}
              onClick={() => {
                onClose();
                onOpenProfile(provider.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClose();
                  onOpenProfile(provider.id);
                }
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${textSubCls}`}>
                    Suivi de prestation · Voir le profil
                  </p>
                  <p className={`text-xs sm:text-sm font-extrabold flex items-center gap-1.5 truncate ${textMainCls}`}>
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${iconColorCls}`}
                      aria-hidden="true"
                    />
                    <span>{statusLabel}</span>
                  </p>
                </div>

                <div
                  className="shrink-0"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  {!order || order.e < 0 ? (
                    role !== 'p' && (
                      <button
                        type="button"
                        onClick={() => onCreateOrder(provider.id)}
                        className="px-3 py-1.5 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        Réserver & suivre
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )
                  ) : order.e < 4 ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceOrder(order.id)}
                      className="px-3 py-1.5 rounded-full bg-[#b91c1c] hover:bg-[#991b1b] text-white text-[11px] font-extrabold cursor-pointer transition-colors"
                    >
                      Étape suivante
                    </button>
                  ) : needsMandatoryReview ? (
                    <span className="px-2.5 py-1 rounded-full bg-[#dc2626] text-white text-[11px] font-extrabold">
                      Avis requis
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-[#15803d] text-white text-[11px] font-bold">
                      Terminée & notée
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1">
                {ORDER_STATUS_LABELS.map((label, idx) => {
                  const done = activeStep >= idx;
                  return (
                    <div key={label} className="space-y-1">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          done
                            ? barActiveCls
                            : isTrackingActive
                              ? 'bg-[#dc2626]/20 dark:bg-white/15'
                              : isTrackingDone
                                ? 'bg-[#16a34a]/25 dark:bg-white/15'
                                : 'bg-[var(--line)]'
                        }`}
                      />
                      <p
                        className={`text-[9px] leading-tight truncate ${
                          done ? `font-bold ${textMainCls}` : textSubCls
                        }`}
                      >
                        {idx === 0 ? 'Attente' : idx === 1 ? 'En route' : label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {needsMandatoryReview && onRateOrder && order && (
                <form
                  ref={reviewFormRef}
                  onSubmit={handleReviewSubmit}
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="mt-2 rounded-2xl border border-[#dc2626]/40 bg-white dark:bg-[#231914] p-3 space-y-2 cursor-default"
                >
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#dc2626]">
                Avis obligatoire pour clôturer la mission
              </p>
              <div
                className="flex items-center gap-1"
                role="group"
                aria-label="Choisir entre 1 et 5 étoiles"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setReviewStars(n);
                      setReviewError('');
                    }}
                    aria-label={`${n} étoile${n > 1 ? 's' : ''} sur 5`}
                    className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#f5efe8] dark:hover:bg-[#35261e] cursor-pointer transition-colors"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        n <= reviewStars
                          ? 'fill-[#d4a000] text-[#b45309] dark:fill-[#ffd60a] dark:text-[#ffd60a]'
                          : 'fill-none text-[#9ca3af]'
                      }`}
                    />
                  </button>
                ))}
                {reviewStars > 0 && (
                  <span className="ml-1 text-xs font-bold text-[#4a2511] dark:text-[#f0ccb0] tabular-nums">
                    {reviewStars}/5
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                value={reviewComment}
                onChange={(e) => {
                  setReviewComment(e.target.value);
                  setReviewError('');
                }}
                placeholder="Votre avis obligatoire sur la prestation…"
                className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--line)] bg-[#f8f5f1] dark:bg-[#1a130f] text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[#4a2511]/40"
              />
              {reviewError && (
                <p role="alert" className="text-xs font-semibold text-[#dc2626]">
                  {reviewError}
                </p>
              )}
              <button
                type="submit"
                className="w-full min-h-[40px] px-4 rounded-xl bg-[#4a2511] hover:bg-[#381a0b] text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                Publier mon avis et clôturer
              </button>
            </form>
              )}
            </div>
          );
        })()}

        {/* Bubble Discussion Area */}
        <div
          ref={scrollRef}
          className={`flex-1 overflow-y-auto px-3.5 py-3.5 space-y-2 transition-colors ${WALLPAPER_STYLES[wallpaper].cls}`}
        >
          {visibleMessages.length === 0 ? (
            <p className="text-center text-xs text-[var(--mute)] py-8">
              Aucun message correspondant à votre recherche.
            </p>
          ) : (
            visibleMessages.map((msg) => {
              const isProvider = msg.sender === 'p';
              const isOwn = role === 'p' ? isProvider : !isProvider;
              const clockTime = new Date(msg.createdAt).toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
              });
              const resolvedAvatar = isProvider
                ? msg.senderAvatar || provider.img || (role === 'p' ? currentUserAvatar : undefined)
                : msg.senderAvatar || clientAvatar || (role === 'c' ? currentUserAvatar : undefined);
              const displayName =
                msg.senderName || (isProvider ? provider.nom : 'Réservateur');

              const openProviderProfile = () => {
                onClose();
                onOpenProfile(provider.id);
              };

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse justify-start' : 'justify-start'}`}
                >
                  <SenderAvatar
                    src={resolvedAvatar}
                    name={displayName}
                    isProvider={isProvider}
                    onClick={isProvider ? openProviderProfile : undefined}
                  />

                  <article
                    className={`max-w-[76%] rounded-2xl px-3.5 py-2.5 shadow-sm space-y-1.5 border ${
                      isProvider
                        ? 'bg-[#4a2511] border-[#3a1c0c] text-white'
                        : 'bg-[#1e40af] border-[#1e3a8a] text-white'
                    } ${isOwn ? 'rounded-br-xs' : 'rounded-bl-xs'}`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isProvider ? (
                        <button
                          type="button"
                          onClick={openProviderProfile}
                          className="text-[11px] font-extrabold text-[#ffd60a] hover:underline cursor-pointer leading-none"
                        >
                          {displayName}
                        </button>
                      ) : (
                        <span className="text-[11px] font-extrabold text-[#bfdbfe] leading-none">
                          {displayName}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-full leading-none ${
                          isProvider
                            ? 'bg-[#ffd60a] text-[#4a2511]'
                            : 'bg-[#bfdbfe] text-[#1e3a8a]'
                        }`}
                      >
                        {isProvider ? (
                          <Briefcase className="w-2.5 h-2.5" aria-hidden="true" />
                        ) : (
                          <User className="w-2.5 h-2.5" aria-hidden="true" />
                        )}
                        {isProvider ? 'Prestataire' : 'Réservateur'}
                      </span>
                    </div>

                    {/* Image Attachment */}
                    {msg.kind === 'image' && msg.mediaUrl && (
                      <button
                        type="button"
                        onClick={() => setLightboxImg(msg.mediaUrl!)}
                        className="block rounded-xl overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#ffd60a]"
                      >
                        <img
                          src={msg.mediaUrl}
                          alt={msg.fileName || 'Photo partagée'}
                          className="max-h-64 w-auto max-w-full object-cover rounded-xl"
                        />
                      </button>
                    )}

                    {/* Video Attachment */}
                    {msg.kind === 'video' && msg.mediaUrl && (
                      <div className="space-y-1">
                        <video
                          src={msg.mediaUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="max-h-60 w-full rounded-xl bg-black"
                        />
                        <div className="flex items-center justify-between gap-2 text-[10px] opacity-85">
                          <span className="truncate">{msg.fileName || 'Vidéo'}</span>
                          <button
                            type="button"
                            onClick={() =>
                              triggerFileDownload(msg.mediaUrl!, msg.fileName || 'video.mp4', msg.fileMime)
                            }
                            className="inline-flex items-center gap-1 font-bold hover:underline shrink-0 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            Enregistrer
                          </button>
                        </div>
                      </div>
                    )}

                    {/* File Attachment (open preview + reliable blob download) */}
                    {msg.kind === 'file' && msg.mediaUrl && (
                      <div className="flex items-center gap-2.5 p-2.5 rounded-xl transition-colors bg-white/15 text-white">
                        <button
                          type="button"
                          onClick={() => setPreviewFile(msg)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <span
                            className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center shrink-0 text-[9px] font-extrabold leading-none gap-0.5 ${
                              isProvider
                                ? 'bg-[#ffd60a] text-[#4a2511]'
                                : 'bg-[#bfdbfe] text-[#1e3a8a]'
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{getFileExtensionLabel(msg.fileName, msg.fileMime)}</span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate">
                              {msg.fileName || 'Document'}
                            </p>
                            <p className="text-[10px] opacity-80 tabular-nums">
                              {formatFileSize(msg.fileSize)} · Ouvrir
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerFileDownload(msg.mediaUrl!, msg.fileName || 'document', msg.fileMime)
                          }
                          aria-label={`Télécharger ${msg.fileName || 'le fichier'}`}
                          title="Télécharger"
                          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:bg-white/20 text-white"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    {/* Audio / Voice Note Attachment */}
                    {msg.kind === 'audio' && msg.mediaUrl && (
                      <VoiceNoteBubble
                        src={msg.mediaUrl}
                        fileName={msg.fileName}
                        fileMime={msg.fileMime}
                        durationSec={msg.durationSec}
                        isProviderSender={isProvider}
                      />
                    )}

                    {/* Message Text / Caption */}
                    {msg.text && msg.kind !== 'audio' && msg.kind !== 'file' && msg.kind !== 'video' && (
                      <p className="text-[14px] leading-snug whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-1 pt-0.5 text-[10px] tabular-nums text-white/80">
                      <span>{clockTime}</span>
                      {isOwn && (
                        <CheckCheck
                          className={`w-3.5 h-3.5 ${
                            isProvider ? 'text-[#ffd60a]' : 'text-[#93c5fd]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </article>
                </div>
              );
            })
          )}
        </div>

        {/* Media / Permission Error Banner */}
        {mediaError && (
          <div
            role="alert"
            className="px-3.5 py-2.5 bg-red-50 dark:bg-red-950/60 border-t border-red-200 dark:border-red-900 text-xs font-semibold text-[#dc2626] dark:text-red-300 space-y-2 shrink-0"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="leading-snug">{mediaError}</span>
              <button
                type="button"
                onClick={() => setMediaError('')}
                aria-label="Fermer l’erreur"
                className="p-0.5 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMediaError('');
                  startRecording();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#4a2511] text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5" />
                Réessayer le micro
              </button>
              <button
                type="button"
                onClick={() => nativeAudioInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#2a1f19] border border-red-300 dark:border-red-800 text-[#4a2511] dark:text-[#f0ccb0] text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Music className="w-3.5 h-3.5" />
                Enregistrer avec le téléphone
              </button>
            </div>
          </div>
        )}

        {/* Hidden File Inputs (all formats accepted) */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleImagePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleImagePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            handleFilePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        <input
          ref={audioInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => {
            handleFilePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        <input
          ref={nativeAudioInputRef}
          type="file"
          accept="audio/*"
          capture="user"
          className="hidden"
          onChange={(e) => {
            handleFilePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="*/*"
          className="hidden"
          onChange={(e) => {
            handleFilePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />

        {/* Complete Folder / Dossier Attachment Sheet */}
        {attachOpen && !isBlocked && (
          <div className="bg-[#efe6dc] dark:bg-[#2a1f19] border-t border-[var(--line)] shrink-0 max-h-[44dvh] flex flex-col">
            <div className="flex items-center justify-between px-3 pt-2.5 pb-1.5 border-b border-[var(--line)]/60 gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAttachTab('send')}
                  className={`px-3 py-1 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                    attachTab === 'send'
                      ? 'bg-[#4a2511] text-white'
                      : 'bg-white/60 dark:bg-white/10 text-[var(--ink)]'
                  }`}
                >
                  Dossier d’envoi
                </button>
                <button
                  type="button"
                  onClick={() => setAttachTab('shared')}
                  className={`px-3 py-1 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                    attachTab === 'shared'
                      ? 'bg-[#4a2511] text-white'
                      : 'bg-white/60 dark:bg-white/10 text-[var(--ink)]'
                  }`}
                >
                  Fichiers ({sharedAttachments.length})
                </button>
              </div>
              <button
                type="button"
                onClick={() => setAttachOpen(false)}
                aria-label="Fermer le dossier"
                className="w-7 h-7 rounded-full hover:bg-black/10 flex items-center justify-center cursor-pointer text-[var(--ink)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {attachTab === 'send' ? (
              <div className="px-3.5 py-3 grid grid-cols-4 gap-2.5 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#4a2511] text-white flex items-center justify-center shadow-xs">
                    <FileText className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Fichier
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#7c4523] text-white flex items-center justify-center shadow-xs">
                    <ImageIcon className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Galerie
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#a05a2c] text-white flex items-center justify-center shadow-xs">
                    <Camera className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Photo
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#991b1b] text-white flex items-center justify-center shadow-xs">
                    <Film className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Vidéo
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => audioInputRef.current?.click()}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#b45309] text-white flex items-center justify-center shadow-xs">
                    <Music className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Audio
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleShareLocation}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#15803d] text-white flex items-center justify-center shadow-xs">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Position
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleShareContact}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#334155] text-white flex items-center justify-center shadow-xs">
                    <Phone className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Contact
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleQuickQuoteTemplate}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[#ffd60a] text-[#4a2511] flex items-center justify-center shadow-xs">
                    <Receipt className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-[var(--ink)] leading-tight text-center">
                    Devis
                  </span>
                </button>
              </div>
            ) : (
              <div className="px-3.5 py-2.5 overflow-y-auto space-y-2">
                {sharedAttachments.length === 0 ? (
                  <p className="text-xs text-[var(--mute)] text-center py-4">
                    Aucun fichier, photo, vidéo ou vocal partagé dans cette discussion.
                  </p>
                ) : (
                  sharedAttachments.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-white dark:bg-[#231914] border border-[var(--line)]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setAttachOpen(false);
                          if (item.kind === 'image' && item.mediaUrl) {
                            setLightboxImg(item.mediaUrl);
                          } else {
                            setPreviewFile(item);
                          }
                        }}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <span className="w-9 h-9 rounded-lg bg-[#4a2511] text-white flex items-center justify-center shrink-0">
                          {item.kind === 'image' ? (
                            <ImageIcon className="w-4 h-4" />
                          ) : item.kind === 'video' ? (
                            <Film className="w-4 h-4" />
                          ) : item.kind === 'audio' ? (
                            <Mic className="w-4 h-4" />
                          ) : (
                            <FileText className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[var(--ink)] truncate">
                            {item.fileName || (item.kind === 'audio' ? 'Message vocal' : 'Fichier')}
                          </p>
                          <p className="text-[10px] text-[var(--mute)] tabular-nums">
                            {item.sender === 'p' ? 'Prestataire' : 'Réservateur'} · {formatFileSize(item.fileSize)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerFileDownload(
                            item.mediaUrl!,
                            item.fileName || 'fichier',
                            item.fileMime,
                          )
                        }
                        aria-label="Télécharger"
                        className="w-8 h-8 rounded-full hover:bg-[#ede3d7] flex items-center justify-center text-[#4a2511] dark:text-[#e0b084] shrink-0 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* Sticky Bottom Brown Composer (or Blocked Notice / Recording Bar) */}
        {isBlocked ? (
          <div
            className={`px-4 pt-3 bg-[#ede3d7] dark:bg-[#231914] border-t border-[var(--line)] flex items-center justify-between gap-3 shrink-0 ${
              fullPage ? 'pb-[max(0.75rem,env(safe-area-inset-bottom))]' : 'pb-3'
            }`}
          >
            <p className="text-xs font-semibold text-[#b91c1c] dark:text-red-300">
              Ce contact est bloqué. Débloquez-le pour envoyer un message.
            </p>
            <button
              type="button"
              onClick={() => onUpdateSettings?.(provider.id, { blocked: false })}
              className="px-3 py-1.5 rounded-full bg-[#4a2511] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Débloquer
            </button>
          </div>
        ) : isRecording ? (
          <div
            className={`flex items-center gap-2.5 px-3 pt-2.5 bg-[#ede3d7] dark:bg-[#231914] shrink-0 ${
              fullPage ? 'pb-[max(0.65rem,env(safe-area-inset-bottom))]' : 'pb-2.5'
            }`}
          >
            <button
              type="button"
              onClick={() => stopRecording(true)}
              aria-label="Annuler l’enregistrement vocal"
              className="w-11 h-11 rounded-full bg-white dark:bg-[#2e221c] text-[#dc2626] flex items-center justify-center shrink-0 cursor-pointer border border-[#d8c9ba] dark:border-[#49372e]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="flex-1 min-h-[44px] px-4 rounded-full bg-white dark:bg-[#2e221c] border border-[#dc2626]/40 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-bold text-[#dc2626]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626] animate-pulse" />
                Enregistrement…
              </span>
              <span className="text-sm font-extrabold tabular-nums text-[var(--ink)]">
                {formatDuration(recordSec)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => stopRecording(false)}
              aria-label="Envoyer le message vocal"
              className="w-11 h-11 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 pt-2.5 bg-[#ede3d7] dark:bg-[#231914] shrink-0 ${
              fullPage ? 'pb-[max(0.65rem,env(safe-area-inset-bottom))]' : 'pb-2.5'
            }`}
          >
            <div className="flex-1 min-w-0 flex items-center gap-1 px-1.5 min-h-[46px] rounded-full bg-white dark:bg-[#2e221c] border border-[#d8c9ba] dark:border-[#49372e] focus-within:ring-2 focus-within:ring-[#4a2511]/40">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setAttachTab('send');
                  setAttachOpen((v) => !v);
                }}
                aria-label="Ouvrir le dossier (fichiers, photos, vidéos, position, contact, devis)"
                title="Dossier & pièces jointes"
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                  attachOpen
                    ? 'bg-[#4a2511] text-white'
                    : 'text-[#6b3e26] dark:text-[#e0b084] hover:bg-[#f5efe8] dark:hover:bg-[#3a2c24]'
                }`}
              >
                <FolderOpen className="w-4.5 h-4.5" aria-hidden="true" />
              </button>
              <input
                ref={replyInputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Message…"
                aria-label="Écrire un message"
                className="flex-1 min-w-0 bg-transparent text-[#1f1916] dark:text-[#f5ede6] text-sm placeholder:text-[#7a6456] dark:placeholder:text-[#b29d8b] focus:outline-none px-1"
              />
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                aria-label="Prendre ou envoyer une photo"
                title="Photo"
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-[#6b3e26] dark:text-[#e0b084] hover:bg-[#f5efe8] dark:hover:bg-[#3a2c24] cursor-pointer transition-colors"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {draft.trim() ? (
              <button
                type="submit"
                aria-label="Envoyer"
                className="w-11 h-11 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white flex items-center justify-center shrink-0 transition-all active:scale-95 cursor-pointer shadow-xs"
              >
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                aria-label="Enregistrer un message vocal"
                title="Vocal"
                className="w-11 h-11 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white flex items-center justify-center shrink-0 transition-all active:scale-95 cursor-pointer shadow-xs"
              >
                <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </form>
        )}

        {/* Photo Lightbox Overlay */}
        {lightboxImg && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Aperçu de la photo"
            className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-4"
            onClick={() => setLightboxImg(null)}
          >
            <div
              className="w-full max-w-2xl flex items-center justify-between pb-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => triggerFileDownload(lightboxImg, `photo-${Date.now()}.jpg`, 'image/jpeg')}
                className="px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Enregistrer
              </button>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                aria-label="Fermer la photo"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={lightboxImg}
              alt="Photo en grand"
              className="max-h-[78dvh] max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}

        {/* File Preview Modal (Text, PDF, Video, Audio, or fallback Download) */}
        {previewFile && previewFile.mediaUrl && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={previewFile.fileName || 'Aperçu du fichier'}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
            onClick={() => setPreviewFile(null)}
          >
            <div
              className="w-full max-w-xl max-h-[84dvh] rounded-2xl bg-white dark:bg-[#231914] border border-[var(--line)] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 bg-[#4a2511] text-white flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold truncate">
                    {previewFile.fileName || 'Fichier'}
                  </p>
                  <p className="text-[11px] text-white/75 tabular-nums">
                    {formatFileSize(previewFile.fileSize)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  aria-label="Fermer l’aperçu"
                  className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {previewFile.kind === 'video' ? (
                  <video
                    src={previewFile.mediaUrl}
                    controls
                    playsInline
                    className="w-full max-h-[55dvh] rounded-xl bg-black"
                  />
                ) : previewFile.kind === 'audio' ? (
                  <div className="p-3 rounded-xl bg-[#4a2511] text-white">
                    <VoiceNoteBubble
                      src={previewFile.mediaUrl}
                      fileName={previewFile.fileName}
                      fileMime={previewFile.fileMime}
                      durationSec={previewFile.durationSec}
                      isProviderSender
                    />
                  </div>
                ) : (previewFile.fileMime?.toLowerCase().includes('pdf') || /\.pdf$/i.test(previewFile.fileName || '')) &&
                  sanitizeSafeUrl(previewFile.mediaUrl, { allowDataPdf: true, allowBlob: true }) ? (
                  <iframe
                    src={sanitizeSafeUrl(previewFile.mediaUrl, { allowDataPdf: true, allowBlob: true })}
                    sandbox=""
                    title={sanitizeFileName(previewFile.fileName, 'PDF')}
                    className="w-full h-[55dvh] rounded-xl border border-[var(--line)]"
                  />
                ) : (() => {
                  const textContent = decodeTextPreview(
                    previewFile.mediaUrl!,
                    previewFile.fileMime,
                    previewFile.fileName,
                  );
                  if (textContent !== null) {
                    return (
                      <pre className="p-3 rounded-xl bg-[#f5efe8] dark:bg-[#1a130f] text-xs text-[var(--ink)] whitespace-pre-wrap break-words max-h-[55dvh] overflow-y-auto font-sans">
                        {textContent}
                      </pre>
                    );
                  }
                  return (
                    <div className="text-center py-6 space-y-2">
                      <span className="mx-auto w-14 h-14 rounded-2xl bg-[#4a2511] text-[#ffd60a] flex flex-col items-center justify-center text-xs font-extrabold">
                        <FileText className="w-5 h-5" />
                        {getFileExtensionLabel(previewFile.fileName, previewFile.fileMime)}
                      </span>
                      <p className="text-xs text-[var(--mute)]">
                        Aperçu direct non pris en charge pour ce format. Touchez Télécharger pour l’ouvrir sur votre appareil.
                      </p>
                    </div>
                  );
                })()}
              </div>
              <div className="px-4 py-3 border-t border-[var(--line)] flex items-center justify-end gap-2 shrink-0 bg-[#f8f5f1] dark:bg-[#1a130f]">
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      previewFile.mediaUrl!,
                      previewFile.fileName || 'fichier',
                      previewFile.fileMime,
                    )
                  }
                  className="min-h-[40px] px-4 rounded-xl bg-[#4a2511] hover:bg-[#381a0b] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Télécharger
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Voice / Video Call Overlay */}
        {callMode && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={callMode === 'video' ? 'Appel vidéo' : 'Appel vocal'}
            className="fixed inset-0 z-50 bg-gradient-to-b from-[#2b1408] via-[#4a2511] to-[#1a0d06] text-white flex flex-col justify-between p-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
          >
            {/* Bright self camera preview in video mode */}
            {callMode === 'video' && !callCamOff && (
              <>
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/70 pointer-events-none"
                />
              </>
            )}

            <div className="relative z-10 text-center space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-white/90">
                {callMode === 'video' ? 'Appel vidéo' : 'Appel vocal'} ·{' '}
                {callConnected ? formatDuration(callSec) : 'Sonnerie…'}
              </p>
              <div className="mx-auto w-24 h-24 rounded-full overflow-hidden ring-4 ring-white/30 bg-[#6b3e26] flex items-center justify-center mt-4 shadow-lg">
                {provider.img ? (
                  <img
                    src={provider.img}
                    alt={provider.nom}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="font-display text-2xl font-extrabold">{initials}</span>
                )}
              </div>
              <h3 className="font-display text-2xl font-extrabold drop-shadow-sm">{provider.nom}</h3>
              <p className="text-xs text-white/90 drop-shadow-xs">
                {provider.m} · {provider.q}
              </p>
              {provider.tel && (
                <p className="text-sm font-extrabold tabular-nums text-[#ffd60a] drop-shadow-xs">
                  {provider.tel}
                </p>
              )}
              {callNote && (
                <div className="max-w-xs mx-auto mt-2 space-y-2">
                  <p className="px-3 py-1.5 rounded-xl bg-black/45 backdrop-blur-xs text-[11px] text-white/95 leading-snug">
                    {callNote}
                  </p>
                  {!callStreamRef.current && (
                    <button
                      type="button"
                      onClick={() => setCallRetryTick((t) => t + 1)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/25 hover:bg-white/35 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      {callMode === 'video' ? 'Réactiver la caméra & le micro' : 'Réactiver le micro'}
                    </button>
                  )}
                </div>
              )}

              {/* Direct real call actions always visible for every provider */}
              {cleanTel && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <a
                    href={`tel:${cleanTel}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-extrabold shadow-md"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Appeler par téléphone
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(provider.tel).catch(() => undefined);
                      setCopiedTel(true);
                      window.setTimeout(() => setCopiedTel(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold cursor-pointer"
                  >
                    {copiedTel ? <Check className="w-3.5 h-3.5 text-[#86efac]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedTel ? 'Copié' : 'Copier'}
                  </button>
                  {waDigits && (
                    <a
                      href={`https://wa.me/${waDigits.startsWith('225') ? waDigits : `225${waDigits}`}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="relative z-10 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={toggleCallMute}
                aria-label={callMuted ? 'Activer le micro' : 'Couper le micro'}
                className={`w-13 h-13 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                  callMuted ? 'bg-white text-[#2b1408]' : 'bg-white/20 hover:bg-white/30 text-white'
                }`}
              >
                {callMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              {callMode === 'video' ? (
                <>
                  <button
                    type="button"
                    onClick={toggleCallCam}
                    aria-label={callCamOff ? 'Activer la caméra' : 'Couper la caméra'}
                    className={`w-13 h-13 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                      callCamOff
                        ? 'bg-white text-[#2b1408]'
                        : 'bg-white/20 hover:bg-white/30 text-white'
                    }`}
                  >
                    {callCamOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCallFacing((f) => (f === 'user' ? 'environment' : 'user'))
                    }
                    aria-label="Changer de caméra"
                    className="w-13 h-13 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setCallSpeaker((s) => !s)}
                  aria-label="Haut-parleur"
                  className={`w-13 h-13 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    callSpeaker
                      ? 'bg-white text-[#2b1408]'
                      : 'bg-white/20 hover:bg-white/30 text-white'
                  }`}
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}

              <button
                type="button"
                onClick={endCall}
                aria-label="Raccrocher"
                className="w-14 h-14 rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white flex items-center justify-center cursor-pointer shadow-lg"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
