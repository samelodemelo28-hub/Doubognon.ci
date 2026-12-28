interface GlassIconProps {
  className?: string;
  tone?: 'glass' | 'blue' | 'yellow';
}

/**
 * 3D smoked frosted-glass icons modeled on the user's attached reference sheet
 * (translucent cool blue-silver core with subtle warm amber rim reflection).
 */
export function GlassBoltIcon({ className = 'w-8 h-8' }: GlassIconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gb-body" x1="12" y1="8" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.98" />
          <stop offset="45%" stopColor="#ffd60a" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="gb-rim" x1="14" y1="10" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="60%" stopColor="#fde047" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="gb-facet" x1="20" y1="14" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path
        d="M36 9L17 34.5C16 35.8 16.9 37.6 18.6 37.6H29L25.5 55.2C25.2 56.9 27.3 57.9 28.4 56.6L47.5 31C48.5 29.7 47.6 27.8 45.9 27.8H35.5L38.9 10.4C39.2 8.7 37.1 7.7 36 9Z"
        fill="#1e1b18"
        opacity="0.28"
        transform="translate(2.2 2.4)"
      />
      <path
        d="M35.5 8.5L16.5 34C15.5 35.3 16.4 37.1 18.1 37.1H28.5L25 54.7C24.7 56.4 26.8 57.4 27.9 56.1L47 30.5C48 29.2 47.1 27.3 45.4 27.3H35L38.4 9.9C38.7 8.2 36.6 7.2 35.5 8.5Z"
        fill="url(#gb-body)"
        stroke="#111111"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M35.4 12.2L20.4 33.2H31.8L28.5 49.4L34 41.8L36.2 29.4L42.5 29.4L32.8 29.4L35.4 12.2Z"
        fill="url(#gb-facet)"
      />
      <path
        d="M35.2 10.8L18.8 33.3"
        stroke="#ffffff"
        strokeOpacity="0.9"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GlassBarsIcon({ className = 'w-8 h-8' }: GlassIconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gbr-body" x1="10" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#ffd60a" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id="gbr-rim" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="60%" stopColor="#fde047" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0.78" />
        </linearGradient>
        <linearGradient id="gbr-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="10" y="24" width="12" height="29" rx="3" fill="#1e1b18" opacity="0.26" transform="translate(2 2)" />
      <rect x="9" y="23" width="12" height="29" rx="3" fill="url(#gbr-body)" stroke="#111111" strokeWidth="2.2" />
      <rect x="10.5" y="24.5" width="4.5" height="18" rx="1.5" fill="url(#gbr-shine)" />
      <rect x="27" y="13" width="12" height="40" rx="3" fill="#1e1b18" opacity="0.28" transform="translate(2 2)" />
      <rect x="26" y="12" width="12" height="40" rx="3" fill="url(#gbr-body)" stroke="#111111" strokeWidth="2.2" />
      <rect x="27.5" y="13.5" width="4.8" height="25" rx="1.5" fill="url(#gbr-shine)" />
      <rect x="44" y="31" width="12" height="22" rx="3" fill="#1e1b18" opacity="0.24" transform="translate(2 2)" />
      <rect x="43" y="30" width="12" height="22" rx="3" fill="url(#gbr-body)" stroke="#111111" strokeWidth="2.2" />
      <rect x="44.5" y="31.5" width="4.5" height="13" rx="1.5" fill="url(#gbr-shine)" />
    </svg>
  );
}

export function GlassShieldIcon({ className = 'w-8 h-8' }: GlassIconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gs-body" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.98" />
          <stop offset="48%" stopColor="#ffd60a" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="gs-rim" x1="14" y1="8" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="60%" stopColor="#fde047" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="gs-inner" x1="20" y1="18" x2="44" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <path
        d="M32 7L12 15.5V30.5C12 43.2 20.6 53.5 32 57.5C43.4 53.5 52 43.2 52 30.5V15.5L32 7Z"
        fill="#1e1b18"
        opacity="0.26"
        transform="translate(2 2)"
      />
      <path
        d="M32 6.5L12 15V30C12 42.7 20.6 53 32 57C43.4 53 52 42.7 52 30V15L32 6.5Z"
        fill="url(#gs-body)"
        stroke="#111111"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 11.5L16.5 18V29.5C16.5 39.6 23.2 47.9 32 51.4C40.8 47.9 47.5 39.6 47.5 29.5V18L32 11.5Z"
        fill="url(#gs-inner)"
        stroke="#111111"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <path
        d="M23.5 31.5L29.2 37.2L41.5 24.5"
        stroke="#111111"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GlassUsersIcon({ className = 'w-8 h-8' }: GlassIconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="gu-head-l" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#facc15" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0.96" />
        </radialGradient>
        <radialGradient id="gu-head-r" cx="65%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="55%" stopColor="#ffd60a" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.96" />
        </radialGradient>
        <linearGradient id="gu-body-side" x1="8" y1="30" x2="32" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.92" />
          <stop offset="60%" stopColor="#eab308" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="gu-front" x1="20" y1="34" x2="44" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.98" />
          <stop offset="50%" stopColor="#ffd60a" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ca8a04" stopOpacity="0.98" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="21" r="8" fill="url(#gu-head-l)" stroke="#111111" strokeWidth="2.1" />
      <path
        d="M8 44C8 36.8 13.4 31 20 31C26.6 31 32 36.8 32 44V46H8V44Z"
        fill="url(#gu-body-side)"
        stroke="#111111"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="21" r="8" fill="url(#gu-head-r)" stroke="#111111" strokeWidth="2.1" />
      <path
        d="M32 44C32 36.8 37.4 31 44 31C50.6 31 56 36.8 56 44V46H32V44Z"
        fill="url(#gu-body-side)"
        stroke="#111111"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="31" r="7.5" fill="url(#gu-head-r)" stroke="#111111" strokeWidth="2.2" />
      <path
        d="M19 53C19 45.8 24.8 40 32 40C39.2 40 45 45.8 45 53V55H19V53Z"
        fill="url(#gu-front)"
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GlassPinIcon({ className = 'w-8 h-8', tone = 'yellow' }: GlassIconProps) {
  const c =
    tone === 'blue'
      ? { s0: '#a47148', s1: '#6b3e26', s2: '#432515', r1: '#ffffff', r2: '#d4a373', inner: '#fff8f0' }
      : { s0: '#fef08a', s1: '#ffd60a', s2: '#ca8a04', r1: '#ffffff', r2: '#b45309', inner: '#ffffff' };
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gp-body-${tone}`} x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c.s0} stopOpacity="0.98" />
          <stop offset="48%" stopColor={c.s1} stopOpacity="0.95" />
          <stop offset="100%" stopColor={c.s2} stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id={`gp-rim-${tone}`} x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="55%" stopColor={c.r1} stopOpacity="0.86" />
          <stop offset="100%" stopColor={c.r2} stopOpacity="0.78" />
        </linearGradient>
      </defs>
      <path
        d="M32 56C32 56 50 39.2 50 25C50 15.1 41.9 7 32 7C22.1 7 14 15.1 14 25C14 39.2 32 56 32 56Z"
        fill="#1e1b18"
        opacity="0.22"
        transform="translate(2 2)"
      />
      <path
        d="M32 55.5C32 55.5 49.5 38.7 49.5 24.5C49.5 14.8 41.7 7 32 7C22.3 7 14.5 14.8 14.5 24.5C14.5 38.7 32 55.5 32 55.5Z"
        fill={`url(#gp-body-${tone})`}
        stroke="#111111"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="24.5" r="7.5" fill={c.inner} fillOpacity="0.92" stroke="#111111" strokeWidth="2" />
    </svg>
  );
}

export function GlassStarIcon({ className = 'w-8 h-8' }: GlassIconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gst-body" x1="12" y1="8" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.98" />
          <stop offset="48%" stopColor="#ffd60a" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="gst-rim" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="60%" stopColor="#fde047" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0.8" />
        </linearGradient>
      </defs>
      <path
        d="M32 9L38.8 23.2L54.4 25.2L43 36.1L45.9 51.6L32 44.1L18.1 51.6L21 36.1L9.6 25.2L25.2 23.2L32 9Z"
        fill="#1e1b18"
        opacity="0.26"
        transform="translate(2 2)"
      />
      <path
        d="M32 8L38.8 22.2L54.4 24.2L43 35.1L45.9 50.6L32 43.1L18.1 50.6L21 35.1L9.6 24.2L25.2 22.2L32 8Z"
        fill="url(#gst-body)"
        stroke="#111111"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M32 13L36.2 22.6L46.5 24L39 31L32 27.5V13Z"
        fill="#ffffff"
        fillOpacity="0.52"
      />
    </svg>
  );
}

export function GlassHomeIcon({ className = 'w-6 h-6', tone = 'glass' }: GlassIconProps) {
  const c =
    tone === 'yellow'
      ? { s0: '#fde047', s1: '#e0a800', s2: '#9a5b00', r1: '#facc15', r2: '#fff7ed', accent: '#6b3e26' }
      : tone === 'blue'
      ? { s0: '#a47148', s1: '#6b3e26', s2: '#432515', r1: '#ffffff', r2: '#d4a373', accent: '#fff8f0' }
      : { s0: '#f5ebe0', s1: '#b08968', s2: '#5a331c', r1: '#fff8f0', r2: '#d4a373', accent: '#e6ccb2' };
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gh-body-${tone}`} x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c.s0} stopOpacity="0.96" />
          <stop offset="45%" stopColor={c.s1} stopOpacity="0.92" />
          <stop offset="100%" stopColor={c.s2} stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id={`gh-rim-${tone}`} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="55%" stopColor={c.r1} stopOpacity="0.82" />
          <stop offset="100%" stopColor={c.r2} stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <path d="M12 29L32 11L52 29V52H12V29Z" fill="#0f172a" opacity="0.22" transform="translate(2 2)" />
      <path
        d="M12 28.5L32 10.5L52 28.5V51C52 52.7 50.7 54 49 54H15C13.3 54 12 52.7 12 51V28.5Z"
        fill={`url(#gh-body-${tone})`}
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M7 31L32 8.5L57 31"
        stroke="#111111"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="25.5" y="36" width="13" height="17" rx="3" fill={c.accent} fillOpacity="0.92" stroke="#111111" strokeWidth="1.9" />
    </svg>
  );
}

export function GlassClipboardIcon({ className = 'w-6 h-6', tone = 'glass' }: GlassIconProps) {
  const c =
    tone === 'yellow'
      ? { s0: '#fde047', s1: '#e0a800', s2: '#9a5b00', r1: '#facc15', r2: '#fff7ed', clip: '#6b3e26' }
      : tone === 'blue'
      ? { s0: '#a47148', s1: '#6b3e26', s2: '#432515', r1: '#ffffff', r2: '#d4a373', clip: '#fff8f0' }
      : { s0: '#f5ebe0', s1: '#b08968', s2: '#5a331c', r1: '#fff8f0', r2: '#d4a373', clip: '#e6ccb2' };
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gc-body-${tone}`} x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c.s0} stopOpacity="0.96" />
          <stop offset="48%" stopColor={c.s1} stopOpacity="0.92" />
          <stop offset="100%" stopColor={c.s2} stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id={`gc-rim-${tone}`} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="55%" stopColor={c.r1} stopOpacity="0.82" />
          <stop offset="100%" stopColor={c.r2} stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <rect x="13" y="14" width="38" height="43" rx="6" fill="#0f172a" opacity="0.22" transform="translate(2 2)" />
      <rect x="13" y="13" width="38" height="43" rx="6" fill={`url(#gc-body-${tone})`} stroke="#111111" strokeWidth="2.2" />
      <rect x="22" y="8" width="20" height="10" rx="4" fill={c.clip} fillOpacity="0.96" stroke="#111111" strokeWidth="2" />
      <path d="M22 29H42M22 38H42M22 46H34" stroke="#ffffff" strokeOpacity="0.95" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function GlassGridIcon({ className = 'w-6 h-6', tone = 'glass' }: GlassIconProps) {
  const c =
    tone === 'yellow'
      ? { s0: '#fde047', s1: '#e0a800', s2: '#9a5b00', r1: '#facc15', r2: '#fff7ed', accent: '#6b3e26' }
      : tone === 'blue'
      ? { s0: '#a47148', s1: '#6b3e26', s2: '#432515', r1: '#ffffff', r2: '#d4a373', accent: '#fff8f0' }
      : { s0: '#f5ebe0', s1: '#b08968', s2: '#5a331c', r1: '#fff8f0', r2: '#d4a373', accent: '#e6ccb2' };
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gg-body-${tone}`} x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c.s0} stopOpacity="0.96" />
          <stop offset="48%" stopColor={c.s1} stopOpacity="0.92" />
          <stop offset="100%" stopColor={c.s2} stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id={`gg-rim-${tone}`} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="55%" stopColor={c.r1} stopOpacity="0.82" />
          <stop offset="100%" stopColor={c.r2} stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <g fill="#0f172a" opacity="0.22" transform="translate(2 2)">
        <rect x="10" y="10" width="20" height="20" rx="5" />
        <rect x="34" y="10" width="20" height="20" rx="5" />
        <rect x="10" y="34" width="20" height="20" rx="5" />
        <rect x="34" y="34" width="20" height="20" rx="5" />
      </g>
      <rect x="10" y="9" width="20" height="20" rx="5" fill={`url(#gg-body-${tone})`} stroke="#111111" strokeWidth="2.1" />
      <rect x="34" y="9" width="20" height="20" rx="5" fill={`url(#gg-body-${tone})`} stroke="#111111" strokeWidth="2.1" />
      <rect x="10" y="33" width="20" height="20" rx="5" fill={`url(#gg-body-${tone})`} stroke="#111111" strokeWidth="2.1" />
      <rect x="34" y="33" width="20" height="20" rx="5" fill={c.accent} fillOpacity="0.92" stroke="#111111" strokeWidth="2.1" />
    </svg>
  );
}

/**
 * Worker with safety hard-hat icon (for the "Employé" navigation button).
 */
export function GlassWorkerIcon({ className = 'w-6 h-6', tone = 'glass' }: GlassIconProps) {
  const c =
    tone === 'yellow'
      ? { hat0: '#fef08a', hat1: '#ffd60a', hat2: '#b45309', body0: '#a47148', body1: '#6b3e26', rim: '#6b3e26' }
      : { hat0: '#fde047', hat1: '#e5b800', hat2: '#9a5b00', body0: '#a47148', body1: '#6b3e26', rim: '#432515' };
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gw-hat-${tone}`} x1="16" y1="8" x2="48" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c.hat0} />
          <stop offset="55%" stopColor={c.hat1} />
          <stop offset="100%" stopColor={c.hat2} />
        </linearGradient>
        <linearGradient id={`gw-body-${tone}`} x1="14" y1="38" x2="50" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c.body0} />
          <stop offset="100%" stopColor={c.body1} />
        </linearGradient>
      </defs>
      {/* Shoulders / vest */}
      <path
        d="M12 56C12 46.2 20.6 39 32 39C43.4 39 52 46.2 52 56V58H12V56Z"
        fill={`url(#gw-body-${tone})`}
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* High-vis collar stripes */}
      <path d="M24 41L26 57M40 41L38 57" stroke="#ffd60a" strokeWidth="2.4" strokeLinecap="round" opacity="0.95" />
      {/* Head / face */}
      <circle cx="32" cy="30" r="10.5" fill="#d9a06c" stroke="#111111" strokeWidth="2" />
      {/* Safety hard-hat dome */}
      <path
        d="M18 25C18 16.5 24.2 10 32 10C39.8 10 46 16.5 46 25H18Z"
        fill={`url(#gw-hat-${tone})`}
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Hard-hat center ridge */}
      <path d="M32 10V23" stroke="#fff8d6" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      {/* Hard-hat brim */}
      <rect x="14.5" y="23.5" width="35" height="4.2" rx="2.1" fill={`url(#gw-hat-${tone})`} stroke="#111111" strokeWidth="2" />
    </svg>
  );
}

