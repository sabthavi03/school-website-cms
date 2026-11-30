import { Quote, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { SafeImage } from '../components/common/SafeImage';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';
import { STAFF_GROUP_PHOTO } from '../data/administration';
import { StaffMember } from '../types/school';

function StaffDirectoryCard({
  member,
  featured = false,
}: {
  member: StaffMember;
  featured?: boolean;
}) {
  const { pick } = useSitePreferences();

  return (
    <div
      className={`group rounded-xl border transition-all duration-200 p-4 ${
        featured
          ? 'bg-[#f4f9fe] dark:bg-slate-900 border-[#1739a6] dark:border-sky-500'
          : 'bg-white dark:bg-slate-900 border-[#cfe3f6] dark:border-slate-800 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-[#f8fbff] dark:hover:bg-slate-800/80 shadow-2xs'
      }`}
    >
      <div className="min-w-0">
        <h4 className="font-serif font-bold text-sm text-[#0b2a6f] dark:text-sky-100 leading-snug break-words">
          {member.name}
        </h4>
        {member.role && (member.role.ta || member.role.en) && (
          <p className="font-sans text-xs font-semibold text-[#1f6fc0] dark:text-sky-400 mt-0.5">
            {pick(member.role)}
          </p>
        )}
        <p className="font-sans text-xs text-stone-600 dark:text-slate-400 mt-1 leading-snug">
          {member.qualifications}
        </p>
      </div>
    </div>
  );
}

interface AdministrationPageProps {
  initialQuery?: string;
}

export function AdministrationPage({ initialQuery = '' }: AdministrationPageProps) {
  const { pick, t } = useSitePreferences();
  const {
    settings,
    pageBanners,
    deputyPrincipals,
    pastPrincipals,
    teachingStaff,
    nonAcademicStaff,
  } = useSchoolContent();
  const banner = pageBanners.administration;
  const [staffQuery, setStaffQuery] = useState(initialQuery);

  useEffect(() => {
    setStaffQuery(initialQuery);
  }, [initialQuery]);

  const filteredTeachers = teachingStaff.filter((teacher) => {
    const q = staffQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      teacher.name.toLowerCase().includes(q) ||
      teacher.qualifications.toLowerCase().includes(q)
    );
  });

  const rawEyebrowTa = settings.principalDeskEyebrow.ta?.trim() || '';
  const rawEyebrowEn = settings.principalDeskEyebrow.en?.trim() || '';
  const principalEyebrow = {
    ta: !rawEyebrowTa || rawEyebrowTa === 'அதிபரின் உரை' ? 'அதிபரின் செய்தி' : rawEyebrowTa,
    en:
      !rawEyebrowEn ||
      rawEyebrowEn === 'From the Principal’s Desk' ||
      rawEyebrowEn === "From the Principal's Desk"
        ? 'Principal’s Message'
        : rawEyebrowEn,
  };

  const rawHeadingTa = settings.principalMessageHeading.ta?.trim() || '';
  const rawHeadingEn = settings.principalMessageHeading.en?.trim() || '';
  const principalHeading = {
    ta:
      !rawHeadingTa || rawHeadingTa === 'அதிபரின் செய்தி'
        ? 'அதிபர் உள்ளத்தில் இருந்து'
        : rawHeadingTa,
    en:
      !rawHeadingEn ||
      rawHeadingEn === "Principal's Message" ||
      rawHeadingEn === 'Principal’s Message'
        ? 'From the Principal’s Heart'
        : rawHeadingEn,
  };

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
          {/* Principal's Landscape Photograph & Message */}
          <section
            aria-label={pick(principalHeading)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start bg-[#f4f9fe] dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 sm:p-8 lg:p-10 shadow-xs"
          >
            <figure className="lg:col-span-6 flex flex-col gap-4 m-0">
              <div className="w-full aspect-[16/9] overflow-hidden border border-[#cfe3f6] dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xs">
                <SafeImage
                  src={settings.principalPortrait}
                  alt={t(
                    `${settings.principalName.ta} — அதிபர், ${settings.nameTa}`,
                    `${settings.principalName.en} — Principal, ${settings.nameEn}`
                  )}
                  loading="eager"
                  className="w-full h-full object-cover object-[50%_20%]"
                />
              </div>
              <figcaption className="pt-3 border-t border-[#cfe3f6] dark:border-slate-800 space-y-1">
                <p className="font-serif text-lg sm:text-xl font-bold text-[#0b2a6f] dark:text-sky-100">
                  {pick(settings.principalName)}
                </p>
                <p className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
                  {pick(settings.principalRole)} · {t('தற்போதைய அதிபர்', 'Current Principal')}
                </p>
                <p className="font-sans text-xs text-stone-600 dark:text-slate-400">
                  {settings.principalQualifications}
                </p>
              </figcaption>
            </figure>

            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#cfe3f6] dark:border-slate-800">
                  <div>
                    <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
                      {pick(principalEyebrow)}
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1">
                      {pick(principalHeading)}
                    </h2>
                  </div>
                  <Quote className="w-7 h-7 text-[#5aa9e6] dark:text-sky-400 shrink-0" aria-hidden="true" />
                </div>

                {pick(settings.principalMessageQuote).trim() && (
                  <blockquote className="font-serif text-base sm:text-lg italic font-medium text-[#0b2a6f] dark:text-sky-200 leading-relaxed py-3 border-y border-[#cfe3f6] dark:border-slate-800">
                    “{pick(settings.principalMessageQuote)}”
                  </blockquote>
                )}

                <div className="space-y-4 text-sm sm:text-base text-stone-700 dark:text-slate-300 leading-relaxed max-w-prose">
                  {settings.principalParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{pick(paragraph)}</p>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#cfe3f6] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 font-sans text-xs text-stone-600 dark:text-slate-400">
                <span className="font-semibold text-[#0b2a6f] dark:text-sky-200">
                  — {pick(settings.principalName)}
                </span>
                <span>{settings.principalQualifications}</span>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100">
              {pick(settings.deputiesHeading)}
            </h2>
            <div className="overflow-x-auto border border-[#cfe3f6] dark:border-slate-800">
              <table className="w-full text-left border-collapse font-sans text-sm">
                <thead className="bg-[#f4f9fe] dark:bg-slate-900 text-[#0b2a6f] dark:text-sky-200">
                  <tr>
                    <th className="py-3 px-4 border-b border-[#cfe3f6] dark:border-slate-800 font-semibold">
                      {t('பெயர்', 'Name')}
                    </th>
                    <th className="py-3 px-4 border-b border-[#cfe3f6] dark:border-slate-800 font-semibold">
                      {t('பதவி', 'Position')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {deputyPrincipals.map((row, idx) => (
                    <tr
                      key={row.id || idx}
                      className="border-b border-[#e1eefa] dark:border-slate-800 last:border-b-0 bg-white dark:bg-slate-950 hover:bg-[#f8fbff] dark:hover:bg-slate-900 transition-colors"
                    >
                      <td className="py-3 px-4">{row.name}</td>
                      <td className="py-3 px-4 font-medium text-[#0b2a6f] dark:text-sky-200">
                        {pick(row.role)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100">
              {pick(settings.pastPrincipalsHeading)}
            </h2>
            <div className="overflow-x-auto border border-[#cfe3f6] dark:border-slate-800">
              <table className="w-full text-left border-collapse font-sans text-sm">
                <thead className="bg-[#f4f9fe] dark:bg-slate-900 text-[#0b2a6f] dark:text-sky-200">
                  <tr>
                    <th className="py-3 px-4 border-b border-[#cfe3f6] dark:border-slate-800 font-semibold">
                      {t('காலம்', 'Tenure')}
                    </th>
                    <th className="py-3 px-4 border-b border-[#cfe3f6] dark:border-slate-800 font-semibold">
                      {t('பெயர்', 'Principal')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pastPrincipals.map((item, idx) => (
                    <tr
                      key={item.id || `${item.name.en}-${idx}`}
                      className="border-b border-[#e1eefa] dark:border-slate-800 last:border-b-0 odd:bg-white dark:odd:bg-slate-950 even:bg-[#f8fbff] dark:even:bg-slate-900/60 hover:bg-[#eaf4fd]/60 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <td className="py-2.5 px-4 tabular-nums whitespace-nowrap text-stone-600 dark:text-slate-400">
                        {pick(item.period)}
                      </td>
                      <td className="py-2.5 px-4 text-[#1b2840] dark:text-slate-200 font-medium">
                        {pick(item.name)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-6">
            <figure className="space-y-3 m-0">
              <div className="w-full aspect-[16/9] max-h-[480px] rounded-2xl overflow-hidden border border-[#cfe3f6] dark:border-slate-800 bg-[#eaf4fd] dark:bg-slate-900 shadow-sm">
                <SafeImage
                  src={settings.staffGroupPhoto || STAFF_GROUP_PHOTO}
                  alt={t(
                    `கோண்டாவில் இந்துக் கல்லூரி ஆசிரியர் மற்றும் ஊழியர் குழாம் குழுப் புகைப்படம்`,
                    `Kondavil Hindu College Faculty and Staff Group Photograph`
                  )}
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-stone-600 dark:text-slate-400">
                <span className="font-semibold text-[#0b2a6f] dark:text-sky-200">
                  {pick(settings.staffGroupCaption)}
                </span>
                <span className="tabular-nums">
                  {t(
                    `${teachingStaff.length + nonAcademicStaff.length + 1} உறுப்பினர்கள்`,
                    `${teachingStaff.length + nonAcademicStaff.length + 1} Staff Members`
                  )}
                </span>
              </figcaption>
            </figure>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#cfe3f6] dark:border-slate-800 pt-2">
              <h2 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100">
                {pick(settings.teachingStaffHeading)} ({filteredTeachers.length})
              </h2>

              <div className="relative w-full sm:w-80">
                <Search
                  className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={staffQuery}
                  onChange={(e) => setStaffQuery(e.target.value)}
                  placeholder={t('பெயர் அல்லது தகுதி...', 'Filter by name or qualification...')}
                  aria-label={t('ஆசிரியர் தேடல்', 'Search teaching staff')}
                  className="w-full rounded-full pl-10 pr-4 py-2 text-xs font-sans bg-[#f4f9fe]/70 dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 text-[#1b2840] dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 hover:border-[#5aa9e6] hover:bg-white dark:hover:bg-slate-800/90 hover:shadow-xs focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1739a6] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1739a6]/15 dark:focus:ring-sky-400/20 transition-all duration-200"
                />
              </div>
            </div>

            {filteredTeachers.length === 0 ? (
              <p className="font-sans text-sm text-stone-500 dark:text-slate-400 py-8 text-center border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe] dark:bg-slate-900">
                {t('பொருந்தும் ஆசிரியர் விபரம் காணப்படவில்லை.', 'No matching teaching staff found.')}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTeachers.map((teacher, idx) => (
                  <StaffDirectoryCard key={teacher.id || `${teacher.name}-${idx}`} member={teacher} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100 pb-3 border-b border-[#cfe3f6] dark:border-slate-800">
              {pick(settings.nonAcademicHeading)}
            </h2>
            {nonAcademicStaff.length === 0 ? (
              <p className="font-sans text-sm text-stone-500 dark:text-slate-400 py-6 text-center border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe] dark:bg-slate-900">
                {t('கல்விசாரா ஊழியர் விபரம் எதுவும் இல்லை.', 'No non-academic staff listed.')}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {nonAcademicStaff.map((staff, idx) => (
                  <StaffDirectoryCard key={staff.id || `${staff.name}-${idx}`} member={staff} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
    </div>
  );
}
