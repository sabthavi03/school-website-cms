import { ExternalLink, MapPin } from 'lucide-react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';

export function CampusMap() {
  const { language, t, pick } = useSitePreferences();
  const { settings } = useSchoolContent();

  const rawQuery =
    settings.mapsQuery?.trim() || 'Kondavil Hindu College, Jaffna, Sri Lanka';
  const encodedQuery = encodeURIComponent(rawQuery);
  const langParam = language === 'ta' ? 'ta' : 'en';

  const embedUrl = `https://maps.google.com/maps?q=${encodedQuery}&hl=${langParam}&z=16&ie=UTF8&iwloc=&output=embed`;
  const externalMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return (
    <div className="flex flex-col h-full rounded-2xl border border-[#cfe3f6] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
      <div className="h-[380px] sm:h-[420px] lg:flex-1 lg:min-h-[420px] w-full relative bg-[#eaf4fd] dark:bg-slate-950">
        <iframe
          title={t(
            `${settings.nameTa} அமைவிட வரைபடம்`,
            `${settings.nameEn} Location Map`
          )}
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full border-0"
          allowFullScreen
        />
      </div>

      <div className="px-4 py-3 bg-[#f4f9fe] dark:bg-slate-900 border-t border-[#cfe3f6] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-stone-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          <MapPin className="w-3.5 h-3.5 text-[#1f6fc0] dark:text-sky-400 shrink-0" aria-hidden="true" />
          <span className="truncate">{pick(settings.locationFull)}</span>
        </span>
        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#1739a6] dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
        >
          <span>{t('Google Maps-இல் திறக்க', 'Open in Google Maps')}</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
