import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type ThemeMode = 'dark' | 'light';
export type LangCode = 'en' | 'nl';

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  cmdOpen: boolean;
  setCmdOpen: React.Dispatch<React.SetStateAction<boolean>>;
  consentChoice: 'all' | 'essential' | null;
  telemetryEnabled: boolean;
  saveConsent: (choice: 'all' | 'essential') => void;
  showConsentBanner: boolean;
}

const THEME_KEY = 'farvex_theme_v2';
const LANG_KEY = 'farvex_lang';
const CONSENT_KEY = 'farvex_cookie_consent';
const TELEMETRY_KEY = 'farvex_cookie_telemetry';

function safeRead(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const stored = safeRead(THEME_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'dark';
  });

  const [lang, setLangState] = useState<LangCode>(() => {
    const stored = safeRead(LANG_KEY);
    return stored === 'nl' || stored === 'en' ? stored : 'en';
  });

  const [consentChoice, setConsentChoice] = useState<'all' | 'essential' | null>(() => {
    const stored = safeRead(CONSENT_KEY);
    return stored === 'all' || stored === 'essential' ? stored : null;
  });

  const [telemetryEnabled, setTelemetryEnabled] = useState<boolean>(() => {
    return safeRead(TELEMETRY_KEY) === 'true';
  });

  const [showConsentBanner, setShowConsentBanner] = useState<boolean>(false);
  const [cmdOpen, setCmdOpen] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  useEffect(() => {
    if (consentChoice) {
      setShowConsentBanner(false);
      return;
    }
    const timer = window.setTimeout(() => setShowConsentBanner(true), 900);
    return () => window.clearTimeout(timer);
  }, [consentChoice]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    safeWrite(THEME_KEY, next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const setLang = useCallback((next: LangCode) => {
    setLangState(next);
    safeWrite(LANG_KEY, next);
  }, []);

  const saveConsent = useCallback((choice: 'all' | 'essential') => {
    const allowTelemetry = choice === 'all';
    safeWrite(CONSENT_KEY, choice);
    safeWrite(TELEMETRY_KEY, allowTelemetry ? 'true' : 'false');
    setConsentChoice(choice);
    setTelemetryEnabled(allowTelemetry);
    setShowConsentBanner(false);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        lang,
        setLang,
        cmdOpen,
        setCmdOpen,
        consentChoice,
        telemetryEnabled,
        saveConsent,
        showConsentBanner,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
