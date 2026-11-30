import { ChevronRight, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { SafeImage } from '../components/common/SafeImage';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';
import { ClubInfo } from '../types/school';
import { getDefaultClubCover } from '../utils/campusAssets';

export function ExtraCurricularPage() {
  const { pick, t } = useSitePreferences();
  const { clubs, parliamentExecutive, settings, pageBanners } =
    useSchoolContent();
  const banner = pageBanners['extra-curricular'];
  const [selectedClub, setSelectedClub] = useState<{ club: ClubInfo; coverUrl: string } | null>(
    null
  );

  useEffect(() => {
    if (!selectedClub) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedClub(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedClub]);

  return (
    <div>
      <PageHeroBanner
        title={pick(banner.title)}
        description={pick(banner.description)}
        imageSrc={banner.imageSrc}
      />

      <div className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="space-y-14 text-stone-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
            <section className="space-y-5">
              <h2 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100">
                {pick(settings.clubsHeading)} ({clubs.length})
              </h2>

              {clubs.length === 0 ? (
                <p className="font-sans text-sm text-stone-500 dark:text-slate-400 py-6 text-center border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe] dark:bg-slate-900">
                  {t('கழகங்கள் எதுவும் பதிவிடப்படவில்லை.', 'No clubs or societies listed yet.')}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                  {clubs.map((club, idx) => {
                    const key = club.id || `${club.name.en}-${idx}`;
                    const coverUrl = club.coverSrc || getDefaultClubCover(club.order ?? idx);

                    return (
                      <article
                        key={key}
                        className="group h-full flex flex-col rounded-2xl border border-[#cfe3f6] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:shadow-md transition-all duration-200 overflow-hidden"
                      >
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#061844] shrink-0">
                          <SafeImage
                            src={coverUrl}
                            alt={pick(club.name)}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#030e2c]/95 via-[#061844]/40 to-transparent pointer-events-none"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-tr from-[#030e2c]/70 via-transparent to-transparent pointer-events-none"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-4 z-10">
                            <h3 className="font-serif font-bold text-lg text-white leading-snug line-clamp-2 drop-shadow-[0_2px_8px_rgba(2,10,30,0.85)]">
                              {pick(club.name)}
                            </h3>
                          </div>
                        </div>

                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="font-sans text-xs text-stone-600 dark:text-slate-400 space-y-1">
                            <span className="font-semibold text-[#1f6fc0] dark:text-sky-400 block">
                              {t('பொறுப்பாசிரியர்:', 'Teacher-in-Charge:')}
                            </span>
                            <p className="leading-relaxed text-stone-700 dark:text-slate-300 line-clamp-2 min-h-[2.45rem]">
                              {pick(club.teacherInCharge)}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[#e1eefa] dark:border-slate-800 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 font-sans text-[11px] text-stone-500 dark:text-slate-400 tabular-nums">
                              <Users className="w-3.5 h-3.5 text-[#1f6fc0] dark:text-sky-400" aria-hidden="true" />
                              {club.members.length > 0
                                ? t(`${club.members.length} உறுப்பினர்`, `${club.members.length} members`)
                                : t('ஆசிரியர் வழிநடத்தல்', 'Faculty guided')}
                            </span>

                            <button
                              type="button"
                              onClick={() => setSelectedClub({ club, coverUrl })}
                              className="group/btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-sans text-xs font-semibold text-[#1739a6] dark:text-sky-300 bg-[#f4f9fe] dark:bg-slate-800/80 border border-[#cfe3f6] dark:border-slate-700 hover:bg-[#1739a6] hover:text-white hover:border-[#1739a6] dark:hover:bg-sky-400 dark:hover:text-slate-950 dark:hover:border-sky-400 hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400"
                            >
                              <span>{t('விபரம் காண்க', 'View Details')}</span>
                              <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            <hr className="border-t border-[#cfe3f6] dark:border-slate-800" />

            {/* Full-Width Student Parliament Section */}
            <section className="w-full space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="font-sans text-xs font-semibold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
                    {pick(settings.parliamentEyebrow)}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1">
                    {pick(settings.parliamentHeading)}
                  </h2>
                </div>
                <p className="font-sans text-xs font-semibold text-stone-500 dark:text-slate-400 tabular-nums">
                  {pick(settings.parliamentBoardLabel)} · {parliamentExecutive.length}
                </p>
              </div>

              {parliamentExecutive.length === 0 ? (
                <p className="font-sans text-sm text-stone-500 dark:text-slate-400 py-8 text-center rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe] dark:bg-slate-900">
                  {t('மாணவர் பாராளுமன்ற விபரங்கள் எதுவும் இல்லை.', 'No student parliament entries listed yet.')}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {parliamentExecutive.map((role, idx) => {
                    const rawText = pick(role.title);
                    const colonIndex = rawText.indexOf(':');
                    const hasSplit = colonIndex > 0 && colonIndex < rawText.length - 1;
                    const positionLabel = hasSplit ? rawText.slice(0, colonIndex).trim() : '';
                    const memberName = hasSplit ? rawText.slice(colonIndex + 1).trim() : rawText;

                    return (
                      <div
                        key={role.id || idx}
                        className="rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe]/70 dark:bg-slate-900 p-4 sm:p-5 flex items-start gap-3.5 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-white dark:hover:bg-slate-800/80 transition-colors shadow-2xs"
                      >
                        <span className="font-sans text-xs font-bold text-[#1f6fc0] dark:text-sky-400 tabular-nums pt-0.5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          {hasSplit ? (
                            <>
                              <p className="font-sans text-xs font-semibold text-[#1f6fc0] dark:text-sky-400 leading-snug">
                                {positionLabel}
                              </p>
                              <p className="font-serif font-bold text-base text-[#0b2a6f] dark:text-sky-100 mt-1 leading-snug break-words">
                                {memberName}
                              </p>
                            </>
                          ) : (
                            <p className="font-serif font-bold text-sm sm:text-base text-[#0b2a6f] dark:text-sky-100 leading-snug break-words">
                              {memberName}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {selectedClub && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="club-detail-heading"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedClub(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#061844] shrink-0">
              <SafeImage
                src={selectedClub.coverUrl}
                alt={pick(selectedClub.club.name)}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#030e2c]/95 via-[#061844]/40 to-transparent pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-[#030e2c]/70 via-transparent to-transparent pointer-events-none"
              />
              <button
                type="button"
                onClick={() => setSelectedClub(null)}
                aria-label={t('மூடு', 'Close dialog')}
                className="absolute top-3 right-3 z-20 p-2 rounded-full bg-[#030e2c]/70 hover:bg-[#030e2c] hover:scale-105 text-white border border-white/25 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-5 z-10">
                <h3
                  id="club-detail-heading"
                  className="font-serif text-xl sm:text-2xl font-bold text-white leading-snug drop-shadow-[0_2px_8px_rgba(2,10,30,0.85)]"
                >
                  {pick(selectedClub.club.name)}
                </h3>
              </div>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 font-sans text-sm text-stone-700 dark:text-slate-300">
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
                  {t('பொறுப்பாசிரியர்', 'Teacher-in-Charge')}
                </h4>
                <p className="leading-relaxed text-stone-800 dark:text-slate-200">
                  {pick(selectedClub.club.teacherInCharge)}
                </p>
              </div>

              {selectedClub.club.members.length > 0 && (
                <div className="space-y-2 pt-4 border-t border-[#e1eefa] dark:border-slate-800">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
                    {t('மன்ற உறுப்பினர்கள்', 'Office Bearers & Members')} ({selectedClub.club.members.length})
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700 dark:text-slate-300">
                    {selectedClub.club.members.map((member, mIdx) => (
                      <li key={mIdx}>{pick(member)}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-[#e1eefa] dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedClub(null)}
                  className="rounded-lg px-4 py-2 bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 text-white text-xs font-semibold transition-all duration-200 cursor-pointer"
                >
                  {t('மூடு', 'Close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
