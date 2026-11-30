import { ExternalLink } from 'lucide-react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { normalizeExternalHttpUrl, normalizeTelHref } from '../../utils/socialLinks';
import { FacebookLogoIcon } from '../common/FacebookLogoIcon';

interface FooterProps {
  onNavigate?: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { pick, t } = useSitePreferences();
  const { settings } = useSchoolContent();
  const facebookHref = normalizeExternalHttpUrl(settings.facebookUrl);
  const telHref = normalizeTelHref(settings.phone);

  return (
    <footer className="bg-[#0b2a6f] dark:bg-slate-950 text-blue-100 dark:text-slate-300 text-xs font-sans border-t-4 border-[#5aa9e6] dark:border-sky-500 mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-[#1739a6]/80 dark:border-slate-800">
          <div className="md:col-span-2 space-y-4">
            <div>
              <span className="font-serif text-lg font-bold text-white block mb-2">
                {settings.nameTa} / {settings.nameEn}
              </span>
              <p className="text-sky-200/85 dark:text-slate-400 text-xs max-w-sm leading-relaxed">
                {pick(settings.footerTagline)}
              </p>
            </div>

            {facebookHref && (
              <div>
                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-lg border border-[#5aa9e6]/45 dark:border-slate-700 bg-[#1739a6]/75 dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white hover:text-[#0b2a6f] hover:border-white dark:hover:bg-sky-400 dark:hover:text-slate-950 dark:hover:border-sky-400 transition-all duration-200"
                >
                  <FacebookLogoIcon className="w-4 h-4 text-sky-200 group-hover:text-current transition-colors shrink-0" />
                  <span>{t('கல்லூரி முகநூல் பக்கம்', 'Official Facebook Page')}</span>
                  <ExternalLink className="w-3 h-3 opacity-75 group-hover:opacity-100" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="md:col-start-3 md:col-span-2 text-left md:text-right">
            <h4 className="font-bold text-sky-200 uppercase tracking-wider mb-3">
              {pick(settings.footerContactHeading)}
            </h4>
            <p className="mb-2 tabular-nums">
              {t('அலுவலகம்', 'Office')}:{' '}
              <a
                href={telHref || `tel:${settings.phone}`}
                className="hover:text-white underline decoration-sky-400/50 underline-offset-4 transition-colors"
              >
                {settings.phone}
              </a>
            </p>
            <p className="mb-2">
              {t('மின்னஞ்சல்', 'Email')}:{' '}
              <a
                href={`mailto:${settings.email}`}
                className="hover:text-white underline decoration-sky-400/50 underline-offset-4 transition-colors"
              >
                {settings.email}
              </a>
            </p>
            <p>
              {t('முகவரி', 'Address')}: {pick(settings.locationFull)}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center text-sky-200/80 dark:text-slate-400 gap-4">
          <p>{pick(settings.copyright)}</p>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/cms')}
              className="inline-flex items-center min-h-[44px] py-2 text-sky-200 hover:text-white underline decoration-sky-400/60 underline-offset-4 cursor-pointer transition-colors"
            >
              {t('ஆசிரியர் உள்ளடக்கத் தளம்', 'Staff Website Manager')}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
