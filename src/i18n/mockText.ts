import type { Translator } from './translate';

/*
 * Mock veri metinlerinin cevirisi (yalniz mock veri surumu).
 *
 * src/data/mock/*.ts icindeki ornek metinler (senaryo adi, hedef adi, oneri, dugum
 * aciklamasi...) veri dosyasinda Ingilizce durur. Ekrana basilirken Ingilizce metnin
 * KENDISIYLE aranir: anahtar metnin ozetidir (`mk.<ozet>`), satirlar
 * src/i18n/messages/mockData*.ts dosyalarindadir. Karsiligi olmayan metin Ingilizce
 * gorunur; ham anahtar hicbir zaman ekrana dusmez.
 *
 * Neden kimlik degil metin: mock veri partner girdileriyle degisecek; her metne elle
 * anahtar vermek yerine metin degisince cevirisi de kendiliginden dusmus olur.
 */

/** FNV-1a (32 bit): metinden kisa ve kararli bir ozet */
function digest(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export function mockKey(text: string): string {
  return `mk.${digest(text)}`;
}

/** Mock veri metninin secili dildeki karsiligi */
export function tMock({ tData }: Pick<Translator, 'tData'>, text: string): string {
  return tData(mockKey(text), text);
}
