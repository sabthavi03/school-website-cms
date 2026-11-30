import { Edit3, Loader2, RotateCcw, Save } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { PAGE_BANNER_KEYS } from '../../data/schoolInfo';
import { PageBannerItem, PageBannerKey } from '../../types/school';
import { normalizeLocalized } from '../../utils/imageUpload';
import { SafeImage } from '../common/SafeImage';
import { CmsSectionCard, ImagePickerField } from './CmsUiPrimitives';

interface StatusNotify {
  (type: 'success' | 'error', message: string): void;
}

const PAGE_LABELS: Record<PageBannerKey, { ta: string; en: string }> = {
  about: { ta: 'எம்மைப் பற்றி (About Us)', en: 'About Us Page' },
  administration: { ta: 'நிர்வாகம் (Administration)', en: 'Administration Page' },
  students: { ta: 'மாணவர்கள் (Students)', en: 'Students Page' },
  'extra-curricular': { ta: 'இணைப்பாடவிதானம் (Co-Curricular)', en: 'Co-Curricular Page' },
  gallery: { ta: 'புகைப்படத் தொகுப்பு (Gallery)', en: 'Gallery Page' },
  notices: { ta: 'அறிவித்தல்கள் (Notices)', en: 'Notices Page' },
  contact: { ta: 'தொடர்புகளுக்கு (Contact)', en: 'Contact Page' },
};

export function CmsBannersAndNavPanel({ notify }: { notify: StatusNotify }) {
  const { pick, t } = useSitePreferences();
  const {
    pageBanners,
    upsertPageBanner,
    restoreDefaultBanners,
  } = useSchoolContent();

  const [editingBanner, setEditingBanner] = useState<PageBannerItem | null>(null);
  const [savingBanner, setSavingBanner] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const handleSaveBanner = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;
    setSavingBanner(true);
    try {
      await upsertPageBanner({
        ...editingBanner,
        title: normalizeLocalized(editingBanner.title.ta, editingBanner.title.en),
        description: normalizeLocalized(
          editingBanner.description.ta,
          editingBanner.description.en
        ),
      });
      setEditingBanner(null);
      notify(
        'success',
        t('பக்கத் தலைப்புப் படம் சேமிக்கப்பட்டது!', 'Page hero banner photo saved and published!')
      );
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : t('சேமிப்பதில் பிழை ஏற்பட்டது.', 'Failed to save banner photo.')
      );
    } finally {
      setSavingBanner(false);
    }
  };

  const handleRestoreBanners = async () => {
    setRestoring(true);
    try {
      await restoreDefaultBanners();
      notify(
        'success',
        t('பக்கத் தலைப்புப் படங்கள் மீட்டெடுக்கப்பட்டன.', 'Original page hero banners restored!')
      );
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Failed to restore page banners.'
      );
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-8">
      <CmsSectionCard
        title={t('அனைத்துப் பக்கங்களின் தலைப்புப் படங்கள்', 'Subpage Hero Banner Photographs (All 7 Pages)')}
        description={t(
          'ஒவ்வொரு பக்கத்தின் மேலேயும் தோன்றும் பின்னணிப் புகைப்படத்தை மட்டும் இங்கே மாற்றலாம்.',
          'Replace the background hero photograph displayed at the top of each subpage.'
        )}
        action={
          <button
            type="button"
            disabled={restoring}
            onClick={handleRestoreBanners}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 disabled:opacity-60 transition-all duration-200 cursor-pointer"
          >
            {restoring ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RotateCcw className="w-3.5 h-3.5" />
            )}
            <span>{t('இயல்புநிலைகளை மீட்டெடு', 'Restore Default Banners')}</span>
          </button>
        }
      >
        {editingBanner && (
          <form
            onSubmit={handleSaveBanner}
            className="p-4 sm:p-5 rounded-xl border border-[#1739a6] dark:border-sky-500 bg-[#f4f9fe] dark:bg-slate-950 space-y-4"
          >
            <div className="space-y-1">
              <h3 className="font-serif text-base font-bold text-[#0b2a6f] dark:text-sky-100">
                {t('பக்கப் படத்தை மாற்று:', 'Change Banner Photo:')}{' '}
                {t(PAGE_LABELS[editingBanner.id].ta, PAGE_LABELS[editingBanner.id].en)}
              </h3>
              <p className="font-sans text-xs text-stone-600 dark:text-slate-400">
                {pick(editingBanner.title)}
              </p>
            </div>

            <ImagePickerField
              label={t('பக்கத் தலைப்புப் படம்', 'Banner Background Photograph')}
              value={editingBanner.imageSrc}
              media={editingBanner.media}
              uploadFolder="banners"
              onChange={(imageSrc) =>
                setEditingBanner((prev) => (prev ? { ...prev, imageSrc } : null))
              }
              onMediaChange={(media) =>
                setEditingBanner((prev) => (prev ? { ...prev, media } : null))
              }
              previewAspect="aspect-[16/9]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="rounded-lg px-4 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {t('ரத்து', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={savingBanner}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-5 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
              >
                {savingBanner ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{t('படத்தைச் சேமி', 'Save Photo')}</span>
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PAGE_BANNER_KEYS.map((key) => {
            const banner = pageBanners[key];
            const pageLabel = PAGE_LABELS[key];
            return (
              <div
                key={key}
                className="rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
                  <SafeImage
                    src={banner.imageSrc}
                    alt={pick(banner.title)}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#030e2c]/90 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-2.5 left-3 right-3 font-sans text-[11px] font-bold text-white drop-shadow-xs truncate">
                    {t(pageLabel.ta, pageLabel.en)}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h4 className="font-serif font-bold text-sm text-[#0b2a6f] dark:text-sky-100 line-clamp-1">
                      {pick(banner.title)}
                    </h4>
                    <p className="font-sans text-xs text-stone-600 dark:text-slate-400 line-clamp-2">
                      {pick(banner.description)}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#e1eefa] dark:border-slate-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setEditingBanner(banner)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{t('படத்தை மாற்று', 'Change Photo')}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CmsSectionCard>
    </div>
  );
}
