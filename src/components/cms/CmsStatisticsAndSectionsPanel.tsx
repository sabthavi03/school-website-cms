import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { SiteSettings } from '../../types/school';
import { BilingualField, CmsSectionCard } from './CmsUiPrimitives';

interface StatusNotify {
  (type: 'success' | 'error', message: string): void;
}

export function CmsStatisticsPanel({ notify }: { notify: StatusNotify }) {
  const { pick, t } = useSitePreferences();
  const { settings, saveSiteSettings, teachingStaff } = useSchoolContent();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(draft, ['statistics']);
      notify(
        'success',
        t(
          'முகப்புப் புள்ளிவிவரங்கள் & பரீட்சைப் பெறுபேறுகள் சேமிக்கப்பட்டு வெளியிடப்பட்டன.',
          'Homepage statistics, examination pass rates & quality indicators saved!'
        )
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save statistics.';
      if (!msg.startsWith('{"error":')) {
        console.error('CMS Statistics Save Error:', err);
      }
      notify('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 text-[#1b2840] dark:text-slate-100 focus:outline-none focus:border-[#1739a6] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200';

  const cardColorLabels = [
    t('அட்டை 1 · அடர் நீலம்', 'Card 1 · Dark Blue'),
    t('அட்டை 2 · இளம் நீலம்', 'Card 2 · Light Blue'),
    t('அட்டை 3 · வெள்ளை', 'Card 3 · Crisp White'),
    t('அட்டை 4 · அரச நீலம்', 'Card 4 · Royal Blue'),
  ];

  const foundedYear = parseInt(draft.establishedYear, 10) || 1878;
  const autoYearsLegacy = Math.max(1, new Date().getFullYear() - foundedYear);
  const autoTeachers = teachingStaff.length || 49;
  const autoLatestQuality =
    draft.qualityIndicators[draft.qualityIndicators.length - 1]?.overallScore ?? 73;

  const SaveButton = () => (
    <button
      type="submit"
      disabled={saving}
      className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold cursor-pointer transition-all duration-200"
    >
      {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
      <span>{saving ? t('சேமிக்கிறது...', 'Saving...') : t('புள்ளிவிவரங்களைச் சேமி', 'Save Statistics')}</span>
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Homepage Animated Counter Cards (Number Value & Suffix Only) */}
      <CmsSectionCard
        title={t('முகப்புப் பக்கப் புள்ளிவிவர அட்டைகள்', 'Homepage Animated Statistics Cards')}
        description={t(
          'முகப்புப் பக்கத்திலுள்ள 4 வண்ணப் புள்ளிவிவர அட்டைகளின் எண் மதிப்பு மற்றும் பின்குறியீட்டை (+ / %) மட்டும் இங்கே மாற்றலாம்.',
          'Update the number value and suffix (+ / %) for each of the 4 homepage counter cards.'
        )}
        action={<SaveButton />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {draft.impactCards.map((card, idx) => {
            const effectiveValue =
              card.autoSource === 'teachers'
                ? autoTeachers
                : card.autoSource === 'legacy'
                  ? autoYearsLegacy
                  : card.autoSource === 'quality'
                    ? autoLatestQuality
                    : card.value;

            return (
              <div
                key={card.id || idx}
                className="p-4 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e1eefa] dark:border-slate-800">
                  <div>
                    <span className="font-sans text-[11px] font-bold text-[#1f6fc0] dark:text-sky-400 block">
                      {cardColorLabels[idx % cardColorLabels.length]}
                    </span>
                    <span className="font-serif text-sm font-bold text-[#0b2a6f] dark:text-sky-100">
                      {pick(card.label)}
                    </span>
                  </div>
                  <span className="font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 tabular-nums">
                    {effectiveValue}
                    {card.suffix}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                      {t('எண் மதிப்பு', 'Number Value')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={1000000}
                      step="0.1"
                      value={card.autoSource === 'none' ? card.value : effectiveValue}
                      onChange={(e) => {
                        const raw = Number(e.target.value);
                        const parsed = Math.max(
                          0,
                          Math.min(1000000, Math.round((Number.isFinite(raw) ? raw : 0) * 10) / 10)
                        );
                        setDraft((prev) => {
                          const next = [...prev.impactCards];
                          next[idx] = {
                            ...next[idx],
                            autoSource: 'none',
                            value: parsed,
                          };
                          return { ...prev, impactCards: next };
                        });
                      }}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
                      {t('பின்குறியீடு (எ.கா. + / %)', 'Suffix (e.g. + or %)')}
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      value={card.suffix}
                      onChange={(e) => {
                        const next = [...draft.impactCards];
                        next[idx] = { ...card, suffix: e.target.value };
                        setDraft({ ...draft, impactCards: next });
                      }}
                      placeholder="+ / %"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CmsSectionCard>

      {/* 2. G.C.E. A/L Pass Rates (Year & Pass Rate Only) */}
      <CmsSectionCard
        title={`${t('க.பொ.த (உயர்தரம்) சித்தி வீதம்', 'G.C.E. (A/L) Pass Rates')} (${draft.alPassRates.length})`}
        description={t(
          'உயர்தரப் பரீட்சையின் ஆண்டு மற்றும் சித்தி வீதத்தை (%) இங்கே திருத்தலாம், சேர்க்கலாம் அல்லது நீக்கலாம்.',
          'Edit, add, or remove the examination year and pass rate (%) for G.C.E. (A/L).'
        )}
        action={
          draft.alPassRates.length < 8 ? (
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  alPassRates: [
                    ...draft.alPassRates,
                    { year: '2026', passRate: 85, highlight: { ta: 'சிறப்புப் பெறுபேறு', en: 'Strong Results' } },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('ஆண்டு சேர்க்க', 'Add Year')}</span>
            </button>
          ) : undefined
        }
      >
        <div className="space-y-3">
          {draft.alPassRates.map((row, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div>
                  <label className="block font-sans text-[11px] font-bold text-[#0b2a6f] dark:text-sky-200">
                    {t('ஆண்டு', 'Year')}
                  </label>
                  <input
                    type="text"
                    value={row.year}
                    onChange={(e) => {
                      const next = [...draft.alPassRates];
                      next[idx] = { ...row, year: e.target.value };
                      setDraft({ ...draft, alPassRates: next });
                    }}
                    className="w-28 px-3 py-1.5 text-xs font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-sans text-[11px] font-bold text-[#0b2a6f] dark:text-sky-200">
                    {t('சித்தி (%)', 'Pass Rate (%)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.1"
                    value={row.passRate}
                    onChange={(e) => {
                      const next = [...draft.alPassRates];
                      next[idx] = {
                        ...row,
                        passRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                      };
                      setDraft({ ...draft, alPassRates: next });
                    }}
                    className="w-28 px-3 py-1.5 text-xs font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 tabular-nums"
                  />
                </div>
              </div>

              {draft.alPassRates.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      alPassRates: draft.alPassRates.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('நீக்கு', 'Remove')}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* 3. G.C.E. O/L Qualified for A/L Entry (Year & Pass Rate Only) */}
      <CmsSectionCard
        title={`${t('க.பொ.த (சா/த) — உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர்', 'G.C.E. (O/L) Pass Rates')} (${draft.olPassRates.length})`}
        description={t(
          'சாதாரண தரப் பரீட்சையின் ஆண்டு மற்றும் சித்தி வீதத்தை (%) இங்கே திருத்தலாம், சேர்க்கலாம் அல்லது நீக்கலாம்.',
          'Edit, add, or remove the examination year and pass rate (%) for G.C.E. (O/L).'
        )}
        action={
          draft.olPassRates.length < 8 ? (
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  olPassRates: [
                    ...draft.olPassRates,
                    {
                      year: '2026',
                      passRate: 90,
                      highlight: {
                        ta: 'உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர்',
                        en: 'Qualified for G.C.E. (A/L) Entry',
                      },
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('ஆண்டு சேர்க்க', 'Add Year')}</span>
            </button>
          ) : undefined
        }
      >
        <div className="space-y-3">
          {draft.olPassRates.map((row, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div>
                  <label className="block font-sans text-[11px] font-bold text-[#0b2a6f] dark:text-sky-200">
                    {t('ஆண்டு', 'Year')}
                  </label>
                  <input
                    type="text"
                    value={row.year}
                    onChange={(e) => {
                      const next = [...draft.olPassRates];
                      next[idx] = { ...row, year: e.target.value };
                      setDraft({ ...draft, olPassRates: next });
                    }}
                    className="w-28 px-3 py-1.5 text-xs font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-sans text-[11px] font-bold text-[#0b2a6f] dark:text-sky-200">
                    {t('உ/த தகுதி (%)', 'Pass Rate (%)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.1"
                    value={row.passRate}
                    onChange={(e) => {
                      const next = [...draft.olPassRates];
                      next[idx] = {
                        ...row,
                        passRate: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                      };
                      setDraft({ ...draft, olPassRates: next });
                    }}
                    className="w-28 px-3 py-1.5 text-xs font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 tabular-nums"
                  />
                </div>
              </div>

              {draft.olPassRates.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      olPassRates: draft.olPassRates.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('நீக்கு', 'Remove')}</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </CmsSectionCard>

      {/* 4. School Quality Indicators (Year & Score Only) */}
      <CmsSectionCard
        title={`${t('பாடசாலை பண்புத்தரச் சுட்டிகள்', 'School Quality Indicators')} (${draft.qualityIndicators.length})`}
        description={t(
          'பாடசாலை பண்புத்தரச் சுட்டிகளின் ஆண்டு மற்றும் மொத்தப் புள்ளியை (%) இங்கே திருத்தலாம், சேர்க்கலாம் அல்லது நீக்கலாம்.',
          'Edit, add, or remove the year and overall score (%) for School Quality Indicators.'
        )}
        action={
          draft.qualityIndicators.length < 6 ? (
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  qualityIndicators: [
                    ...draft.qualityIndicators,
                    { year: '2026', overallScore: 95, band: { ta: 'அதிசிறந்த தரம்', en: 'Benchmark Excellence' } },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('ஆண்டு சேர்க்க', 'Add Year')}</span>
            </button>
          ) : undefined
        }
      >
        <div className="space-y-3">
          {draft.qualityIndicators.map((entry, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div>
                  <label className="block font-sans text-[11px] font-bold text-[#0b2a6f] dark:text-sky-200">
                    {t('ஆண்டு', 'Year')}
                  </label>
                  <input
                    type="text"
                    value={entry.year}
                    onChange={(e) => {
                      const next = [...draft.qualityIndicators];
                      next[idx] = { ...entry, year: e.target.value };
                      setDraft({ ...draft, qualityIndicators: next });
                    }}
                    className="w-28 px-3 py-1.5 text-xs font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-sans text-[11px] font-bold text-[#0b2a6f] dark:text-sky-200">
                    {t('மொத்தப் புள்ளி (%)', 'Overall Score (%)')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.1"
                    value={entry.overallScore}
                    onChange={(e) => {
                      const next = [...draft.qualityIndicators];
                      next[idx] = {
                        ...entry,
                        overallScore: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                      };
                      setDraft({ ...draft, qualityIndicators: next });
                    }}
                    className="w-28 px-3 py-1.5 text-xs font-sans rounded-lg bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 tabular-nums"
                  />
                </div>
              </div>

              {draft.qualityIndicators.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      qualityIndicators: draft.qualityIndicators.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t('நீக்கு', 'Remove')}</span>
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <SaveButton />
        </div>
      </CmsSectionCard>
    </form>
  );
}

export function CmsSectionsPanel({ notify }: { notify: StatusNotify }) {
  const { t } = useSitePreferences();
  const { settings, saveSiteSettings } = useSchoolContent();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(draft, ['sections']);
      notify(
        'success',
        t(
          'மாணவர் ஒழுக்க விதிகள் சேமிக்கப்பட்டு வெளியிடப்பட்டன.',
          'Student code of conduct guidelines saved!'
        )
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save student code of conduct.');
    } finally {
      setSaving(false);
    }
  };

  const SaveButton = () => (
    <button
      type="submit"
      disabled={saving}
      className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-4 py-2 font-sans text-xs font-semibold cursor-pointer transition-all duration-200"
    >
      {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
      <span>{saving ? t('சேமிக்கிறது...', 'Saving...') : t('விதிகளைச் சேமி', 'Save Conduct Rules')}</span>
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <CmsSectionCard
        title={`${t('மாணவர் ஒழுக்க விதிப் பட்டியல்', 'Student Code of Conduct Guidelines')} (${draft.studentConductRules.length})`}
        description={t(
          'மாணவர் பக்கத்தில் தோன்றும் ஒழுக்க விதிகளை இங்கே சேர்க்கலாம், திருத்தலாம் அல்லது நீக்கலாம்.',
          'Add, edit, or remove the Student Code of Conduct guidelines displayed on the Students page.'
        )}
        action={
          <div className="flex items-center gap-2">
            {draft.studentConductRules.length < 15 && (
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    studentConductRules: [...draft.studentConductRules, { ta: '', en: '' }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('விதி சேர்க்க', 'Add Guideline')}</span>
              </button>
            )}
            <SaveButton />
          </div>
        }
      >
        <div className="space-y-3">
          {draft.studentConductRules.map((rule, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs font-bold text-[#1f6fc0] tabular-nums">
                  {t(`விதி ${idx + 1}`, `Guideline #${idx + 1}`)}
                </span>
                {draft.studentConductRules.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        studentConductRules: draft.studentConductRules.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t('நீக்கு', 'Remove')}</span>
                  </button>
                )}
              </div>
              <BilingualField
                labelTa=""
                labelEn=""
                valueTa={rule.ta}
                valueEn={rule.en}
                onChangeTa={(ta) => {
                  const next = [...draft.studentConductRules];
                  next[idx] = { ...rule, ta };
                  setDraft({ ...draft, studentConductRules: next });
                }}
                onChangeEn={(en) => {
                  const next = [...draft.studentConductRules];
                  next[idx] = { ...rule, en };
                  setDraft({ ...draft, studentConductRules: next });
                }}
                multiline
                rows={2}
              />
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <SaveButton />
        </div>
      </CmsSectionCard>
    </form>
  );
}
