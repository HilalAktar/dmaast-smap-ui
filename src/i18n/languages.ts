/**
 * Arayuz dilleri — tek liste. Dil secici, kayitli tercihin dogrulanmasi ve
 * sayi/tarih bicimi buradan okur (ACCESS-411, ACCESS-412).
 *
 * `locale`: sayi, yuzde ve saat bicimi icin. Arayuz dili ne ise sayilar da o dilin
 * kuralina gore yazilir ("1,248" / "1.248"); tarayicinin dili kullanilmaz.
 */
export const LANGUAGES = [
  { value: 'en', label: 'English', locale: 'en-GB' },
  { value: 'de', label: 'Deutsch', locale: 'de-DE' },
  { value: 'es', label: 'Español', locale: 'es-ES' },
  { value: 'fr', label: 'Français', locale: 'fr-FR' },
  { value: 'zh', label: '中文', locale: 'zh-CN' },
  { value: 'tr', label: 'Türkçe', locale: 'tr-TR' },
  { value: 'da', label: 'Dansk', locale: 'da-DK' },
] as const;

export type Language = (typeof LANGUAGES)[number]['value'];

export const DEFAULT_LANGUAGE: Language = 'en';

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((l) => l.value === value);
}

export function localeOf(language: Language): string {
  return LANGUAGES.find((l) => l.value === language)!.locale;
}
