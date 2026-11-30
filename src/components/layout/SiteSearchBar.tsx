import { ArrowRight, Search, X } from 'lucide-react';
import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import {
  buildSearchCorpus,
  SearchCategory,
  searchSiteByKeyword,
  SearchResultItem,
} from '../../utils/siteSearch';

interface SiteSearchBarProps {
  onNavigate: (path: string) => void;
  className?: string;
  compact?: boolean;
  variant?: 'default' | 'overlay';
  onResultSelect?: () => void;
}

const FILTER_LABELS: Record<'all' | SearchCategory, { ta: string; en: string }> = {
  all: { ta: 'அனைத்தும்', en: 'All' },
  notice: { ta: 'அறிவித்தல்', en: 'Notices' },
  staff: { ta: 'ஆசிரியர்', en: 'Faculty' },
  club: { ta: 'கழகம்', en: 'Clubs' },
  gallery: { ta: 'படங்கள்', en: 'Albums' },
  sports: { ta: 'விளையாட்டு', en: 'Sports' },
  page: { ta: 'பக்கம்', en: 'Pages' },
  history: { ta: 'வரலாறு', en: 'History' },
};

export function SiteSearchBar({
  onNavigate,
  className = '',
  compact = false,
  variant = 'default',
  onResultSelect,
}: SiteSearchBarProps) {
  const { pick, t } = useSitePreferences();
  const {
    settings,
    pageBanners,
    notices,
    albums,
    teachingStaff,
    nonAcademicStaff,
    deputyPrincipals,
    pastPrincipals,
    clubs,
    parliamentExecutive,
    sportsAchievements,
    historyMilestones,
  } = useSchoolContent();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<'all' | SearchCategory>('all');
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const searchCorpus = useMemo(
    () =>
      buildSearchCorpus({
        settings,
        pageBanners,
        notices,
        albums,
        teachingStaff,
        nonAcademicStaff,
        deputyPrincipals,
        pastPrincipals,
        clubs,
        parliamentExecutive,
        sportsAchievements,
        historyMilestones,
      }),
    [
      settings,
      pageBanners,
      notices,
      albums,
      teachingStaff,
      nonAcademicStaff,
      deputyPrincipals,
      pastPrincipals,
      clubs,
      parliamentExecutive,
      sportsAchievements,
      historyMilestones,
    ]
  );

  const allMatches = useMemo(
    () => searchSiteByKeyword(query, searchCorpus, 24),
    [query, searchCorpus]
  );

  const availableCategories = useMemo(() => {
    const present = new Set<SearchCategory>();
    allMatches.forEach((item) => present.add(item.category));
    return Array.from(present);
  }, [allMatches]);

  const results = useMemo(() => {
    const filtered =
      activeCategory === 'all'
        ? allMatches
        : allMatches.filter((item) => item.category === activeCategory);
    return filtered.slice(0, 10);
  }, [allMatches, activeCategory]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleGlobalShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        const el = inputRef.current;
        if (el && el.offsetParent !== null) {
          event.preventDefault();
          el.focus();
          setIsOpen(true);
        }
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleGlobalShortcut);
    };
  }, []);

  useEffect(() => {
    setActiveIndex(-1);
    setActiveCategory('all');
  }, [query]);

  const handleSelect = (item: SearchResultItem) => {
    setIsOpen(false);
    setQuery('');
    onNavigate(item.path);
    onResultSelect?.();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!results.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex >= 0 ? activeIndex : 0];
      if (target) handleSelect(target);
    }
  };

  const showDropdown = isOpen && query.trim().length > 0;
  const isOverlay = variant === 'overlay';

  return (
    <div ref={containerRef} className={`relative font-sans ${className}`}>
      <div className="relative flex items-center group">
        <Search
          className={`w-3.5 h-3.5 absolute left-3 pointer-events-none transition-colors ${
            isOverlay
              ? 'text-sky-200 group-focus-within:text-[#1f6fc0]'
              : 'text-[#1f6fc0] dark:text-sky-400'
          }`}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={pick(settings.searchPlaceholder)}
          aria-label={t('இணையதளத்தில் முக்கிய சொல்லால் தேடுக', 'Search website by keyword')}
          aria-expanded={showDropdown}
          className={`w-full rounded-full pl-8.5 ${
            query ? 'pr-9' : 'pr-3.5'
          } border transition-all duration-200 focus:outline-none ${
            isOverlay
              ? 'bg-white/15 backdrop-blur-xs border-white/35 text-white placeholder:text-blue-100/80 hover:bg-white/25 hover:border-white/55 focus:bg-white focus:text-[#1b2840] focus:placeholder:text-stone-400 focus:border-white focus:ring-2 focus:ring-sky-300/50'
              : 'bg-[#f4f9fe] dark:bg-slate-900 border-[#cfe3f6] dark:border-slate-700 text-[#1b2840] dark:text-slate-100 placeholder:text-stone-500 dark:placeholder:text-slate-400 hover:border-[#5aa9e6] hover:bg-white dark:hover:bg-slate-800/90 hover:shadow-xs focus:bg-white dark:focus:bg-slate-900 focus:border-[#1739a6] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1739a6]/15 dark:focus:ring-sky-400/20'
          } ${compact ? 'py-2 sm:py-1.5 text-xs min-h-[40px] sm:min-h-0' : 'py-2.5 text-sm min-h-[44px]'}`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            aria-label={t('தேடலை அழி', 'Clear search')}
            className="absolute right-1.5 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-full text-stone-400 hover:text-[#0b2a6f] hover:bg-[#eaf4fd] dark:hover:text-sky-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          role="listbox"
          aria-label={t('தேடல் முடிவுகள்', 'Search results')}
          className="absolute right-0 left-0 sm:left-auto sm:w-[26rem] mt-2 rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 shadow-xl z-50 max-h-[75vh] flex flex-col overflow-hidden"
        >
          {availableCategories.length > 1 && (
            <div className="flex items-center gap-1.5 px-3 py-2 bg-[#f4f9fe] dark:bg-slate-950 border-b border-[#cfe3f6] dark:border-slate-800 overflow-x-auto shrink-0">
              {(['all', ...availableCategories] as ('all' | SearchCategory)[]).map((cat) => {
                const isSelected = activeCategory === cat;
                const label = FILTER_LABELS[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat);
                      setActiveIndex(0);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1739a6] dark:bg-sky-500 text-white dark:text-slate-950'
                        : 'text-[#0b2a6f] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    {t(label.ta, label.en)}
                  </button>
                );
              })}
            </div>
          )}

          {results.length === 0 ? (
            <div className="p-5 text-xs sm:text-sm text-stone-600 dark:text-slate-300 text-center">
              {t(
                `“${query.trim()}” என்பதற்குப் பொருந்தும் முடிவுகள் இல்லை.`,
                `No matching results found for “${query.trim()}”.`
              )}
            </div>
          ) : (
            <ul className="divide-y divide-[#e1eefa] dark:divide-slate-800 overflow-y-auto">
              {results.map((item, idx) => {
                const isHighlighted = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={`w-full text-left px-3.5 py-3 min-h-[44px] flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#eaf4fd] dark:bg-slate-800'
                          : 'hover:bg-[#f4f9fe] dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
                          {pick(item.categoryLabel)}
                        </span>
                        <span className="font-serif font-bold text-xs sm:text-sm text-[#0b2a6f] dark:text-slate-100 block truncate mt-0.5">
                          {pick(item.title)}
                        </span>
                        <span className="text-[11px] text-stone-600 dark:text-slate-400 line-clamp-1 block mt-0.5">
                          {pick(item.subtitle)}
                        </span>
                      </div>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#1f6fc0] dark:text-sky-400 shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
