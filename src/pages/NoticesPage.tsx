import { NoticeCard } from '../components/common/NoticeCard';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';

interface NoticesPageProps {
  onNavigate: (path: string) => void;
}

export function NoticesPage({ onNavigate }: NoticesPageProps) {
  const { pick, t } = useSitePreferences();
  const { notices, pageBanners } = useSchoolContent();
  const banner = pageBanners.notices;

  return (
    <div>
      <PageHeroBanner
        title={pick(banner.title)}
        description={pick(banner.description)}
        imageSrc={banner.imageSrc}
      />

      <div className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {notices.length === 0 ? (
            <p className="py-10 text-center font-sans text-sm text-stone-500 dark:text-slate-400 border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe] dark:bg-slate-900">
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
      </div>
    </div>
  );
}
