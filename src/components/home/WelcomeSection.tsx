import { ArrowRight } from 'lucide-react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { SafeImage } from '../common/SafeImage';
import { SectionHeading } from '../common/SectionHeading';

interface WelcomeSectionProps {
  onNavigate: (path: string) => void;
}

export function WelcomeSection({ onNavigate }: WelcomeSectionProps) {
  const { pick, t } = useSitePreferences();
  const { settings, homePrincipalPhoto } = useSchoolContent();

  const principalDisplayName = pick(settings.principalName);
  const principalDesignation = pick(settings.principalRole);
  const principalQualifications = settings.principalQualifications.trim();

  return (
    <section className="py-14 sm:py-20 bg-[#f4f9fe] dark:bg-slate-900/60 border-y border-[#cfe3f6] dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          eyebrow={pick(settings.welcomeEyebrow)}
          title={pick(settings.welcomeHeading)}
          actionLabel={pick(settings.welcomeCtaLabel)}
          onActionClick={() => onNavigate('/about')}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <p className="text-base sm:text-lg leading-relaxed text-stone-700 dark:text-slate-300">
              {pick(settings.welcomeBody)}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#cfe3f6] dark:border-slate-800">
              <div className="bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-5 space-y-1.5 shadow-xs">
                <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
                  {pick(settings.visionTitle)}
                </h3>
                <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed">
                  {pick(settings.visionStatement)}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-5 space-y-1.5 shadow-xs">
                <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
                  {pick(settings.mottoLabel)}
                </h3>
                <p className="font-serif text-base font-bold text-[#0b2a6f] dark:text-sky-200 leading-snug">
                  {pick(settings.motto)}
                </p>
                <p className="font-sans text-xs text-stone-600 dark:text-slate-400">
                  {t(`நிறுவப்பட்டது ${settings.establishedYear}`, settings.establishedSubtitle.en)}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <aside className="h-full bg-[#0b2a6f] dark:bg-slate-900 border border-[#1739a6] dark:border-slate-800 text-white p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-md">
              <div className="flex flex-row items-center gap-4 sm:gap-6 my-auto">
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-xl overflow-hidden border-2 border-[#5aa9e6]/70 bg-[#1739a6]/40 shadow-md shrink-0">
                  <SafeImage
                    src={homePrincipalPhoto}
                    alt={t(
                      `${settings.principalName.ta} — ${settings.principalRole.ta}`,
                      `${settings.principalName.en} — ${settings.principalRole.en}`
                    )}
                    loading="eager"
                    optimizeWidth={480}
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                </div>

                <div className="min-w-0 flex-1 text-left space-y-1.5">
                  <p className="font-sans text-xs font-bold uppercase tracking-widest text-sky-300">
                    {principalDesignation}
                  </p>
                  <h3 className="font-serif text-lg sm:text-xl lg:text-2xl font-bold text-white leading-snug break-words">
                    {principalDisplayName}
                  </h3>
                  {principalQualifications && (
                    <p className="font-sans text-xs sm:text-sm text-sky-100/90 leading-relaxed break-words">
                      {principalQualifications}
                    </p>
                  )}
                </div>
              </div>

              <footer className="pt-4 border-t border-[#1739a6]/60 flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-sky-100">
                <span className="text-sky-200/80">
                  {t(settings.nameTa, settings.nameEn)}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/administration')}
                  className="inline-flex items-center gap-1.5 font-semibold text-sky-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded cursor-pointer transition-colors"
                >
                  <span>{t('அதிபர் செய்தி & நிர்வாகம்', 'Principal’s Desk')}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </footer>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
