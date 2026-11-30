import { ArrowRight } from 'lucide-react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { SafeImage } from '../common/SafeImage';

interface HeroSectionProps {
  onNavigate: (path: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const { pick, t, language } = useSitePreferences();
  const { settings } = useSchoolContent();

  return (
    <section
      aria-label={t('கல்லூரி அறிமுகம்', 'College Hero Banner')}
      className="relative overflow-hidden bg-[#061844] text-white border-b border-[#1739a6]/40 dark:border-slate-800 min-h-[560px] sm:min-h-[620px] lg:min-h-[680px] flex items-end sm:items-center"
    >
      <div className="absolute inset-0">
        <SafeImage
          src={settings.heroImage}
          alt={pick(settings.heroImageAlt)}
          loading="eager"
          decoding="sync"
          className="w-full h-full object-cover object-center"
        />
        {/* Subtle top-down linear gradient scrim ensuring crisp transparent navbar contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,14,44,0.78)_0%,rgba(5,20,56,0.42)_26%,rgba(8,31,84,0.12)_52%,rgba(11,42,111,0)_74%)]"
        />
        {/* Directional editorial scrim supporting hero display typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,16,48,0.88)_0%,rgba(6,24,68,0.68)_36%,rgba(11,42,111,0.20)_62%,rgba(11,42,111,0)_88%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#041133]/60 via-transparent to-transparent sm:hidden"
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-36 sm:pt-40 lg:pt-44 pb-14 sm:pb-20 lg:pb-24">
        <div className="max-w-xl space-y-5">
          <div className="inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-sky-200">
            <span className="w-10 h-0.5 bg-[#5aa9e6]" aria-hidden="true" />
            <span>{pick(settings.portalBadge)}</span>
          </div>

          <div className="space-y-2">
            <h1 className="heading-font text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight leading-[1.12] text-white drop-shadow-[0_2px_10px_rgba(2,10,30,0.6)]">
              {language === 'ta' ? settings.nameTa : settings.nameEn}
            </h1>
            <p className="font-sans text-sm sm:text-base font-medium text-sky-200">
              {language === 'ta'
                ? `${settings.nameEn} · நிறுவப்பட்டது ${settings.establishedYear}`
                : `${settings.nameTa} · ${settings.establishedSubtitle.en}`}
            </p>
          </div>

          <p className="font-serif text-lg sm:text-xl italic text-slate-100">
            {pick(settings.motto)}
          </p>

          <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
            {pick(settings.heroDescription)}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="group inline-flex items-center gap-2 rounded-lg bg-white text-[#0b2a6f] hover:bg-[#eaf4fd] hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 px-5 py-3 font-sans text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{pick(settings.heroPrimaryCtaLabel)}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/notices')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0b2a6f]/75 hover:bg-[#0b2a6f] hover:border-white/70 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 text-white border border-white/40 px-5 py-3 font-sans text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{pick(settings.heroSecondaryCtaLabel)}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
