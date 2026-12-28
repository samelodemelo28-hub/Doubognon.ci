import { CSSProperties, useEffect, useState } from 'react';
import { DEFAULT_HOME_SCENARIOS, useSiteConfig } from '../context/SiteConfigContext';
import { TEAM_ILLUSTRATIONS } from '../data/proxiData';
import { HomeScenarioConfig } from '../types/proxi';

const SCENE_CAPTIONS = [
  '1/8 · La dame commande sur son téléphone',
  '2/8 · Le prestataire reçoit et accepte la demande',
  '3/8 · Il monte dans un taxi en route vers elle',
  '4/8 · Il arrive et entre à la maison',
  '5/8 · Il réalise le travail avec soin',
  '6/8 · Elle lui remet son paiement en cash',
  '7/8 · Avis 5 étoiles et course validée',
  '8/8 · Il salue, reprend le taxi et repart',
];

type PropType = NonNullable<HomeScenarioConfig['propType']>;

function ScenarioMiniProp({ propType }: { propType: PropType }) {
  switch (propType) {
    case 'macon':
      return (
        <g transform="translate(304, 58)">
          {/* Bricks stack progressively one by one */}
          <g className="hs-brick-1">
            <rect x="0" y="10" width="11" height="5" rx="0.8" fill="#c2410c" stroke="#6b3e26" strokeWidth="0.9" />
            <rect x="12" y="10" width="11" height="5" rx="0.8" fill="#d97706" stroke="#6b3e26" strokeWidth="0.9" />
          </g>
          <g className="hs-brick-2">
            <rect x="5" y="4.5" width="12" height="5" rx="0.8" fill="#b45309" stroke="#6b3e26" strokeWidth="0.9" />
          </g>
          <g className="hs-brick-3">
            <rect x="1" y="-1" width="11" height="5" rx="0.8" fill="#c2410c" stroke="#6b3e26" strokeWidth="0.9" />
            <rect x="13" y="-1" width="10" height="5" rx="0.8" fill="#ea580c" stroke="#6b3e26" strokeWidth="0.9" />
          </g>
        </g>
      );
    case 'nettoyage':
      return (
        <g className="hs-prop-stage" transform="translate(310, 50)">
          <circle cx="0" cy="12" r="4" fill="#bae6fd" stroke="#0284c7" strokeWidth="1" />
          <circle cx="10" cy="6" r="3" fill="#e0f2fe" stroke="#0284c7" strokeWidth="0.9" />
          <circle cx="18" cy="13" r="4.5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1" />
          <path d="M9 -3 L10 0 L13 1 L10 2 L9 5 L8 2 L5 1 L8 0 Z" fill="#ffd60a" />
        </g>
      );
    case 'chauffeur':
      return (
        <g className="hs-prop-stage" transform="translate(310, 52)">
          <circle cx="8" cy="10" r="7" fill="none" stroke="#15803d" strokeWidth="1.8" />
          <circle cx="8" cy="10" r="2" fill="#15803d" />
          <line x1="2" y1="10" x2="14" y2="10" stroke="#15803d" strokeWidth="1.2" />
          <line x1="8" y1="10" x2="8" y2="16" stroke="#15803d" strokeWidth="1.2" />
        </g>
      );
    case 'plomberie':
      return (
        <g className="hs-prop-stage" transform="translate(312, 52)">
          <path d="M6 0 C6 0 1 7 1 11 A5 5 0 0 0 11 11 C11 7 6 0 6 0 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1" />
          <circle cx="4.5" cy="10.5" r="1.2" fill="#ffffff" opacity="0.8" />
        </g>
      );
    case 'electricite':
      return (
        <g className="hs-prop-stage" transform="translate(311, 48)">
          <circle cx="8" cy="8" r="6" fill="#ffd60a" stroke="#6b3e26" strokeWidth="1" />
          <rect x="5.5" y="13.5" width="5" height="3.5" rx="1" fill="#6b3e26" />
          <path d="M9 4 L6 8.5 H8.5 L7.2 12 L10.5 7.5 H8 Z" fill="#6b3e26" />
        </g>
      );
    case 'coiffure':
      return (
        <g className="hs-prop-stage" transform="translate(310, 52)">
          <circle cx="4" cy="12" r="3" fill="none" stroke="#be185d" strokeWidth="1.4" />
          <circle cx="14" cy="12" r="3" fill="none" stroke="#be185d" strokeWidth="1.4" />
          <line x1="6" y1="10" x2="14" y2="2" stroke="#be185d" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="12" y1="10" x2="4" y2="2" stroke="#be185d" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'peinture':
      return (
        <g className="hs-prop-stage" transform="translate(309, 53)">
          <rect x="0" y="0" width="16" height="6" rx="2" fill="#7c3aed" stroke="#6b3e26" strokeWidth="1" />
          <path d="M16 3 H20 V11 H11 V17" fill="none" stroke="#6b3e26" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'jardinage':
      return (
        <g className="hs-prop-stage" transform="translate(311, 56)">
          <line x1="8" y1="16" x2="8" y2="6" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
          <path d="M8 10 Q1 8 1 2 Q7 2 8 10 Z" fill="#22c55e" stroke="#15803d" strokeWidth="0.8" />
          <path d="M8 9 Q15 6 15 0 Q9 1 8 9 Z" fill="#4ade80" stroke="#15803d" strokeWidth="0.8" />
        </g>
      );
    case 'menuiserie':
      return (
        <g className="hs-prop-stage" transform="translate(309, 58)">
          <rect x="0" y="7" width="22" height="5" rx="1" fill="#d97706" stroke="#6b3e26" strokeWidth="1" />
          <rect x="3" y="2" width="16" height="5" rx="1" fill="#b45309" stroke="#6b3e26" strokeWidth="1" />
        </g>
      );
    case 'livraison':
    default:
      return (
        <g className="hs-prop-stage" transform="translate(310, 56)">
          <rect x="1" y="4" width="16" height="12" rx="1.5" fill="#fdba74" stroke="#6b3e26" strokeWidth="1.2" />
          <line x1="9" y1="4" x2="9" y2="16" stroke="#ea580c" strokeWidth="2" />
          <line x1="1" y1="8.5" x2="17" y2="8.5" stroke="#6b3e26" strokeWidth="1" />
        </g>
      );
  }
}

/**
 * Compact, background-free, non-clickable animated illustration for HomeView.
 * Driven live by SiteConfig (enabled, duration, custom scenarios).
 */
export function HomeStoryScene({ count = 2000 }: { count?: number }) {
  const { config } = useSiteConfig();
  const enabled = config.animationEnabled !== false;
  const durationSec = Math.max(4, Math.min(20, Number(config.animationDurationSec || 9)));
  const scenarios =
    config.homeScenarios && config.homeScenarios.length > 0
      ? config.homeScenarios
      : DEFAULT_HOME_SCENARIOS;

  const [scenarioIdx, setScenarioIdx] = useState(0);

  const [weatherIdx, setWeatherIdx] = useState(0);
  const WEATHER_PHASES = ['soleil', 'pluie', 'jour', 'nuit'] as const;
  const weather = WEATHER_PHASES[weatherIdx];

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setInterval(() => {
      setScenarioIdx((prev) => (prev + 1) % scenarios.length);
    }, durationSec * 1000);
    return () => window.clearInterval(timer);
  }, [enabled, durationSec, scenarios.length]);

  useEffect(() => {
    if (!enabled) return;
    const wxTimer = window.setInterval(() => {
      setWeatherIdx((prev) => (prev + 1) % 4);
    }, 4500);
    return () => window.clearInterval(wxTimer);
  }, [enabled]);

  if (!enabled) return null;

  const scenario = scenarios[scenarioIdx % scenarios.length];
  void count;
  const cssVars = { '--hs-dur': `${durationSec}s` } as CSSProperties;

  return (
    <div
      style={cssVars}
      className="w-full max-w-[390px] sm:max-w-[460px] mx-auto pointer-events-none select-none"
      aria-hidden="true"
    >
      <svg
        key={`${scenario.key}-${scenarioIdx}-${durationSec}`}
        viewBox="0 0 420 96"
        className="w-full h-auto max-h-[84px] sm:max-h-[92px] block mx-auto overflow-visible"
      >
        <defs>
          {/* Realistic multi-stop volumetric cloud gradients */}
          <linearGradient id="wxCloudDayTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#eef4fb" />
            <stop offset="100%" stopColor="#cbd8e8" />
          </linearGradient>
          <linearGradient id="wxCloudSun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffdf5" />
            <stop offset="60%" stopColor="#fff1d0" />
            <stop offset="100%" stopColor="#e5c896" />
          </linearGradient>
          <linearGradient id="wxCloudRain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="52%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id="wxCloudRainBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="wxCloudNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9aa5b4" />
            <stop offset="58%" stopColor="#5b6577" />
            <stop offset="100%" stopColor="#2f3644" />
          </linearGradient>
          <radialGradient id="wxSunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe566" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ffb703" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffb703" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="wxNightHaze" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#2c3342" stopOpacity="0.52" />
            <stop offset="68%" stopColor="#374151" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#374151" stopOpacity="0" />
          </radialGradient>
          <filter id="wxSoftShadow" x="-15%" y="-20%" width="130%" height="150%">
            <feDropShadow dx="0" dy="1.8" stdDeviation="1.6" floodColor="#1e293b" floodOpacity="0.16" />
          </filter>
        </defs>

        {/* Dynamic Sky Layer behind the 3 count bubbles */}
        <g key={weather} className="wx-phase-in">
          {weather === 'nuit' && (
            <>
              {/* Soft dark-grey feathered atmospheric backdrop so night is unmistakably clear */}
              <ellipse cx="210" cy="24" rx="146" ry="26" fill="url(#wxNightHaze)" />
              <circle cx="102" cy="11" r="1.2" fill="#f8fafc" className="wx-star-twinkle" />
              <circle cx="164" cy="8" r="1.4" fill="#fde68a" className="wx-star-twinkle" style={{ animationDelay: '0.4s' }} />
              <circle cx="244" cy="7" r="1.1" fill="#ffffff" className="wx-star-twinkle" style={{ animationDelay: '0.9s' }} />
              <circle cx="318" cy="12" r="1.3" fill="#fef08a" className="wx-star-twinkle" style={{ animationDelay: '1.3s' }} />
              <circle cx="286" cy="28" r="0.9" fill="#e2e8f0" className="wx-star-twinkle" style={{ animationDelay: '0.2s' }} />

              {/* Cool silver-slate night clouds */}
              <g className="wx-cloud-drift-slow" filter="url(#wxSoftShadow)">
                <path
                  d="M114 34 C110 26 118 19 127 21 C131 12 146 10 153 19 C161 17 169 24 166 34 Z"
                  fill="url(#wxCloudNight)"
                  fillOpacity="0.92"
                />
              </g>
              <g className="wx-cloud-drift" filter="url(#wxSoftShadow)">
                <path
                  d="M244 35 C240 27 248 20 258 22 C263 13 279 12 286 21 C294 19 302 26 298 35 Z"
                  fill="url(#wxCloudNight)"
                  fillOpacity="0.92"
                />
              </g>
              {/* Crescent Moon + micro label */}
              <g transform="translate(328, 8)">
                <path d="M9 1 A7 7 0 1 0 14 12 A5.4 5.4 0 1 1 9 1 Z" fill="#fde047" stroke="#6b3e26" strokeWidth="0.6" />
                <text x="17" y="10" fontSize="6" fontWeight="800" fill="#334155">Nuit</text>
              </g>
            </>
          )}

          {weather === 'soleil' && (
            <>
              {/* Warm radiant sun behind fluffy sunlit clouds (no background box) */}
              <g transform="translate(210, 17)">
                <circle cx="0" cy="0" r="22" fill="url(#wxSunGlow)" />
                <g className="wx-sun-spin">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <line
                      key={deg}
                      x1="0"
                      y1="-14"
                      x2="0"
                      y2="-10.5"
                      stroke="#f59e0b"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                </g>
                <circle cx="0" cy="0" r="8" fill="#ffd60a" stroke="#f59e0b" strokeWidth="1" />
              </g>

              <g className="wx-cloud-drift" filter="url(#wxSoftShadow)">
                <path
                  d="M112 34 C108 26 116 19 125 21 C129 13 143 11 150 20 C158 18 166 25 162 34 Z"
                  fill="url(#wxCloudSun)"
                />
              </g>
              <g className="wx-cloud-drift-slow" filter="url(#wxSoftShadow)">
                <path
                  d="M248 34 C244 26 252 19 261 21 C266 12 282 11 289 20 C297 19 304 26 300 34 Z"
                  fill="url(#wxCloudSun)"
                />
              </g>
              {/* Sun weather icon + micro label */}
              <g transform="translate(328, 8)">
                <circle cx="7" cy="7" r="4" fill="#ffd60a" stroke="#d97706" strokeWidth="0.9" />
                <circle cx="7" cy="7" r="6.5" fill="none" stroke="#f59e0b" strokeWidth="0.7" strokeDasharray="1.5 2" />
                <text x="16" y="10" fontSize="6" fontWeight="800" fill="#92400e">Soleil</text>
              </g>
            </>
          )}

          {weather === 'jour' && (
            <>
              {/* Clean crisp daylight translucent clouds directly over page background (no backdrop box) */}
              <g className="wx-cloud-drift" filter="url(#wxSoftShadow)">
                <path
                  d="M96 35 C92 26 101 18 111 20 C116 10 133 8 141 18 C151 16 160 24 156 35 Z"
                  fill="url(#wxCloudDayTop)"
                  fillOpacity="0.96"
                />
              </g>
              <g className="wx-cloud-drift-slow" filter="url(#wxSoftShadow)">
                <path
                  d="M180 31 C177 25 184 19 192 21 C196 14 209 13 215 20 C222 19 229 24 226 31 Z"
                  fill="url(#wxCloudDayTop)"
                  fillOpacity="0.9"
                />
              </g>
              <g className="wx-cloud-drift" filter="url(#wxSoftShadow)">
                <path
                  d="M250 35 C246 27 255 19 265 21 C270 11 286 10 293 19 C302 18 310 25 306 35 Z"
                  fill="url(#wxCloudDayTop)"
                  fillOpacity="0.96"
                />
              </g>
              {/* Daylight icon + micro label */}
              <g transform="translate(328, 8)">
                <circle cx="5.5" cy="5.5" r="3" fill="#ffd60a" />
                <path d="M5 11 C4 8 7 6.5 9.5 7.5 C11 5.5 14 6.5 14.5 9 C15.5 9.5 15.5 11 14 11 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.6" />
                <text x="18" y="10" fontSize="6" fontWeight="800" fill="#475569">Jour</text>
              </g>
            </>
          )}

          {weather === 'pluie' && (
            <>
              {/* Realistic moody slate storm clouds + animated raindrops (no background box) */}
              <g className="wx-cloud-drift-slow" filter="url(#wxSoftShadow)">
                <path
                  d="M110 31 C106 23 114 16 124 18 C128 9 144 7 151 16 C160 14 168 21 165 31 Z"
                  fill="url(#wxCloudRainBack)"
                  fillOpacity="0.88"
                />
                <path
                  d="M104 34 C101 26 109 19 119 21 C124 12 139 11 146 19 C155 18 162 25 159 34 Z"
                  fill="url(#wxCloudRain)"
                />
              </g>
              <g className="wx-cloud-drift" filter="url(#wxSoftShadow)">
                <path
                  d="M236 33 C232 25 240 17 250 19 C255 9 272 8 280 17 C289 15 297 23 294 33 Z"
                  fill="url(#wxCloudRainBack)"
                  fillOpacity="0.85"
                />
                <path
                  d="M242 35 C239 27 247 20 257 22 C262 14 277 13 284 21 C292 20 299 26 296 35 Z"
                  fill="url(#wxCloudRain)"
                />
              </g>
              {/* Animated falling raindrops */}
              {[
                { x: 118, d: '0s' },
                { x: 132, d: '0.28s' },
                { x: 146, d: '0.52s' },
                { x: 196, d: '0.18s' },
                { x: 214, d: '0.45s' },
                { x: 254, d: '0.12s' },
                { x: 268, d: '0.38s' },
                { x: 282, d: '0.62s' },
              ].map((drop) => (
                <line
                  key={drop.x}
                  x1={drop.x}
                  y1={32}
                  x2={drop.x - 2.4}
                  y2={39}
                  stroke="#3b82f6"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  className="wx-rain-drop"
                  style={{ animationDelay: drop.d }}
                />
              ))}
              {/* Rain cloud icon + micro label */}
              <g transform="translate(328, 8)">
                <path d="M2.5 8.5 C1.5 6 4 4 6.5 5 C8 3 11.5 3.5 12 6 C13.5 6.5 13.5 8.5 12 8.5 Z" fill="#64748b" />
                <line x1="5" y1="10" x2="4" y2="12.5" stroke="#2563eb" strokeWidth="1" strokeLinecap="round" />
                <line x1="9" y1="10" x2="8" y2="12.5" stroke="#2563eb" strokeWidth="1" strokeLinecap="round" />
                <text x="16" y="10" fontSize="6" fontWeight="800" fill="#1e3a8a">Pluie</text>
              </g>
            </>
          )}
        </g>

        {/* Minimal road line directly on page background (y = 74) */}
        <line
          x1="18"
          y1="74"
          x2="402"
          y2="74"
          stroke="#6b3e26"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="82"
          y1="74"
          x2="338"
          y2="74"
          stroke="#6b3e26"
          strokeWidth="1.8"
          className="hs-dash"
        />

        {/* Dynamic cloud sky occupies the upper band cleanly without overlapping pills */}

        {/* Left: Trade building (replaces ATELIER with active rotating trade name) */}
        <g transform="translate(20, 26)">
          <rect x="0" y="14" width="62" height="34" rx="4" fill="#f7f3ef" stroke="#6b3e26" strokeWidth="2.1" />
          <path d="M-4 14 L8 2 L54 2 L66 14 Z" fill="#6b3e26" />
          <rect x="24" y="26" width="14" height="22" rx="2" fill="#ffd60a" stroke="#6b3e26" strokeWidth="1.5" />
          <rect x="8" y="21" width="10" height="7" rx="1.5" fill="#e6ccb2" stroke="#6b3e26" strokeWidth="1.3" />
          <rect x="44" y="21" width="10" height="7" rx="1.5" fill="#e6ccb2" stroke="#6b3e26" strokeWidth="1.3" />
          <text x="31" y="11" textAnchor="middle" fontSize="5.8" fontWeight="800" fill="#ffd60a">
            {scenario.label}
          </text>
        </g>

        {/* Right: Domicile (Client home, bottom squarely at y = 74) */}
        <g transform="translate(336, 24)">
          <circle cx="30" cy="0" r="6" fill="none" stroke="#ffd60a" strokeWidth="1.8" className="hs-wave-pulse" />
          <circle cx="30" cy="0" r="2.6" fill="#ffd60a" />
          <path d="M-2 20 L30 2 L62 20 Z" fill="#6b3e26" />
          <rect x="4" y="20" width="52" height="30" rx="4" fill="#ffffff" stroke="#6b3e26" strokeWidth="2.1" />
          <rect x="23" y="28" width="14" height="22" rx="2" fill="#e6ccb2" stroke="#6b3e26" strokeWidth="1.5" />
          <g className="hs-spark" transform="translate(49, 17)">
            <path d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill="#ffd60a" />
          </g>
        </g>

        {/* Trade-specific animated mini prop near DOMICILE */}
        <ScenarioMiniProp propType={scenario.propType || 'macon'} />

        {/* Client (la particulière) stepping out of DOMICILE when provider arrives */}
        <g transform="translate(0, 50)">
          <g className="hs-client-walk">
            <g className="hs-step-bob">
              <circle cx="0" cy="4" r="3.8" fill="#6b3e26" />
              <path d="M-4.5 18 L-2.5 8 H2.5 L4.5 18 Z" fill="#ffd60a" stroke="#6b3e26" strokeWidth="1.1" />
              <line x1="-1.8" y1="18" x2="-2.2" y2="24" stroke="#6b3e26" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="1.8" y1="18" x2="2.2" y2="24" stroke="#6b3e26" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* Provider walking figure: exits trade building -> climbs into car -> exits into house -> returns */}
        <g transform="translate(0, 49)">
          <g className="hs-pro-walk">
            <g className="hs-step-bob">
              {/* Hard hat / trade cap */}
              <path d="M-4.2 3.2 A4.2 3.8 0 0 1 4.2 3.2 Z" fill={scenario.color} stroke="#6b3e26" strokeWidth="0.9" />
              <circle cx="0" cy="5.5" r="3.4" fill="#8b5a34" />
              <rect x="-4" y="9" width="8" height="10" rx="2.5" fill={scenario.color} stroke="#6b3e26" strokeWidth="1" />
              <line x1="-1.8" y1="19" x2="-2.2" y2="25" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="1.8" y1="19" x2="2.2" y2="25" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* Car wrapper fixes vertical y = 42 so wheels touch road y = 74 cleanly */}
        <g transform="translate(0, 42)">
          <g className="hs-car-move">
            <g className="hs-bob">
              <rect x="19" y="0" width="16" height="5" rx="1.8" fill="#6b3e26" />
              <text x="27" y="4" textAnchor="middle" fontSize="3.4" fontWeight="800" fill="#ffd60a">
                PRO
              </text>
              <path
                d="M6 16 L12 6 H42 L49 16 Z"
                fill="#ffd60a"
                stroke="#6b3e26"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <rect x="2" y="15" width="54" height="12" rx="4" fill="#ffd60a" stroke="#6b3e26" strokeWidth="1.9" />
              <path d="M15 8 H31 V15 H10 Z" fill="#ffffff" stroke="#6b3e26" strokeWidth="1.1" />
              {/* Provider passenger silhouette visible inside window while riding */}
              <g className="hs-rider-in">
                <circle cx="24" cy="11.5" r="2.2" fill="#8b5a34" />
                <path d="M21.5 10.6 A2.5 2.2 0 0 1 26.5 10.6 Z" fill={scenario.color} />
              </g>
              <path d="M34 8 H41 L45 15 H34 Z" fill="#e6ccb2" stroke="#6b3e26" strokeWidth="1.1" />
              <circle cx="55" cy="19" r="2" fill="#fff8f0" stroke="#6b3e26" strokeWidth="0.9" />
              <circle cx="14" cy="27" r="4.8" fill="#111111" stroke="#6b3e26" strokeWidth="1.4" />
              <circle cx="14" cy="27" r="1.9" fill="#ffd60a" />
              <circle cx="43" cy="27" r="4.8" fill="#111111" stroke="#6b3e26" strokeWidth="1.4" />
              <circle cx="43" cy="27" r="1.9" fill="#ffd60a" />
            </g>
          </g>
        </g>

        {/* Minimal captions under buildings */}
        <text x="51" y="85.5" textAnchor="middle" fontSize="6.4" fontWeight="800" fill="#6b3e26">
          {scenario.label}
        </text>
        <text x="366" y="85.5" textAnchor="middle" fontSize="6.4" fontWeight="800" fill="#6b3e26">
          DOMICILE
        </text>
      </svg>
    </div>
  );
}

export function WelcomeScene() {
  return (
    <div className="w-full max-w-[640px] mx-auto space-y-1">
      {/* Synchronized caption bar directly above the scene */}
      <div className="relative h-5 flex items-center justify-center overflow-hidden" aria-live="polite">
        {SCENE_CAPTIONS.map((text, index) => (
          <span
            key={text}
            className={`ps-anim ps-cap ps-c${index} absolute text-[11px] sm:text-xs font-semibold text-[#ffd60a] tracking-wide whitespace-nowrap`}
          >
            {text}
          </span>
        ))}
      </div>

      <div className="rounded-2xl overflow-hidden border border-white/20 shadow-xl bg-[#0d193d]">
        <svg
          viewBox="0 0 480 210"
          className="w-full h-auto max-h-[29dvh] block mx-auto"
          role="img"
          aria-label="Animation détaillée : la dame commande, le prestataire reçoit la commande, prend un taxi, effectue le travail, reçoit son paiement en cash, obtient un avis 5 étoiles, valide sa course et repart en taxi"
        >
          <defs>
            {/* Sky & dusk horizon */}
            <linearGradient id="psSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b1f29" />
              <stop offset="60%" stopColor="#143a42" />
              <stop offset="100%" stopColor="#265c59" />
            </linearGradient>

            {/* Warm interior living room */}
            <linearGradient id="psRoom" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff4de" />
              <stop offset="100%" stopColor="#f2dfb8" />
            </linearGradient>

            {/* Table lamp light halo */}
            <radialGradient id="psLampLight" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#ffd97d" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#ffd97d" stopOpacity="0" />
            </radialGradient>

            {/* Street lamp cone */}
            <linearGradient id="psStreetGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe599" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ffe599" stopOpacity="0" />
            </linearGradient>

            {/* Taxi headlight cone */}
            <linearGradient id="psHeadBeam" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
            </linearGradient>

            {/* Atelier facade & window glow */}
            <linearGradient id="psShopWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2c3e3a" />
              <stop offset="100%" stopColor="#1b2825" />
            </linearGradient>
            <linearGradient id="psShopWin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffdfa0" />
              <stop offset="100%" stopColor="#f0a83a" />
            </linearGradient>

            {/* Roof terracotta */}
            <linearGradient id="psRoof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c9643a" />
              <stop offset="100%" stopColor="#8d3f22" />
            </linearGradient>

            {/* Paved street & sidewalk */}
            <linearGradient id="psSidewalk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cbd5d2" />
              <stop offset="100%" stopColor="#94a39f" />
            </linearGradient>
            <linearGradient id="psRoad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#222a28" />
              <stop offset="100%" stopColor="#131817" />
            </linearGradient>

            {/* Natural skin shading */}
            <radialGradient id="psSkin" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#a86832" />
              <stop offset="100%" stopColor="#6f3f19" />
            </radialGradient>
            <radialGradient id="psSkinClient" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#b27038" />
              <stop offset="100%" stopColor="#77441d" />
            </radialGradient>

            {/* Hard hat glossy gradient */}
            <linearGradient id="psHelmet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe169" />
              <stop offset="100%" stopColor="#e59a00" />
            </linearGradient>

            {/* Technician teal polo */}
            <linearGradient id="psPolo" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2ec486" />
              <stop offset="100%" stopColor="#157347" />
            </linearGradient>
            {/* Client coral blouse */}
            <linearGradient id="psBlouse" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#df4f86" />
              <stop offset="100%" stopColor="#9b2756" />
            </linearGradient>

            {/* Taxi orange-yellow body (Abidjan woro-woro style) */}
            <linearGradient id="psTaxiBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffd60a" />
              <stop offset="65%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>

            {/* Soft phone screen glow */}
            <linearGradient id="psScreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#99f6e4" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
          </defs>

          {/* 1. Sky & ambient stars */}
          <rect width="480" height="182" fill="url(#psSky)" />
          <g fill="#ffffff" opacity="0.55">
            <circle cx="48" cy="24" r="1.2" />
            <circle cx="136" cy="18" r="0.9" />
            <circle cx="188" cy="34" r="1.1" />
            <circle cx="242" cy="16" r="1.3" />
            <circle cx="322" cy="22" r="0.9" />
            <circle cx="442" cy="30" r="1.2" />
          </g>
          {/* Crescent moon */}
          <path d="M430 22a11 11 0 1 0 10 15 9 9 0 1 1-10-15z" fill="#ffe799" opacity="0.88" />

          {/* Drifting clouds */}
          <g className="ps-cloud" fill="#2c6f6a" opacity="0.45">
            <ellipse cx="164" cy="44" rx="28" ry="8" />
            <ellipse cx="180" cy="40" rx="18" ry="9" />
            <ellipse cx="304" cy="36" rx="22" ry="6" />
          </g>

          {/* Distant soft city skyline */}
          <g fill="#102b2f" opacity="0.78">
            <rect x="132" y="120" width="22" height="58" rx="1" />
            <rect x="158" y="102" width="26" height="76" rx="1" />
            <rect x="190" y="128" width="18" height="50" rx="1" />
            <rect x="214" y="110" width="30" height="68" rx="1" />
            <rect x="248" y="124" width="20" height="54" rx="1" />
          </g>
          <g fill="#ffd166" opacity="0.38">
            <rect x="164" y="110" width="3" height="4" />
            <rect x="172" y="110" width="3" height="4" />
            <rect x="164" y="122" width="3" height="4" />
            <rect x="220" y="118" width="3" height="4" />
            <rect x="229" y="118" width="3" height="4" />
            <rect x="229" y="130" width="3" height="4" />
            <rect x="138" y="130" width="3" height="4" />
          </g>

          {/* Tropical palm tree */}
          <g transform="translate(204 178)">
            <g className="ps-palm">
              <path
                d="M0 0Q-4 -38 2 -72"
                fill="none"
                stroke="#3a291c"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <g transform="translate(2 -72)" fill="#1f6f54">
                <path d="M0 0Q-18 -10 -28 2Q-14 -1 0 0z" />
                <path d="M0 0Q-14 -18 -20 -12Q-8 -6 0 0z" />
                <path d="M0 0Q6 -18 18 -10Q8 -4 0 0z" />
                <path d="M0 0Q18 -8 28 4Q14 -1 0 0z" />
                <path d="M0 0Q14 6 22 16Q10 6 0 0z" />
                <path d="M0 0Q-14 6 -20 18Q-8 6 0 0z" />
              </g>
            </g>
          </g>

          {/* Street lamp casting warm cone onto sidewalk */}
          <g>
            <path d="M236 178V104q0 -8 8 -8h6" fill="none" stroke="#1e2d2b" strokeWidth="3" strokeLinecap="round" />
            <polygon points="247,98 206,178 292,178" fill="url(#psStreetGlow)" />
            <ellipse cx="250" cy="97" rx="5.5" ry="2.5" fill="#fff2b2" />
          </g>

          {/* 2. Ground: Sidewalk, curb, asphalt road */}
          <rect x="0" y="176" width="480" height="8" fill="url(#psSidewalk)" />
          <g stroke="#6b7b76" strokeWidth="0.8" opacity="0.55">
            <line x1="60" y1="176" x2="54" y2="184" />
            <line x1="120" y1="176" x2="116" y2="184" />
            <line x1="180" y1="176" x2="178" y2="184" />
            <line x1="240" y1="176" x2="240" y2="184" />
            <line x1="300" y1="176" x2="302" y2="184" />
            <line x1="360" y1="176" x2="364" y2="184" />
            <line x1="420" y1="176" x2="426" y2="184" />
          </g>
          <rect x="0" y="184" width="480" height="26" fill="url(#psRoad)" />
          <line
            x1="0"
            y1="196"
            x2="480"
            y2="196"
            stroke="#ffd166"
            strokeWidth="1.6"
            strokeDasharray="16 14"
            opacity="0.45"
          />

          {/* 3. ATELIER (left building) */}
          <g>
            <ellipse cx="76" cy="179" rx="58" ry="4" fill="#070e10" opacity="0.45" />
            <rect x="20" y="96" width="110" height="80" rx="2" fill="url(#psShopWall)" />
            <line x1="20" y1="124" x2="130" y2="124" stroke="#394f4a" strokeWidth="1" />
            <line x1="20" y1="152" x2="130" y2="152" stroke="#394f4a" strokeWidth="1" />
            <rect x="14" y="90" width="122" height="9" rx="2" fill="#131f1c" />
            <path d="M18 106h114l4 10H14z" fill="#7c4d2b" />
            <path d="M32 106h14l1 10H31zM60 106h14l1 10H59zM88 106h14l1 10H87zM116 106h12l3 10h-15z" fill="#fff7ed" opacity="0.82" />
            <rect x="30" y="124" width="38" height="32" rx="2" fill="url(#psShopWin)" stroke="#131f1c" strokeWidth="2" />
            <line x1="30" y1="140" x2="68" y2="140" stroke="#7c4a12" strokeWidth="2" opacity="0.65" />
            <rect x="36" y="131" width="6" height="9" rx="1" fill="#7c4a12" opacity="0.55" />
            <rect x="46" y="134" width="8" height="6" rx="1" fill="#7c4a12" opacity="0.45" />
            <line x1="49" y1="124" x2="49" y2="156" stroke="#131f1c" strokeWidth="1.5" />
            <rect x="78" y="124" width="28" height="52" fill="#0d1715" />
            <g transform="translate(78 124)">
              <g className="ps-anim ps-shop-door">
                <rect width="28" height="52" fill="#5b3a24" stroke="#3c2415" strokeWidth="1" />
                <rect x="4" y="6" width="20" height="18" rx="1" fill="#ffd97d" opacity="0.7" />
                <circle cx="22" cy="31" r="1.8" fill="#ffd60a" />
              </g>
            </g>
            <rect x="40" y="74" width="68" height="15" rx="3" fill="#ffd60a" />
            <text
              x="74"
              y="84.5"
              textAnchor="middle"
              fill="#1b1912"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="Bricolage Grotesque, sans-serif"
              letterSpacing="0.8"
            >
              ATELIER
            </text>
            <rect x="112" y="166" width="12" height="10" rx="1.5" fill="#9a4b2c" />
            <path d="M118 166q-6 -8 -9 -4q4 2 9 4zm0 0q6 -10 10 -4q-4 3 -10 4zm0 0q0 -12 3 -12q1 6 -3 12z" fill="#1e7a56" />
          </g>

          {/* 4. MAISON (right building cutaway interior) */}
          <g>
            <ellipse cx="366" cy="179" rx="94" ry="4.5" fill="#070e10" opacity="0.45" />
            <rect x="282" y="92" width="168" height="84" fill="url(#psRoom)" />
            <rect x="282" y="162" width="168" height="14" fill="#e5caa0" />
            <rect x="282" y="172" width="168" height="4" fill="#a47952" />
            <circle cx="426" cy="134" r="34" fill="url(#psLampLight)" />
            <rect x="336" y="106" width="22" height="18" rx="1.5" fill="#d9e4e2" stroke="#8a5a3c" strokeWidth="2" />
            <path d="M338 122l6-7 5 4 4-6 3 9z" fill="#2d6a4f" opacity="0.65" />
            <rect x="338" y="138" width="28" height="4" rx="1" fill="#8b5a2b" />
            <rect x="342" y="142" width="3" height="5" fill="#5c3c1e" />
            <rect x="359" y="142" width="3" height="5" fill="#5c3c1e" />
            <rect x="394" y="104" width="26" height="24" rx="2" fill="#1e4441" stroke="#8a5a3c" strokeWidth="2" />
            <line x1="407" y1="104" x2="407" y2="128" stroke="#fff3d6" strokeWidth="1" />
            <path d="M394 104h6v24q-4 -6 -6 -10z" fill="#d9a5b3" opacity="0.85" />
            <path d="M420 104h-6v24q4 -6 6 -10z" fill="#d9a5b3" opacity="0.85" />
            <rect x="422" y="148" width="16" height="3" fill="#7c4f2c" />
            <rect x="424" y="151" width="2.5" height="22" fill="#5e3a1f" />
            <rect x="433.5" y="151" width="2.5" height="22" fill="#5e3a1f" />
            <rect x="428.5" y="139" width="3" height="9" fill="#b4834c" />
            <path d="M423 139l3.5-8h7l3.5 8z" fill="#ffd60a" />
            <rect x="309" y="162" width="10" height="10" rx="1" fill="#c0603c" />
            <path d="M314 162q-5 -10 -10 -6q4 4 10 6zm0 0q6 -12 10 -6q-4 4 -10 6zm0 0q-1 -14 2 -14q1 8 -2 14z" fill="#198754" />
            <rect x="450" y="92" width="8" height="84" fill="#d8c3a5" />
            <path d="M270 96l98-44 98 44" fill="url(#psRoof)" />
            <path d="M266 96l102-46 102 46" fill="none" stroke="#6f2f18" strokeWidth="4" strokeLinejoin="round" />
            <rect x="418" y="56" width="12" height="18" fill="#8d3f22" />
            <rect x="272" y="172" width="16" height="4" rx="1" fill="#94a39f" />
            <rect x="280" y="122" width="24" height="54" fill="#3a281c" />

            {/* Client (La dame) seated on armchair */}
            <g>
              <rect x="378" y="124" width="36" height="30" rx="6" fill="#2d6a4f" />
              <rect x="373" y="148" width="44" height="11" rx="4" fill="#1b4332" />
              <rect x="374" y="159" width="3.5" height="14" rx="1" fill="#4b3621" />
              <rect x="412" y="159" width="3.5" height="14" rx="1" fill="#4b3621" />
              <rect x="380" y="138" width="12" height="12" rx="3" fill="#ffd60a" transform="rotate(-12 386 144)" />
              <path d="M386 154h-12l-2 16" fill="none" stroke="#1e2925" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M394 154h-11l-2 16" fill="none" stroke="#33413d" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
              <ellipse cx="369" cy="171" rx="4.5" ry="2.2" fill="#0f1714" />
              <ellipse cx="378" cy="171" rx="4.5" ry="2.2" fill="#0f1714" />
              <path d="M386 130h16l2 24h-18z" fill="url(#psBlouse)" />
              <rect x="391" y="124" width="6" height="7" fill="#77441d" />
              <circle cx="394" cy="117" r="8.5" fill="url(#psSkinClient)" />
              <path d="M386 116q1-9 9-9t8 9q-8-5-17 0z" fill="#19191c" />
              <circle cx="403" cy="112" r="4" fill="#19191c" />
              <circle cx="390.5" cy="117" r="1" fill="#141414" />
              <path d="M388.5 121q3 2 5 0" fill="none" stroke="#3f1f0d" strokeWidth="1" strokeLinecap="round" />
              {/* Client arm holding glowing phone / handing cash / waving */}
              <g transform="translate(390 135)">
                <g className="ps-anim ps-client-arm">
                  <path d="M0 0L-11 7" stroke="url(#psSkinClient)" strokeWidth="4.2" strokeLinecap="round" />
                  <g className="ps-anim ps-client-phone" transform="translate(-16 1)">
                    <rect width="7" height="11" rx="1.5" fill="#111827" stroke="#99f6e4" strokeWidth="1.2" />
                    <rect x="1.2" y="1.5" width="4.6" height="7.5" rx="0.5" fill="url(#psScreen)" />
                  </g>
                </g>
              </g>
            </g>

            {/* Warm repair glow & completion sparkles */}
            <circle cx="356" cy="126" r="18" fill="url(#psLampLight)" className="ps-anim ps-work-glow" />
            <g transform="translate(356 122)">
              <g className="ps-anim ps-sparkles">
                <path d="M0 -9l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffd60a" />
                <path d="M12 -4l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#ffe785" />
                <path d="M-11 3l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="#ffd166" />
              </g>
            </g>

            {/* Step 6: Cash banknotes handed smoothly from client to technician */}
            <g className="ps-anim ps-cash-pay">
              <g transform="translate(0 0)">
                <rect x="-10" y="-6" width="20" height="11" rx="1.8" fill="#15803d" stroke="#dcfce7" strokeWidth="1" />
                <rect x="-7" y="-8.5" width="20" height="11" rx="1.8" fill="#22c55e" stroke="#f0fdf4" strokeWidth="1" />
                <circle cx="3" cy="-3" r="2.8" fill="#dcfce7" opacity="0.85" />
                <text
                  x="3"
                  y="14"
                  textAnchor="middle"
                  fill="#065f46"
                  fontSize="6.5"
                  fontWeight="800"
                  fontFamily="Figtree, sans-serif"
                >
                  CASH
                </text>
              </g>
            </g>

            {/* Step 7a: 5-star review popup above client */}
            <g transform="translate(396 86)">
              <g className="ps-anim ps-review-pop">
                <rect x="-32" y="-12" width="64" height="22" rx="7" fill="#ffffff" stroke="#eab308" strokeWidth="1.4" />
                <text
                  x="0"
                  y="2.5"
                  textAnchor="middle"
                  fill="#ca8a04"
                  fontSize="10.5"
                  fontWeight="800"
                  letterSpacing="0.8"
                >
                  ★★★★★
                </text>
                <text
                  x="0"
                  y="-16"
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="7"
                  fontWeight="700"
                  fontFamily="Figtree, sans-serif"
                >
                  Avis client
                </text>
              </g>
            </g>

            {/* Step 7b: Green "Validée ✓" badge above technician */}
            <g transform="translate(332 82)">
              <g className="ps-anim ps-validated">
                <rect x="-28" y="-11" width="56" height="20" rx="10" fill="#0a8f46" stroke="#dcfce7" strokeWidth="1.4" />
                <text
                  x="0"
                  y="2.5"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="7.5"
                  fontWeight="800"
                  fontFamily="Figtree, sans-serif"
                >
                  Validée ✓
                </text>
              </g>
            </g>

            <text
              x="368"
              y="196"
              textAnchor="middle"
              fill="#cbd5d2"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="Figtree, sans-serif"
              letterSpacing="0.8"
            >
              MAISON
            </text>
          </g>

          {/* Wireless order signal arc from client's phone to technician */}
          <path
            className="ps-anim ps-signal"
            d="M372 132 Q250 42 128 134"
            fill="none"
            stroke="#99f6e4"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />

          {/* 5. ARTICULATED TECHNICIAN (Prestataire) */}
          <g className="ps-anim ps-pro-x">
            <g transform="translate(0 177.5)">
              <ellipse
                cx="0"
                cy="0"
                rx="13"
                ry="3.2"
                fill="#070e10"
                className="ps-anim ps-pro-shadow"
              />
            </g>
            {/* Notification ping bubble above head when order arrives */}
            <g transform="translate(14 106)">
              <g className="ps-anim ps-ping">
                <circle r="9.5" fill="#ffd60a" stroke="#1b1912" strokeWidth="1.2" />
                <path d="M-4 -1h8v5h-8zM-2 -1v-2.5a2 2 0 0 1 4 0V-1" fill="none" stroke="#1b1912" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="0" cy="1.8" r="0.9" fill="#1b1912" />
              </g>
            </g>

            <g transform="translate(0 176)">
              <g className="ps-anim ps-pro-flip">
                <g className="ps-anim ps-pro-bob">
                  {/* Back arm carrying toolbox */}
                  <g transform="translate(-5 -43)">
                    <g className="ps-anim ps-arm-back">
                      <path d="M0 0L-3 18" stroke="url(#psSkin)" strokeWidth="4.6" strokeLinecap="round" />
                      <g className="ps-anim ps-toolbox" transform="translate(-10 17)">
                        <path d="M3 0h6v-3H3z" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
                        <rect width="12" height="8" rx="1.5" fill="#d62828" stroke="#8a1818" strokeWidth="0.9" />
                        <line x1="0" y1="3.5" x2="12" y2="3.5" stroke="#ffd60a" strokeWidth="1.2" />
                      </g>
                    </g>
                  </g>

                  {/* Back leg */}
                  <g transform="translate(-3 -21)">
                    <g className="ps-anim ps-leg-r">
                      <path d="M0 0V18" stroke="#1b2a26" strokeWidth="6.2" strokeLinecap="round" />
                      <path d="M-2 19h7" stroke="#0f1714" strokeWidth="4" strokeLinecap="round" />
                    </g>
                  </g>
                  {/* Front leg */}
                  <g transform="translate(3 -21)">
                    <g className="ps-anim ps-leg-l">
                      <path d="M0 0V18" stroke="#2a403a" strokeWidth="6.2" strokeLinecap="round" />
                      <path d="M-2 19h7.5" stroke="#0f1714" strokeWidth="4" strokeLinecap="round" />
                    </g>
                  </g>

                  {/* Torso */}
                  <path d="M-8 -45H8L10 -20H-10z" fill="url(#psPolo)" />
                  <rect x="-9" y="-29" width="18" height="2.4" fill="#ffd60a" opacity="0.9" />
                  <path d="M-3 -45L0 -40L3 -45" fill="none" stroke="#0a4a33" strokeWidth="1.4" />

                  {/* Head */}
                  <rect x="-2.5" y="-50" width="5" height="6" fill="#6f3f19" />
                  <circle cx="0" cy="-56" r="8.2" fill="url(#psSkin)" />
                  <circle cx="3.2" cy="-56" r="1" fill="#141414" />
                  <path d="M1 -52.5q2.5 1.8 4.2 0" fill="none" stroke="#3b1d0c" strokeWidth="1" strokeLinecap="round" />

                  {/* Hard hat */}
                  <path d="M-9 -58q1 -10.5 9 -10.5t9 10.5z" fill="url(#psHelmet)" />
                  <ellipse cx="0" cy="-58" rx="10.5" ry="2.2" fill="#e59a00" />
                  <path d="M-5 -62q3-3.5 7-2.5" fill="none" stroke="#fff5ba" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />

                  {/* Front arm with phone & wrench */}
                  <g transform="translate(5 -43)">
                    <g className="ps-anim ps-arm-front">
                      <path d="M0 0L8 14" stroke="url(#psSkin)" strokeWidth="4.6" strokeLinecap="round" />
                      <g className="ps-anim ps-pro-phone" transform="translate(6 8)">
                        <rect width="7" height="11" rx="1.4" fill="#111827" stroke="#99f6e4" strokeWidth="1.2" />
                        <rect x="1.2" y="1.5" width="4.6" height="7.5" rx="0.5" fill="url(#psScreen)" />
                      </g>
                      <g className="ps-anim ps-wrench" transform="translate(7 13) rotate(-30)">
                        <rect x="-1.5" y="-12" width="3" height="12" rx="1" fill="#cbd5e1" stroke="#475569" strokeWidth="0.6" />
                        <circle cx="0" cy="-12" r="3.5" fill="#cbd5e1" stroke="#475569" strokeWidth="0.6" />
                        <rect x="-1.4" y="-16" width="2.8" height="4" fill="#f5e6c8" />
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>

          {/* 6. House front door drawn in front of hallway recess */}
          <g transform="translate(280 122)">
            <g className="ps-anim ps-house-door">
              <rect width="24" height="54" fill="#7c4422" stroke="#4d2812" strokeWidth="1.2" />
              <rect x="4" y="6" width="16" height="18" rx="1" fill="#633519" />
              <rect x="4" y="29" width="16" height="18" rx="1" fill="#633519" />
              <circle cx="19" cy="30" r="1.8" fill="#ffd60a" />
            </g>
          </g>

          {/* 7. DETAILED TAXI (Outbound pickup + drive to Maison, Return pickup + departure) */}
          <g className="ps-anim ps-taxi-x">
            <g className="ps-anim ps-taxi-flip">
              {/* Soft road contact shadow */}
              <ellipse cx="0" cy="191" rx="40" ry="4" fill="#000000" opacity="0.45" />
              {/* Glowing headlight beam */}
              <polygon points="36,174 88,162 88,194 36,184" fill="url(#psHeadBeam)" />
              {/* Taxi sedan body */}
              <g className="ps-anim ps-taxi-bounce">
                {/* Roof sign TAXI */}
                <rect x="-9" y="146" width="18" height="6" rx="1.5" fill="#ffffff" stroke="#1b1912" strokeWidth="1" />
                <text
                  x="0"
                  y="150.8"
                  textAnchor="middle"
                  fill="#1b1912"
                  fontSize="4.6"
                  fontWeight="800"
                  fontFamily="Figtree, sans-serif"
                >
                  TAXI
                </text>
                {/* Cabin & roof */}
                <path
                  d="M-24 166 L-14 152 H12 L22 166 Z"
                  fill="url(#psTaxiBody)"
                  stroke="#92400e"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                {/* Windows */}
                <path d="M-19 165 L-12 154 H-1 V165 Z" fill="#1e293b" />
                <path d="M2 165 V154 H10 L17 165 Z" fill="#1e293b" />
                {/* Technician passenger head inside window while riding */}
                <g className="ps-anim ps-taxi-rider">
                  <circle cx="-8" cy="160.5" r="3.4" fill="url(#psSkin)" />
                  <path d="M-11.5 159.5 q3.5-4.5 7 0 z" fill="#ffd60a" />
                </g>
                {/* Lower chassis */}
                <path
                  d="M-36 168 Q-36 165 -30 165 H30 Q36 165 38 172 V182 Q38 184 35 184 H-34 Q-36 184 -36 181 Z"
                  fill="url(#psTaxiBody)"
                  stroke="#92400e"
                  strokeWidth="1"
                />
                {/* Checkered stripe accent */}
                <rect x="-32" y="172" width="66" height="3" fill="#1b1912" opacity="0.2" />
                <line x1="-22" y1="173.5" x2="22" y2="173.5" stroke="#1b1912" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
                {/* Headlight & taillight */}
                <rect x="33" y="171" width="5" height="4" rx="1" fill="#fef08a" />
                <rect x="-36" y="171" width="3.5" height="5" rx="1" fill="#ef4444" />
                {/* Door handle */}
                <rect x="-10" y="168.5" width="4" height="1.4" rx="0.6" fill="#1b1912" />
                <rect x="4" y="168.5" width="4" height="1.4" rx="0.6" fill="#1b1912" />
              </g>
              {/* Spinning spoked wheels */}
              <g transform="translate(-20 184)">
                <g className="ps-anim ps-wheel">
                  <circle r="7" fill="#18181b" stroke="#09090b" strokeWidth="1.2" />
                  <circle r="3.8" fill="#cbd5e1" />
                  <line x1="-3.2" y1="0" x2="3.2" y2="0" stroke="#475569" strokeWidth="1" />
                  <line x1="0" y1="-3.2" x2="0" y2="3.2" stroke="#475569" strokeWidth="1" />
                </g>
              </g>
              <g transform="translate(21 184)">
                <g className="ps-anim ps-wheel">
                  <circle r="7" fill="#18181b" stroke="#09090b" strokeWidth="1.2" />
                  <circle r="3.8" fill="#cbd5e1" />
                  <line x1="-3.2" y1="0" x2="3.2" y2="0" stroke="#475569" strokeWidth="1" />
                  <line x1="0" y1="-3.2" x2="0" y2="3.2" stroke="#475569" strokeWidth="1" />
                </g>
              </g>
            </g>
          </g>

          {/* Workshop road label */}
          <text
            x="74"
            y="196"
            textAnchor="middle"
            fill="#cbd5d2"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="Figtree, sans-serif"
            letterSpacing="0.8"
          >
            ATELIER
          </text>

          {/* Thin timeline progress bar */}
          <rect x="0" y="207" width="480" height="3" fill="#ffffff" opacity="0.16" />
          <rect
            x="0"
            y="207"
            width="480"
            height="3"
            fill="#ffd60a"
            className="ps-linear ps-progress"
          />
        </svg>
      </div>
    </div>
  );
}

interface WorkerPortraitProps {
  color: string;
  trade: string;
  label: string;
  female?: boolean;
  floatClass?: string;
}

const HUMAN_PORTRAITS_BY_TRADE: Record<string, string> = {
  Plomberie: '/src/assets/images/pro_koffi_plumber_1798086211248.jpg',
  Électricité: '/src/assets/images/pro_yao_electrician_1798086212123.jpg',
  Coiffure: '/src/assets/images/pro_awa_hairstylist_1798086211717.jpg',
  Ménage: '/src/assets/images/pro_fatou_cleaning_1798086212388.jpg',
  Menuiserie: '/src/assets/images/pro_moussa_carpenter_1798088255187.jpg',
  Peinture: '/src/assets/images/pro_ibrahim_electrician_1798090085282.jpg',
  Mécanique: '/src/assets/images/pro_junior_mechanic_1798088255410.jpg',
  Couture: '/src/assets/images/pro_salimata_tailor_1798088257591.jpg',
  Cuisine: '/src/assets/images/pro_aminata_chef_1798088255969.jpg',
  Informatique: '/src/assets/images/pro_samuel_it_1798088255394.jpg',
  Agriculture: '/src/assets/images/pro_abdoul_agri_1798088255096.jpg',
  Photographie: '/src/assets/images/pro_claire_photo_1798088256040.jpg',
  Serrurerie: '/src/assets/images/pro_alain_locksmith_1798088257441.jpg',
};

export function WorkerPortrait({ color, trade, label, female, floatClass = '' }: WorkerPortraitProps) {
  const photo =
    HUMAN_PORTRAITS_BY_TRADE[trade] ||
    (female
      ? '/src/assets/images/pro_mariam_cleaning_1798090085245.jpg'
      : '/src/assets/images/pro_moussa_local_plumber_1798090086123.jpg');
  return (
    <figure className={`m-0 text-center ${floatClass}`}>
      <div
        className="relative rounded-2xl overflow-hidden aspect-square shadow-sm ring-1 ring-black/10"
        style={{ backgroundColor: color }}
      >
        <img
          src={photo}
          alt={label}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
      <figcaption className="mt-2 text-xs sm:text-sm font-medium text-[var(--ink)]">{label}</figcaption>
    </figure>
  );
}

export function TeamGrid() {
  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
      {TEAM_ILLUSTRATIONS.map((member) => (
        <WorkerPortrait
          key={member.label}
          color={member.color}
          trade={member.trade}
          label={member.label}
          female={member.female}
        />
      ))}
    </div>
  );
}
