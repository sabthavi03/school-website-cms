import {
  ArrowLeft,
  Calendar,
  Edit3,
  FolderOpen,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { CAMPUS_SLIDES } from '../../data/schoolInfo';
import { GalleryAlbum, MediaAssetMeta, NoticeItem, PhotoItem } from '../../types/school';
import { uploadImageToCloudinary } from '../../utils/cloudinary';
import { makeSlug, normalizeLocalized } from '../../utils/imageUpload';
import { SafeImage } from '../common/SafeImage';
import {
  BilingualField,
  CmsSectionCard,
  ConfirmDeleteDialog,
  ImagePickerField,
} from './CmsUiPrimitives';

interface StatusNotify {
  (type: 'success' | 'error', message: string): void;
}

export function CmsNoticesPanel({ notify }: { notify: StatusNotify }) {
  const { pick, t } = useSitePreferences();
  const { notices, upsertNotice, deleteNotice } = useSchoolContent();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<{
    docId?: string;
    slug: string;
    titleTa: string;
    titleEn: string;
    dateTa: string;
    dateEn: string;
    excerptTa: string;
    excerptEn: string;
    bodyTa: string;
    bodyEn: string;
    isQuote: boolean;
    order: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<NoticeItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openNewNotice = () => {
    const todayEn = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });
    setEditing({
      slug: '',
      titleTa: '',
      titleEn: '',
      dateTa: todayEn,
      dateEn: todayEn,
      excerptTa: '',
      excerptEn: '',
      bodyTa: '',
      bodyEn: '',
      isQuote: false,
      order: 0,
    });
  };

  const openEditNotice = (n: NoticeItem) => {
    setEditing({
      docId: n.docId || String(n.id),
      slug: n.slug,
      titleTa: n.title.ta,
      titleEn: n.title.en,
      dateTa: n.dateLabel.ta,
      dateEn: n.dateLabel.en,
      excerptTa: n.excerpt.ta,
      excerptEn: n.excerpt.en,
      bodyTa: n.paragraphs.map((p) => p.ta).join('\n\n'),
      bodyEn: n.paragraphs.map((p) => p.en).join('\n\n'),
      isQuote: Boolean(n.isQuote),
      order: n.order ?? 0,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.titleTa.trim() && !editing.titleEn.trim()) {
      notify('error', t('அறிவித்தல் தலைப்பை உள்ளிடவும்.', 'Please enter a notice title.'));
      return;
    }
    setSaving(true);
    try {
      const taParas = editing.bodyTa
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
      const enParas = editing.bodyEn
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean);
      const maxLen = Math.max(taParas.length, enParas.length, 1);
      const excerptObj = normalizeLocalized(
        editing.excerptTa || taParas[0] || editing.titleTa,
        editing.excerptEn || enParas[0] || editing.titleEn
      );
      const paragraphs = Array.from({ length: maxLen }, (_, idx) =>
        normalizeLocalized(taParas[idx] || excerptObj.ta, enParas[idx] || excerptObj.en)
      );

      await upsertNotice({
        docId: editing.docId,
        slug: editing.slug || makeSlug(editing.titleEn || editing.titleTa, 'notice'),
        title: normalizeLocalized(editing.titleTa, editing.titleEn),
        dateLabel: normalizeLocalized(editing.dateTa || 'Today', editing.dateEn || 'Today'),
        excerpt: excerptObj,
        paragraphs,
        isQuote: editing.isQuote,
        order: editing.docId ? editing.order : -Date.now(),
      });
      setEditing(null);
      notify('success', t('அறிவித்தல் வெளியிடப்பட்டது!', 'Notice saved and published live!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save notice.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteNotice(deleteTarget.docId || String(deleteTarget.id));
      setDeleteTarget(null);
      notify('success', t('அறிவித்தல் நீக்கப்பட்டது.', 'Notice deleted.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete notice.');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = notices.filter((n) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${n.title.ta} ${n.title.en} ${n.excerpt.ta} ${n.excerpt.en}`
      .toLowerCase()
      .includes(q);
  });

  if (editing) {
    return (
      <CmsSectionCard
        title={editing.docId ? t('அறிவித்தலைத் திருத்து', 'Edit Notice') : t('புதிய அறிவித்தல் வெளியிடுக', 'Create New Notice')}
        description={t(
          'தமிழ் அல்லது ஆங்கிலம் இரண்டிலும் அல்லது ஒன்றில் மட்டும் எழுதினால் தானாகப் பொருத்தப்படும்.',
          'Write in Tamil, English, or both — leave either side blank and the other text fills in automatically.'
        )}
        action={
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('பின்செல்', 'Back to Notices')}</span>
          </button>
        }
      >
        <form onSubmit={handleSave} className="space-y-5">
          <BilingualField
            required
            labelTa="அறிவித்தல் தலைப்பு"
            labelEn="Notice Title"
            valueTa={editing.titleTa}
            valueEn={editing.titleEn}
            onChangeTa={(titleTa) => setEditing({ ...editing, titleTa })}
            onChangeEn={(titleEn) => setEditing({ ...editing, titleEn })}
            placeholderTa="எ.கா. பாடசாலை விடுமுறை அறிவித்தல்"
            placeholderEn="e.g. Term End Schedule & Holiday Notice"
          />

          <BilingualField
            labelTa="திகதி"
            labelEn="Published Date"
            valueTa={editing.dateTa}
            valueEn={editing.dateEn}
            onChangeTa={(dateTa) => setEditing({ ...editing, dateTa })}
            onChangeEn={(dateEn) => setEditing({ ...editing, dateEn })}
            placeholderTa="நவம்பர் 17, 2026"
            placeholderEn="November 17, 2026"
          />

          <BilingualField
            labelTa="சுருக்கக் குறிப்பு (முகப்புப் பக்கத்தில் தோன்றும்)"
            labelEn="Short Summary (shown on Notice List & Home)"
            valueTa={editing.excerptTa}
            valueEn={editing.excerptEn}
            onChangeTa={(excerptTa) => setEditing({ ...editing, excerptTa })}
            onChangeEn={(excerptEn) => setEditing({ ...editing, excerptEn })}
            multiline
            rows={2}
          />

          <BilingualField
            labelTa="முழு அறிவித்தல் விபரம்"
            labelEn="Full Announcement Details"
            valueTa={editing.bodyTa}
            valueEn={editing.bodyEn}
            onChangeTa={(bodyTa) => setEditing({ ...editing, bodyTa })}
            onChangeEn={(bodyEn) => setEditing({ ...editing, bodyEn })}
            multiline
            rows={5}
            hint={t('பந்திகளைப் பிரிக்க ஒரு வரி இடைவெளி விடவும்', 'Separate paragraphs with a blank line')}
          />

          <label className="flex items-center gap-2.5 font-sans text-xs sm:text-sm text-[#0b2a6f] dark:text-sky-200 cursor-pointer">
            <input
              type="checkbox"
              checked={editing.isQuote}
              onChange={(e) => setEditing({ ...editing, isQuote: e.target.checked })}
              className="w-4 h-4 accent-[#1739a6]"
            />
            <span>
              {t(
                'முக்கிய அறிவித்தலாகப் பெட்டி வடிவில் காட்டவும்',
                'Highlight announcement inside a special callout box'
              )}
            </span>
          </label>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#cfe3f6] dark:border-slate-800">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg px-4 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-[#f4f9fe] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              {t('ரத்து', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? t('வெளியிடுகிறது...', 'Publishing...') : t('அறிவித்தலை வெளியிடு', 'Publish Notice')}</span>
            </button>
          </div>
        </form>
      </CmsSectionCard>
    );
  }

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title={`${t('அறிவிப்புப் பலகை மேலாண்மை', 'Notices & Circulars')} (${notices.length})`}
        description={t(
          'புதிய அறிவித்தல்களைச் சேர்க்கவும், திருத்தவும் அல்லது நீக்கவும்.',
          'Create announcements that appear immediately on the Home page and Notice Board.'
        )}
        action={
          <button
            type="button"
            onClick={openNewNotice}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('புதிய அறிவித்தல் சேர்க்க', 'Create New Notice')}</span>
          </button>
        }
      >
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#1f6fc0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('அறிவித்தலைத் தேடு...', 'Search notices...')}
            className="w-full pl-9 pr-4 py-2 rounded-full text-xs font-sans bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 hover:border-[#5aa9e6] dark:hover:border-sky-500 focus:outline-none focus:border-[#1739a6] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-[#cfe3f6] dark:border-slate-800 space-y-3">
            <p className="font-sans text-sm text-stone-500 dark:text-slate-400">
              {t('அறிவித்தல்கள் எதுவும் காணப்படவில்லை.', 'No notices found.')}
            </p>
            <button
              type="button"
              onClick={openNewNotice}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('முதல் அறிவித்தலைச் சேர்க்க', 'Create First Notice')}</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden divide-y divide-[#cfe3f6] dark:divide-slate-800 border border-[#cfe3f6] dark:border-slate-800">
            {filtered.map((notice) => (
              <div
                key={notice.docId || notice.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#f8fbff] dark:hover:bg-slate-950/60 transition-colors"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2 font-sans text-xs text-[#1f6fc0] dark:text-sky-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{pick(notice.dateLabel)}</span>
                  </div>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#0b2a6f] dark:text-sky-100">
                    {pick(notice.title)}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-300 line-clamp-2">
                    {pick(notice.excerpt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditNotice(notice)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t('திருத்து', 'Edit')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(notice)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-red-200 dark:border-red-900/60 font-sans text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t('நீக்கு', 'Delete')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CmsSectionCard>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteTarget)}
        title={t('அறிவித்தலை நீக்கவும்', 'Delete Notice')}
        itemName={deleteTarget ? pick(deleteTarget.title) : ''}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export function CmsGalleryPanel({ notify }: { notify: StatusNotify }) {
  const { pick, t } = useSitePreferences();
  const {
    albums,
    upsertAlbum,
    deleteAlbum,
    addAlbumPhoto,
    updateAlbumPhoto,
    deleteAlbumPhoto,
    restoreDefaultPhotos,
  } = useSchoolContent();
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [editingAlbum, setEditingAlbum] = useState<{
    docId?: string;
    slug?: string;
    titleTa: string;
    titleEn: string;
    dateTa: string;
    dateEn: string;
    coverSrc: string;
    coverMedia?: MediaAssetMeta;
    order: number;
  } | null>(null);
  const [editingPhoto, setEditingPhoto] = useState<(PhotoItem & { albumId: string }) | null>(null);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [savingAlbum, setSavingAlbum] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(
    null
  );
  const [restoring, setRestoring] = useState(false);
  const [deleteAlbumTarget, setDeleteAlbumTarget] = useState<GalleryAlbum | null>(null);
  const [deletePhotoTarget, setDeletePhotoTarget] = useState<PhotoItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const multiPhotoInputRef = useRef<HTMLInputElement>(null);

  const handleRestoreDefaults = async () => {
    setRestoring(true);
    try {
      await restoreDefaultPhotos();
      notify(
        'success',
        t(
          'பழைய புகைப்பட அல்பங்களும் படங்களும் மீட்டெடுக்கப்பட்டன!',
          'Original photo albums and pictures restored to CMS!'
        )
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to restore original albums.');
    } finally {
      setRestoring(false);
    }
  };

  const selectedAlbum = albums.find((a) => (a.docId || String(a.id)) === selectedAlbumId) || null;

  const openNewAlbum = () => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    });
    setEditingAlbum({
      titleTa: '',
      titleEn: '',
      dateTa: today,
      dateEn: today,
      coverSrc: CAMPUS_SLIDES[0]?.src || '',
      order: -Date.now(),
    });
  };

  const handleSaveAlbum = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingAlbum) return;
    if (!editingAlbum.titleTa.trim() && !editingAlbum.titleEn.trim()) {
      notify('error', t('அல்பத்தின் பெயரை உள்ளிடவும்.', 'Please enter an album title.'));
      return;
    }
    setSavingAlbum(true);
    try {
      const savedId = await upsertAlbum({
        docId: editingAlbum.docId,
        slug: editingAlbum.slug || makeSlug(editingAlbum.titleEn || editingAlbum.titleTa, 'album'),
        title: normalizeLocalized(editingAlbum.titleTa, editingAlbum.titleEn),
        dateLabel: normalizeLocalized(editingAlbum.dateTa || 'Today', editingAlbum.dateEn || 'Today'),
        coverSrc: editingAlbum.coverSrc,
        coverMedia: editingAlbum.coverMedia,
        order: editingAlbum.order,
      });
      setEditingAlbum(null);
      setSelectedAlbumId(savedId);
      notify(
        'success',
        t(
          'அல்பம் சேமிக்கப்பட்டது! இப்போது நிகழ்வுப் படங்களைப் பதிவேற்றலாம்.',
          'Album saved! You can now upload photos directly into it.'
        )
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save album.');
    } finally {
      setSavingAlbum(false);
    }
  };

  const handleMultiFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!selectedAlbum || !e.target.files?.length) return;
    const files = Array.from(e.target.files);
    setUploadingPhotos(true);
    setUploadProgress({ current: 0, total: files.length });
    const albumDocId = selectedAlbum.docId || String(selectedAlbum.id);
    let count = 0;
    try {
      for (const file of files) {
        setUploadProgress({ current: count + 1, total: files.length });
        const uploaded = await uploadImageToCloudinary(file, {
          subFolder: `albums/${albumDocId}`,
          maxWidth: 1920,
          originalFilename: file.name,
        });
        await addAlbumPhoto(albumDocId, {
          src: uploaded.secureUrl,
          media: uploaded.meta,
          alt: {
            ta: `${selectedAlbum.title.ta} - ${selectedAlbum.photos.length + count + 1}`,
            en: `${selectedAlbum.title.en} - Photo ${selectedAlbum.photos.length + count + 1}`,
          },
          caption: selectedAlbum.title,
          order: selectedAlbum.photos.length + count,
        });
        count += 1;
      }
      notify(
        'success',
        t(`${count} படங்கள் அல்பத்தில் சேர்க்கப்பட்டன.`, `${count} photo(s) uploaded to Cloudinary and saved to the album!`)
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to upload photos.');
    } finally {
      setUploadingPhotos(false);
      setUploadProgress(null);
      e.target.value = '';
    }
  };

  const handleConfirmDeleteAlbum = async () => {
    if (!deleteAlbumTarget) return;
    setDeleting(true);
    try {
      const id = deleteAlbumTarget.docId || String(deleteAlbumTarget.id);
      await deleteAlbum(id);
      if (selectedAlbumId === id) setSelectedAlbumId(null);
      setDeleteAlbumTarget(null);
      notify('success', t('அல்பமும் அதன் படங்களும் நீக்கப்பட்டன.', 'Album and its photos deleted.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete album.');
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDeletePhoto = async () => {
    if (!deletePhotoTarget) return;
    setDeleting(true);
    try {
      await deleteAlbumPhoto(deletePhotoTarget.id);
      if (editingPhoto?.id === deletePhotoTarget.id) setEditingPhoto(null);
      setDeletePhotoTarget(null);
      notify('success', t('படம் நீக்கப்பட்டது.', 'Photo removed from album.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete photo.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSavePhotoCaption = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    setSavingPhoto(true);
    try {
      await updateAlbumPhoto({
        id: editingPhoto.id,
        albumId: editingPhoto.albumId,
        src: editingPhoto.src,
        media: editingPhoto.media,
        alt: normalizeLocalized(editingPhoto.alt.ta, editingPhoto.alt.en),
        caption: normalizeLocalized(editingPhoto.caption.ta, editingPhoto.caption.en),
        order: editingPhoto.order,
      });
      setEditingPhoto(null);
      notify('success', t('படத்தின் தலைப்பு புதுப்பிக்கப்பட்டது.', 'Photo caption & description saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update photo details.');
    } finally {
      setSavingPhoto(false);
    }
  };

  if (editingAlbum) {
    return (
      <CmsSectionCard
        title={editingAlbum.docId ? t('அல்பத்தைத் திருத்து', 'Edit Event Album') : t('புதிய புகைப்பட அல்பம் உருவாக்கு', 'Create New Photo Album')}
        action={
            <button
              type="button"
              onClick={() => setEditingAlbum(null)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('ரத்து', 'Cancel')}</span>
            </button>
          }
        >
          <form onSubmit={handleSaveAlbum} className="space-y-5">
            <BilingualField
              required
              labelTa="நிகழ்வு / அல்பத்தின் பெயர்"
              labelEn="Event / Album Title"
              valueTa={editingAlbum.titleTa}
              valueEn={editingAlbum.titleEn}
              onChangeTa={(titleTa) => setEditingAlbum({ ...editingAlbum, titleTa })}
              onChangeEn={(titleEn) => setEditingAlbum({ ...editingAlbum, titleEn })}
              placeholderTa="எ.கா. வருடாந்த பரிசளிப்பு விழா 2026"
              placeholderEn="e.g. Annual Prize Giving 2026"
            />
            <BilingualField
              labelTa="நிகழ்வுத் திகதி"
              labelEn="Event Date"
              valueTa={editingAlbum.dateTa}
              valueEn={editingAlbum.dateEn}
              onChangeTa={(dateTa) => setEditingAlbum({ ...editingAlbum, dateTa })}
              onChangeEn={(dateEn) => setEditingAlbum({ ...editingAlbum, dateEn })}
            />
            <ImagePickerField
              label={t('அல்பம் முகப்புப் படம் (Cover Photo)', 'Album Cover Photo')}
              value={editingAlbum.coverSrc}
              media={editingAlbum.coverMedia}
              uploadFolder="albums"
              onChange={(coverSrc) =>
                setEditingAlbum((prev) => (prev ? { ...prev, coverSrc } : null))
              }
              onMediaChange={(coverMedia) =>
                setEditingAlbum((prev) => (prev ? { ...prev, coverMedia } : null))
              }
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingAlbum(null)}
                className="rounded-lg px-4 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-[#f4f9fe] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                {t('ரத்து', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={savingAlbum}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
              >
                {savingAlbum ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{t('அல்பத்தைச் சேமி', 'Save Album')}</span>
              </button>
            </div>
          </form>
        </CmsSectionCard>
      );
    }

    if (selectedAlbum) {
      return (
        <div className="space-y-6">
          <CmsSectionCard
            title={pick(selectedAlbum.title)}
            description={`${pick(selectedAlbum.dateLabel)} · ${selectedAlbum.photos.length} ${t('படங்கள்', 'Photos')}`}
            action={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAlbumId(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t('அல்பங்களுக்குத் திரும்பு', 'All Albums')}</span>
                </button>

                <input
                  ref={multiPhotoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleMultiFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPhotos}
                  onClick={() => multiPhotoInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
                >
                  {uploadingPhotos ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {uploadingPhotos
                      ? uploadProgress
                        ? t(
                            `பதிவேற்றுகிறது (${uploadProgress.current}/${uploadProgress.total})...`,
                            `Uploading (${uploadProgress.current}/${uploadProgress.total})...`
                          )
                        : t('பதிவேற்றுகிறது...', 'Uploading photos...')
                      : t('பல படங்களைப் பதிவேற்றுக', 'Upload Photos (Select Multiple)')}
                  </span>
                </button>
              </div>
            }
          >
            {editingPhoto && (
              <form
                onSubmit={handleSavePhotoCaption}
                className="p-4 rounded-xl border border-[#1739a6] dark:border-sky-500 bg-[#f4f9fe] dark:bg-slate-950 space-y-4 mb-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-serif text-base font-bold text-[#0b2a6f] dark:text-sky-100">
                    {t('படம், அளவு & தலைப்பைத் திருத்து', 'Edit Photo, Crop Dimensions & Caption')}
                  </h3>
                </div>
                <ImagePickerField
                  label={t('படம் & பரிமாணங்கள்', 'Photo & Dimensions')}
                  value={editingPhoto.src}
                  media={editingPhoto.media}
                  uploadFolder={`albums/${editingPhoto.albumId}`}
                  onChange={(src) =>
                    setEditingPhoto((prev) => (prev ? { ...prev, src } : null))
                  }
                  onMediaChange={(media) =>
                    setEditingPhoto((prev) => (prev ? { ...prev, media } : null))
                  }
                  previewAspect="aspect-[4/3]"
                />
                <BilingualField
                  labelTa="பட விளக்க உரை (Caption)"
                  labelEn="Photo Caption"
                  valueTa={editingPhoto.caption.ta}
                  valueEn={editingPhoto.caption.en}
                  onChangeTa={(ta) =>
                    setEditingPhoto({ ...editingPhoto, caption: { ...editingPhoto.caption, ta } })
                  }
                  onChangeEn={(en) =>
                    setEditingPhoto({ ...editingPhoto, caption: { ...editingPhoto.caption, en } })
                  }
                />
                <BilingualField
                  labelTa="மாற்று விளக்க உரை (Alt Text)"
                  labelEn="Accessibility Alt Text"
                  valueTa={editingPhoto.alt.ta}
                  valueEn={editingPhoto.alt.en}
                  onChangeTa={(ta) =>
                    setEditingPhoto({ ...editingPhoto, alt: { ...editingPhoto.alt, ta } })
                  }
                  onChangeEn={(en) =>
                    setEditingPhoto({ ...editingPhoto, alt: { ...editingPhoto.alt, en } })
                  }
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPhoto(null)}
                    className="rounded-lg px-3.5 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {t('ரத்து', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={savingPhoto}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
                  >
                    {savingPhoto ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{t('தலைப்பைச் சேமி', 'Save Caption')}</span>
                  </button>
                </div>
              </form>
            )}

            {selectedAlbum.photos.length === 0 ? (
              <div className="py-12 text-center rounded-xl border border-dashed border-[#cfe3f6] dark:border-slate-800 space-y-3">
                <p className="font-sans text-sm text-stone-500 dark:text-slate-400">
                  {t(
                    'இந்த அல்பத்தில் இன்னும் படங்கள் இல்லை. மேலேயுள்ள பொத்தானை அழுத்திப் படங்களைத் தேர்ந்தெடுக்கவும்.',
                    'This album has no photos yet. Click “Upload Photos” above to add pictures from your device.'
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {selectedAlbum.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                      <SafeImage src={photo.src} alt={pick(photo.alt)} className="w-full h-full object-cover" />
                    </div>
                    {pick(photo.caption) && (
                      <p className="px-2.5 pt-2 font-sans text-[11px] text-stone-600 dark:text-slate-300 line-clamp-1">
                        {pick(photo.caption)}
                      </p>
                    )}
                    <div className="p-2.5 flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await upsertAlbum({
                              docId: selectedAlbum.docId || String(selectedAlbum.id),
                              slug: selectedAlbum.slug,
                              title: selectedAlbum.title,
                              dateLabel: selectedAlbum.dateLabel,
                              coverSrc: photo.src,
                              coverMedia: photo.media,
                              order: selectedAlbum.order ?? 0,
                            });
                            notify('success', t('முகப்புப் படம் மாற்றப்பட்டது.', 'Updated album cover image.'));
                          } catch (err) {
                            notify(
                              'error',
                              err instanceof Error ? err.message : 'Failed to update album cover.'
                            );
                          }
                        }}
                        className="rounded-md px-2 py-1 font-sans text-[11px] font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        {t('முகப்புப் படமாக்கு', 'Set Cover')}
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPhoto({
                              ...photo,
                              albumId: selectedAlbum.docId || String(selectedAlbum.id),
                            })
                          }
                          className="p-1.5 rounded-lg text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          aria-label={t('தலைப்பைத் திருத்து', 'Edit caption')}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletePhotoTarget(photo)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                          aria-label={t('படத்தை நீக்கு', 'Delete photo')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </CmsSectionCard>

        <ConfirmDeleteDialog
          isOpen={Boolean(deletePhotoTarget)}
          title={t('படத்தை நீக்கவும்', 'Delete Photo')}
          itemName={deletePhotoTarget ? pick(deletePhotoTarget.alt) : ''}
          busy={deleting}
          onCancel={() => setDeletePhotoTarget(null)}
          onConfirm={handleConfirmDeletePhoto}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title={`${t('புகைப்படத் தொகுப்பு & அல்பங்கள்', 'Photo Gallery & Event Albums')} (${albums.length})`}
        description={t(
          'புதிய நிகழ்வு அல்பங்களை உருவாக்கவும் அல்லது உள்ள அல்பங்களில் படங்களைச் சேர்க்கவும் / நீக்கவும்.',
          'Create event albums, manage cover photos, or open an album to upload/delete pictures.'
        )}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={restoring}
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 disabled:opacity-60 transition-all duration-200 cursor-pointer"
            >
              {restoring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
              <span>{t('பழைய அல்பங்களை மீட்டெடு', 'Restore Original Albums')}</span>
            </button>
            <button
              type="button"
              onClick={openNewAlbum}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('புதிய அல்பம் உருவாக்கு', 'Create New Album')}</span>
            </button>
          </div>
        }
      >
        {albums.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-[#cfe3f6] dark:border-slate-800 space-y-3">
            <p className="font-sans text-sm text-stone-500 dark:text-slate-400">
              {t(
                'புகைப்பட அல்பங்கள் எதுவும் இல்லை. பழைய அல்பங்களை மீட்டெடுக்கலாம் அல்லது புதிய அல்பத்தை உருவாக்கலாம்.',
                'No albums found yet. Click “Restore Original Albums” to load all existing event photos or create a new album.'
              )}
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {albums.map((album) => {
            const docId = album.docId || String(album.id);
            return (
              <div
                key={docId}
                className="rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 flex flex-col overflow-hidden"
              >
                <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
                  <SafeImage src={album.coverSrc} alt={pick(album.title)} className="w-full h-full object-cover" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-sans text-[11px] text-[#1f6fc0] dark:text-sky-400">
                      {pick(album.dateLabel)} · {album.photos.length} {t('படங்கள்', 'Photos')}
                    </p>
                    <h3 className="font-serif font-bold text-base text-[#0b2a6f] dark:text-sky-100 mt-1 line-clamp-2">
                      {pick(album.title)}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#e1eefa] dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedAlbumId(docId)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white px-3 py-1.5 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>{t('படங்களை நிர்வகி', 'Manage Photos')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingAlbum({
                          docId,
                          slug: album.slug,
                          titleTa: album.title.ta,
                          titleEn: album.title.en,
                          dateTa: album.dateLabel.ta,
                          dateEn: album.dateLabel.en,
                          coverSrc: album.coverSrc,
                          coverMedia: album.coverMedia,
                          order: album.order ?? 0,
                        })
                      }
                      className="rounded-lg px-2.5 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      {t('திருத்து', 'Edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteAlbumTarget(album)}
                      className="rounded-lg px-2.5 py-1.5 border border-red-200 dark:border-red-900/60 font-sans text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                    >
                      {t('நீக்கு', 'Delete')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </CmsSectionCard>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteAlbumTarget)}
        title={t('அல்பத்தை நீக்கவும்', 'Delete Photo Album')}
        itemName={deleteAlbumTarget ? pick(deleteAlbumTarget.title) : ''}
        busy={deleting}
        onCancel={() => setDeleteAlbumTarget(null)}
        onConfirm={handleConfirmDeleteAlbum}
      />
    </div>
  );
}
