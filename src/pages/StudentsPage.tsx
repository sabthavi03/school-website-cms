import { ShieldCheck } from 'lucide-react';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';
import { DEFAULT_STUDENT_CONDUCT_RULES } from '../data/academicsAndLife';

export function StudentsPage() {
  const { pick } = useSitePreferences();
  const { settings, pageBanners } = useSchoolContent();
  const banner = pageBanners.students;

  const rules = settings.studentConductRules?.length
    ? settings.studentConductRules
    : DEFAULT_STUDENT_CONDUCT_RULES;

  return (
    <div>
      <PageHeroBanner
        title={pick(banner.title)}
        description={pick(banner.description)}
        imageSrc={banner.imageSrc}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8 text-stone-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
        <section className="rounded-2xl bg-[#eaf4fd] dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-800 flex items-center justify-center text-[#1739a6] dark:text-sky-400 shrink-0 shadow-2xs">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0b2a6f] dark:text-sky-100">
                {pick(settings.studentCodeTitle)}
              </h2>
              <p className="text-stone-700 dark:text-slate-300 leading-relaxed">
                {pick(settings.studentCodeNote)}
              </p>
            </div>
          </div>

          {rules.length > 0 && (
            <ol className="pt-4 border-t border-[#cfe3f6] dark:border-slate-800 space-y-3">
              {rules.map((rule, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-800 p-4 flex items-start gap-3.5 shadow-2xs"
                >
                  <span className="font-sans text-xs font-bold text-[#1739a6] dark:text-sky-400 tabular-nums pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="text-sm sm:text-base text-stone-700 dark:text-slate-200 leading-relaxed">
                    {pick(rule)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
