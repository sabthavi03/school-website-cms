import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { PRIMARY_NAV_ITEMS } from '../../data/navigation';
import { SafeImage } from '../common/SafeImage';
import { MobileMenu } from './MobileMenu';
import { SiteSearchBar } from './SiteSearchBar';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isScrolled?: boolean;
}

export function Header({ currentPath, onNavigate, isScrolled = false }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { language, pick, t } = useSitePreferences();
  const { settings } = useSchoolContent();

  const isOverlay = !isScrolled && !mobileOpen;

  const handleNav = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`border-b transition-all duration-300 ${
        isOverlay
          ? 'bg-transparent border-white/15 text-white'
          : 'bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-[#cfe3f6] dark:border-slate-800 text-[#0b2a6f] dark:text-slate-100 shadow-sm'
      }`}
    >
      <div className="max-w-[88rem] mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16 sm:h-20 gap-2.5 sm:gap-3 xl:gap-4">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className={`flex items-center gap-2.5 sm:gap-3 text-left group min-w-0 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isOverlay
                ? 'focus-visible:outline-white'
                : 'focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400'
            }`}
          >
            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-[1.03] border ${
                isOverlay
                  ? 'border-white/40 ring-1 ring-white/25'
                  : 'border-[#cfe3f6] dark:border-slate-700'
              }`}
            >
              <SafeImage
                src={settings.logoSrc}
                alt={t('கல்லூரி இலச்சினை', 'Kondavil Hindu College Crest')}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <span
                className={`block font-serif text-[13px] sm:text-base xl:text-[15px] 2xl:text-base font-bold tracking-wide leading-snug sm:whitespace-nowrap transition-colors ${
                  isOverlay
                    ? 'text-white drop-shadow-[0_1px_4px_rgba(2,10,30,0.65)] group-hover:text-sky-100'
                    : 'text-[#0b2a6f] dark:text-sky-200 group-hover:text-[#1739a6] dark:group-hover:text-white'
                }`}
              >
                {language === 'ta' ? settings.nameTa : settings.nameEn}
              </span>
              <span
                className={`block font-sans text-[10px] uppercase tracking-widest font-medium sm:whitespace-nowrap transition-colors ${
                  isOverlay
                    ? 'text-sky-200/95 drop-shadow-[0_1px_3px_rgba(2,10,30,0.6)]'
                    : 'text-[#1f6fc0] dark:text-sky-400'
                }`}
              >
                {language === 'ta'
                  ? `நிறுவப்பட்டது ${settings.establishedYear}`
                  : settings.establishedSubtitle.en}
              </span>
            </div>
          </button>

          <nav
            aria-label={t('முதன்மை வழிசெலுத்தல்', 'Primary Navigation')}
            className="hidden xl:flex items-center font-sans font-medium text-[11px] 2xl:text-[12.5px]"
          >
            <ul className="flex items-center gap-2.5 2xl:gap-4">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const isActive =
                  item.path === '/'
                    ? currentPath === '/'
                    : currentPath === item.path ||
                      currentPath.startsWith(`${item.path}/`) ||
                      (item.path === '/gallery' && currentPath.startsWith('/album/')) ||
                      (item.path === '/notices' && currentPath.startsWith('/notice/'));

                return (
                  <li key={item.path}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.path)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`nav-underline py-2 px-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isOverlay
                          ? `focus-visible:outline-white drop-shadow-[0_1px_3px_rgba(2,10,30,0.65)] ${
                              isActive
                                ? 'text-white font-semibold'
                                : 'text-blue-50/95 hover:text-white'
                            }`
                          : `focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400 ${
                              isActive
                                ? 'text-[#1739a6] dark:text-sky-300 font-semibold'
                                : 'text-[#0b2a6f] dark:text-slate-200 hover:text-[#1739a6] dark:hover:text-sky-300'
                            }`
                      }`}
                    >
                      {pick(settings.navLabels?.[item.path] || item.label)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <SiteSearchBar
              onNavigate={onNavigate}
              compact
              variant={isOverlay ? 'overlay' : 'default'}
              className="hidden sm:block w-44 md:w-52 xl:w-40 2xl:w-48"
            />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`xl:hidden p-2.5 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isOverlay
                  ? 'text-white hover:bg-white/15 focus-visible:outline-white'
                  : 'text-[#0b2a6f] dark:text-slate-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400'
              }`}
              aria-controls="mobile-menu"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t('பட்டியலை மூடு', 'Close navigation menu') : t('பட்டியலைத் திற', 'Open navigation menu')}
            >
              {mobileOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      <MobileMenu
        isOpen={mobileOpen}
        currentPath={currentPath}
        onNavigate={handleNav}
        onClose={() => setMobileOpen(false)}
      />
    </header>
  );
}
