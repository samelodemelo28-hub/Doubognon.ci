import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { TRUST_SECTIONS } from '../data/proxiData';
import proClaire from '../assets/images/pro_claire_photo_1798088256040.jpg';
import proKoffi from '../assets/images/pro_koffi_plumber_1798086211248.jpg';
import workCleaning from '../assets/images/work_cleaning_room_1798091277468.jpg';
import workElectric from '../assets/images/work_electric_panel_1798091276530.jpg';

const TRUST_IMAGES = [proKoffi, workElectric, proClaire, workCleaning];

interface TrustShowcaseProps {
  onOpenTrust: (index: number) => void;
}

/**
 * Single sticky full-screen stacked scroll-storytelling section:
 * All trust cards sit stacked on top of each other inside one full-viewport stage.
 * As the user scrolls through this single section, each full-screen card smoothly
 * transitions into view before reaching the footer.
 */
export function TrustShowcase({ onOpenTrust }: TrustShowcaseProps) {
  const { config } = useSiteConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const total = TRUST_SECTIONS.length;

  useEffect(() => {
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) {
        setActiveIdx(0);
        return;
      }
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const idx = Math.min(total - 1, Math.floor(progress * total));
      setActiveIdx(idx);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [total]);

  const jumpToSlide = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const targetY =
      total > 1 ? sectionTop + (idx / (total - 1)) * scrollable : sectionTop;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    setActiveIdx(idx);
  };

  return (
    <section
      ref={containerRef}
      aria-label="Pourquoi nous faire confiance"
      className="relative left-1/2 -translate-x-1/2 w-screen bg-[#0a0a0c] text-white"
      style={{ height: `${total * 95}svh` }}
    >
      {/* Single sticky full-viewport stage housing all stacked cards */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Clean top section heading anchored inside the sticky stage with grey contrast backdrop */}
        <div className="absolute top-0 inset-x-0 z-30 px-5 sm:px-8 pt-[max(1.25rem,env(safe-area-inset-top))] max-w-6xl mx-auto pointer-events-none">
          <h2 className="inline-block rounded-2xl bg-zinc-700/90 backdrop-blur-md border border-white/15 px-4 py-2 font-display text-xl sm:text-3xl font-extrabold text-white tracking-tight shadow-lg">
            {config.trustHeading || 'Pourquoi nous faire confiance'}
          </h2>
        </div>

        {/* All cards layered directly on top of one another */}
        {TRUST_SECTIONS.map((item, idx) => {
          const isActive = idx === activeIdx;
          const isPast = idx < activeIdx;
          const bgImg = TRUST_IMAGES[idx % TRUST_IMAGES.length];
          return (
            <div
              key={item.title}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full flex items-end transition-all duration-700 ease-out ${
                isActive
                  ? 'opacity-100 translate-y-0 scale-100 z-20 pointer-events-auto'
                  : isPast
                  ? 'opacity-0 -translate-y-8 scale-[1.03] z-10 pointer-events-none'
                  : 'opacity-0 translate-y-12 scale-[0.98] z-10 pointer-events-none'
              }`}
            >
              <img
                src={bgImg}
                alt={item.title}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-[1100ms] ease-out ${
                  isActive ? 'scale-100' : 'scale-110'
                }`}
              />

              {/* Rich editorial vignette for effortless white typography contrast */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/30"
              />

              {/* Bottom-left editorial copy + yellow CTA + progress pill */}
              <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pb-24 sm:pb-16 space-y-5">
                <div className="max-w-xl space-y-3">
                  <h3 className="font-display text-4xl sm:text-6xl font-extrabold text-white leading-[1.03] tracking-tight drop-shadow-sm">
                    {item.title}
                  </h3>
                  <p className="text-base sm:text-lg font-medium text-white/92 leading-relaxed max-w-lg">
                    {item.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenTrust(idx)}
                    className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#ffd60a] hover:bg-[#f2ca00] text-[#111111] font-display font-extrabold text-sm inline-flex items-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer"
                  >
                    <span>En savoir plus</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>

                {/* Progress pill bar */}
                <div
                  className="inline-flex items-center gap-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3 py-2"
                  role="tablist"
                  aria-label="Progression des engagements"
                >
                  {TRUST_SECTIONS.map((seg, segIdx) => (
                    <button
                      key={seg.title}
                      type="button"
                      role="tab"
                      aria-selected={segIdx === activeIdx}
                      aria-label={`Aller à ${seg.title}`}
                      onClick={() => jumpToSlide(segIdx)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        segIdx === activeIdx
                          ? 'w-12 bg-[#ffd60a]'
                          : 'w-6 bg-white/35 hover:bg-white/65'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
