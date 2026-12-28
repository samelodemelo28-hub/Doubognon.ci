import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import duoProsHero from '../assets/images/proxi_duo_pros_hero_1798112559963.jpg';
import proIbrahim from '../assets/images/pro_ibrahim_electrician_1798090085282.jpg';
import proJunior from '../assets/images/pro_junior_mechanic_1798088255410.jpg';
import proKoffi from '../assets/images/pro_koffi_plumber_1798086211248.jpg';
import proMoussaCarp from '../assets/images/pro_moussa_carpenter_1798088255187.jpg';
import workElectric from '../assets/images/work_electric_panel_1798091276530.jpg';
import workMasonry from '../assets/images/work_masonry_wall_1798091276808.jpg';
import workPlumbing from '../assets/images/work_plumbing_sink_1798091279224.jpg';
import { DEFAULT_ABOUT_ITEMS, useSiteConfig } from '../context/SiteConfigContext';
import {
  INFO_PAGES,
  resizeImageToDataUrl,
  TRUST_SECTIONS,
} from '../data/proxiData';

const INFO_HERO_BY_KEYWORD: Array<{ match: string; img: string; caption: string }> = [
  {
    match: 'propos',
    img: proMoussaCarp,
    caption: 'Des artisans et techniciens qualifiés réunis autour de la confiance locale.',
  },
  {
    match: 'contact',
    img: proKoffi,
    caption: 'Notre équipe d’assistance accompagne clients et professionnels chaque jour.',
  },
  {
    match: 'aide',
    img: proIbrahim,
    caption: 'Des réponses claires pour réserver, collaborer ou gérer votre profil simplement.',
  },
  {
    match: 'faq',
    img: proIbrahim,
    caption: 'Toutes les explications utiles pour bien démarrer sur la plateforme.',
  },
  {
    match: 'confident',
    img: workElectric,
    caption: 'La protection de vos informations personnelles et professionnelles est une priorité.',
  },
  {
    match: 'condition',
    img: workMasonry,
    caption: 'Des règles simples et transparentes pour des prestations respectueuses de chacun.',
  },
  {
    match: 'sécurité',
    img: proJunior,
    caption: 'Des bonnes pratiques claires pour intervenir sereinement à domicile.',
  },
];

function getInfoHero(title: string): { img: string; caption: string } {
  const lower = title.toLowerCase();
  for (const entry of INFO_HERO_BY_KEYWORD) {
    if (lower.includes(entry.match)) return { img: entry.img, caption: entry.caption };
  }
  return {
    img: duoProsHero,
    caption: 'Nos équipes d’artisans et techniciens sont à votre écoute partout à proximité.',
  };
}

export function InfoPageView({
  title,
  content,
  photos,
  onBack,
}: {
  title: string;
  content: string;
  photos: string[];
  onBack: () => void;
}) {
  const { config } = useSiteConfig();
  const hero = getInfoHero(title);
  const isAboutPage = title.toLowerCase().includes('propos');
  const aboutItems =
    config.aboutItems && config.aboutItems.length > 0
      ? config.aboutItems
      : DEFAULT_ABOUT_ITEMS;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10 pt-1">
      {/* Full-width Worker Hero Header with overlay title & explanatory subtitle */}
      <section className="relative rounded-3xl overflow-hidden shadow-lg border border-black/10 aspect-[16/10] sm:aspect-[16/8.5] bg-[#141418]">
        <img
          src={hero.img}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/38 to-black/25"
        />

        <button
          type="button"
          onClick={onBack}
          aria-label="Retour"
          className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-bold text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          Retour
        </button>

        <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 text-white space-y-1.5">
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight drop-shadow-xs">
            {title}
          </h1>
          <p className="text-xs sm:text-base text-white/90 font-medium max-w-xl leading-snug">
            {hero.caption}
          </p>
        </div>
      </section>

      {photos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {photos.map((src, idx) => (
            <img
              key={`${idx}-${src.slice(0, 24)}`}
              src={src}
              alt="Photo de l’équipe"
              className="w-full rounded-2xl object-cover max-h-[340px]"
            />
          ))}
        </div>
      )}

      {isAboutPage ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {aboutItems.map((item, idx) => (
            <article
              key={item.id || idx}
              className={`rounded-2xl p-5 space-y-2 border ${
                idx === 0
                  ? 'sm:col-span-2 bg-[#4a2511] text-white border-transparent'
                  : idx % 2 === 1
                  ? 'bg-[#111111] text-white border-white/10'
                  : 'bg-[var(--card)] text-[var(--ink)] border-[var(--line)]'
              }`}
            >
              <h2 className="font-display text-base sm:text-lg font-extrabold leading-snug">
                {item.title}
              </h2>
              <p
                className={`text-sm leading-relaxed ${
                  idx === 0 || idx % 2 === 1 ? 'text-white/88' : 'text-[var(--mute)]'
                }`}
              >
                {item.body}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-5 sm:p-7 space-y-3">
          <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
            À retenir
          </h2>
          <p className="text-sm sm:text-base text-[var(--ink)] whitespace-pre-line leading-relaxed max-w-2xl">
            {content}
          </p>
        </div>
      )}

      <p className="text-xs text-[var(--mute)] px-1">
        Doubognon · Services à domicile.
      </p>
    </div>
  );
}

const TRUST_BANNER_COLORS = ['#6d28d9', '#6b3e26', '#1d4ed8', '#047857'];
const TRUST_HERO_IMAGES = [proKoffi, workElectric, proMoussaCarp, workPlumbing];

export function TrustDetailView({
  index,
  onBack,
}: {
  index: number;
  onBack: () => void;
}) {
  const section = TRUST_SECTIONS[index] || TRUST_SECTIONS[0];
  const accent = TRUST_BANNER_COLORS[index % TRUST_BANNER_COLORS.length];
  const heroImg = TRUST_HERO_IMAGES[index % TRUST_HERO_IMAGES.length];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10 pt-1">
      {/* Worker Hero Header with integrated trade-color gradient */}
      <section
        className="proxi-entree relative rounded-3xl overflow-hidden shadow-lg border border-white/15 aspect-[16/10] sm:aspect-[16/8.5]"
        style={{ backgroundColor: accent }}
      >
        <img
          src={heroImg}
          alt={section.title}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.08) 32%, color-mix(in srgb, ${accent} 78%, transparent) 72%, color-mix(in srgb, ${accent} 95%, #090d16) 100%)`,
          }}
        />

        <button
          type="button"
          onClick={onBack}
          aria-label="Retour"
          className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-bold text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          Retour
        </button>

        <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 text-white space-y-1.5">
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
            {section.title}
          </h1>
          <p className="text-xs sm:text-base text-white/92 font-medium max-w-xl leading-snug">
            {section.summary}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {section.points.map(([heading, body], idx) => (
          <div
            key={heading}
            style={{
              animationDelay: `${(idx + 1) * 0.1}s`,
              borderTopColor: accent,
            }}
            className="proxi-entree bg-[var(--card)] border border-[var(--line)] border-t-4 rounded-2xl p-5 space-y-1.5"
          >
            <h2 className="font-display text-base sm:text-lg font-bold text-[var(--ink)]">
              {heading}
            </h2>
            <p className="text-sm text-[var(--mute)] leading-relaxed">{body}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-[var(--mute)] px-1">
        Présentation de démonstration. Les identités ne sont pas encore vérifiées.
      </p>
    </div>
  );
}

interface AdminViewProps {
  pageTexts: Record<string, string>;
  hideAdminLink: boolean;
  onSaveTexts: (texts: Record<string, string>, addedPhoto?: string, videoUrl?: string) => void;
  onToggleHideAdminLink: () => void;
}

export function AdminView({
  pageTexts,
  hideAdminLink,
  onSaveTexts,
  onToggleHideAdminLink,
}: AdminViewProps) {
  const keys = Object.keys(INFO_PAGES);
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    keys.reduce<Record<string, string>>((acc, k) => {
      acc[k] = pageTexts[k] ?? INFO_PAGES[k];
      return acc;
    }, {}),
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const addedPhoto = photoFile
      ? (await resizeImageToDataUrl(photoFile, 700, 0.7)) || undefined
      : undefined;
    const videoUrl = videoFile ? URL.createObjectURL(videoFile) : undefined;
    setSaving(false);
    onSaveTexts(drafts, addedPhoto, videoUrl);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          Admin
        </h1>
        <p className="text-sm text-[var(--mute)] mt-1">
          Personnalisez les textes des pages d’information, les photos de l’équipe et la vidéo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[var(--card)] border border-[var(--line)] rounded-2xl p-5 sm:p-6 space-y-4"
      >
        {keys.map((key) => (
          <label key={key} className="block text-sm font-medium text-[var(--ink)]">
            {key}
            <textarea
              rows={3}
              value={drafts[key]}
              onChange={(e) => setDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
              className="mt-1.5 block w-full rounded-xl border border-[var(--line)] bg-[var(--card-subtle)] text-[var(--ink)] px-3.5 py-2.5 text-sm resize-y"
            />
          </label>
        ))}

        <label className="block text-sm font-medium text-[var(--ink)]">
          Photo de l’équipe (avec l’accord des personnes)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
            className="mt-1.5 block w-full text-sm text-[var(--mute)] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[var(--card-subtle)] file:text-[var(--ink)] cursor-pointer"
          />
        </label>

        <label className="block text-sm font-medium text-[var(--ink)]">
          Vidéo de présentation (MP4)
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
            className="mt-1.5 block w-full text-sm text-[var(--mute)] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[var(--card-subtle)] file:text-[var(--ink)] cursor-pointer"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[var(--sun)] hover:bg-[var(--sun-hover)] text-white font-semibold text-sm cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </form>

      <div className="space-y-2">
        <button
          type="button"
          onClick={onToggleHideAdminLink}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#94a3b8]/60 bg-[var(--grey-btn)] hover:bg-[var(--grey-btn-hover)] text-[var(--ink)] font-semibold text-sm cursor-pointer"
        >
          {hideAdminLink ? 'Réafficher le lien Admin' : 'Enlever le lien Admin'}
        </button>
        {hideAdminLink && (
          <p className="text-xs text-[var(--mute)]">
            Lien masqué. Pour revenir ici, ajoutez #admin à la fin de l’adresse.
          </p>
        )}
      </div>
    </div>
  );
}
