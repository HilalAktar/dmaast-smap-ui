import { LANGUAGES, localeOf, type Language } from './languages';
import type { MessageRow } from './messages/define';
import { shellMessages } from './messages/shell';
import { operationsMessages, dataMessages } from './messages/operations';
import { adminMessages } from './messages/admin';
import { helpMessages } from './messages/help';
import { glossaryMessages } from './messages/glossary';
import { glossaryTermMessages } from './messages/glossaryTerms';
import { mockModssMessages } from './messages/mockModss';
import { mockSustMessages } from './messages/mockSust';
import { mockDkgMessages } from './messages/mockDkg';
import { mockMfgSimMessages } from './messages/mockMfgSim';
import { mockSurveyMessages } from './messages/mockSurvey';
import { mockSharedMessages } from './messages/mockShared';
import { mockDataModssMessages } from './messages/mockDataModss';
import { mockDataSustMessages } from './messages/mockDataSust';
import { mockDataDkgMessages } from './messages/mockDataDkg';
import { mockDataMfgSimMessages } from './messages/mockDataMfgSim';
import { mockDataSurveyMessages } from './messages/mockDataSurvey';
import { mockDataVcsimMessages } from './messages/mockDataVcsim';

const messages = {
  ...shellMessages,
  ...operationsMessages,
  ...dataMessages,
  ...adminMessages,
  ...helpMessages,
  ...glossaryMessages,
  ...glossaryTermMessages,
  // Mock veri surumune ozgu sayfalar
  ...mockModssMessages,
  ...mockSustMessages,
  ...mockDkgMessages,
  ...mockMfgSimMessages,
  ...mockSurveyMessages,
  ...mockSharedMessages,
  ...mockDataModssMessages,
  ...mockDataSustMessages,
  ...mockDataDkgMessages,
  ...mockDataMfgSimMessages,
  ...mockDataSurveyMessages,
  ...mockDataVcsimMessages,
};

/** Sozlukteki anahtarlar — yanlis yazilan anahtar derleme hatasi verir. */
export type MessageKey = keyof typeof messages;

export type MessageParams = Record<string, string | number>;

export interface Translator {
  language: Language;
  locale: string;
  /** Anahtarin secili dildeki metni. Sayi parametreleri dile gore bicimlenir. */
  t: (key: MessageKey, params?: MessageParams) => string;
  /** Veriden gelen metin: sozlukte karsiligi varsa o, yoksa `fallback` aynen. */
  tData: (key: string, fallback: string, params?: MessageParams) => string;
  /** Tekil/cogul: `${key}.one` ya da `${key}.other`. */
  tCount: (key: 'gloss.termCount', n: number) => string;
  /** 1248 -> "1,248" (en) · "1.248" (da, de, es, tr) · "1 248" (fr) */
  formatNumber: (value: number) => string;
  /** 96.8 -> "96.8%" (en) · "96,8 %" (da, de, es, fr) · "%96,8" (tr) */
  formatPercent: (value: number) => string;
  /** Recharts eksen/etiket/ipucu degerleri icin: sayi bicimlenir, digeri aynen */
  formatValue: (value: unknown) => string;
  formatDate: (date: Date) => string;
  formatDateTime: (date: Date) => string;
  formatTime: (date: Date) => string;
}

function buildTranslator(language: Language): Translator {
  const locale = localeOf(language);
  const index = LANGUAGES.findIndex((l) => l.value === language);
  // 'always': Ispanyolcada dort haneli sayilar varsayilan olarak gruplanmaz; ayni
  // ekranda "1300" ile "12.480" yan yana dusmesin. (TS lib ES2020 bu degeri tanimiyor.)
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    useGrouping: 'always',
  } as unknown as Intl.NumberFormatOptions);
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 3 });
  const plural = new Intl.PluralRules(locale);

  const formatNumber = (value: number) => number.format(value);
  // Once yuvarla: 1.8 / 100 gibi bolmelerin kayan nokta artigi ekrana dusmesin
  const formatPercent = (value: number) => percent.format(Number((value / 100).toFixed(6)));

  const fill = (text: string, params?: MessageParams) =>
    params
      ? text.replace(/\{(\w+)\}/g, (whole, name: string) => {
          const value = params[name];
          if (value === undefined) return whole;
          return typeof value === 'number' ? formatNumber(value) : value;
        })
      : text;

  const rowText = (row: MessageRow) => row[index];

  return {
    language,
    locale,
    t: (key, params) => fill(rowText(messages[key]), params),
    tData: (key, fallback, params) => {
      const row = (messages as Record<string, MessageRow | undefined>)[key];
      return fill(row ? rowText(row) : fallback, params);
    },
    tCount: (key, n) => fill(rowText(messages[`${key}.${plural.select(n) === 'one' ? 'one' : 'other'}`]), { n }),
    formatNumber,
    formatPercent,
    formatValue: (value) => (typeof value === 'number' ? formatNumber(value) : String(value ?? '')),
    formatDate: (date) => date.toLocaleDateString(locale),
    formatDateTime: (date) => date.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }),
    formatTime: (date) => date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
  };
}

const cache = new Map<Language, Translator>();

/** Dil basina bir kez kurulur (Intl nesneleri pahalidir). */
export function getTranslator(language: Language): Translator {
  let translator = cache.get(language);
  if (!translator) {
    translator = buildTranslator(language);
    cache.set(language, translator);
  }
  return translator;
}
