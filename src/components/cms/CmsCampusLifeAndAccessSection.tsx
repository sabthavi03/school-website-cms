import {
  Edit3,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  OWNER_ADMIN_EMAIL,
  useSchoolContent,
} from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import {
  ClubInfo,
  HistoryMilestone,
  MediaAssetMeta,
  SiteSettings,
} from '../../types/school';
import { getDefaultClubCover } from '../../utils/campusAssets';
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

export function CmsAboutHistoryPanel({ notify }: { notify: StatusNotify }) {
  const { pick, t } = useSitePreferences();
  const {
    historyMilestones,
    upsertMilestone,
    deleteMilestone,
  } = useSchoolContent();

  const [editingMs, setEditingMs] = useState<{
    id?: string;
    year: string;
    descTa: string;
    descEn: string;
    order: number;
  } | null>(null);
  const [deleteMs, setDeleteMs] = useState<HistoryMilestone | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSaveMilestone = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingMs || !editingMs.year.trim()) return;
    try {
      await upsertMilestone({
        id: editingMs.id,
        year: editingMs.year,
        description: normalizeLocalized(editingMs.descTa, editingMs.descEn),
        order: editingMs.order,
      });
      setEditingMs(null);
      notify('success', t('வரலாற்று மைல்கல் சேமிக்கப்பட்டது.', 'Milestone saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save milestone.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteMs?.id) return;
    setDeleting(true);
    try {
      await deleteMilestone(deleteMs.id);
      setDeleteMs(null);
      notify('success', t('மைல்கல் நீக்கப்பட்டது.', 'Milestone removed.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete milestone.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title={`${t('வரலாற்று மைல்கற்கள்', 'Historical Milestones')} (${historyMilestones.length})`}
        description={t(
          'எம்மைப் பற்றி பக்கத்திலுள்ள வரலாற்று மைல்கற்களை இங்கே சேர்க்கலாம், திருத்தலாம் அல்லது நீக்கலாம்.',
          'Add, update, or remove historical milestones displayed on the About & History page.'
        )}
        action={
          <button
            type="button"
            onClick={() =>
              setEditingMs({
                year: '',
                descTa: '',
                descEn: '',
                order: historyMilestones.length,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-3.5 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('புதிய மைல்கல் சேர்க்க', 'Add Milestone')}</span>
          </button>
        }
      >
        {editingMs && (
          <form onSubmit={handleSaveMilestone} className="p-4 rounded-xl border border-[#1739a6] bg-[#f4f9fe] dark:bg-slate-950 space-y-3">
            <div className="max-w-xs space-y-1">
              <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                {t('ஆண்டு', 'Year')} *
              </label>
              <input
                required
                type="text"
                value={editingMs.year}
                onChange={(e) => setEditingMs({ ...editingMs, year: e.target.value })}
                placeholder="2026"
                className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
              />
            </div>
            <BilingualField
              labelTa="நிகழ்வு விளக்கம்"
              labelEn="Milestone Description"
              valueTa={editingMs.descTa}
              valueEn={editingMs.descEn}
              onChangeTa={(descTa) => setEditingMs({ ...editingMs, descTa })}
              onChangeEn={(descEn) => setEditingMs({ ...editingMs, descEn })}
              multiline
              rows={2}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingMs(null)} className="rounded-lg px-3.5 py-1.5 border border-[#cfe3f6] dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer">
                {t('ரத்து', 'Cancel')}
              </button>
              <button type="submit" className="rounded-lg px-4 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white text-xs font-semibold transition-all duration-200 cursor-pointer">
                {t('சேமி', 'Save')}
              </button>
            </div>
          </form>
        )}

        <div className="rounded-xl overflow-hidden divide-y divide-[#cfe3f6] dark:divide-slate-800 border border-[#cfe3f6] dark:border-slate-800 max-h-96 overflow-y-auto">
          {historyMilestones.map((ms, idx) => (
            <div key={ms.id || idx} className="p-3.5 flex items-start justify-between gap-4 text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                <span className="font-sans font-bold text-[#0b2a6f] dark:text-sky-200 tabular-nums shrink-0 w-14">
                  {ms.year}
                </span>
                <span className="text-stone-700 dark:text-slate-300">{pick(ms.description)}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setEditingMs({
                      id: ms.id || `ms-${ms.year}-${idx}`,
                      year: ms.year,
                      descTa: ms.description.ta,
                      descEn: ms.description.en,
                      order: ms.order ?? idx,
                    })
                  }
                  className="p-1.5 rounded-lg text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteMs({ ...ms, id: ms.id || `ms-${ms.year}-${idx}` })}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CmsSectionCard>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteMs)}
        title={t('வரலாற்று மைல்கல்லை நீக்கு', 'Delete Milestone')}
        itemName={deleteMs ? `${deleteMs.year}: ${pick(deleteMs.description)}` : ''}
        busy={deleting}
        onCancel={() => setDeleteMs(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export function CmsStudentsClubsPanel({ notify }: { notify: StatusNotify }) {
  const { pick, t } = useSitePreferences();
  const {
    settings,
    saveSiteSettings,
    clubs,
    upsertClub,
    deleteClub,
    parliamentExecutive,
    upsertParliamentMember,
    deleteParliamentMember,
  } = useSchoolContent();

  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [editingClub, setEditingClub] = useState<{
    id?: string;
    nameTa: string;
    nameEn: string;
    teacherTa: string;
    teacherEn: string;
    coverSrc: string;
    coverMedia?: MediaAssetMeta;
    membersTextTa: string;
    membersTextEn: string;
    order: number;
  } | null>(null);
  const [editingParl, setEditingParl] = useState<{
    id?: string;
    ta: string;
    en: string;
    order: number;
  } | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{
    kind: 'club' | 'parliament';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSaveNotes = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await saveSiteSettings(draft, ['editorial']);
      notify('success', t('மாணவர் ஒழுக்கக் கோவைக் குறிப்பு சேமிக்கப்பட்டது.', 'Student conduct note saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save.');
    }
  };

  const handleSaveClub = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingClub) return;
    const taLines = editingClub.membersTextTa.split('\n').map((s) => s.trim()).filter(Boolean);
    const enLines = editingClub.membersTextEn.split('\n').map((s) => s.trim()).filter(Boolean);
    const maxMembers = Math.min(30, Math.max(taLines.length, enLines.length));
    const members = Array.from({ length: maxMembers }, (_, i) =>
      normalizeLocalized(taLines[i] || '', enLines[i] || '')
    );
    try {
      await upsertClub({
        id: editingClub.id,
        name: normalizeLocalized(editingClub.nameTa, editingClub.nameEn),
        teacherInCharge: normalizeLocalized(editingClub.teacherTa, editingClub.teacherEn),
        coverSrc: editingClub.coverSrc || getDefaultClubCover(editingClub.order),
        coverMedia: editingClub.coverMedia,
        members,
        order: editingClub.order,
      });
      setEditingClub(null);
      notify('success', t('மன்றம் சேமிக்கப்பட்டது.', 'Club saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save club.');
    }
  };

  const handleSaveParl = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingParl) return;
    try {
      await upsertParliamentMember({
        id: editingParl.id,
        title: normalizeLocalized(editingParl.ta, editingParl.en),
        order: editingParl.order,
      });
      setEditingParl(null);
      notify('success', t('பாராளுமன்றப் பதிவு சேமிக்கப்பட்டது.', 'Student Parliament member saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteDialog) return;
    setDeleting(true);
    try {
      if (deleteDialog.kind === 'club') await deleteClub(deleteDialog.id);
      if (deleteDialog.kind === 'parliament') await deleteParliamentMember(deleteDialog.id);
      setDeleteDialog(null);
      notify('success', t('பதிவு நீக்கப்பட்டது.', 'Item deleted.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Clubs & Societies */}
      <CmsSectionCard
        title={`${t('கழகங்கள் & மன்றங்கள்', 'Clubs & Societies')} (${clubs.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              setEditingClub({
                nameTa: '',
                nameEn: '',
                teacherTa: '',
                teacherEn: '',
                coverSrc: getDefaultClubCover(clubs.length),
                membersTextTa: '',
                membersTextEn: '',
                order: clubs.length,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-3.5 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('புதிய கழகம் சேர்க்க', 'Add Club')}</span>
          </button>
        }
      >
        {editingClub && (
          <form onSubmit={handleSaveClub} className="p-4 rounded-xl border border-[#1739a6] bg-[#f4f9fe] dark:bg-slate-950 space-y-4">
            <BilingualField
              labelTa="கழகத்தின் பெயர்"
              labelEn="Club / Society Name"
              valueTa={editingClub.nameTa}
              valueEn={editingClub.nameEn}
              onChangeTa={(nameTa) => setEditingClub({ ...editingClub, nameTa })}
              onChangeEn={(nameEn) => setEditingClub({ ...editingClub, nameEn })}
            />
            <ImagePickerField
              label={t('கழகத்தின் முகப்புப் படம்', 'Society Cover Picture')}
              value={editingClub.coverSrc}
              media={editingClub.coverMedia}
              uploadFolder="clubs"
              onChange={(coverSrc) =>
                setEditingClub((prev) => (prev ? { ...prev, coverSrc } : null))
              }
              onMediaChange={(coverMedia) =>
                setEditingClub((prev) => (prev ? { ...prev, coverMedia } : null))
              }
              previewAspect="aspect-[16/9]"
            />
            <BilingualField
              labelTa="பொறுப்பாசிரியர்"
              labelEn="Teacher-in-Charge"
              valueTa={editingClub.teacherTa}
              valueEn={editingClub.teacherEn}
              onChangeTa={(teacherTa) => setEditingClub({ ...editingClub, teacherTa })}
              onChangeEn={(teacherEn) => setEditingClub({ ...editingClub, teacherEn })}
            />
            <BilingualField
              labelTa="உறுப்பினர்கள் (வரிக்கு ஒருவர்)"
              labelEn="Office Bearers / Members (one per line)"
              valueTa={editingClub.membersTextTa}
              valueEn={editingClub.membersTextEn}
              onChangeTa={(membersTextTa) => setEditingClub({ ...editingClub, membersTextTa })}
              onChangeEn={(membersTextEn) => setEditingClub({ ...editingClub, membersTextEn })}
              multiline
              rows={4}
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingClub(null)} className="rounded-lg px-3.5 py-1.5 border border-[#cfe3f6] dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer">
                {t('ரத்து', 'Cancel')}
              </button>
              <button type="submit" className="rounded-lg px-4 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white text-xs font-semibold transition-all duration-200 cursor-pointer">
                {t('சேமி', 'Save Club')}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {clubs.map((club: ClubInfo, idx) => (
            <div
              key={club.id || idx}
              className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 flex items-start justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-serif font-bold text-sm text-[#0b2a6f] dark:text-sky-100">
                  {pick(club.name)}
                </p>
                <p className="text-stone-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                  {pick(club.teacherInCharge)} · {club.members.length} {t('உறுப்பினர்', 'members')}
                </p>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setEditingClub({
                      id: club.id || `club-${idx}`,
                      nameTa: club.name.ta,
                      nameEn: club.name.en,
                      teacherTa: club.teacherInCharge.ta,
                      teacherEn: club.teacherInCharge.en,
                      coverSrc: club.coverSrc || getDefaultClubCover(club.order ?? idx),
                      coverMedia: club.coverMedia,
                      membersTextTa: club.members.map((m) => m.ta).join('\n'),
                      membersTextEn: club.members.map((m) => m.en).join('\n'),
                      order: club.order ?? idx,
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
                      kind: 'club',
                      id: club.id || `club-${idx}`,
                      label: pick(club.name),
                    })
                  }
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* Student Parliament */}
      <CmsSectionCard
        title={`${t('மாணவர் பாராளுமன்றம்', 'Student Parliament')} (${parliamentExecutive.length})`}
          action={
            <button
              type="button"
              onClick={() =>
                setEditingParl({ ta: '', en: '', order: parliamentExecutive.length })
              }
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('சேர்க்க', 'Add')}</span>
            </button>
          }
        >
          {editingParl && (
            <form onSubmit={handleSaveParl} className="p-3.5 rounded-xl border border-[#1739a6] bg-[#f4f9fe] dark:bg-slate-950 space-y-3">
              <BilingualField
                labelTa="பதவி & பெயர்"
                labelEn="Title & Name"
                valueTa={editingParl.ta}
                valueEn={editingParl.en}
                onChangeTa={(ta) => setEditingParl({ ...editingParl, ta })}
                onChangeEn={(en) => setEditingParl({ ...editingParl, en })}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditingParl(null)} className="rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer">
                  {t('ரத்து', 'Cancel')}
                </button>
                <button type="submit" className="rounded-lg px-3 py-1.5 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 text-white text-xs font-semibold transition-all duration-200 cursor-pointer">
                  {t('சேமி', 'Save')}
                </button>
              </div>
            </form>
          )}

          <div className="rounded-xl overflow-hidden divide-y divide-[#cfe3f6] dark:divide-slate-800 border border-[#cfe3f6] dark:border-slate-800">
            {parliamentExecutive.map((item, idx) => (
              <div key={item.id || idx} className="p-3 flex items-center justify-between gap-2 text-xs">
                <span>{pick(item.title)}</span>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setEditingParl({
                        id: item.id,
                        ta: item.title.ta,
                        en: item.title.en,
                        order: item.order ?? idx,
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
                        kind: 'parliament',
                        id: item.id,
                        label: pick(item.title),
                      })
                    }
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CmsSectionCard>

      <CmsSectionCard title={t('மாணவர் ஒழுக்கக் கோவைக் குறிப்பு', 'Student Code of Conduct Note')}>
        <form onSubmit={handleSaveNotes} className="space-y-4">
          <BilingualField
            labelTa="மாணவர் ஒழுக்கக் கோவைத் தலைப்பு"
            labelEn="Code of Conduct Heading"
            valueTa={draft.studentCodeTitle.ta}
            valueEn={draft.studentCodeTitle.en}
            onChangeTa={(ta) =>
              setDraft({ ...draft, studentCodeTitle: { ...draft.studentCodeTitle, ta } })
            }
            onChangeEn={(en) =>
              setDraft({ ...draft, studentCodeTitle: { ...draft.studentCodeTitle, en } })
            }
          />
          <BilingualField
            labelTa="மாணவர் ஒழுக்கக் கோவை குறிப்பு"
            labelEn="Student Code of Conduct Note"
            valueTa={draft.studentCodeNote.ta}
            valueEn={draft.studentCodeNote.en}
            onChangeTa={(ta) =>
              setDraft({ ...draft, studentCodeNote: { ...draft.studentCodeNote, ta } })
            }
            onChangeEn={(en) =>
              setDraft({ ...draft, studentCodeNote: { ...draft.studentCodeNote, en } })
            }
            multiline
            rows={2}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t('சேமி', 'Save Notes')}</span>
            </button>
          </div>
        </form>
      </CmsSectionCard>

      <ConfirmDeleteDialog
        isOpen={Boolean(deleteDialog)}
        title={t('பதிவை நீக்கவும்', 'Confirm Delete')}
        itemName={deleteDialog?.label || ''}
        busy={deleting}
        onCancel={() => setDeleteDialog(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export function CmsContactAndAccessPanel({ notify }: { notify: StatusNotify }) {
  const { t } = useSitePreferences();
  const {
    settings,
    saveSiteSettings,
    authorizedTeachers,
    addAuthorizedTeacher,
    removeAuthorizedTeacher,
  } = useSchoolContent();

  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherName, setNewTeacherName] = useState('');
  const [addingTeacher, setAddingTeacher] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<{ emailKey: string; label: string } | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSaveContact = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(draft, ['contact']);
      notify('success', t('தொடர்பு விபரங்கள் புதுப்பிக்கப்பட்டன.', 'Contact & footer details saved!'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTeacher = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newTeacherEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) || cleaned.length > 200) {
      notify('error', t('சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.', 'Please enter a valid Google email address (e.g. teacher@gmail.com).'));
      return;
    }
    setAddingTeacher(true);
    try {
      await addAuthorizedTeacher(newTeacherEmail, newTeacherName);
      setNewTeacherEmail('');
      setNewTeacherName('');
      notify(
        'success',
        t('ஆசிரியருக்கு CMS அனுமதி வழங்கப்பட்டது!', 'Teacher added! They can now sign in with Google to manage the site.')
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to grant access.');
    } finally {
      setAddingTeacher(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await removeAuthorizedTeacher(removeTarget.emailKey);
      setRemoveTarget(null);
      notify('success', t('ஆசிரியர் அனுமதி நீக்கப்பட்டது.', 'Teacher CMS access removed.'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to revoke access.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="space-y-6">
      <CmsSectionCard
        title={t('தொடர்பு விபரங்கள் & அடிக்குறிப்பு', 'Contact Information, Map & Footer')}
      >
        <form onSubmit={handleSaveContact} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                {t('தொலைபேசி எண்', 'College Phone Number')}
              </label>
              <input
                type="text"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                {t('மின்னஞ்சல்', 'College Email')}
              </label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
              {t('முகநூல் பக்க இணைப்பு (Facebook Page URL)', 'School Facebook Page URL')}
            </label>
            <input
              type="text"
              inputMode="url"
              value={draft.facebookUrl}
              onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })}
              placeholder="https://www.facebook.com/KondavilHinduCollege"
              className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
            />
            <p className="font-sans text-[11px] text-stone-500 dark:text-slate-400">
              {t(
                'இந்த இணைப்பு மேல் பட்டை, அடிக்குறிப்பு மற்றும் தொடர்புப் பக்கத்தில் உள்ள Facebook இலச்சினையில் தோன்றும்.',
                'Appears on the Facebook logo in the top header, footer, and Contact page.'
              )}
            </p>
          </div>

          <BilingualField
            labelTa="குறு முகவரி (மேல் பட்டைக்கு)"
            labelEn="Short Location (Top Bar)"
            valueTa={draft.locationShort.ta}
            valueEn={draft.locationShort.en}
            onChangeTa={(ta) => setDraft({ ...draft, locationShort: { ...draft.locationShort, ta } })}
            onChangeEn={(en) => setDraft({ ...draft, locationShort: { ...draft.locationShort, en } })}
          />

          <BilingualField
            labelTa="முழு முகவரி"
            labelEn="Full Mailing Address"
            valueTa={draft.locationFull.ta}
            valueEn={draft.locationFull.en}
            onChangeTa={(ta) => setDraft({ ...draft, locationFull: { ...draft.locationFull, ta } })}
            onChangeEn={(en) => setDraft({ ...draft, locationFull: { ...draft.locationFull, en } })}
          />

          <BilingualField
            labelTa="அலுவலக நேரம்"
            labelEn="Office Hours"
            valueTa={draft.officeHours.ta}
            valueEn={draft.officeHours.en}
            onChangeTa={(ta) => setDraft({ ...draft, officeHours: { ...draft.officeHours, ta } })}
            onChangeEn={(en) => setDraft({ ...draft, officeHours: { ...draft.officeHours, en } })}
          />

          <div className="space-y-1">
            <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
              {t('வரைபடத் தேடல் முகவரி (இலவச Google வரைபடம்)', 'Free Embedded Map Location Query')}
            </label>
            <input
              type="text"
              value={draft.mapsQuery}
              onChange={(e) => setDraft({ ...draft, mapsQuery: e.target.value })}
              placeholder="Kondavil Hindu College Jaffna Sri Lanka"
              className="w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
            />
          </div>

          <BilingualField
            labelTa="அடிக்குறிப்பு வாசகம் (Footer)"
            labelEn="Footer Tagline"
            valueTa={draft.footerTagline.ta}
            valueEn={draft.footerTagline.en}
            onChangeTa={(ta) => setDraft({ ...draft, footerTagline: { ...draft.footerTagline, ta } })}
            onChangeEn={(en) => setDraft({ ...draft, footerTagline: { ...draft.footerTagline, en } })}
          />

          <BilingualField
            labelTa="பதிப்புரிமை வாசகம் (Footer Copyright)"
            labelEn="Footer Copyright Text"
            valueTa={draft.copyright.ta}
            valueEn={draft.copyright.en}
            onChangeTa={(ta) => setDraft({ ...draft, copyright: { ...draft.copyright, ta } })}
            onChangeEn={(en) => setDraft({ ...draft, copyright: { ...draft.copyright, en } })}
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{t('தொடர்பு தகவலைச் சேமி', 'Save Contact & Footer')}</span>
            </button>
          </div>
        </form>
      </CmsSectionCard>

      {/* Teacher CMS Access Allowlist */}
      <CmsSectionCard
        title={t('ஆசிரியர்களுக்கான இணையதள அனுமதி', 'Teachers Permitted to Edit Website')}
        description={t(
          'சக ஆசிரியர்களின் Google மின்னஞ்சலைச் சேர்த்தால், அவர்களும் இங்கே உள்நுழைந்து பாடசாலைத் தகவல்களைப் புதுப்பிக்கலாம்.',
          'Add fellow teachers by their Google email address so they can sign in and help update notices, photos, and school details.'
        )}
      >
        <form onSubmit={handleAddTeacher} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5 space-y-1">
            <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
              {t('ஆசிரியர் பெயர்', 'Teacher Name')}
            </label>
            <input
              type="text"
              value={newTeacherName}
              onChange={(e) => setNewTeacherName(e.target.value)}
              placeholder={t('எ.கா. திருமதி க.ரமணன்', 'e.g. Mrs. K. Ramanan')}
              className="w-full px-3.5 py-2 rounded-lg text-xs font-sans bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
            />
          </div>
          <div className="sm:col-span-5 space-y-1">
            <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
              {t('Google மின்னஞ்சல்', 'Google Email Address')} *
            </label>
            <input
              required
              type="email"
              value={newTeacherEmail}
              onChange={(e) => setNewTeacherEmail(e.target.value)}
              placeholder="teacher@gmail.com"
              className="w-full px-3.5 py-2 rounded-lg text-xs font-sans bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={addingTeacher}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-3 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{t('சேர்க்க', 'Grant Access')}</span>
            </button>
          </div>
        </form>

        <div className="rounded-xl overflow-hidden divide-y divide-[#cfe3f6] dark:divide-slate-800 border border-[#cfe3f6] dark:border-slate-800 font-sans text-xs">
          <div className="p-3.5 flex items-center justify-between gap-3 bg-[#f4f9fe] dark:bg-slate-950">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1739a6] dark:text-sky-400 shrink-0" />
              <div>
                <p className="font-bold text-[#0b2a6f] dark:text-sky-100">{OWNER_ADMIN_EMAIL}</p>
                <p className="text-[11px] text-stone-500 dark:text-slate-400">
                  {t('முதன்மை நிர்வாகி (எப்போதும் அனுமதி உண்டு)', 'Primary School Website Administrator')}
                </p>
              </div>
            </div>
          </div>

          {authorizedTeachers
            .filter((teacher) => teacher.emailKey !== OWNER_ADMIN_EMAIL)
            .map((teacher) => (
              <div key={teacher.emailKey} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[#0b2a6f] dark:text-sky-100">{teacher.name}</p>
                  <p className="text-stone-500 dark:text-slate-400">{teacher.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRemoveTarget({
                      emailKey: teacher.emailKey,
                      label: `${teacher.name} (${teacher.email})`,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('நீக்கு', 'Revoke')}</span>
                </button>
              </div>
            ))}
        </div>
      </CmsSectionCard>

      <ConfirmDeleteDialog
        isOpen={Boolean(removeTarget)}
        title={t('ஆசிரியர் அனுமதியை நீக்கவும்', 'Revoke Teacher CMS Access')}
        itemName={removeTarget?.label || ''}
        busy={removing}
        onCancel={() => setRemoveTarget(null)}
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}
