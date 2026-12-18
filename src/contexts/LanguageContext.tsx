import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '../i18n/languages';
import { getTranslator, type Translator } from '../i18n/translate';

/**
 * Secili arayuz dili. Metinler src/i18n/messages altinda, her anahtar icin yedi
 * dil yan yana durur; diller ve sayi bicimleri src/i18n/languages.ts'tedir.
 */
interface LanguageContextType extends Translator {
  setLanguage: (lang: Language) => void;
}

const STORAGE_KEY = 'smap-language';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    // Taninmayan bir kayit (eski surum, bozuk deger) uygulamayi dusurmesin
    return isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  });

  useEffect(() => {
    // Ekran okuyucu, heceleme ve buyuk harf kurallari (tr: i -> İ) buna bakar
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextType>(
    () => ({
      ...getTranslator(language),
      setLanguage: (lang) => {
        setLanguageState(lang);
        localStorage.setItem(STORAGE_KEY, lang);
      },
    }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
