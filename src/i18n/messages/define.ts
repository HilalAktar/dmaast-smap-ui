/**
 * Bir ceviri satiri. Sira LANGUAGES ile aynidir:
 *   [English, Deutsch, Español, Français, 中文, Türkçe, Dansk]
 *
 * Diller yan yana durur: satir okunarak gozden gecirilebilir ve eksik bir dil
 * derleme hatasi verir (demet 7 elemanli olmak zorunda).
 *
 * {ad} bicimindeki yer tutucular t(key, { ad: deger }) ile doldurulur; sayilar
 * secili dilin kuralina gore bicimlenir.
 *
 * \u00AD (yumusak tire): dar alanda (menu, KPI karti) bolunebilecek uzun Almanca ve
 * Danca bilesik sozcuklerin hece noktasi. Sozcuk sigarsa gorunmez, sigmazsa satir
 * orada "-" ile bolunur. Tarayicinin heceleme sozlugune guvenilemez: her dilde yuklu degil.
 *
 * Ingilizce kaynak dildir. Diger dillerin yayindan once anadili konusan biri
 * tarafindan okunmasi onerilir (KAM: Dansk, JPB: Français).
 */
export type MessageRow = readonly [
  en: string, de: string, es: string, fr: string, zh: string, tr: string, da: string,
];

export function defineMessages<K extends string>(rows: Record<K, MessageRow>): Record<K, MessageRow> {
  return rows;
}
