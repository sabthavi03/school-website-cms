import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Language, LocalizedText, ThemeMode } from '../types/school';

interface SitePreferencesContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  pick: (text: LocalizedText) => string;
  t: (ta: string, en: string) => string;
}

const SitePreferencesContext = createContext<SitePreferencesContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('khc-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem('khc-lang');
    if (saved === 'ta' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'ta';
}

export function SitePreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('khc-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language === 'ta' ? 'ta-LK' : 'en';
    try {
      localStorage.setItem('khc-lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  const setTheme = useCallback((next: ThemeMode) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light')),
    []
  );

  const setLanguage = useCallback((next: Language) => setLanguageState(next), []);
  const toggleLanguage = useCallback(
    () => setLanguageState((prev) => (prev === 'ta' ? 'en' : 'ta')),
    []
  );

  const pick = useCallback(
    (text: LocalizedText) => text[language],
    [language]
  );

  const t = useCallback(
    (ta: string, en: string) => (language === 'ta' ? ta : en),
    [language]
  );

  return (
    <SitePreferencesContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        toggleLanguage,
        pick,
        t,
      }}
    >
      {children}
    </SitePreferencesContext.Provider>
  );
}

export function useSitePreferences(): SitePreferencesContextValue {
  const ctx = useContext(SitePreferencesContext);
  if (!ctx) {
    throw new Error('useSitePreferences must be used within SitePreferencesProvider');
  }
  return ctx;
}
