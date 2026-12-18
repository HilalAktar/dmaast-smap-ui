/**
 * Tema tercihi: acik, koyu ya da cihazin ayarini izleyen "sistem".
 *
 * - Tercih diger erisilebilirlik ayarlariyla ayni kayitta (smap-accessibility) tutulur.
 *   Bu ayarlar merkezi olarak nerede saklanacak, IDE ile acik konu (open point 4);
 *   o karar verilince tema da digerleriyle birlikte tasinir.
 * - Varsayilan acik tema: partnerlerin inceledigi ve D4.3'te belgelenen gorunum degismez.
 * - High Contrast (ACCESS-405) acikken koyu tema uygulanmaz. High Contrast kendi acik
 *   paletini kullanir ve kullanici oturumlarinda bu haliyle dogrulandi (MS8).
 */
export type ThemePreference = 'light' | 'dark' | 'system';

export const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system'];

export const ACCESSIBILITY_STORAGE_KEY = 'smap-accessibility';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value);
}

export function systemPrefersDark(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia(DARK_QUERY).matches;
}

/** Koyu tema gercekten uygulanacak mi? */
export function isDarkActive(
  theme: ThemePreference,
  highContrast: boolean,
  systemDark: boolean = systemPrefersDark(),
): boolean {
  if (highContrast) return false;
  return theme === 'dark' || (theme === 'system' && systemDark);
}

export function applyThemeClass(dark: boolean): void {
  document.documentElement.classList.toggle('dark', dark);
}

/**
 * Ilk boyamadan once (main.tsx) cagrilir: kayitli tercihe gore sinifi koyar,
 * sayfa acilirken acik temadan koyuya gecis "flasi" olmaz.
 */
export function applyStoredTheme(): void {
  try {
    const saved = JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? '{}');
    const theme = isThemePreference(saved?.theme) ? saved.theme : 'light';
    applyThemeClass(isDarkActive(theme, Boolean(saved?.highContrast)));
  } catch {
    /* kayit okunamadi — acik temayla devam */
  }
}

/** Cihazin acik/koyu ayari degisince haber verir; dinlemeyi birakan fonksiyonu dondurur. */
export function watchSystemTheme(onChange: (dark: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const query = window.matchMedia(DARK_QUERY);
  const listener = (event: MediaQueryListEvent) => onChange(event.matches);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}
