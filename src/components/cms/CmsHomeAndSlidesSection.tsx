import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  Database,
  FileText,
  Image as ImageIcon,
  Images,
  Loader2,
  PanelTop,
  Plus,
  RotateCcw,
  Save,
  Users,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { CAMPUS_SLIDES, PAGE_BANNER_KEYS } from '../../data/schoolInfo';
import { MediaAssetMeta, SiteSettings, SlidePhoto } from '../../types/school';
import { normalizeLocalized } from '../../utils/imageUpload';
import { SafeImage } from '../common/SafeImage';
import {
  BilingualField,
  CmsSectionCard,
  ConfirmDeleteDialog,
  ImagePickerField,
} from './CmsUiPrimitives';

export type CmsTabId =
  | 'overview'
  | 'home'
  | 'statistics'
  | 'banners'
  | 'sections'
  | 'slideshow'
  | 'notices'
  | 'gallery'
  | 'staff'
  | 'about'
  | 'students-clubs'
  | 'contact-access';

interface StatusNotify {
  (type: 'success' | 'error', message: string): void;
}

export function CmsOverviewPanel({
  onSelectTab,
  notify,
}: {
  onSelectTab: (tab: CmsTabId) => void;
  notify: StatusNotify;
}) {
  const { t } = useSitePreferences();
  const {
    settings,
    notices,
    albums,
    teachingStaff,
    clubs,
    slides,
    historyMilestones,
    cmsInitialized,
    seedDatabaseWithDefaults,
    user,
  } = useSchoolContent();
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedDatabaseWithDefaults();
      notify(
        'success',
        t(
          'தற்போதைய இணையதளத் தகவல்கள் அனைத்தும் CMS தளத்திற்கு வெற்றிகரமாக மாற்றப்பட்டன.',
          'All existing website content has been imported and saved to your CMS database.'
        )
      );
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : t('தரவுகளைச் சேமிக்க முடியவில்லை.', 'Import failed.')
      );
    } finally {
      setSeeding(false);
    }
  };

  const quickCards = [
    {
      tab: 'notices' as CmsTabId,
      label: t('அறிவித்தல்கள்', 'Notices & Circulars'),
      count: notices.length,
      icon: Bell,
      actionText: t('புதிய அறிவித்தல் சேர்க்க', 'Manage Notices'),
    },
    {
      tab: 'gallery' as CmsTabId,
      label: t('புகைப்பட அல்பங்கள்', 'Photo Albums'),
      count: albums.length,
      icon: Images,
      actionText: t('படங்களைப் பதிவேற்ற', 'Manage Gallery'),
    },
    {
      tab: 'slideshow' as CmsTabId,
      label: t('முகப்பு படக் காட்சி', 'Homepage Slideshow'),
      count: slides.length,
      icon: ImageIcon,
      actionText: t('படங்களை மாற்ற', 'Edit Slideshow'),
    },
    {
      tab: 'staff' as CmsTabId,
      label: t('ஆசிரியர் குழாம்', 'Teaching Faculty'),
      count: teachingStaff.length,
      icon: Users,
      actionText: t('ஆசிரியர்களை நிர்வகிக்க', 'Manage Staff'),
    },
    {
      tab: 'students-clubs' as CmsTabId,
      label: t('கழகங்கள் & மன்றங்கள்', 'Clubs & Societies'),
      count: clubs.length,
      icon: BookOpen,
      actionText: t('மன்றங்களைத் திருத்த', 'Manage Clubs'),
    },
    {
      tab: 'about' as CmsTabId,
      label: t('வரலாற்று மைல்கற்கள்', 'Historical Milestones'),
      count: historyMilestones.length,
      icon: Database,
      actionText: t('மைல்கற்களைத் திருத்த', 'Edit Milestones'),
    },
    {
      tab: 'statistics' as CmsTabId,
      label: t('புள்ளிவிவரம் & பரீட்சைப் பெறுபேறு', 'Statistics & Exam Results'),
      count:
        settings.impactCards.length +
        settings.alPassRates.length +
        settings.olPassRates.length +
        settings.qualityIndicators.length,
      icon: BarChart3,
      actionText: t('புள்ளிவிவரங்களைத் திருத்த', 'Edit Stats & Results'),
    },
    {
      tab: 'banners' as CmsTabId,
      label: t('பக்கத் தலைப்புப் படங்கள்', 'Page Banner Photos'),
      count: PAGE_BANNER_KEYS.length,
      icon: PanelTop,
      actionText: t('பக்கப் படங்களை மாற்ற', 'Change Banner Photos'),
    },
    {
      tab: 'sections' as CmsTabId,
      label: t('மாணவர் ஒழுக்க விதிகள்', 'Student Code of Conduct'),
      count: settings.studentConductRules.length,
      icon: FileText,
      actionText: t('விதிகளைத் திருத்த', 'Edit Conduct Rules'),
    },
  ];

  return (
    <div className="space-y-6">
      {!cmsInitialized && (
        <div className="rounded-2xl bg-[#eaf4fd] dark:bg-sky-950/50 border border-[#1739a6] dark:border-sky-500 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#0b2a6f] dark:text-sky-100">
              {t(
                'முதல் முறை அமைப்பு: தற்போதைய இணையதளத் தகவல்களைச் சேமிக்கவும்',
                'First-Time Setup: Save Current Website Content to CMS'
              )}
            </h3>
            <p className="font-sans text-xs sm:text-sm text-stone-700 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t(
                'எல்லா அறிவித்தல்கள், ஆசிரியர் விபரங்கள் மற்றும் புகைப்படங்களையும் இங்கே திருத்தவும் நீக்கவும் கீழேயுள்ள பொத்தானை அழுத்தவும்.',
                'Click this one-time button to load every current notice, album, teacher, club, and school setting into your editable cloud database.'
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-5 py-3 font-sans text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200"
          >
            {seeding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span>
              {seeding
                ? t('சேமிக்கிறது...', 'Importing...')
                : t('தகவல்களைத் தயார் செய்', 'Initialize CMS Content')}
            </span>
          </button>
        </div>
      )}

      <CmsSectionCard
        title={t('ஆசிரியர் உள்ளடக்க நிர்வாகத்திற்கு நல்வரவு', 'Welcome to the School Content Manager')}
        description={t(
          `${user?.displayName || user?.email || 'Teacher'} — எந்தவொரு தொழில்நுட்ப அறிவும் இன்றி இணையதளத்தின் எல்லாப் பகுதிகளையும் இங்கே எளிதாக மாற்றலாம்.`,
          `Signed in as ${user?.displayName || user?.email || 'Teacher'} — update photos, statistics, notices, albums, staff, and student guidelines cleanly.`
        )}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.tab}
                type="button"
                onClick={() => onSelectTab(card.tab)}
                className="group text-left rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 hover:border-[#1739a6] dark:hover:border-sky-400 hover:-translate-y-0.5 hover:shadow-md p-5 space-y-3 cursor-pointer transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#eaf4fd] dark:bg-slate-900 text-[#1739a6] dark:text-sky-400 border border-[#cfe3f6] dark:border-slate-800">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100 tabular-nums">
                    {card.count}
                  </span>
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-[#0b2a6f] dark:text-sky-100">
                    {card.label}
                  </h3>
                  <p className="font-sans text-xs font-semibold text-[#1f6fc0] dark:text-sky-400 mt-1 group-hover:underline">
                    {card.actionText} →
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </CmsSectionCard>
    </div>
  );
}

export function CmsHomeHeroPanel({ notify }: { notify: StatusNotify }) {
  const { t } = useSitePreferences();
  const {
    settings,
    homePrincipalPhoto,
    homePrincipalPhotoMedia,
    saveSiteSettings,
    saveHomePrincipalPhoto,
  } = useSchoolContent();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [homePhoto, setHomePhoto] = useState<string>(homePrincipalPhoto);
  const [homePhotoMedia, setHomePhotoMedia] = useState<MediaAssetMeta | undefined>(
    homePrincipalPhotoMedia
  );
  const [savingHero, setSavingHero] = useState(false);
  const [savingPrincipal, setSavingPrincipal] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    setHomePhoto(homePrincipalPhoto);
    setHomePhotoMedia(homePrincipalPhotoMedia);
  }, [homePrincipalPhoto, homePrincipalPhotoMedia]);

  const handleHeroSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingHero(true);
    try {
      await saveSiteSettings(draft, ['main']);
      notify(
        'success',
        t('முகப்புப் பின்னணிப் படம் சேமிக்கப்பட்டது.', 'Homepage hero photograph saved and published!')
      );
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : t('சேமிப்பதில் பிழை ஏற்பட்டது.', 'Failed to save hero photograph.')
      );
    } finally {
      setSavingHero(false);
    }
  };

  const handlePrincipalCardSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingPrincipal(true);
    try {
      await saveSiteSettings(draft, ['principal']);
      await saveHomePrincipalPhoto(homePhoto, homePhotoMedia);
      notify(
        'success',
        t(
          'முகப்புப் பக்க அதிபர் படம் மற்றும் விபரங்கள் சேமிக்கப்பட்டன.',
          'Homepage Principal headshot and profile details saved and published!'
        )
      );
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? err.message
          : t('சேமிப்பதில் பிழை ஏற்பட்டது.', 'Failed to save Principal headshot card.')
      );
    } finally {
      setSavingPrincipal(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleHeroSubmit}>
        <CmsSectionCard
          title={t('முகப்புப் பின்னணிப் படம்', 'Homepage Hero Photograph')}
          description={t(
            'முகப்புப் பக்கத்தின் மேல் பகுதியில் தோன்றும் பிரதான பின்னணிப் புகைப்படத்தை இங்கே மாற்றலாம்.',
            'Replace the main campus background photograph displayed on the homepage hero banner.'
          )}
          action={
            <button
              type="submit"
              disabled={savingHero}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold cursor-pointer transition-all duration-200"
            >
              {savingHero ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savingHero ? t('சேமிக்கிறது...', 'Saving...') : t('படத்தைச் சேமி', 'Save & Publish')}</span>
            </button>
          }
        >
          <div className="max-w-2xl">
            <ImagePickerField
              label={t('முகப்புப் பின்னணிப் படம் (Hero Picture)', 'Homepage Hero Background Picture')}
              value={draft.heroImage}
              media={draft.heroImageMedia}
              uploadFolder="hero"
              onChange={(url) => setDraft((prev) => ({ ...prev, heroImage: url }))}
              onMediaChange={(heroImageMedia) => setDraft((prev) => ({ ...prev, heroImageMedia }))}
            />
          </div>
        </CmsSectionCard>
      </form>

      <form onSubmit={handlePrincipalCardSubmit}>
        <CmsSectionCard
          title={t('முகப்புப் பக்க அதிபர் விபர அட்டை', 'Homepage Principal Headshot Card')}
          description={t(
            'முகப்புப் பக்கத்தின் நீலப் பெட்டியில் இடதுபுறமாகத் தோன்றும் அதிபரின் புகைப்படம் (நிர்வாகப் பக்கப் படத்திலிருந்து தனித்தது) மற்றும் வலதுபுறத்தில் தோன்றும் பெயர், பதவிப் பெயர், கல்வித் தகைமைகளை இங்கே மாற்றலாம்.',
            'Manage the Principal’s headshot (separate from the Administration page portrait) alongside his name, designation, and qualifications displayed in the Homepage blue box.'
          )}
          action={
            <button
              type="submit"
              disabled={savingPrincipal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold cursor-pointer transition-all duration-200"
            >
              {savingPrincipal ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savingPrincipal ? t('சேமிக்கிறது...', 'Saving...') : t('விபரங்களைச் சேமி', 'Save & Publish')}</span>
            </button>
          }
        >
          <div className="space-y-5 max-w-3xl">
            <div className="max-w-sm">
              <ImagePickerField
                label={t(
                  'முகப்புப் பக்க அதிபர் படம் (நிர்வாகப் பக்கத்திலிருந்து தனித்தது)',
                  'Homepage Principal Headshot (Separate from Administration Page)'
                )}
                value={homePhoto}
                media={homePhotoMedia}
                uploadFolder="principal"
                previewAspect="aspect-square"
                onChange={setHomePhoto}
                onMediaChange={setHomePhotoMedia}
              />
            </div>

            <BilingualField
              labelTa="அதிபரின் பெயர்"
              labelEn="Principal Name"
              valueTa={draft.principalName.ta}
              valueEn={draft.principalName.en}
              onChangeTa={(ta) =>
                setDraft((prev) => ({ ...prev, principalName: { ...prev.principalName, ta } }))
              }
              onChangeEn={(en) =>
                setDraft((prev) => ({ ...prev, principalName: { ...prev.principalName, en } }))
              }
            />

            <BilingualField
              labelTa="பதவிப் பெயர் (Designation)"
              labelEn="Designation / Title"
              valueTa={draft.principalRole.ta}
              valueEn={draft.principalRole.en}
              onChangeTa={(ta) =>
                setDraft((prev) => ({ ...prev, principalRole: { ...prev.principalRole, ta } }))
              }
              onChangeEn={(en) =>
                setDraft((prev) => ({ ...prev, principalRole: { ...prev.principalRole, en } }))
              }
            />

            <div className="space-y-1">
              <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                {t('கல்வித் தகைமைகள் (Qualifications)', 'Qualifications')}
              </label>
              <input
                type="text"
                value={draft.principalQualifications}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, principalQualifications: e.target.value }))
                }
                placeholder="M.Ed., M.A., M.Sc., SLPS-I"
                className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 text-[#1b2840] dark:text-slate-100 hover:border-[#5aa9e6] dark:hover:border-sky-500 focus:outline-none focus:border-[#1739a6] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1739a6]/15 dark:focus:ring-sky-400/20 transition-all duration-200"
              />
            </div>
          </div>
        </CmsSectionCard>
      </form>
    </div>
  );
}

export function CmsSlideshowPanel({ notify }: { notify: StatusNotify }) {
  const { t, pick } = useSitePreferences();
  const { slides, upsertSlide, deleteSlide, restoreDefaultPhotos } = useSchoolContent();
  const [newSrc, setNewSrc] = useState(CAMPUS_SLIDES[0]?.src || '');
  const [newMedia, setNewMedia] = useState<MediaAssetMeta | undefined>(undefined);
  const [newAltTa, setNewAltTa] = useState('');
  const [newAltEn, setNewAltEn] = useState('');
  const [adding, setAdding] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SlidePhoto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [editingSlide, setEditingSlide] = useState<SlidePhoto | null>(null);

  const handleRestoreDefaults = async () => {
    setRestoring(true);
    try {
      await restoreDefaultPhotos();
      notify('success', t('பழைய வளாகப் படங்கள் அனைத்தும் மீட்டெடுக்கப்பட்டன.', 'Original school slides and photo albums restored!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to restore original photos.');
    } finally {
      setRestoring(false);
    }
  };

  const handleAddSlide = async (e: FormEvent) => {
    e.preventDefault();
    if (!newSrc) return;
    setAdding(true);
    try {
      await upsertSlide({
        src: newSrc,
        media: newMedia,
        alt: normalizeLocalized(newAltTa || 'வளாகப் புகைப்படம்', newAltEn || 'Campus Photo'),
        caption: normalizeLocalized(newAltTa || 'வளாகப் புகைப்படம்', newAltEn || 'Campus Photo'),
        tag: { ta: 'வளாகம்', en: 'Campus' },
        order: slides.length,
      });
      setNewAltTa('');
      setNewAltEn('');
      setNewMedia(undefined);
      notify('success', t('புதிய படம் காட்சிக்குச் சேர்க்கப்பட்டது.', 'New slideshow photo added!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to add slide.');
    } finally {
      setAdding(false);
    }
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSlide) return;
    try {
      await upsertSlide(editingSlide);
      setEditingSlide(null);
      notify('success', t('படம் புதுப்பிக்கப்பட்டது.', 'Slideshow photo updated!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update slide.');
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const a = slides[idx];
    const b = slides[targetIdx];
    try {
      await upsertSlide({ ...a, order: targetIdx });
      await upsertSlide({ ...b, order: idx });
      notify('success', t('பட வரிசை மாற்றப்பட்டது.', 'Slide order updated.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to reorder slides.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSlide(deleteTarget.id);
      setDeleteTarget(null);
      notify('success', t('படம் நீக்கப்பட்டது.', 'Slideshow photo deleted.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete slide.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title={t('முகப்புப் படக்காட்சியில் புதிய படம் சேர்க்க', 'Add Photo to Homepage Slideshow')}
        description={t(
          'முகப்புப் பக்கத்தில் சுழலும் படங்களில் புதிய படத்தைச் சேர்க்கவும்.',
          'Upload a photo from your computer/phone or pick one to appear in the homepage slideshow.'
        )}
      >
        <form onSubmit={handleAddSlide} className="space-y-4">
          <ImagePickerField
            label={t('புதிய காட்சிப் படம்', 'Slideshow Image')}
            value={newSrc}
            media={newMedia}
            uploadFolder="slides"
            onChange={setNewSrc}
            onMediaChange={setNewMedia}
          />
          <BilingualField
            labelTa="பட விளக்கம் (Accessibility / தேடலுக்காக)"
            labelEn="Short Image Description (for accessibility)"
            valueTa={newAltTa}
            valueEn={newAltEn}
            onChangeTa={setNewAltTa}
            onChangeEn={setNewAltEn}
            placeholderTa="எ.கா. பிரதான மண்டபம்"
            placeholderEn="e.g. College Main Hall"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={adding || !newSrc}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{t('படக்காட்சியில் சேர்க்க', 'Add to Slideshow')}</span>
            </button>
          </div>
        </form>
      </CmsSectionCard>

      {editingSlide && (
        <CmsSectionCard title={t('படத்தைத் திருத்து', 'Replace / Edit Slide Photo')}>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <ImagePickerField
              label={t('படம்', 'Photo')}
              value={editingSlide.src}
              media={editingSlide.media}
              uploadFolder="slides"
              onChange={(src) => setEditingSlide((prev) => (prev ? { ...prev, src } : null))}
              onMediaChange={(media) =>
                setEditingSlide((prev) => (prev ? { ...prev, media } : null))
              }
            />
            <BilingualField
              labelTa="பட விளக்கம்"
              labelEn="Image Description"
              valueTa={editingSlide.alt.ta}
              valueEn={editingSlide.alt.en}
              onChangeTa={(ta) =>
                setEditingSlide({ ...editingSlide, alt: { ...editingSlide.alt, ta } })
              }
              onChangeEn={(en) =>
                setEditingSlide({ ...editingSlide, alt: { ...editingSlide.alt, en } })
              }
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
                className="rounded-lg px-4 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-[#f4f9fe] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                {t('ரத்து', 'Cancel')}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t('சேமி', 'Save Changes')}</span>
              </button>
            </div>
          </form>
        </CmsSectionCard>
      )}

      <CmsSectionCard
        title={`${t('தற்போதைய காட்சிப் படங்கள்', 'Current Slideshow Photos')} (${slides.length})`}
        action={
          <button
            type="button"
            disabled={restoring}
            onClick={handleRestoreDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 disabled:opacity-60 transition-all duration-200 cursor-pointer"
          >
            {restoring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
            <span>{t('பழைய படங்களை மீட்டெடு', 'Restore Original Photos')}</span>
          </button>
        }
      >
        {slides.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="font-sans text-sm text-stone-500 dark:text-slate-400">
              {t('படங்கள் எதுவும் இல்லை. மேலே புதிய படத்தைச் சேர்க்கவும் அல்லது பழைய படங்களை மீட்டெடுக்கவும்.', 'No slideshow photos yet. Add one above or restore the original campus photos.')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className="rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
                  <SafeImage src={slide.src} alt={pick(slide.alt)} className="w-full h-full object-cover" />
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <p className="font-sans text-xs text-stone-600 dark:text-slate-300 line-clamp-2">
                    #{idx + 1} · {pick(slide.alt)}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e1eefa] dark:border-slate-800">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Move earlier"
                        className="p-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === slides.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Move later"
                        className="p-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingSlide(slide)}
                        className="rounded-lg px-2.5 py-1 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        {t('மாற்று', 'Edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(slide)}
                        className="rounded-lg px-2.5 py-1 border border-red-200 dark:border-red-900/60 font-sans text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                      >
                        {t('நீக்கு', 'Delete')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CmsSectionCard>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteTarget)}
        title={t('காட்சிப் படத்தை நீக்கவும்', 'Delete Slideshow Photo')}
        itemName={deleteTarget ? pick(deleteTarget.alt) : ''}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
