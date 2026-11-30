import { Lock, Mail, MapPin, Moon, Phone, Sun } from 'lucide-react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { normalizeExternalHttpUrl, normalizeTelHref } from '../../utils/socialLinks';
import { FacebookLogoIcon } from '../common/FacebookLogoIcon';

interface TopContactBarProps {
  onNavigate?: (path: string) => void;
  isOverlay?: boolean;
}

export function TopContactBar({ onNavigate, isOverlay = false }: TopContactBarProps) {
  const { theme, setTheme, language, setLanguage, pick, t } = useSitePreferences();
  const { settings } = useSchoolContent();
  const facebookHref = normalizeExternalHttpUrl(settings.facebookUrl);
  const telHref = normalizeTelHref(settings.phone);

  return (
    <div
      className={`text-xs py-1.5 border-b font-sans transition-colors duration-300 ${
        isOverlay
          ? 'bg-transparent text-slate-100 border-white/20'
          : 'bg-[#0b2a6f]/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-100 dark:text-slate-200 border-[#1739a6] dark:border-slate-800'
      }`}
    >
      <div className="max-w-[88rem] mx-auto px-4 sm:px-6 flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-4 sm:gap-6">
          <a
            href={telHref || `tel:${settings.phone}`}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 tabular-nums drop-shadow-[0_1px_2px_rgba(2,10,30,0.6)]"
          >
            <Phone className="w-3.5 h-3.5 text-sky-200" aria-hidden="true" />
            <span>{settings.phone}</span>
          </a>
          <a
            href={`mailto:${settings.email}`}
            className="hidden sm:inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 drop-shadow-[0_1px_2px_rgba(2,10,30,0.6)]"
          >
            <Mail className="w-3.5 h-3.5 text-sky-200" aria-hidden="true" />
            <span>{settings.email}</span>
          </a>
          <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 drop-shadow-[0_1px_2px_rgba(2,10,30,0.6)]">
            <MapPin className="w-3.5 h-3.5 text-sky-200" aria-hidden="true" />
            <span>{pick(settings.locationShort)}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {facebookHref && (
            <a
              href={facebookHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('கல்லூரி முகநூல் பக்கம் (Facebook)', 'College Facebook Page')}
              title={t('கல்லூரி முகநூல் பக்கம் (Facebook)', 'College Facebook Page')}
              className={`group inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 min-h-[36px] sm:min-h-0 rounded-lg border text-[11px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 ${
                isOverlay
                  ? 'border-white/30 bg-white/10 backdrop-blur-xs text-white hover:bg-white hover:text-[#0b2a6f] hover:border-white'
                  : 'border-[#5aa9e6]/50 dark:border-slate-700 bg-[#1739a6]/80 dark:bg-slate-950 text-white hover:bg-white hover:text-[#0b2a6f] hover:border-white dark:hover:bg-sky-400 dark:hover:text-slate-950 dark:hover:border-sky-400'
              }`}
            >
              <FacebookLogoIcon className="w-3.5 h-3.5 text-sky-200 group-hover:text-current transition-colors shrink-0" />
              <span className="hidden lg:inline">Facebook</span>
            </a>
          )}

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/cms')}
              className={`group inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-1 min-h-[36px] sm:min-h-0 rounded-lg border text-[11px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                isOverlay
                  ? 'border-white/30 bg-white/10 backdrop-blur-xs text-white hover:bg-white hover:text-[#0b2a6f] hover:border-white'
                  : 'border-[#5aa9e6]/50 dark:border-slate-700 bg-[#1739a6]/80 dark:bg-slate-950 text-white hover:bg-white hover:text-[#0b2a6f] hover:border-white dark:hover:bg-sky-400 dark:hover:text-slate-950 dark:hover:border-sky-400'
              }`}
            >
              <Lock className="w-3 h-3 text-sky-200 group-hover:text-current transition-colors" aria-hidden="true" />
              <span>{pick(settings.topBarStaffLabel)}</span>
            </button>
          )}

          <div
            role="group"
            aria-label={t('மொழி தெரிவு', 'Language Selection')}
            className={`inline-flex items-center p-0.5 rounded-lg border gap-0.5 ${
              isOverlay
                ? 'border-white/30 bg-white/10 backdrop-blur-xs'
                : 'border-[#5aa9e6]/50 dark:border-slate-700 bg-[#1739a6]/60 dark:bg-slate-950'
            }`}
          >
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              aria-pressed={language === 'ta'}
              className={`px-2.5 py-1.5 sm:py-0.5 min-h-[32px] sm:min-h-0 rounded-md text-[11px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'ta'
                  ? 'bg-white text-[#0b2a6f] shadow-xs dark:bg-sky-400 dark:text-slate-950'
                  : 'text-blue-100 hover:bg-white/15 hover:text-white dark:text-slate-300'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-2.5 py-1.5 sm:py-0.5 min-h-[32px] sm:min-h-0 rounded-md text-[11px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-[#0b2a6f] shadow-xs dark:bg-sky-400 dark:text-slate-950'
                  : 'text-blue-100 hover:bg-white/15 hover:text-white dark:text-slate-300'
              }`}
            >
              English
            </button>
          </div>

          <div
            role="group"
            aria-label={t('தோற்ற முறை', 'Color Theme')}
            className={`inline-flex items-center p-0.5 rounded-lg border gap-0.5 ${
              isOverlay
                ? 'border-white/30 bg-white/10 backdrop-blur-xs'
                : 'border-[#5aa9e6]/50 dark:border-slate-700 bg-[#1739a6]/60 dark:bg-slate-950'
            }`}
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              aria-label={t('ஒளி முறை', 'Light mode')}
              title={t('ஒளி முறை', 'Light mode')}
              className={`inline-flex items-center justify-center p-1.5 sm:p-1 min-w-[32px] min-h-[32px] sm:min-w-0 sm:min-h-0 rounded-md transition-all duration-200 shrink-0 cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-[#0b2a6f] shadow-xs'
                  : 'text-blue-100 hover:bg-white/15 hover:text-white dark:text-slate-300'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              aria-label={t('இருள் முறை', 'Dark mode')}
              title={t('இருள் முறை', 'Dark mode')}
              className={`inline-flex items-center justify-center p-1.5 sm:p-1 min-w-[32px] min-h-[32px] sm:min-w-0 sm:min-h-0 rounded-md transition-all duration-200 shrink-0 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-sky-400 text-slate-950 shadow-xs'
                  : 'text-blue-100 hover:bg-white/15 hover:text-white dark:text-slate-300'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
