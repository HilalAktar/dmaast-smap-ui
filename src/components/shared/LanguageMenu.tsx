import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { LANGUAGES } from '../../i18n/languages';

/**
 * Dil secici. Uygulama ust barinda, giris ekraninda ve admin panelinde ayni
 * bilesen kullanilir: normal admin panelin disina cikamadigi icin dili
 * degistirebilecegi tek yer orasidir (ACCESS-412).
 */
export default function LanguageMenu() {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setIsOpen(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const current = LANGUAGES.find((l) => l.value === language)!;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2.5 sm:px-3 sm:py-2 text-sm text-surface-700 border border-surface-200 rounded-lg hover:bg-surface-50 transition-colors whitespace-nowrap"
        aria-label={`${t('header.language')}: ${current.label}`}
        aria-expanded={isOpen}
        title={t('header.language')}
      >
        <Globe2 className="w-4 h-4 text-surface-500" />
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown className="hidden sm:block w-4 h-4 text-surface-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white border border-surface-200 rounded-lg shadow-lg py-1 z-50">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.value}
              type="button"
              lang={lang.value}
              aria-current={language === lang.value}
              onClick={() => {
                setLanguage(lang.value);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 text-left px-4 py-2 text-sm hover:bg-primary-50 transition-colors ${
                language === lang.value ? 'text-primary-600 font-medium bg-primary-50' : 'text-surface-700'
              }`}
            >
              {lang.label}
              {language === lang.value && <Check className="w-4 h-4" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
