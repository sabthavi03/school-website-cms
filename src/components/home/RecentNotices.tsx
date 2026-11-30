import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { NoticeCard } from '../common/NoticeCard';
import { SectionHeading } from '../common/SectionHeading';

interface RecentNoticesProps {
  onNavigate: (path: string) => void;
}

export function RecentNotices({ onNavigate }: RecentNoticesProps) {
  const { pick, t } = useSitePreferences();
  const { notices, settings } = useSchoolContent();

  return (
    <section className="py-14 sm:py-20 bg-[#f4f9fe] dark:bg-slate-900/60 border-t border-[#cfe3f6] dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          eyebrow={pick(settings.recentNoticesEyebrow)}
          title={pick(settings.recentNoticesTitle)}
          actionLabel={pick(settings.viewAllNoticesLabel)}
          onActionClick={() => onNavigate('/notices')}
        />

        {notices.length === 0 ? (
          <p className="py-8 text-center font-sans text-sm text-stone-500 dark:text-slate-400 border-y border-[#cfe3f6] dark:border-slate-800">
            {t('தற்போது அறிவித்தல்கள் எதுவும் இல்லை.', 'No notices published right now.')}
          </p>
        ) : (
          <div className="divide-y divide-[#cfe3f6] dark:divide-slate-800 border-y border-[#cfe3f6] dark:border-slate-800">
            {notices.map((notice) => (
              <NoticeCard
                key={notice.docId || notice.id}
                notice={notice}
                onSelect={(slug) => onNavigate(`/notice/${slug}`)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
