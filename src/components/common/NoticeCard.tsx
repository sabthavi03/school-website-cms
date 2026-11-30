import { ArrowRight, Calendar } from 'lucide-react';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { NoticeItem } from '../../types/school';

interface NoticeCardProps {
  notice: NoticeItem;
  onSelect: (slug: string) => void;
}

export function NoticeCard({ notice, onSelect }: NoticeCardProps) {
  const { pick } = useSitePreferences();

  return (
    <article className="group py-6 px-4 sm:px-6 -mx-4 sm:-mx-6 transition-colors duration-200 hover:bg-white/95 dark:hover:bg-slate-900/90">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline">
        <div className="md:col-span-3 flex items-center gap-2 text-[#1739a6] dark:text-sky-300 font-sans text-xs sm:text-sm font-medium tabular-nums">
          <Calendar className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 shrink-0" aria-hidden="true" />
          <time className="leading-snug">{pick(notice.dateLabel)}</time>
        </div>

        <div className="md:col-span-9 space-y-2">
          <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0b2a6f] dark:text-sky-200 leading-snug">
            <button
              type="button"
              onClick={() => onSelect(notice.slug)}
              className="inline-flex items-center gap-2 min-h-[44px] py-1 text-left group-hover:text-[#1739a6] dark:group-hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400"
            >
              <span className="group-hover:underline underline-offset-4">{pick(notice.title)}</span>
              <ArrowRight
                className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 opacity-75 transition-transform duration-200 group-hover:translate-x-1 group-hover:opacity-100 shrink-0"
                aria-hidden="true"
              />
            </button>
          </h3>
          <p className="text-stone-700 dark:text-slate-300 text-sm sm:text-[15px] leading-relaxed max-w-3xl">
            {pick(notice.excerpt)}
          </p>
        </div>
      </div>
    </article>
  );
}
