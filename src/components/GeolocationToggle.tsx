import { useState } from 'react';
import { CheckCircle2, LocateFixed, MapPin } from 'lucide-react';

interface GeolocationToggleProps {
  active: boolean;
  label?: string;
  onActivate: (coordsLabel?: string) => void;
  compact?: boolean;
  hideIcons?: boolean;
  centered?: boolean;
}

/**
 * Reusable browser geolocation activation button with graceful local fallback
 * (used during Client/Provider signup and when reserving a service).
 */
export function GeolocationToggle({
  active,
  label = 'Activer la géolocalisation',
  onActivate,
  compact = false,
  hideIcons = false,
  centered = false,
}: GeolocationToggleProps) {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleClick = () => {
    if (active) {
      setStatusMsg('Géolocalisation déjà activée.');
      return;
    }
    setLoading(true);
    setStatusMsg('');
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLoading(false);
          const coords = `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`;
          setStatusMsg(`Position détectée (${coords})`);
          onActivate(coords);
        },
        () => {
          setLoading(false);
          setStatusMsg('Position approximative activée (autorisation GPS refusée ou locale).');
          onActivate('Abidjan (approx.)');
        },
        { timeout: 6000, enableHighAccuracy: false },
      );
    } else {
      setLoading(false);
      setStatusMsg('Position approximative activée.');
      onActivate('Abidjan (approx.)');
    }
  };

  return (
    <div
      className={`rounded-2xl border transition-colors ${
        active
          ? 'border-[#16a34a]/50 bg-[#16a34a]/10'
          : 'border-[#dc2626]/35 bg-[#fef2f2]/70 dark:bg-[#2d1a1a]/40'
      } ${compact ? 'p-3 space-y-2' : 'p-3.5 space-y-2.5'}`}
    >
      <div
        className={`flex gap-2.5 ${
          centered
            ? 'flex-col items-center text-center'
            : 'items-center justify-between'
        }`}
      >
        <div
          className={`flex min-w-0 ${
            centered ? 'flex-col items-center gap-1' : 'items-center gap-2'
          }`}
        >
          {!hideIcons && (
            <span
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                active
                  ? 'bg-[#16a34a] text-white'
                  : 'bg-[#dc2626] text-white'
              }`}
            >
              {active ? (
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <LocateFixed className="w-4 h-4" aria-hidden="true" />
              )}
            </span>
          )}
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[var(--ink)] inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 rounded-full shrink-0 transition-colors ${
                  active ? 'bg-[#16a34a]' : 'bg-[#dc2626]'
                }`}
              />
              <span className="truncate">
                {active ? 'Géolocalisation activée' : 'Module de géolocalisation'}
              </span>
            </p>
            <p className="text-[11px] text-[var(--mute)] leading-snug">
              {statusMsg ||
                (active
                  ? 'Votre position est prête pour un meilleur suivi.'
                  : 'Permet de vous localiser rapidement autour de vous.')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClick}
          disabled={loading}
          className={`shrink-0 min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold transition-all active:scale-95 cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
            active
              ? 'bg-[#16a34a]/20 text-[#15803d] dark:text-[#86efac]'
              : 'bg-[#dc2626] hover:bg-[#b91c1c] text-white shadow-sm'
          } disabled:opacity-60`}
        >
          {!hideIcons && <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          <span>{loading ? 'Recherche…' : active ? 'Active' : label}</span>
        </button>
      </div>
    </div>
  );
}
