import { useId } from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';

interface TradeIconProps {
  trade: string;
  className?: string;
  strokeWidth?: number;
}

/**
 * Realistic full-color 3D material icons for every trade category in Proxi.
 * Supports live per-trade custom icon overrides from the Admin Dashboard.
 */
export function TradeIcon({ trade, className = 'w-6 h-6' }: TradeIconProps) {
  const { config } = useSiteConfig();
  const customIcon = config.tradeIcons?.[trade];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name: string) => `t-${name}-${uid}`;

  if (customIcon) {
    return (
      <img
        src={customIcon}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className={`${className} object-contain`}
      />
    );
  }

  const renderGlyph = () => {
    const sh = { fill: '#020617', opacity: 0.3, transform: 'translate(1.5 2.4)' };

    switch (trade) {
      case 'Agriculture':
      case 'Élevage':
        return (
          <>
            <ellipse cx="32" cy="53.5" rx="16" ry="4.5" {...sh} />
            <path d="M16 53C16 48 23 44 32 44C41 44 48 48 48 53C48 55 41 56 32 56C23 56 16 55 16 53Z" fill={`url(#${id('soil')})`} />
            <path d="M32 50V26" stroke="#15803d" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M32 35C32 20 21 13 10 15C10 29 19 37 32 35Z" fill={`url(#${id('leaf')})`} stroke="#14532d" strokeWidth="1" />
            <path d="M32 28C32 14 43 9 54 11C54 24 45 31 32 28Z" fill={`url(#${id('leaf2')})`} stroke="#14532d" strokeWidth="1" />
            <path d="M14 19C20 20 26 25 30 33" stroke="#bbf7d0" strokeOpacity="0.85" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M50 15C44 16 38 20 34 26" stroke="#dcfce7" strokeOpacity="0.85" strokeWidth="1.3" strokeLinecap="round" />
          </>
        );

      case 'Architecture':
        return (
          <>
            <path d="M11 52V10L53 52H11ZM22 42H34L22 30V42Z" fillRule="evenodd" {...sh} />
            <path d="M11 51V9L53 51H11ZM22 41H34L22 29V41Z" fillRule="evenodd" fill={`url(#${id('brass')})`} stroke="#92400e" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M14 15L47 48" stroke="#fef3c7" strokeOpacity="0.8" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M11 19H16M11 25H14.5M11 31H16M11 37H14.5M11 43H16" stroke="#78350f" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M21 51V46M27 51V47.5M33 51V46M39 51V47.5M45 51V46" stroke="#78350f" strokeWidth="1.5" strokeLinecap="round" />
          </>
        );

      case 'Assurances':
      case 'Sécurité':
        return (
          <>
            <path d="M32 7L12 15V29C12 42 20.5 52.5 32 57C43.5 52.5 52 42 52 29V15L32 7Z" {...sh} />
            <path d="M32 6L12 14V28.5C12 41.5 20.5 52 32 56.5C43.5 52 52 41.5 52 28.5V14L32 6Z" fill={`url(#${id('steel')})`} stroke="#94a3b8" strokeWidth="1" />
            <path d="M32 10.5L16 17V28.5C16 39.2 22.8 48 32 52C41.2 48 48 39.2 48 28.5V17L32 10.5Z" fill={`url(#${id('blue')})`} />
            <path d="M23.5 31L29.5 37.5L41.5 24" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18 19L32 13L38 15.5" stroke="#bfdbfe" strokeOpacity="0.6" strokeWidth="1.4" strokeLinecap="round" />
          </>
        );

      case 'Bâtiment':
        return (
          <>
            <path d="M12 40C12 24 21 14 32 14C43 14 52 24 52 40H12ZM7 40H57V46H7V40Z" {...sh} />
            <path d="M12 39C12 23 21 13 32 13C43 13 52 23 52 39H12Z" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1.1" />
            <path d="M27.5 11.5C27.5 10.2 29 9.5 32 9.5C35 9.5 36.5 10.2 36.5 11.5V35H27.5V11.5Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
            <rect x="7" y="38.5" width="50" height="7.5" rx="3.7" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1.1" />
            <path d="M16 32C17.5 24 21 18.5 26 16.5" stroke="#fef9c3" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'Blanchisserie':
        return (
          <>
            <rect x="12" y="8" width="40" height="48" rx="6" {...sh} />
            <rect x="12" y="7" width="40" height="48" rx="6" fill={`url(#${id('white')})`} stroke="#94a3b8" strokeWidth="1.1" />
            <line x1="12.5" y1="19" x2="51.5" y2="19" stroke="#cbd5e1" strokeWidth="1.3" />
            <circle cx="20" cy="13" r="2.4" fill="#ef4444" />
            <circle cx="27.5" cy="13" r="2.4" fill="#22c55e" />
            <rect x="37" y="10.8" width="10" height="4.4" rx="2.2" fill="#0ea5e9" />
            <circle cx="32" cy="36.5" r="13" fill={`url(#${id('steel')})`} stroke="#64748b" strokeWidth="1.1" />
            <circle cx="32" cy="36.5" r="9.6" fill="#0369a1" />
            <path d="M22.8 36.5C26 32 30 39 34 35C37 32 39.5 34.5 41.2 37C40 42 36.3 45.8 32 45.8C27.2 45.8 23.6 41.8 22.8 36.5Z" fill={`url(#${id('cyan')})`} />
            <path d="M25.5 31C27 29.2 29.4 28.2 31.8 28.2" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'Bricolage':
      case 'Plomberie':
        return (
          <>
            <path
              d="M44.5 11C39.2 11 35 15.2 35 20.5C35 21.8 35.3 23.1 35.8 24.2L15.2 44.8C13.4 46.6 13.4 49.5 15.2 51.3C17 53.1 19.9 53.1 21.7 51.3L42.3 30.7C43.4 31.2 44.7 31.5 46 31.5C51.3 31.5 55.5 27.3 55.5 22C55.5 20.3 55.1 18.7 54.3 17.3L47.8 23.8L42.7 18.7L49.2 12.2C47.8 11.4 46.2 11 44.5 11Z"
              {...sh}
            />
            <path
              d="M44 10C38.7 10 34.5 14.2 34.5 19.5C34.5 20.8 34.8 22.1 35.3 23.2L14.7 43.8C12.9 45.6 12.9 48.5 14.7 50.3C16.5 52.1 19.4 52.1 21.2 50.3L41.8 29.7C42.9 30.2 44.2 30.5 45.5 30.5C50.8 30.5 55 26.3 55 21C55 19.3 54.6 17.7 53.8 16.3L47.3 22.8L42.2 17.7L48.7 11.2C47.3 10.4 45.7 10 44 10Z"
              fill={`url(#${id('steel')})`}
              stroke="#475569"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M18.2 46.3L36.5 28" stroke="#f8fafc" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="18.2" cy="47" r="2.2" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1" />
          </>
        );

      case 'Carrelage':
      case 'Vitrerie':
        return (
          <>
            <g {...sh}>
              <rect x="9" y="9" width="21" height="21" rx="3.5" />
              <rect x="34" y="9" width="21" height="21" rx="3.5" />
              <rect x="9" y="34" width="21" height="21" rx="3.5" />
              <rect x="34" y="34" width="21" height="21" rx="3.5" />
            </g>
            <rect x="9" y="8" width="21" height="21" rx="3.5" fill={`url(#${id('cyan')})`} stroke="#0e7490" strokeWidth="1" />
            <rect x="34" y="8" width="21" height="21" rx="3.5" fill={`url(#${id('white')})`} stroke="#94a3b8" strokeWidth="1" />
            <rect x="9" y="33" width="21" height="21" rx="3.5" fill={`url(#${id('brick')})`} stroke="#9a3412" strokeWidth="1" />
            <rect x="34" y="33" width="21" height="21" rx="3.5" fill={`url(#${id('blue')})`} stroke="#1e3a8a" strokeWidth="1" />
            <path d="M13 24L25 12M38 49L50 37" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2.2" strokeLinecap="round" />
          </>
        );

      case 'Chauffeur':
      case 'Transport':
        return (
          <>
            <path d="M9 37L15 21C16.5 17 19.5 15 24 15H40C44.5 15 47.5 17 49 21L55 37V48H9V37Z" {...sh} />
            <rect x="12" y="45" width="9" height="8.5" rx="3" fill="#0f172a" />
            <rect x="43" y="45" width="9" height="8.5" rx="3" fill="#0f172a" />
            <path d="M9 36L15.5 20C17 16.5 20 14.5 24.5 14.5H39.5C44 14.5 47 16.5 48.5 20L55 36V45C55 46.8 53.6 48 51.8 48H12.2C10.4 48 9 46.8 9 45V36Z" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1.2" />
            <path d="M16.5 31L20 20.5C20.8 18.8 22.3 18 24.2 18H39.8C41.7 18 43.2 18.8 44 20.5L47.5 31H16.5Z" fill={`url(#${id('blue')})`} stroke="#1e293b" strokeWidth="1" />
            <path d="M21 21L26 29M34 20L38 29" stroke="#e0f2fe" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="24" y="40" width="16" height="4" rx="1.5" fill="#1e293b" />
            <circle cx="17.5" cy="40.5" r="3.4" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1" />
            <circle cx="46.5" cy="40.5" r="3.4" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1" />
          </>
        );

      case 'Mécanique':
        return (
          <>
            <g {...sh}>
              <path
                d="M28 7H36L37.5 13.5C39.7 14.1 41.7 15 43.6 16.2L49.3 12.7L55 18.4L51.5 24.1C52.7 26 53.6 28 54.2 30.2L60 31.7V39.7L54.2 41.2C53.6 43.4 52.7 45.4 51.5 47.3L55 53L49.3 58.7L43.6 55.2C41.7 56.4 39.7 57.3 37.5 57.9L36 63.5H28L26.5 57.9C24.3 57.3 22.3 56.4 20.4 55.2L14.7 58.7L9 53L12.5 47.3C11.3 45.4 10.4 43.4 9.8 41.2L4 39.7V31.7L9.8 30.2C10.4 28 11.3 26 12.5 24.1L9 18.4L14.7 12.7L20.4 16.2C22.3 15 24.3 14.1 26.5 13.5L28 7Z"
                transform="translate(0 -3.5) scale(0.84) translate(6 6)"
              />
            </g>
            <g transform="translate(0 -3.5) scale(0.84) translate(6 6)">
              <path
                d="M28 7H36L37.5 13.5C39.7 14.1 41.7 15 43.6 16.2L49.3 12.7L55 18.4L51.5 24.1C52.7 26 53.6 28 54.2 30.2L60 31.7V39.7L54.2 41.2C53.6 43.4 52.7 45.4 51.5 47.3L55 53L49.3 58.7L43.6 55.2C41.7 56.4 39.7 57.3 37.5 57.9L36 63.5H28L26.5 57.9C24.3 57.3 22.3 56.4 20.4 55.2L14.7 58.7L9 53L12.5 47.3C11.3 45.4 10.4 43.4 9.8 41.2L4 39.7V31.7L9.8 30.2C10.4 28 11.3 26 12.5 24.1L9 18.4L14.7 12.7L20.4 16.2C22.3 15 24.3 14.1 26.5 13.5L28 7Z"
                fill={`url(#${id('steel')})`}
                stroke="#334155"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="35.7" r="12" fill="#475569" stroke="#f1f5f9" strokeWidth="2.4" />
              <circle cx="32" cy="35.7" r="6.5" fill="#0f172a" />
            </g>
          </>
        );

      case 'Climatisation':
        return (
          <>
            <rect x="6" y="11" width="52" height="23" rx="6" {...sh} />
            <rect x="6" y="10" width="52" height="23" rx="6" fill={`url(#${id('white')})`} stroke="#94a3b8" strokeWidth="1.1" />
            <rect x="12" y="25" width="40" height="4.5" rx="2" fill="#1e293b" />
            <circle cx="49" cy="17.5" r="2.2" fill="#0ea5e9" />
            <circle cx="43" cy="17.5" r="1.6" fill="#22c55e" />
            <path d="M21 38C19 44 16 47 12 49.5M32 38V54M43 38C45 44 48 47 52 49.5" stroke={`url(#${id('cyan')})`} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M26 48H38M28 44L36 52M36 44L28 52" stroke="#e0f2fe" strokeWidth="1.9" strokeLinecap="round" />
          </>
        );

      case 'Coiffure':
        return (
          <>
            <g {...sh}>
              <circle cx="18" cy="46" r="8.5" />
              <circle cx="46" cy="46" r="8.5" />
              <path d="M22.5 39L44.5 9M41.5 39L19.5 9" stroke="#020617" strokeWidth="5.5" strokeLinecap="round" />
            </g>
            <path d="M22.5 38.5L44.5 9.5" stroke={`url(#${id('steel')})`} strokeWidth="5.6" strokeLinecap="round" />
            <path d="M41.5 38.5L19.5 9.5" stroke="#cbd5e1" strokeWidth="5.6" strokeLinecap="round" />
            <path d="M41.5 38.5L19.5 9.5" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="18" cy="45" r="8.5" fill={`url(#${id('pink')})`} stroke="#9d174d" strokeWidth="1.2" />
            <circle cx="18" cy="45" r="4.2" fill="#0f172a" fillOpacity="0.45" />
            <circle cx="46" cy="45" r="8.5" fill={`url(#${id('pink')})`} stroke="#9d174d" strokeWidth="1.2" />
            <circle cx="46" cy="45" r="4.2" fill="#0f172a" fillOpacity="0.45" />
            <circle cx="32" cy="26" r="3" fill={`url(#${id('gold')})`} stroke="#92400e" strokeWidth="0.9" />
          </>
        );

      case 'Cordonnerie':
        return (
          <>
            <path d="M11 45V19C11 17 13 16 15 16H27C29 16 30 17 30 19L32 32L52 37C55 38 56 41 56 45V49H11V45Z" {...sh} />
            <path d="M11 44V18C11 16 13 15 15 15H27C29 15 30 16 30 18L32 31L52 36C55 37 56 40 56 44V47H11V44Z" fill={`url(#${id('leather')})`} stroke="#451a03" strokeWidth="1.1" />
            <rect x="9" y="45" width="49" height="7" rx="3" fill={`url(#${id('white')})`} stroke="#78350f" strokeWidth="1.2" />
            <path d="M25.5 22.5H31M26.5 27.5H31.5M27.5 32.5H32.5" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
          </>
        );

      case 'Cours particuliers':
        return (
          <>
            <path d="M32 16C25 11 16 11 9 14V50C16 47 25 47 32 52C39 47 48 47 55 50V14C48 11 39 11 32 16Z" {...sh} />
            <path d="M32 15C25 10 16 10 8.5 13V49.5C16 46.5 25 46.5 32 51.5C39 46.5 48 46.5 55.5 49.5V13C48 10 39 10 32 15Z" fill={`url(#${id('brick')})`} stroke="#7f1d1d" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M32 15C25 10.5 17 10.5 11 13V46C17 43.5 25 43.5 32 48V15Z" fill={`url(#${id('white')})`} stroke="#cbd5e1" strokeWidth="0.9" />
            <path d="M32 15C39 10.5 47 10.5 53 13V46C47 43.5 39 43.5 32 48V15Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.9" />
            <path d="M15 22H27M15 28H27M15 34H24M37 22H49M37 28H49M37 34H46" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'Couture':
        return (
          <>
            <path d="M22 11L9 19L15 30L21 27V52H43V27L49 30L55 19L42 11L38 16C36 18.5 28 18.5 26 16L22 11Z" {...sh} />
            <path d="M22 10L9 18L15 29L21 26V51H43V26L49 29L55 18L42 10L38 15C36 17.5 28 17.5 26 15L22 10Z" fill={`url(#${id('purple')})`} stroke="#4c1d95" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M26 13.5C28 18.5 36 18.5 38 13.5" stroke="#fde047" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="32" cy="25.5" r="2" fill="#fef3c7" stroke="#b45309" strokeWidth="0.7" />
            <circle cx="32" cy="33.5" r="2" fill="#fef3c7" stroke="#b45309" strokeWidth="0.7" />
            <circle cx="32" cy="41.5" r="2" fill="#fef3c7" stroke="#b45309" strokeWidth="0.7" />
          </>
        );

      case 'Cuisine':
        return (
          <>
            <path d="M18 39C11.5 39 8 33.8 8 28.5C8 23 12.2 19 17.6 19C19.6 12.8 25.3 9 32 9C38.7 9 44.4 12.8 46.4 19C51.8 19 56 23 56 28.5C56 33.8 52.5 39 46 39V52H18V39Z" {...sh} />
            <path d="M18 38C11.5 38 8 32.8 8 27.5C8 22 12.2 18 17.6 18C19.6 11.8 25.3 8 32 8C38.7 8 44.4 11.8 46.4 18C51.8 18 56 22 56 27.5C56 32.8 52.5 38 46 38V44H18V38Z" fill={`url(#${id('white')})`} stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="16.5" y="41.5" width="31" height="10.5" rx="3.5" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1.2" />
            <path d="M24 23C24 17.5 27 14 31 13" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M25 36V28M32 36V25M39 36V28" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
          </>
        );

      case 'Déménagement':
        return (
          <>
            <path d="M7 18H39V44H7V18ZM39 26H50L57 35V44H39V26Z" {...sh} />
            <rect x="6" y="16.5" width="33" height="27" rx="3.5" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1.1" />
            <path d="M39 24.5H49.5L56.5 33.5V43.5H39V24.5Z" fill={`url(#${id('blue')})`} stroke="#1e3a8a" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M42 27.5H48L53 34H42V27.5Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="0.9" />
            <circle cx="18.5" cy="45.5" r="6" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.2" />
            <circle cx="47.5" cy="45.5" r="6" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.2" />
          </>
        );

      case 'Électricité':
        return (
          <>
            <path
              d="M36 9L17 34.5C16 35.8 16.9 37.6 18.6 37.6H29L25.5 55.2C25.2 56.9 27.3 57.9 28.4 56.6L47.5 31C48.5 29.7 47.6 27.8 45.9 27.8H35.5L38.9 10.4C39.2 8.7 37.1 7.7 36 9Z"
              {...sh}
            />
            <path
              d="M35.5 8L16.5 33.5C15.5 34.8 16.4 36.6 18.1 36.6H28.5L25 54.5C24.7 56.2 26.8 57.2 27.9 55.9L47 30.2C48 28.9 47.1 27 45.4 27H35L38.4 9.6C38.7 7.9 36.6 6.9 35.5 8Z"
              fill={`url(#${id('gold')})`}
              stroke="#b45309"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M34 12L19.5 33H31L28.5 47" stroke="#fef9c3" strokeOpacity="0.9" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'Électronique':
        return (
          <>
            <rect x="16" y="16" width="32" height="32" rx="6" {...sh} />
            <path d="M24 8V16M32 8V16M40 8V16M24 48V56M32 48V56M40 48V56M8 24H16M8 32H16M8 40H16M48 24H56M48 32H56M48 40H56" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <rect x="15.5" y="15.5" width="33" height="33" rx="6" fill={`url(#${id('leaf')})`} stroke="#14532d" strokeWidth="1.2" />
            <rect x="23" y="23" width="18" height="18" rx="3.5" fill={`url(#${id('steel')})`} stroke="#334155" strokeWidth="1.2" />
            <rect x="27.5" y="27.5" width="9" height="9" rx="1.8" fill="#0f172a" />
          </>
        );

      case 'Événementiel':
        return (
          <>
            <path d="M32 8L37.5 24.5L54 30L37.5 35.5L32 52L26.5 35.5L10 30L26.5 24.5L32 8Z" {...sh} />
            <path d="M32 7L37.5 23.5L54 29L37.5 34.5L32 51L26.5 34.5L10 29L26.5 23.5L32 7Z" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M48 8L50 13.5L55.5 15.5L50 17.5L48 23L46 17.5L40.5 15.5L46 13.5L48 8Z" fill={`url(#${id('pink')})`} stroke="#9d174d" strokeWidth="0.9" />
            <circle cx="15" cy="46" r="4.5" fill={`url(#${id('cyan')})`} stroke="#0369a1" strokeWidth="1" />
          </>
        );

      case 'Informatique':
        return (
          <>
            <rect x="11" y="13" width="42" height="29" rx="4.5" {...sh} />
            <path d="M6 43H58L53.5 51.5H10.5L6 43Z" {...sh} />
            <rect x="11" y="12" width="42" height="29" rx="4.5" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
            <rect x="15" y="16" width="34" height="21" rx="2.5" fill={`url(#${id('cyan')})`} />
            <path d="M18 20L32 34" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" />
            <path d="M5.5 42H58.5L54 50.5H10L5.5 42Z" fill={`url(#${id('steel')})`} stroke="#475569" strokeWidth="1.2" strokeLinejoin="round" />
            <rect x="25.5" y="44" width="13" height="2.6" rx="1.3" fill="#0f172a" />
          </>
        );

      case 'Jardinage':
        return (
          <>
            <path d="M15 49C15 25 28 11 52 11C52 35 38 49 15 49Z" {...sh} />
            <path d="M14 48C14 24 27 10 51 10C51 34 37 48 14 48Z" fill={`url(#${id('leaf')})`} stroke="#14532d" strokeWidth="1.2" />
            <path d="M11 53L39 25M28 36V23M28 36H41" stroke="#bbf7d0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'Livraison':
        return (
          <>
            <path d="M32 8L55 19.5V44.5L32 56L9 44.5V19.5L32 8Z" {...sh} />
            <path d="M32 7L55 18.5L32 30L9 18.5L32 7Z" fill="#f6c78d" stroke="#92400e" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M9 18.5L32 30V55L9 43.5V18.5Z" fill={`url(#${id('wood')})`} stroke="#78350f" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M55 18.5L32 30V55L55 43.5V18.5Z" fill={`url(#${id('leather')})`} stroke="#451a03" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M20.5 13L43.5 24.5V36" stroke={`url(#${id('gold')})`} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'Maçonnerie':
        return (
          <>
            <g {...sh}>
              <rect x="8" y="13" width="22.5" height="12" rx="2.5" />
              <rect x="33.5" y="13" width="22.5" height="12" rx="2.5" />
              <rect x="8" y="27" width="48" height="12" rx="2.5" />
              <rect x="8" y="41" width="22.5" height="12" rx="2.5" />
              <rect x="33.5" y="41" width="22.5" height="12" rx="2.5" />
            </g>
            <rect x="8" y="12" width="48" height="40" rx="2" fill="#cbd5e1" />
            <rect x="8" y="12" width="22.5" height="11.5" rx="2" fill={`url(#${id('brick')})`} stroke="#7c2d12" strokeWidth="0.9" />
            <rect x="33.5" y="12" width="22.5" height="11.5" rx="2" fill={`url(#${id('brick')})`} stroke="#7c2d12" strokeWidth="0.9" />
            <rect x="8" y="26.2" width="10.5" height="11.5" rx="2" fill={`url(#${id('brick')})`} stroke="#7c2d12" strokeWidth="0.9" />
            <rect x="21" y="26.2" width="22" height="11.5" rx="2" fill={`url(#${id('brick')})`} stroke="#7c2d12" strokeWidth="0.9" />
            <rect x="45.5" y="26.2" width="10.5" height="11.5" rx="2" fill={`url(#${id('brick')})`} stroke="#7c2d12" strokeWidth="0.9" />
            <rect x="8" y="40.5" width="22.5" height="11.5" rx="2" fill={`url(#${id('brick')})`} stroke="#7c2d12" strokeWidth="0.9" />
            <rect x="33.5" y="40.5" width="22.5" height="11.5" rx="2" fill={`url(#${id('brick')})`} stroke="#7c2d12" strokeWidth="0.9" />
          </>
        );

      case 'Ménage':
        return (
          <>
            <path d="M27 10L31.5 23.5L45 28L31.5 32.5L27 46L22.5 32.5L9 28L22.5 23.5L27 10Z" {...sh} />
            <path d="M27 9L31.5 22.5L45 27L31.5 31.5L27 45L22.5 31.5L9 27L22.5 22.5L27 9Z" fill={`url(#${id('cyan')})`} stroke="#0369a1" strokeWidth="1" strokeLinejoin="round" />
            <path d="M46 32L48.5 39.5L56 42L48.5 44.5L46 52L43.5 44.5L36 42L43.5 39.5L46 32Z" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1" strokeLinejoin="round" />
            <circle cx="47.5" cy="14" r="3.8" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.2" />
          </>
        );

      case 'Menuiserie':
        return (
          <>
            <path d="M36 27L16 49C14 51 11 51 9.5 49.5C8 48 8 45 10 43L31 22L36 27Z" {...sh} />
            <path d="M30 10L49 23L42 31L23 18L30 10Z" {...sh} />
            <path d="M35 26L15 48C13.5 49.8 10.8 50 9.3 48.5C7.8 47 8 44.3 9.8 42.8L30 21L35 26Z" fill={`url(#${id('wood')})`} stroke="#78350f" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M31 8.5L50.5 21.5L43 31L23.5 18L31 8.5Z" fill={`url(#${id('steel')})`} stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M28 13.5L44.5 24.5" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'Peinture':
        return (
          <>
            <rect x="10" y="10" width="37" height="16.5" rx="4.5" {...sh} />
            <path d="M47 18H52C53.7 18 55 19.3 55 21V27C55 28.7 53.7 30 52 30H33C31.3 30 30 31.3 30 33V38" stroke="#64748b" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="10" y="9" width="37" height="16.5" rx="4.5" fill={`url(#${id('gold')})`} stroke="#b45309" strokeWidth="1.2" />
            <rect x="25" y="38" width="10" height="17" rx="4" fill={`url(#${id('brick')})`} stroke="#7f1d1d" strokeWidth="1.2" />
            <path d="M15 13.5H37" stroke="#fef9c3" strokeWidth="2.4" strokeLinecap="round" />
          </>
        );

      case 'Photographie':
        return (
          <>
            <path d="M10 21H18L22 13H42L46 21H54C56 21 57 22.5 57 24.5V48C57 50 55.5 51.5 53.5 51.5H10.5C8.5 51.5 7 50 7 48V24.5C7 22.5 8 21 10 21Z" {...sh} />
            <path d="M10 20H18L22 12H42L46 20H54C56 20 57 21.5 57 23.5V47C57 49 55.5 50.5 53.5 50.5H10.5C8.5 50.5 7 49 7 47V23.5C7 21.5 8 20 10 20Z" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
            <circle cx="32" cy="35" r="11.5" fill={`url(#${id('steel')})`} stroke="#cbd5e1" strokeWidth="1.4" />
            <circle cx="32" cy="35" r="8" fill={`url(#${id('blue')})`} />
            <circle cx="32" cy="35" r="4" fill="#0f172a" />
            <circle cx="29" cy="32" r="2.1" fill="#ffffff" fillOpacity="0.9" />
            <circle cx="48.5" cy="26.5" r="2.6" fill="#fde047" />
          </>
        );

      case 'Santé':
        return (
          <>
            <rect x="9" y="10" width="46" height="46" rx="13" {...sh} />
            <rect x="9" y="9" width="46" height="46" rx="13" fill={`url(#${id('leaf')})`} stroke="#14532d" strokeWidth="1.2" />
            <path d="M26.5 18H37.5V26.5H46V37.5H37.5V46H26.5V37.5H18V26.5H26.5V18Z" fill="#ffffff" stroke="#bbf7d0" strokeWidth="1" strokeLinejoin="round" />
          </>
        );

      case 'Serrurerie':
        return (
          <>
            <circle cx="22.5" cy="24.5" r="13.5" {...sh} />
            <path d="M31.5 34L54.5 55.5H44.5V47.5H37V40L31.5 34Z" {...sh} />
            <path d="M31 33L54 54.5H44V46.5H36.5V39L31 33Z" fill={`url(#${id('brass')})`} stroke="#92400e" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="22.5" cy="23.5" r="13.5" fill={`url(#${id('gold')})`} stroke="#92400e" strokeWidth="1.2" />
            <circle cx="19" cy="20" r="4.6" fill="#0f172a" fillOpacity="0.55" stroke="#fef3c7" strokeWidth="1.2" />
            <path d="M16 14C20 11.5 25 11.5 29 14" stroke="#fef9c3" strokeWidth="1.8" strokeLinecap="round" />
          </>
        );

      case 'Soudure':
        return (
          <>
            <path d="M32 9C32 9 49 22 49 37C49 47 41.2 54.5 32 54.5C22.8 54.5 15 47 15 37C15 29 20 23 24 20C23.5 25 27 28 27 28C27 20 32 9 32 9Z" {...sh} />
            <path d="M32 8C32 8 49 21 49 36C49 46 41.2 53.5 32 53.5C22.8 53.5 15 46 15 36C15 28 20 22 24 19C23.5 24 27 27 27 27C27 19 32 8 32 8Z" fill={`url(#${id('flame')})`} stroke="#991b1b" strokeWidth="1.1" />
            <path d="M32.5 27C32.5 27 41 35 41 42.5C41 47.2 37.2 51 32.5 51C27.8 51 24 47.2 24 42.5C24 35.8 32.5 27 32.5 27Z" fill={`url(#${id('gold')})`} />
            <ellipse cx="32.5" cy="44" rx="4.2" ry="5" fill="#fefce8" />
          </>
        );

      default:
        return (
          <>
            <rect x="8" y="19" width="48" height="33" rx="6" {...sh} />
            <path d="M23 18V13.5C23 11.5 24.8 10 27 10H37C39.2 10 41 11.5 41 13.5V18" stroke={`url(#${id('steel')})`} strokeWidth="3.8" strokeLinecap="round" />
            <rect x="8" y="18" width="48" height="33" rx="6" fill={`url(#${id('leather')})`} stroke="#451a03" strokeWidth="1.2" />
            <path d="M8.5 30C20 35 44 35 55.5 30" stroke="#78350f" strokeWidth="2" />
            <rect x="26.5" y="29" width="11" height="8" rx="2" fill={`url(#${id('gold')})`} stroke="#92400e" strokeWidth="1" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id('steel')} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="35%" stopColor="#cbd5e1" />
          <stop offset="70%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={id('white')} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={id('gold')} x1="10" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={id('brass')} x1="10" y1="10" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id={id('leaf')} x1="10" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="55%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
        <linearGradient id={id('leaf2')} x1="16" y1="8" x2="54" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="55%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <linearGradient id={id('soil')} x1="16" y1="44" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={id('blue')} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id={id('cyan')} x1="12" y1="10" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="50%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id={id('brick')} x1="8" y1="10" x2="56" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="45%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={id('wood')} x1="8" y1="18" x2="46" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="55%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id={id('leather')} x1="10" y1="14" x2="54" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c2410c" />
          <stop offset="55%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={id('pink')} x1="12" y1="12" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="55%" stopColor="#db2777" />
          <stop offset="100%" stopColor="#9d174d" />
        </linearGradient>
        <linearGradient id={id('purple')} x1="10" y1="10" x2="54" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="50%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
        <linearGradient id={id('flame')} x1="32" y1="8" x2="32" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="45%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
      </defs>
      {renderGlyph()}
    </svg>
  );
}
