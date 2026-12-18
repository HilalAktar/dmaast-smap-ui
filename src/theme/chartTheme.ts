import { useAccessibility } from '../contexts/AccessibilityContext';

/**
 * Grafiklerin (Recharts) temaya bagli renkleri tek yerde (TECH-312).
 *
 * Acik tema degerleri grafiklerde onceden elle yazili olan renklerin aynisi, yani
 * acik gorunum degismez. Koyu tema degerleri #1c1c1c kart zemininde WCAG 2.1 AA'yi
 * (ACCESS-401) saglar: metin en az 4.5:1, cizgi ve cubuklar en az 3:1. Birincil mavi
 * #0066b3 koyu zeminde 2.9:1 kaldigi icin koyu temada bir ton acigi (#3387d6) kullanilir.
 *
 * Temaya gore degismeyen seri renkleri (ornegin yesil #10b981, kirmizi #ef4444) iki
 * zeminde de yeterli kontrasti sagladigi icin bilesenlerde kaldi.
 * Tooltip kutusu src/index.css'te temalanir.
 */
export interface ChartTheme {
  /** Izgara cizgileri */
  grid: string;
  /** Eksen cizgisi ve eksen etiketleri */
  axis: string;
  /** Birincil seri (gercek deger, senaryo) */
  primary: string;
  /** Cubuk ve nokta uzerindeki deger etiketleri */
  label: string;
  /** Hedef cubuklari ve kesikli hedef cizgileri */
  target: string;
  /** Isaretli kesikli hedef cizgisi (Dashboard uretim trendi) */
  reference: string;
  /** Ikincil seri (planlanan) */
  muted: string;
  /** Karsilastirmada mevcut durum serisi */
  baseline: string;
}

export const lightChartTheme: ChartTheme = {
  grid: '#e5e5e5',
  axis: '#737373',
  primary: '#0066b3',
  label: '#333',
  target: '#d4d4d4',
  reference: '#737373',
  muted: '#a3a3a3',
  baseline: '#9ca3af',
};

export const darkChartTheme: ChartTheme = {
  grid: '#333333',
  axis: '#8a8a8a',
  primary: '#3387d6',
  label: '#d4d4d4',
  target: '#737373',
  reference: '#a3a3a3',
  muted: '#8a8a8a',
  baseline: '#8a8a8a',
};

export function useChartTheme(): ChartTheme {
  const { isDark } = useAccessibility();
  return isDark ? darkChartTheme : lightChartTheme;
}
