"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Language = "id" | "en";
const LanguageContext = createContext({
  lang: "id" as Language,
  setLanguage: (_lang: Language) => { void _lang; },
});
const storage = "myportorafi-language";

export function LanguageProvider({children}: {children: ReactNode}) {
  const [lang, setLang] = useState<Language>("id");

  useEffect(() => {
    try {
      if (localStorage.getItem(storage) === "en") {
        document.documentElement.lang = "en";
        const frame = requestAnimationFrame(() => setLang("en"));
        return () => cancelAnimationFrame(frame);
      }
    } catch { /* File previews can disable local storage. */ }
  }, []);

  function setLanguage(value: Language) {
    setLang(value);
    document.documentElement.lang = value;
    try { localStorage.setItem(storage, value); } catch {}
  }

  return <LanguageContext.Provider value={{lang, setLanguage}}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const {lang, setLanguage} = useContext(LanguageContext);
  return {
    lang, setLanguage,
    t: <Value,>(id: Value, en: Value) => lang === "en" ? en : id,
  };
}
