import { useEffect, useRef, useState } from 'react';
import { AcademicPerformanceBento } from '../components/about/AcademicPerformanceBento';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';
import { normalizeTelHref } from '../utils/socialLinks';

export function AboutPage() {
  const { pick, t } = useSitePreferences();
  const { settings, pageBanners, historyMilestones } = useSchoolContent();
  const banner = pageBanners.about;
  const milestoneRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState<number>(0);

  useEffect(() => {
    if (historyMilestones.length === 0) return;

    const updateActiveMilestone = () => {
      const triggerY = window.innerHeight * 0.45;
      const items = milestoneRefs.current.slice(0, historyMilestones.length);
      let nextIdx = -1;

      for (let i = 0; i < items.length; i++) {
        const el = items[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          nextIdx = i;
        }
      }

      if (nextIdx === -1) {
        nextIdx = 0;
      } else {
        const nearPageBottom =
          window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 40;
        if (nearPageBottom) {
          nextIdx = items.length - 1;
        }
      }

      setActiveMilestoneIdx(nextIdx);
    };

    updateActiveMilestone();
    window.addEventListener('scroll', updateActiveMilestone, { passive: true });
    window.addEventListener('resize', updateActiveMilestone, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveMilestone);
      window.removeEventListener('resize', updateActiveMilestone);
    };
  }, [historyMilestones.length]);

  return (
    <div>
      <PageHeroBanner
        title={pick(banner.title)}
        description={pick(banner.description)}
        imageSrc={banner.imageSrc}
      />

      <div className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-8 space-y-8 text-stone-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
              <section className="space-y-5">
                <h2 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100">
                  {pick(settings.aboutHistoryHeading)}
                </h2>
                <div className="space-y-4 max-w-prose">
                  {settings.historyIntro.map((para, idx) => (
                    <p key={idx}>{pick(para)}</p>
                  ))}
                </div>

                <div className="pt-4">
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 mb-4">
                    {pick(settings.aboutMilestonesHeading)}
                  </h3>
                  {historyMilestones.length === 0 ? (
                    <p className="font-sans text-sm text-stone-500 dark:text-slate-400">
                      {t('வரலாற்று மைல்கற்கள் எதுவும் பதிவிடப்படவில்லை.', 'No historical milestones recorded yet.')}
                    </p>
                  ) : (
                    <ol className="relative border-l-2 border-[#cfe3f6] dark:border-slate-700 ml-3 space-y-4">
                      {historyMilestones.map((item, idx) => {
                        const isActive = idx === activeMilestoneIdx;
                        const isPassed = idx < activeMilestoneIdx;

                        return (
                          <li
                            key={item.id || `${item.year}-${idx}`}
                            ref={(el) => {
                              milestoneRefs.current[idx] = el;
                            }}
                            className={`pl-6 pr-3 py-2 -ml-px group transition-colors duration-200 ${
                              isActive
                                ? 'bg-[#eef6fd] dark:bg-slate-900'
                                : 'hover:bg-[#f4f9fe] dark:hover:bg-slate-900/60'
                            }`}
                          >
                            <span
                              className={`absolute -left-[7px] mt-1.5 w-3 h-3 rounded-full border-2 transition-all duration-200 ${
                                isActive
                                  ? 'bg-[#1739a6] dark:bg-sky-400 border-[#1739a6] dark:border-sky-400 ring-4 ring-[#5aa9e6]/30 dark:ring-sky-400/25 scale-110'
                                  : isPassed
                                    ? 'bg-[#1f6fc0] dark:bg-sky-500 border-[#1f6fc0] dark:border-sky-400'
                                    : 'bg-white dark:bg-slate-950 border-[#5aa9e6] dark:border-slate-600 group-hover:border-[#1739a6] dark:group-hover:border-sky-400'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                              <span
                                className={`font-sans text-sm font-bold tabular-nums shrink-0 w-14 transition-colors duration-200 ${
                                  isActive
                                    ? 'text-[#1739a6] dark:text-sky-300'
                                    : isPassed
                                      ? 'text-[#0b2a6f] dark:text-sky-200'
                                      : 'text-stone-500 dark:text-slate-400'
                                }`}
                              >
                                {item.year}
                              </span>
                              <span
                                className={`leading-relaxed transition-colors duration-200 ${
                                  isActive
                                    ? 'text-[#0b2a6f] dark:text-slate-100 font-medium'
                                    : 'text-stone-700 dark:text-slate-300'
                                }`}
                              >
                                {pick(item.description)}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              </section>
            </div>

            <aside className="lg:col-span-4 bg-[#f4f9fe] dark:bg-slate-900 p-6 border border-[#cfe3f6] dark:border-slate-800 space-y-5 lg:sticky lg:top-32 shadow-xs">
              <h2 className="font-serif text-lg font-bold text-[#0b2a6f] dark:text-sky-100 pb-3 border-b border-[#cfe3f6] dark:border-slate-800">
                {pick(settings.aboutAtAGlanceHeading)}
              </h2>
              <dl className="font-sans text-xs space-y-3 text-stone-700 dark:text-slate-300">
                <div className="flex justify-between gap-4 border-b border-[#e1eefa] dark:border-slate-800 pb-2.5">
                  <dt className="font-semibold text-[#0b2a6f] dark:text-sky-200">
                    {t('நிறுவப்பட்டது', 'Founded')}
                  </dt>
                  <dd className="tabular-nums">{settings.establishedYear}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#e1eefa] dark:border-slate-800 pb-2.5">
                  <dt className="font-semibold text-[#0b2a6f] dark:text-sky-200">
                    {t('ஸ்தாபகர்', 'Founder')}
                  </dt>
                  <dd className="text-right">
                    {pick(settings.founder)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#e1eefa] dark:border-slate-800 pb-2.5">
                  <dt className="font-semibold text-[#0b2a6f] dark:text-sky-200">
                    {t('மகுடவாசகம்', 'Motto')}
                  </dt>
                  <dd className="italic text-right">{pick(settings.mottoPlain)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#e1eefa] dark:border-slate-800 pb-2.5">
                  <dt className="font-semibold text-[#0b2a6f] dark:text-sky-200">
                    {t('அமைவிடம்', 'Location')}
                  </dt>
                  <dd className="text-right">{pick(settings.locationShort)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-[#0b2a6f] dark:text-sky-200">
                    {t('தொலைபேசி', 'Telephone')}
                  </dt>
                  <dd className="tabular-nums">
                    <a
                      href={normalizeTelHref(settings.phone) || `tel:${settings.phone}`}
                      className="text-[#1739a6] dark:text-sky-300 hover:underline font-medium"
                    >
                      {settings.phone}
                    </a>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          <AcademicPerformanceBento />

          <div className="max-w-4xl mx-auto space-y-12 text-stone-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#f4f9fe] dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 space-y-3 shadow-xs">
                <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
                  {pick(settings.aboutVisionEyebrow)}
                </span>
                <h2 className="font-serif text-xl font-bold text-[#0b2a6f] dark:text-sky-100">
                  {pick(settings.visionTitle)}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed">
                  {pick(settings.visionStatement)}
                </p>
              </div>

              <div className="bg-[#f4f9fe] dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 space-y-3 shadow-xs">
                <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
                  {pick(settings.aboutMissionEyebrow)}
                </span>
                <h2 className="font-serif text-xl font-bold text-[#0b2a6f] dark:text-sky-100">
                  {pick(settings.missionTitle)}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed">
                  {pick(settings.missionStatement)}
                </p>
              </div>
            </section>

            <section className="border-y border-[#cfe3f6] dark:border-slate-800 py-8 text-center space-y-2">
              <p className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
                {pick(settings.aboutMottoEyebrow)}
              </p>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-[#0b2a6f] dark:text-sky-100">
                {pick(settings.motto)}
              </p>
            </section>

            <section className="bg-[#f4f9fe] dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 sm:p-10 space-y-6 shadow-xs">
              <div className="text-center border-b border-[#cfe3f6] dark:border-slate-800 pb-4">
                <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
                  {pick(settings.aboutAnthemEyebrow)}
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1">
                  {pick(settings.aboutAnthemHeading)}
                </h2>
              </div>

              <div className="space-y-6 max-w-xl mx-auto text-center">
                {settings.collegeAnthem.map((verse, vIdx) => (
                  <div key={`${verse.title.en}-${vIdx}`} className="space-y-2">
                    <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-[#1739a6] dark:text-sky-400">
                      {pick(verse.title)}
                    </h3>
                    <div className="space-y-1 text-stone-800 dark:text-slate-200 font-serif text-base sm:text-lg leading-relaxed">
                      {verse.lines.map((line, i) =>
                        line.ta === '' && line.en === '' ? (
                          <div key={i} className="h-3" aria-hidden="true" />
                        ) : (
                          <p key={i}>{pick(line)}</p>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
