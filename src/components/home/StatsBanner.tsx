import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';

export function StatsBanner() {
  const { pick, t } = useSitePreferences();
  const { settings } = useSchoolContent();

  if (!settings.stats.length) return null;

  return (
    <section
      aria-label={t('கல்லூரி முக்கிய விபரங்கள்', 'Key College Facts')}
      className="bg-[#f4f9fe] dark:bg-slate-900 border-b border-[#cfe3f6] dark:border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#cfe3f6] dark:divide-slate-800">
          {settings.stats.map((stat, idx) => (
            <div
              key={idx}
              className={`py-5 sm:py-6 px-4 sm:px-6 flex flex-col items-center justify-center text-center ${
                idx < 2 ? 'sm:border-b lg:border-b-0 border-[#cfe3f6] dark:border-slate-800' : ''
              } ${
                idx % 2 === 1 ? 'sm:border-l lg:border-l-0 border-[#cfe3f6] dark:border-slate-800' : ''
              }`}
            >
              <dt className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#1f6fc0] dark:text-sky-400">
                {pick(stat.label)}
              </dt>
              <span className="mt-1.5 w-8 h-0.5 bg-[#5aa9e6] dark:bg-sky-400" aria-hidden="true" />
              <dd className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-[#0b2a6f] dark:text-white tabular-nums">
                {pick(stat.value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
