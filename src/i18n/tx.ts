import type { Translator } from './translate';

/**
 * Sozlukte karsiligi yoksa Ingilizce metne duser. Yalniz artik kullanilmayan eski
 * simulasyon bilesenleri (SimControls, SimHierarchyTree) icin duruyor; yeni kod
 * `t('anahtar')` kullanir ve metni src/i18n/messages altina yazar.
 */
export type Translate = Translator['tData'];

export function tx(tData: Translate, key: string, fallback: string): string {
  return tData(key, fallback);
}
