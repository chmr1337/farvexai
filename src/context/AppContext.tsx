import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type LangCode = 'en' | 'nl';

interface AppContextValue {
  /** the admin dashboard keeps its own light and dark theme; the public site has one palette */
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  lang: LangCode;
  /** stores the language and reloads the page, so the kit's scripts start again on the new words */
  setLang: (lang: LangCode) => void;
  consentChoice: 'all' | 'essential' | null;
  telemetryEnabled: boolean;
  saveConsent: (choice: 'all' | 'essential') => void;
}

const THEME_KEY = 'farvex_theme_v2';
export const LANG_KEY = 'farvex_lang';
const CONSENT_KEY = 'farvex_cookie_consent';
const TELEMETRY_KEY = 'farvex_cookie_telemetry';

export function safeRead(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWrite(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // storage can be blocked in private or embedded contexts
  }
}

export function readLang(): LangCode {
  const stored = safeRead(LANG_KEY);
  return stored === 'nl' ? 'nl' : 'en';
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const stored = safeRead(THEME_KEY);
    return stored === 'light' ? 'light' : 'dark';
  });
  const [lang] = useState<LangCode>(readLang);
  const [consentChoice, setConsentChoice] = useState<'all' | 'essential' | null>(() => {
    const stored = safeRead(CONSENT_KEY);
    return stored === 'all' || stored === 'essential' ? stored : null;
  });
  const [telemetryEnabled, setTelemetryEnabled] = useState<boolean>(() => safeRead(TELEMETRY_KEY) === 'true');

  useEffect(() => {
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  // read only by the admin dashboard's stylesheet
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    safeWrite(THEME_KEY, next);
  }, []);

  const toggleTheme = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme]);

  const setLang = useCallback((next: LangCode) => {
    safeWrite(LANG_KEY, next);
    window.location.reload();
  }, []);

  const saveConsent = useCallback((choice: 'all' | 'essential') => {
    const allowTelemetry = choice === 'all';
    safeWrite(CONSENT_KEY, choice);
    safeWrite(TELEMETRY_KEY, allowTelemetry ? 'true' : 'false');
    setConsentChoice(choice);
    setTelemetryEnabled(allowTelemetry);
  }, []);

  return (
    <AppContext.Provider value={{ theme, setTheme, toggleTheme, lang, setLang, consentChoice, telemetryEnabled, saveConsent }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

/** t('English', 'Nederlands'): the words for the page's language */
export function useT() {
  const { lang } = useApp();
  return { lang, t: (en: string, nl: string) => (lang === 'nl' ? nl : en) };
}
