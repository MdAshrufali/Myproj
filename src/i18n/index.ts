import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { en } from "./en";
import { te } from "./te";

export type Language = "en" | "te";

const dictionaries: Record<Language, Record<string, unknown>> = {
  en,
  te,
};

function getNested(obj: Record<string, unknown>, path: string): string | undefined {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`
  );
}

interface I18nContextValue {
  language: Language;
  changeLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  language: "en",
  changeLanguage: () => {},
  t: (key) => key,
});

const STORAGE_KEY = "smart_apsrtc_lang";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
      return saved === "te" ? "te" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, language);
      localStorage.setItem(STORAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  const changeLanguage = useCallback((lang: Language) => {
    setLanguage(lang);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const primary = getNested(dictionaries[language], key);
      const fallback = primary ?? getNested(dictionaries.en, key) ?? key;
      return interpolate(fallback, vars);
    },
    [language]
  );

  return React.createElement(
    I18nContext.Provider,
    { value: { language, changeLanguage, t } },
    children
  );
}

export function useTranslation() {
  const ctx = useContext(I18nContext);
  return {
    t: ctx.t,
    i18n: {
      language: ctx.language,
      changeLanguage: ctx.changeLanguage,
    },
  };
}
