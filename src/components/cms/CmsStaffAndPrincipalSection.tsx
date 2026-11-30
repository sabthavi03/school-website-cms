import {
  Edit3,
  Loader2,
  Plus,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { STAFF_GROUP_PHOTO } from '../../data/administration';
import {
  DeputyPrincipal,
  PastPrincipal,
  SiteSettings,
  StaffMember,
} from '../../types/school';
import { normalizeLocalized } from '../../utils/imageUpload';
import {
  BilingualField,
  CmsSectionCard,
  ConfirmDeleteDialog,
  ImagePickerField,
} from './CmsUiPrimitives';

interface StatusNotify {
  (type: 'success' | 'error', message: string): void;
}

export function CmsStaffPanel({ notify }: { notify: StatusNotify }) {
  const { pick, t } = useSitePreferences();
  const {
    settings,
    saveSiteSettings,
    teachingStaff,
    nonAcademicStaff,
    deputyPrincipals,
    pastPrincipals,
    upsertStaff,
    deleteStaff,
    upsertDeputyPrincipal,
    deleteDeputyPrincipal,
    upsertPastPrincipal,
    deletePastPrincipal,
  } = useSchoolContent();

  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [savingPrincipal, setSavingPrincipal] = useState(false);
  const [savingGroupPhoto, setSavingGroupPhoto] = useState(false);

  const [staffSearch, setStaffSearch] = useState('');
  const [editingStaff, setEditingStaff] = useState<{
    id?: string;
    category: 'teaching' | 'non-academic';
    name: string;
    roleTa: string;
    roleEn: string;
    qualifications: string;
    order: number;
  } | null>(null);

  const [editingDeputy, setEditingDeputy] = useState<{
    id?: string;
    name: string;
    roleTa: string;
    roleEn: string;
    order: number;
  } | null>(null);

  const [editingPast, setEditingPast] = useState<{
    id?: string;
    periodTa: string;
    periodEn: string;
    nameTa: string;
    nameEn: string;
    order: number;
  } | null>(null);

  const [deleteDialog, setDeleteDialog] = useState<{
    kind: 'staff' | 'deputy' | 'past';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSavePrincipal = async (e: FormEvent) => {
    e.preventDefault();
    setSavingPrincipal(true);
    try {
      await saveSiteSettings(draft, ['principal']);
      notify('success', t('அதிபர் விபரமும் செய்தியும் சேமிக்கப்பட்டன.', 'Principal portrait & message saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save Principal section.');
    } finally {
      setSavingPrincipal(false);
    }
  };

  const handleSaveGroupPhoto = async () => {
    setSavingGroupPhoto(true);
    try {
      await saveSiteSettings(draft, ['principal']);
      notify('success', t('ஆசிரியர்கள் குழுப் புகைப்படம் சேமிக்கப்பட்டது.', 'All-staff group photo saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save staff group photo.');
    } finally {
      setSavingGroupPhoto(false);
    }
  };

  const handleSaveStaff = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingStaff || !editingStaff.name.trim()) return;
    try {
      await upsertStaff({
        id: editingStaff.id,
        category: editingStaff.category,
        name: editingStaff.name,
        role:
          editingStaff.roleTa || editingStaff.roleEn
            ? normalizeLocalized(editingStaff.roleTa, editingStaff.roleEn)
            : { ta: '', en: '' },
        qualifications: editingStaff.qualifications,
        order: editingStaff.order,
      });
      setEditingStaff(null);
      notify('success', t('ஆசிரியர் / ஊழியர் விபரம் சேமிக்கப்பட்டது.', 'Staff member saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save staff member.');
    }
  };

  const handleSaveDeputy = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingDeputy) return;
    try {
      await upsertDeputyPrincipal({
        id: editingDeputy.id,
        name: editingDeputy.name || '—',
        role: normalizeLocalized(editingDeputy.roleTa, editingDeputy.roleEn),
        order: editingDeputy.order,
      });
      setEditingDeputy(null);
      notify('success', t('பிரதி / உதவி அதிபர் விபரம் சேமிக்கப்பட்டது.', 'Deputy principal updated!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save deputy principal.');
    }
  };

  const handleSavePast = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPast) return;
    try {
      await upsertPastPrincipal({
        id: editingPast.id,
        period: normalizeLocalized(editingPast.periodTa || '—', editingPast.periodEn || '—'),
        name: normalizeLocalized(editingPast.nameTa, editingPast.nameEn),
        order: editingPast.order,
      });
      setEditingPast(null);
      notify('success', t('முன்னாள் அதிபர் தகவல் சேமிக்கப்பட்டது.', 'Past principal record saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save past principal.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteDialog) return;
    setDeleting(true);
    try {
      if (deleteDialog.kind === 'staff') await deleteStaff(deleteDialog.id);
      if (deleteDialog.kind === 'deputy') await deleteDeputyPrincipal(deleteDialog.id);
      if (deleteDialog.kind === 'past') await deletePastPrincipal(deleteDialog.id);
      setDeleteDialog(null);
      notify('success', t('பதிவு நீக்கப்பட்டது.', 'Record deleted.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete record.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredTeaching = teachingStaff.filter((s) => {
    const q = staffSearch.trim().toLowerCase();
    if (!q) return true;
    return `${s.name} ${s.qualifications}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8">
      {/* 1. Principal Portrait & Message */}
      <CmsSectionCard
        title={t('அதிபரின் படம் & செய்தி', 'Current Principal Portrait & Message')}
        description={t(
          'நிர்வாகம் பக்கத்தில் காட்டப்படும் அதிபரின் பெரிய புகைப்படம் மற்றும் முழுச் செய்தியை இங்கே மாற்றலாம். (முகப்புப் பக்கப் படம் "முகப்புப் படம் & அதிபர்" பகுதியில் தனித்தனியாக மாற்றப்படும்.)',
          'Manage the large portrait photograph and full message shown on the Administration page. (The Homepage blue-box headshot is configured separately under Home Hero & Principal.)'
        )}
      >
        <form onSubmit={handleSavePrincipal} className="space-y-5">
          <ImagePickerField
            label={t('நிர்வாகப் பக்க அதிபர் புகைப்படம் (Landscape)', 'Administration Page Principal Portrait (Landscape)')}
            value={draft.principalPortrait}
            media={draft.principalPortraitMedia}
            uploadFolder="principal"
            onChange={(url) => setDraft((prev) => ({ ...prev, principalPortrait: url }))}
            onMediaChange={(principalPortraitMedia) =>
              setDraft((prev) => ({ ...prev, principalPortraitMedia }))
            }
            previewAspect="aspect-[16/9]"
          />

          <BilingualField
            labelTa="அதிபரின் பெயர்"
            labelEn="Principal Name"
            valueTa={draft.principalName.ta}
            valueEn={draft.principalName.en}
            onChangeTa={(ta) => setDraft({ ...draft, principalName: { ...draft.principalName, ta } })}
            onChangeEn={(en) => setDraft({ ...draft, principalName: { ...draft.principalName, en } })}
          />

          <BilingualField
            labelTa="பதவிப் பெயர்"
            labelEn="Principal Title / Role"
            valueTa={draft.principalRole.ta}
            valueEn={draft.principalRole.en}
            onChangeTa={(ta) => setDraft({ ...draft, principalRole: { ...draft.principalRole, ta } })}
            onChangeEn={(en) => setDraft({ ...draft, principalRole: { ...draft.principalRole, en } })}
          />

          <div className="space-y-1">
            <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
              {t('கல்வித் தகைமைகள்', 'Qualifications')}
            </label>
            <input
              type="text"
              value={draft.principalQualifications}
              onChange={(e) => setDraft({ ...draft, principalQualifications: e.target.value })}
              className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                {t('அதிபரின் முழுச் செய்திப் பந்திகள்', 'Principal’s Message Paragraphs')}
              </span>
              {draft.principalParagraphs.length < 10 && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      principalParagraphs: [...draft.principalParagraphs, { ta: '', en: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('பந்தி சேர்க்க', 'Add Paragraph')}</span>
                </button>
              )}
            </div>

            {draft.principalParagraphs.map((para, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 space-y-2"
              >
                <div className="flex justify-between items-center">
                  <span className="font-sans text-[11px] font-bold text-[#1f6fc0]">
                    {t(`பந்தி ${idx + 1}`, `Paragraph ${idx + 1}`)}
                  </span>
                  {draft.principalParagraphs.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          principalParagraphs: draft.principalParagraphs.filter((_, i) => i !== idx),
                        })
                      }
                      className="px-2 py-0.5 rounded-md text-xs font-sans text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                    >
                      {t('நீக்கு', 'Remove')}
                    </button>
                  )}
                </div>
                <BilingualField
                  labelTa=""
                  labelEn=""
                  valueTa={para.ta}
                  valueEn={para.en}
                  onChangeTa={(ta) => {
                    const next = [...draft.principalParagraphs];
                    next[idx] = { ...para, ta };
                    setDraft({ ...draft, principalParagraphs: next });
                  }}
                  onChangeEn={(en) => {
                    const next = [...draft.principalParagraphs];
                    next[idx] = { ...para, en };
                    setDraft({ ...draft, principalParagraphs: next });
                  }}
                  multiline
                  rows={3}
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPrincipal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              {savingPrincipal ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{t('அதிபர் தகவலைச் சேமி', 'Save Principal Profile & Message')}</span>
            </button>
          </div>
        </form>
      </CmsSectionCard>

      {/* 2. Teaching Faculty & Non-Academic Staff */}
      <CmsSectionCard
        title={`${t('ஆசிரியர் குழாம் & ஊழியர்கள்', 'Teaching Faculty & Staff')} (${teachingStaff.length + nonAcademicStaff.length})`}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setEditingStaff({
                  category: 'teaching',
                  name: '',
                  roleTa: '',
                  roleEn: '',
                  qualifications: '',
                  order: teachingStaff.length,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-3.5 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('புதிய ஆசிரியர் சேர்க்க', 'Add Teacher')}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setEditingStaff({
                  category: 'non-academic',
                  name: '',
                  roleTa: '',
                  roleEn: '',
                  qualifications: '',
                  order: 1000 + nonAcademicStaff.length,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 px-3.5 py-2 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('கல்விசாரா ஊழியர் சேர்க்க', 'Add Non-Academic Staff')}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-3 pb-4 border-b border-[#cfe3f6] dark:border-slate-800">
          <ImagePickerField
            label={t('ஆசிரியர் குழாம் குழுப் புகைப்படம் (Staff Group Photo)', 'All-Staff Group Photograph')}
            value={draft.staffGroupPhoto || STAFF_GROUP_PHOTO}
            media={draft.staffGroupPhotoMedia}
            uploadFolder="staff"
            onChange={(url) => setDraft((prev) => ({ ...prev, staffGroupPhoto: url }))}
            onMediaChange={(staffGroupPhotoMedia) =>
              setDraft((prev) => ({ ...prev, staffGroupPhotoMedia }))
            }
            previewAspect="aspect-[16/9]"
          />
          <BilingualField
            labelTa="குழுப் புகைப்பட விளக்கம்"
            labelEn="Staff Group Photo Caption"
            valueTa={draft.staffGroupCaption.ta}
            valueEn={draft.staffGroupCaption.en}
            onChangeTa={(ta) =>
              setDraft({ ...draft, staffGroupCaption: { ...draft.staffGroupCaption, ta } })
            }
            onChangeEn={(en) =>
              setDraft({ ...draft, staffGroupCaption: { ...draft.staffGroupCaption, en } })
            }
          />
          <div className="flex justify-end">
            <button
              type="button"
              disabled={savingGroupPhoto}
              onClick={handleSaveGroupPhoto}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              {savingGroupPhoto ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{t('குழுப் புகைப்படத்தைச் சேமி', 'Save Staff Group Photo')}</span>
            </button>
          </div>
        </div>

        {editingStaff && (
          <form
            onSubmit={handleSaveStaff}
            className="p-4 rounded-xl border border-[#1739a6] dark:border-sky-500 bg-[#f4f9fe] dark:bg-slate-950 space-y-4"
          >
            <h3 className="font-serif text-base font-bold text-[#0b2a6f] dark:text-sky-100">
              {editingStaff.id ? t('பணியாளரைத் திருத்து', 'Edit Staff Member') : t('புதிய பணியாளரைச் சேர்க்க', 'Add Staff Member')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                  {t('பெயர்', 'Full Name')} *
                </label>
                <input
                  required
                  type="text"
                  value={editingStaff.name}
                  onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                  placeholder="Mrs. / Mr. ..."
                  className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                  {t('தகைமைகள்', 'Qualifications')}
                </label>
                <input
                  type="text"
                  value={editingStaff.qualifications}
                  onChange={(e) =>
                    setEditingStaff({ ...editingStaff, qualifications: e.target.value })
                  }
                  placeholder="B.Sc., PGDE, SLTS-I"
                  className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
                />
              </div>
            </div>

            {editingStaff.category === 'non-academic' && (
              <BilingualField
                labelTa="பதவி (விருப்பத்திற்கேற்ப)"
                labelEn="Role (Optional)"
                valueTa={editingStaff.roleTa}
                valueEn={editingStaff.roleEn}
                onChangeTa={(roleTa) => setEditingStaff({ ...editingStaff, roleTa })}
                onChangeEn={(roleEn) => setEditingStaff({ ...editingStaff, roleEn })}
              />
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="rounded-lg px-3.5 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {t('ரத்து', 'Cancel')}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t('சேமி', 'Save')}</span>
              </button>
            </div>
          </form>
        )}

        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#1f6fc0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={staffSearch}
            onChange={(e) => setStaffSearch(e.target.value)}
            placeholder={t('ஆசிரியரைத் தேடு...', 'Search teachers...')}
            className="w-full pl-9 pr-4 py-2 rounded-full text-xs font-sans bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 hover:border-[#5aa9e6] dark:hover:border-sky-500 focus:outline-none focus:border-[#1739a6] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {filteredTeaching.map((member: StaffMember, idx) => (
            <div
              key={member.id || idx}
              className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="font-serif font-bold text-sm text-[#0b2a6f] dark:text-sky-100 truncate">
                  {member.name}
                </p>
                <p className="font-sans text-xs text-stone-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                  {member.qualifications}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setEditingStaff({
                      id: member.id || `teach-${idx}`,
                      category: 'teaching',
                      name: member.name,
                      roleTa: member.role?.ta || '',
                      roleEn: member.role?.en || '',
                      qualifications: member.qualifications,
                      order: member.order ?? idx,
                    })
                  }
                  className="p-1.5 rounded-lg text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Edit teacher"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteDialog({
                      kind: 'staff',
                      id: member.id || `teach-${idx}`,
                      label: member.name,
                    })
                  }
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                  aria-label="Delete teacher"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#cfe3f6] dark:border-slate-800 space-y-3">
          <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
            {t('கல்விசாரா ஊழியர்கள்', 'Non-Academic Staff')} ({nonAcademicStaff.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {nonAcademicStaff.map((member: StaffMember, idx) => (
              <div
                key={member.id || idx}
                className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-serif font-bold text-sm text-[#0b2a6f] dark:text-sky-100">
                    {member.name}
                  </p>
                  {member.role && (member.role.ta || member.role.en) && (
                    <p className="font-sans text-xs text-[#1f6fc0] dark:text-sky-400">
                      {pick(member.role)}
                    </p>
                  )}
                  <p className="font-sans text-xs text-stone-500 dark:text-slate-400">
                    {member.qualifications}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingStaff({
                        id: member.id || `nonacad-${idx}`,
                        category: 'non-academic',
                        name: member.name,
                        roleTa: member.role?.ta || '',
                        roleEn: member.role?.en || '',
                        qualifications: member.qualifications,
                        order: member.order ?? 1000 + idx,
                      })
                    }
                    className="p-1.5 rounded-lg text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteDialog({
                        kind: 'staff',
                        id: member.id || `nonacad-${idx}`,
                        label: member.name,
                      })
                    }
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CmsSectionCard>

      {/* 3. Deputy Principals & Past Principals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CmsSectionCard
          title={`${t('பிரதி / உதவி அதிபர்கள்', 'Deputy Principals')} (${deputyPrincipals.length})`}
          action={
            <button
              type="button"
              onClick={() =>
                setEditingDeputy({
                  name: '',
                  roleTa: 'பிரதி அதிபர்',
                  roleEn: 'Deputy Principal',
                  order: deputyPrincipals.length,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('சேர்க்க', 'Add')}</span>
            </button>
          }
        >
          {editingDeputy && (
            <form onSubmit={handleSaveDeputy} className="p-3.5 rounded-xl border border-[#1739a6] bg-[#f4f9fe] dark:bg-slate-950 space-y-3">
              <input
                type="text"
                value={editingDeputy.name}
                onChange={(e) => setEditingDeputy({ ...editingDeputy, name: e.target.value })}
                placeholder={t('பெயர்', 'Name')}
                className="w-full px-3.5 py-2 text-xs font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
              />
              <BilingualField
                labelTa="பதவி"
                labelEn="Position"
                valueTa={editingDeputy.roleTa}
                valueEn={editingDeputy.roleEn}
                onChangeTa={(roleTa) => setEditingDeputy({ ...editingDeputy, roleTa })}
                onChangeEn={(roleEn) => setEditingDeputy({ ...editingDeputy, roleEn })}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditingDeputy(null)} className="rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer">
                  {t('ரத்து', 'Cancel')}
                </button>
                <button type="submit" className="rounded-lg px-3 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white text-xs font-semibold transition-all duration-200 cursor-pointer">
                  {t('சேமி', 'Save')}
                </button>
              </div>
            </form>
          )}

          <div className="rounded-xl overflow-hidden divide-y divide-[#cfe3f6] dark:divide-slate-800 border border-[#cfe3f6] dark:border-slate-800">
            {deputyPrincipals.map((row: DeputyPrincipal, idx) => (
              <div key={row.id || idx} className="p-3 flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-[#0b2a6f] dark:text-sky-100">{row.name}</p>
                  <p className="text-stone-500 dark:text-slate-400">{pick(row.role)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingDeputy({
                        id: row.id || `deputy-${idx}`,
                        name: row.name,
                        roleTa: row.role.ta,
                        roleEn: row.role.en,
                        order: row.order ?? idx,
                      })
                    }
                    className="p-1.5 rounded-lg text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteDialog({
                        kind: 'deputy',
                        id: row.id || `deputy-${idx}`,
                        label: `${row.name} (${pick(row.role)})`,
                      })
                    }
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CmsSectionCard>

        <CmsSectionCard
          title={`${t('முன்னாள் அதிபர்கள்', 'Past Principals')} (${pastPrincipals.length})`}
          action={
            <button
              type="button"
              onClick={() =>
                setEditingPast({
                  periodTa: '',
                  periodEn: '',
                  nameTa: '',
                  nameEn: '',
                  order: pastPrincipals.length,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('சேர்க்க', 'Add')}</span>
            </button>
          }
        >
          {editingPast && (
            <form onSubmit={handleSavePast} className="p-3.5 rounded-xl border border-[#1739a6] bg-[#f4f9fe] dark:bg-slate-950 space-y-3">
              <BilingualField
                labelTa="பணிக்காலம்"
                labelEn="Tenure Period"
                valueTa={editingPast.periodTa}
                valueEn={editingPast.periodEn}
                onChangeTa={(periodTa) => setEditingPast({ ...editingPast, periodTa })}
                onChangeEn={(periodEn) => setEditingPast({ ...editingPast, periodEn })}
              />
              <BilingualField
                labelTa="அதிபர் பெயர்"
                labelEn="Principal Name"
                valueTa={editingPast.nameTa}
                valueEn={editingPast.nameEn}
                onChangeTa={(nameTa) => setEditingPast({ ...editingPast, nameTa })}
                onChangeEn={(nameEn) => setEditingPast({ ...editingPast, nameEn })}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditingPast(null)} className="rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer">
                  {t('ரத்து', 'Cancel')}
                </button>
                <button type="submit" className="rounded-lg px-3 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white text-xs font-semibold transition-all duration-200 cursor-pointer">
                  {t('சேமி', 'Save')}
                </button>
              </div>
            </form>
          )}

          <div className="rounded-xl overflow-hidden divide-y divide-[#cfe3f6] dark:divide-slate-800 border border-[#cfe3f6] dark:border-slate-800 max-h-72 overflow-y-auto">
            {pastPrincipals.map((row: PastPrincipal, idx) => (
              <div key={row.id || idx} className="p-3 flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-[#0b2a6f] dark:text-sky-100">{pick(row.name)}</p>
                  <p className="text-stone-500 dark:text-slate-400 tabular-nums">{pick(row.period)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPast({
                        id: row.id || `past-${idx}`,
                        periodTa: row.period.ta,
                        periodEn: row.period.en,
                        nameTa: row.name.ta,
                        nameEn: row.name.en,
                        order: row.order ?? idx,
                      })
                    }
                    className="p-1.5 rounded-lg text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteDialog({
                        kind: 'past',
                        id: row.id || `past-${idx}`,
                        label: pick(row.name),
                      })
                    }
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CmsSectionCard>
      </div>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteDialog)}
        title={t('பதிவை நீக்கவும்', 'Delete Staff Record')}
        itemName={deleteDialog?.label || ''}
        busy={deleting}
        onCancel={() => setDeleteDialog(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
