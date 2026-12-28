import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'menu' | 'pill';
}

export function PWAInstallButton({ variant = 'pill' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const isMenu = variant === 'menu';
  const baseCls = isMenu
    ? 'w-full min-h-[42px] px-3 rounded-xl bg-[#4a2511] hover:bg-[#381a0b] text-white text-sm font-semibold flex items-center gap-3 cursor-pointer transition-colors'
    : 'min-h-[38px] px-4 py-1.5 rounded-full bg-[#4a2511] hover:bg-[#381a0b] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs whitespace-nowrap';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={baseCls}>
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Installer l’application</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button type="button" onClick={() => setShowIOSGuide(true)} className={baseCls}>
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Installer sur iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Installer sur iPhone ou iPad"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1e1b18] border border-[#e5e7eb] dark:border-[#3c3631] p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-extrabold text-[#111111] dark:text-white">
                  Installer sur iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="w-8 h-8 rounded-full bg-[#f3f4f6] dark:bg-[#2d2824] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="text-sm text-[#374151] dark:text-[#d6d3d1] space-y-2.5 leading-snug">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#4a2511] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Touchez le bouton <Share className="inline w-4 h-4 mx-0.5 text-[#4a2511] dark:text-[#e0b084]" aria-hidden="true" /> <strong>Partager</strong> dans Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#4a2511] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Faites défiler puis choisissez <strong>Sur l’écran d’accueil</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#4a2511] hover:bg-[#381a0b] text-white text-sm font-bold cursor-pointer"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full bg-[#4a2511] text-white px-4 py-2 text-xs font-bold shadow-lg whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Mode hors ligne — Données locales actives</span>
    </div>
  );
}
