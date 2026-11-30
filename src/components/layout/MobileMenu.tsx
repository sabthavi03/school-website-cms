import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { PRIMARY_NAV_ITEMS } from '../../data/navigation';
import { SiteSearchBar } from './SiteSearchBar';

interface MobileMenuProps {
  isOpen: boolean;
  currentPath: string;
  onNavigate: (path: string) => void;
  onClose: () => void;
}

export function MobileMenu({ isOpen, currentPath, onNavigate, onClose }: MobileMenuProps) {
  const { pick, t } = useSitePreferences();
  const { settings } = useSchoolContent();

  if (!isOpen) return null;

  return (
    <nav
      id="mobile-menu"
      aria-label={t('கைபேசி வழிசெலுத்தல்', 'Mobile Navigation')}
      className="xl:hidden border-t border-[#cfe3f6] dark:border-slate-800 bg-white dark:bg-slate-950 font-sans font-medium text-sm text-[#0b2a6f] dark:text-slate-200 shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 sm:hidden">
        <SiteSearchBar
          onNavigate={onNavigate}
          compact
          onResultSelect={onClose}
        />
      </div>
      <ul className="max-w-7xl mx-auto px-4 sm:px-6 py-3 space-y-1">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const isActive =
            item.path === '/'
              ? currentPath === '/'
              : currentPath === item.path || currentPath.startsWith(`${item.path}/`);

          return (
            <li key={item.path}>
              <button
                type="button"
                onClick={() => {
                  onNavigate(item.path);
                  onClose();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg min-h-[44px] flex items-center transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#eaf4fd] dark:bg-slate-800 text-[#1739a6] dark:text-sky-300 font-semibold'
                    : 'text-[#0b2a6f] dark:text-slate-200 hover:bg-[#f4f9fe] dark:hover:bg-slate-900 hover:translate-x-1'
                }`}
              >
                {pick(settings.navLabels?.[item.path] || item.label)}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
