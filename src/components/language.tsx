"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext } from "react";
import { tr } from "@/lib/i18n";
import { LANGUAGES, type Language } from "@/lib/types";

const LanguageContext = createContext<Language>("en");

export function LanguageProvider({ language, children }: { language: Language; children: React.ReactNode }) {
  return <LanguageContext value={language}>{children}</LanguageContext>;
}

export const useLanguage = () => useContext(LanguageContext);

/** Returns the translate function for the current language. */
export function useText() {
  const lang = useLanguage();
  return useCallback((text: string, vars?: Record<string, string | number>) => tr(lang, text, vars), [lang]);
}

/** Remembers the language on this device, so the sign-in pages use it too. */
export function rememberLanguage(language: Language) {
  document.cookie = `testnova_lang=${language}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguagePicker() {
  const router = useRouter();
  const language = useLanguage();
  return (
    <select
      className="field w-auto" aria-label="Language / భాష / भाषा" value={language}
      onChange={(e) => { rememberLanguage(e.target.value as Language); router.refresh(); }}
    >
      {Object.entries(LANGUAGES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  );
}
