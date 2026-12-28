import { useEffect, useState } from 'react';
import { Heart, MessageCircle, Send, Share2, Star, UserCheck, UserPlus, X } from 'lucide-react';
import { formatCompactCount, formatPrice, TRADE_COLORS } from '../data/proxiData';
import { CommentItem, Provider, ReviewItem } from '../types/proxi';

interface QuickCommentsModalProps {
  provider: Provider;
  reviews: ReviewItem[];
  comments: CommentItem[];
  liked: boolean;
  likeCount: number;
  isFollowed?: boolean;
  followCount?: number;
  ratingLabel: string;
  onClose: () => void;
  onToggleLike: (id: number) => void;
  onToggleFollow?: (id: number) => void;
  onAddComment: (providerId: number, text: string) => void;
  onOpenProfile: (id: number) => void;
}

export function QuickCommentsModal({
  provider,
  reviews,
  comments,
  liked,
  likeCount,
  isFollowed = false,
  followCount = 0,
  ratingLabel,
  onClose,
  onToggleLike,
  onToggleFollow,
  onAddComment,
  onOpenProfile,
}: QuickCommentsModalProps) {
  const [draft, setDraft] = useState('');
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onAddComment(provider.id, text);
    setDraft('');
  };

  const handleShare = async () => {
    const shareText = `Découvrez ${provider.nom} (${provider.m}) sur Doubognon — ${formatPrice(
      provider.prix,
    )}.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: provider.nom, text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      // User cancelled share dialog
    }
  };

  const totalMessages = reviews.length + comments.length;
  const accentBg = TRADE_COLORS[provider.m] || '#6b3e26';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a0e08]/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Avis et commentaires pour ${provider.nom}`}
      onClick={onClose}
    >
      <div
        className="wp-form-popup w-full max-w-[460px] max-h-[84dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header with bold brown gradient */}
        <div className="wp-brown-header flex items-center gap-3 px-4 py-3.5">
          {provider.img ? (
            <img
              src={provider.img}
              alt={provider.nom}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover object-top shrink-0 ring-2 ring-white/80"
            />
          ) : (
            <span
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-white font-display font-extrabold text-sm ring-2 ring-white/60"
              style={{ backgroundColor: accentBg }}
            >
              {provider.nom.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="font-display font-extrabold text-base text-white truncate">
              {provider.nom}
            </h3>
            <p className="text-xs text-white/85 truncate">
              {provider.m} · {formatPrice(provider.prix)} · {ratingLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-full bg-white/18 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Compact icon action bar (0, 1k) */}
        <div className="flex items-center justify-between gap-1 px-4 py-2.5 border-b border-[#e4d8cd]/80 dark:border-[#5c3b27]/70 text-xs font-semibold">
          <button
            type="button"
            onClick={() => onToggleLike(provider.id)}
            aria-label={liked ? 'Retirer j’aime' : 'J’aime'}
            title={liked ? 'Aimé' : 'J’aime'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition-colors cursor-pointer ${
              liked
                ? 'text-[#dc2626] font-bold bg-[#dc2626]/8'
                : 'text-[#4e433c] dark:text-[#cfb299] hover:text-[#dc2626] hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a]'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${liked ? 'fill-[#dc2626] text-[#dc2626] proxi-like-pop' : ''}`}
            />
            <span className="tabular-nums font-bold">{formatCompactCount(likeCount)}</span>
          </button>

          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[#4e433c] dark:text-[#cfb299]"
            title="Commentaires et avis"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="tabular-nums font-bold">{formatCompactCount(totalMessages)}</span>
          </span>

          <button
            type="button"
            onClick={() => onToggleFollow?.(provider.id)}
            aria-label={isFollowed ? 'Ne plus suivre' : 'Suivre'}
            title={isFollowed ? 'Abonné' : 'Suivre'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full transition-colors cursor-pointer ${
              isFollowed
                ? 'bg-[#4a2511] text-white font-bold'
                : 'text-[#4e433c] dark:text-[#cfb299] hover:text-[#4a2511] hover:bg-[#f7f3ef] dark:hover:bg-[#3d271a]'
            }`}
          >
            {isFollowed ? (
              <UserCheck className="w-4 h-4" aria-hidden="true" />
            ) : (
              <UserPlus className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="tabular-nums font-bold">{formatCompactCount(followCount)}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label={shared ? 'Lien copié' : 'Partager'}
            title={shared ? 'Copié !' : 'Partager'}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-full text-[#4e433c] dark:text-[#cfb299] hover:text-[#6b3e26] hover:bg-[#f4eee8] dark:hover:bg-[#3d271a] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            {shared && <span className="text-[11px] font-bold">OK</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProfile(provider.id);
            }}
            className="text-[#6b3e26] dark:text-[#ffd60a] hover:underline cursor-pointer whitespace-nowrap"
          >
            Profil →
          </button>
        </div>

        {/* Feed of Reviews & Comments */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {comments.length === 0 && reviews.length === 0 ? (
            <p className="text-sm text-center text-[#4e433c] dark:text-[#cfb299] py-8">
              Aucun avis ni commentaire pour le moment. Soyez le premier à réagir !
            </p>
          ) : (
            <>
              {comments
                .slice()
                .reverse()
                .map((c, idx) => (
                  <div
                    key={`c-${idx}-${c.client}`}
                    style={{ animationDelay: `${Math.min(idx * 65, 360)}ms` }}
                    className="proxi-review-pop rounded-2xl bg-[#f7f3ef] dark:bg-[#2f1d13] border border-[#e4d8cd] dark:border-[#5c3b27] px-3.5 py-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#111111] dark:text-[#fbf2e9]">
                        {c.client}
                      </span>
                      <span className="text-[10.5px] text-[#6b3e26] dark:text-[#ffd60a] font-semibold tabular-nums">
                        #{comments.length - idx}
                      </span>
                    </div>
                    <p className="text-sm text-[#111111] dark:text-[#fbf2e9] leading-snug">
                      {c.com}
                    </p>
                  </div>
                ))}

              {reviews.map((r, idx) => (
                <div
                  key={`r-${idx}-${r.client}`}
                  className="rounded-2xl bg-white dark:bg-[#2f1d13] border border-[#e4d8cd] dark:border-[#5c3b27] px-3.5 py-2.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#111111] dark:text-[#fbf2e9]">
                      {r.client}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[#d4a000]">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className={`w-3 h-3 ${
                            s < r.note ? 'fill-[#ffd60a] text-[#d4a000]' : 'text-[#e4d8cd]'
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                  <p className="text-sm text-[#111111] dark:text-[#fbf2e9] leading-snug">
                    {r.com || 'Excellente prestation !'}
                  </p>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Instant Comment Input */}
        <form
          onSubmit={handleSubmit}
          className="px-4 py-3 border-t border-[#e5e7eb] dark:border-[#36312d] bg-[#f8f9fb] dark:bg-[#191614] flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ajouter un commentaire..."
            aria-label="Votre commentaire"
            className="wp-input !min-h-[44px] flex-1"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Publier"
            className="btn-tap-brown !min-h-[44px] !w-12 !px-0 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
