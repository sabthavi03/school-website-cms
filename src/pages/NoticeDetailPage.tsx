import { ArrowLeft, Calendar } from 'lucide-react';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';

interface NoticeDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function NoticeDetailPage({ slug, onNavigate }: NoticeDetailPageProps) {
  const { pick, t } = useSitePreferences();
  const { notices, pageBanners } = useSchoolContent();
  const notice = notices.find((n) => n.slug === slug);

  if (!notice) {
    return (
      <div>
        <PageHeroBanner
          title={t('அறிவித்தல் கிடைக்கவில்லை', 'Notice Not Found')}
          description={t(
            'நீங்கள் தேடிய அறிவித்தல் கிடைக்கவில்லை. அறிவிப்புப் பலகைக்குத் திரும்பவும்.',
            'The requested notice could not be found. Please return to the notice board.'
          )}
          imageSrc={pageBanners.notices.imageSrc}
        />
        <div className="py-10 sm:py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <button
              type="button"
              onClick={() => onNavigate('/notices')}
              className="group inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#cfe3f6] dark:border-slate-700 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 hover:text-[#0b2a6f] dark:hover:text-sky-200 transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
              <span>{t('அனைத்து அறிவித்தல்களும்', 'All Notices')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeroBanner
        title={pick(notice.title)}
        description={pick(notice.excerpt) || pick(notice.dateLabel)}
        imageSrc={pageBanners.notices.imageSrc}
      />

      <div className="py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 academic-border-b">
            <button
              type="button"
              onClick={() => onNavigate('/notices')}
              className="group inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#cfe3f6] dark:border-slate-700 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 hover:text-[#0b2a6f] dark:hover:text-sky-200 transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
              <span>{t('அனைத்து அறிவித்தல்களும்', 'All Notices')}</span>
            </button>
            <div className="flex items-center gap-2 font-sans text-xs sm:text-sm font-medium text-[#1739a6] dark:text-sky-300 tabular-nums">
              <Calendar className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 shrink-0" aria-hidden="true" />
              <time>{pick(notice.dateLabel)}</time>
            </div>
          </div>

          <article className="rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4 text-stone-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
            {notice.isQuote ? (
              <blockquote className="rounded-xl bg-[#eaf4fd] dark:bg-slate-800/80 border-l-4 border-[#1739a6] dark:border-sky-400 p-5 sm:p-6 italic text-stone-800 dark:text-slate-200">
                {notice.paragraphs.map((p, idx) => (
                  <p key={idx}>{pick(p)}</p>
                ))}
              </blockquote>
            ) : (
              notice.paragraphs.map((p, idx) => <p key={idx}>{pick(p)}</p>)
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
