import { useState } from 'react';
import { WelcomeScene } from '../components/Illustrations';
import { ProxiProWordmark } from '../components/SharedUI';
import { useSiteConfig } from '../context/SiteConfigContext';
import { INFO_PAGES } from '../data/proxiData';
import { signInWithGoogle } from '../lib/firebase';
import { UserRole } from '../types/proxi';
import welcomeDuoBg from '../assets/images/welcome_duo_bg_1798108631887.jpg';

interface WelcomeViewProps {
  infoPageKeys?: string[];
  onSelectRole: (role: UserRole) => void;
  onOpenSignup: () => void;
  onOpenLogin: () => void;
  onGoogleLogin?: (
    role: UserRole,
    profile: { email: string; displayName: string; photoURL?: string },
  ) => void;
  onBrowseGuest: () => void;
  onOpenInfoPage: (key: string) => void;
}

function GoogleLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function WelcomeView({
  infoPageKeys,
  onSelectRole,
  onOpenSignup,
  onOpenLogin,
  onGoogleLogin,
  onBrowseGuest,
  onOpenInfoPage,
}: WelcomeViewProps) {
  const { config } = useSiteConfig();
  const [googleMsg, setGoogleMsg] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const pageKeys = infoPageKeys || Object.keys(INFO_PAGES);
  const backdropSrc = config.welcomeBackdropUrl || welcomeDuoBg;

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto flex flex-col justify-between bg-[#e5e7eb] text-[#4a2511] text-center">
      {/* Top section: pure brown hero band over blurred duo photo with yellow & grey pill buttons */}
      <section className="relative w-full overflow-hidden bg-[#4a2511] px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-6">
        <img
          src={backdropSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-top blur-[1.5px] scale-105 opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4a2511]/68 via-[#4a2511]/48 to-[#4a2511]"
        />

        <div className="relative z-10 w-full max-w-sm sm:max-w-md mx-auto flex flex-col items-center">
          <div className="inline-flex items-center justify-center px-2 py-1 text-2xl sm:text-3xl tracking-tight drop-shadow-md">
            <ProxiProWordmark onDark />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight mt-2 text-balance text-[#4a2511] [text-shadow:0_0_2px_#ffffff,0_1px_0_rgba(255,255,255,0.95),0_-1px_0_rgba(255,255,255,0.95),1px_0_0_rgba(255,255,255,0.95),-1px_0_0_rgba(255,255,255,0.95),0_3px_12px_rgba(255,255,255,0.7)]">
            {config.welcomeTitle || 'Le service vient à vous'}
          </h1>
          <p className="text-xs sm:text-sm text-[#e5e7eb] mt-1 font-medium drop-shadow-sm">
            {config.welcomeSubtitle || 'Qui êtes-vous ?'}
          </p>

          {/* Centered, text-fitting pill primary role buttons in grey & yellow */}
          <div className="w-full mx-auto mt-5 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectRole('c')}
              className="w-auto min-w-[205px] inline-flex h-10 px-7 rounded-full bg-[#e5e7eb] hover:bg-white border border-white/80 text-[#4a2511] font-bold text-sm items-center justify-center transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap shadow-md"
            >
              {config.welcomeClientBtn || 'Réserver un service'}
            </button>

            <button
              type="button"
              onClick={() => onSelectRole('p')}
              className="w-auto min-w-[205px] inline-flex h-10 px-7 rounded-full bg-[#ffd60a] hover:bg-[#f2ca00] border border-[#f2ca00] text-[#4a2511] font-extrabold text-sm items-center justify-center transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap shadow-md"
            >
              {config.welcomeProviderBtn || 'Prestataire'}
            </button>
          </div>

          {/* Separate underlined Inscription & Connexion link buttons */}
          <div className="w-full max-w-[260px] mx-auto mt-4 flex items-center justify-center gap-8 text-xs sm:text-sm">
            <button
              type="button"
              onClick={onOpenSignup}
              className="text-white underline underline-offset-4 hover:text-[#ffd60a] transition-colors cursor-pointer py-1 font-semibold whitespace-nowrap drop-shadow-sm"
            >
              Inscription
            </button>
            <button
              type="button"
              onClick={onOpenLogin}
              className="text-white underline underline-offset-4 hover:text-[#ffd60a] transition-colors cursor-pointer py-1 font-semibold whitespace-nowrap drop-shadow-sm"
            >
              Connexion
            </button>
          </div>
        </div>
      </section>

      {/* Lower section: neutral grey with yellow top bar and brown text/accents */}
      <div className="flex-1 w-full bg-[#e5e7eb] border-t-4 border-[#ffd60a] px-4 sm:px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col justify-between items-center gap-4">
        <div className="w-full max-w-sm sm:max-w-md mx-auto flex flex-col items-center">
          <button
            type="button"
            disabled={googleLoading}
            onClick={async () => {
              setGoogleMsg('');
              if (!onGoogleLogin) {
                onOpenLogin();
                return;
              }
              setGoogleLoading(true);
              try {
                const cred = await signInWithGoogle();
                const u = cred.user;
                onGoogleLogin('c', {
                  email: u.email || '',
                  displayName: u.displayName || 'Particulier',
                  photoURL: u.photoURL || undefined,
                });
              } catch {
                setGoogleMsg('Connexion Google annulée ou impossible pour le moment.');
              } finally {
                setGoogleLoading(false);
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#f8fafc] border border-[#4a2511]/25 text-xs sm:text-sm text-[#4a2511] font-semibold underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shadow-xs disabled:opacity-60"
          >
            <GoogleLogo className="w-4 h-4 shrink-0 bg-white rounded-full p-[1px]" />
            <span>{googleLoading ? 'Connexion…' : 'Continuer avec Google'}</span>
          </button>

          {googleMsg && (
            <p
              aria-live="polite"
              className="mt-2 text-[11px] text-[#4a2511] bg-[#ffd60a]/35 border border-[#ffd60a]/70 rounded-lg px-3 py-1 font-medium"
            >
              {googleMsg}
            </p>
          )}
        </div>

        {/* Animation directly AFTER Google link in a crisp grey/white card with brown ring */}
        <div className="w-full max-w-xl mx-auto rounded-3xl bg-white p-2 sm:p-2.5 shadow-[0_14px_34px_-14px_rgba(74,37,17,0.28)] ring-1 ring-[#4a2511]/12">
          <WelcomeScene />
        </div>

        {/* Footer links in brown on grey with yellow active/hover bar */}
        <footer className="w-full max-w-md mx-auto pt-3.5 border-t border-[#4a2511]/20 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onBrowseGuest}
            className="text-xs sm:text-sm font-bold text-[#4a2511] hover:bg-[#ffd60a] px-3 py-1 rounded-full underline underline-offset-4 transition-colors cursor-pointer"
          >
            Parcourir les prestataires sans compte
          </button>

          <div className="w-full border-t border-[#4a2511]/15 pt-3">
            <nav
              aria-label="Autres pages"
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-[#4a2511]/90 font-medium"
            >
              {pageKeys.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onOpenInfoPage(key)}
                  className="hover:text-[#4a2511] hover:decoration-[#ffd60a] underline underline-offset-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {key}
                </button>
              ))}
            </nav>
          </div>

          <p className="w-full border-t border-[#4a2511]/10 pt-2.5 text-[10px] font-medium text-[#5c5752]">
            {config.footerText || 'Doubognon · © 2026'}
          </p>
        </footer>
      </div>
    </div>
  );
}
