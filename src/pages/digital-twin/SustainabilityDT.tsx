import { useLayoutEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Leaf, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Header from '../../components/layout/Header';
import CardGrid, { SplitGrid } from '../../components/shared/CardGrid';
import { MockDataBadge, MockDataNotice } from '../../components/shared/MockDataBadge';
import { useCompany } from '../../contexts/CompanyContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { usePageLayout } from '../../hooks/usePageLayout';
import { tUnit } from '../../i18n/dataLabels';
import { tMock } from '../../i18n/mockText';
import type { Translator } from '../../i18n/translate';
import { useChartTheme } from '../../theme/chartTheme';
import {
  SUSTAINABILITY_MOCK,
  SUSTAINABILITY_MOCK_PROVENANCE,
  type SustActionStatus,
  type SustKpi,
} from '../../data/mock/sustainabilityMock';

/**
 * Sustainability Digital Twin — MOCK skor kartı.
 *
 * Kullanıcı kararı (Asrınalp Şahin, 2026-09-17): "Planned" yer tutucu yerine
 * skor kartı + trend + süreç kırılımı + döngüsellik aksiyonları. Işıl kararının
 * (2026-08-30) gerekçesi korunur ve sayfada görünür: bu göstergeler ERP'de yok,
 * MES/SCADA/IoT ister — her KPI beklenen kaynağını gösterir.
 * Veri: src/data/mock/sustainabilityMock.ts; kartlar pageLayouts 'sustainability'.
 */

const STATUS_STYLE: Record<SustActionStatus, string> = {
  planned: 'bg-surface-100 text-surface-600 border-surface-200',
  'in-progress': 'bg-amber-50 text-amber-700 border-amber-200',
  done: 'bg-green-50 text-green-700 border-green-200',
};

/** Kucuk deger daha cok ondalik alir (0,012 kg CO2e); sayi secili dilin kuralina gore yazilir */
function fmtValue(v: number, locale: string): string {
  const decimals = v < 1 ? 3 : v < 10 ? 2 : v < 100 ? 1 : 0;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: decimals }).format(v);
}

/** Birim: ortak sozlukte varsa oradan (kWh/unit), yoksa mock veri cevirisinden */
function unitLabel(tr: Pick<Translator, 'tData'>, unit: string): string {
  const known = tUnit(tr, unit);
  return known === unit ? tMock(tr, unit) : known;
}

/** "2026-11" -> "Nov 2026" (secili dilde); okunamayan deger aynen kalir */
function fmtMonth(yearMonth: string, locale: string): string {
  const [year, month] = yearMonth.split('-').map(Number);
  if (!year || !month) return yearMonth;
  return new Date(year, month - 1, 1).toLocaleDateString(locale, { year: 'numeric', month: 'short' });
}

/** Kutunun gercek genisligi: kenar menu ve yakinlastirma da hesaba girer (ekran genisligi degil) */
function useBoxWidth() {
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!box) return;
    const measure = () => setWidth(box.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [box]);
  return [setBox, width] as const;
}

/** Kategori ekseni: dar kartta eksen ve yazi kuculur, cubuklara yer kalir (0 = henuz olculmedi) */
function categoryAxis(boxWidth: number) {
  if (boxWidth === 0 || boxWidth >= 520) return { width: 170, fontSize: 11, valueFontSize: 12 };
  if (boxWidth >= 400) return { width: 140, fontSize: 11, valueFontSize: 12 };
  return { width: Math.max(84, Math.round(boxWidth * 0.36)), fontSize: 10, valueFontSize: 10 };
}

/** Eksene sigmayan tek sozcuk "…" ile kisalir; tam ad grafigin altindaki tabloda yazar */
function clipWords(text: string, maxChars: number): string {
  return text
    .split(' ')
    .map((word) => (word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word))
    .join(' ');
}

// Seri rengi (acik gri hedef cizgisi dahil) yazi icin yeterli kontrast vermez; aciklama yazisi notr kalir
const legendText = (value: string) => <span className="text-surface-700">{value}</span>;

function ScoreTile({ kpi }: { kpi: SustKpi }) {
  const tr = useLanguage();
  const { t, formatPercent, locale } = tr;
  const improving = kpi.direction === 'min' ? kpi.trendPct < -0.3 : kpi.trendPct > 0.3;
  const worsening = kpi.direction === 'min' ? kpi.trendPct > 0.3 : kpi.trendPct < -0.3;
  // Ok degisimin yonunu, renk iyi mi kotu mu oldugunu gosterir (KpiCard ile ayni)
  const Icon = !improving && !worsening ? Minus : kpi.trendPct > 0 ? TrendingUp : TrendingDown;
  const tone = improving ? 'text-green-700' : worsening ? 'text-red-700' : 'text-surface-500';
  const onTarget = kpi.target === undefined ? null : kpi.direction === 'min' ? kpi.value <= kpi.target : kpi.value >= kpi.target;
  const isPercent = kpi.unit === '%';
  const unit = unitLabel(tr, kpi.unit);
  const quantity = (value: number) => (isPercent ? formatPercent(value) : `${fmtValue(value, locale)} ${unit}`);
  const period = tMock(tr, kpi.window);
  return (
    <div className="min-w-0 bg-white rounded-xl shadow-card border-l-4 border-energy p-4 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
        <span className="min-w-0 break-words text-sm font-medium text-surface-600" title={tMock(tr, kpi.definition)}>
          {tMock(tr, kpi.label)}
        </span>
        {onTarget !== null && (
          <span className={`flex-shrink-0 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${onTarget ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {t(onTarget ? 'sust.onTarget' : 'sust.offTarget')}
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-1">
        <span className="text-2xl font-semibold text-surface-900 tabular-nums">
          {isPercent ? formatPercent(kpi.value) : fmtValue(kpi.value, locale)}
        </span>
        {!isPercent && <span className="text-sm text-surface-500">{unit}</span>}
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs">
        <span className="min-w-0 text-surface-500">
          {kpi.target !== undefined
            ? t('sust.targetWindow', { value: quantity(kpi.target), window: period })
            : t('sust.noTargetWindow', { window: period })}
        </span>
        <span className={`inline-flex items-center gap-1 font-medium tabular-nums whitespace-nowrap ${tone}`}>
          <Icon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
          {kpi.trendPct > 0 ? '+' : ''}{formatPercent(kpi.trendPct)}
        </span>
      </div>
      <p className="mt-2 font-mono text-[11px] text-surface-500 leading-snug break-words">
        {t('sust.expectedSource', { source: tMock(tr, kpi.expectedSource) })}
      </p>
    </div>
  );
}

export default function SustainabilityDT() {
  const tr = useLanguage();
  const { t, formatNumber, formatPercent, formatValue, locale } = tr;
  const chart = useChartTheme();
  const { company, config } = useCompany();
  const layout = usePageLayout('sustainability');
  const model = SUSTAINABILITY_MOCK[company];
  const [trendBox, trendWidth] = useBoxWidth();
  const [barBox, barWidth] = useBoxWidth();

  const totalEnergy = model.processBreakdown.reduce((s, r) => s + r.energyKwh, 0);
  const totalCo2Reduction = model.actions.reduce((s, a) => s + a.expectedCo2ReductionT, 0);
  const breakdown = model.processBreakdown.map((r) => ({
    ...r,
    label: tMock(tr, r.process),
    sharePct: Math.round((r.energyKwh / totalEnergy) * 1000) / 10,
  }));
  const trend = model.trend.map((p) => ({ ...p, month: tMock(tr, p.month) }));

  // formatValue iki ondaliga yuvarlar; 0,012 gibi yogunluk degerlerinde ucuncu hane kaybolmasin
  const formatIntensity = (value: unknown) => (typeof value === 'number' ? fmtValue(value, locale) : String(value ?? ''));

  // Telefonda iki deger ekseni cizgilere yer biraksin
  const trendCompact = trendWidth > 0 && trendWidth < 480;
  const trendTick = { fontSize: trendCompact ? 10 : 12 };
  const trendAxisWidth = trendCompact ? 40 : 56;

  const barAxis = categoryAxis(barWidth);
  const barTickChars = Math.floor((barAxis.width - 8) / (barAxis.fontSize * 0.55));

  return (
    <div className="min-h-screen">
      <Header
        title={t('nav.sustainability')}
        subtitle={t('sust.subtitle')}
      />

      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        <MockDataNotice text={SUSTAINABILITY_MOCK_PROVENANCE.note} />

        <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-sm">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${config.accent}`}>{config.label}</span>
          <span className="min-w-0 text-surface-600 inline-flex items-center gap-1">
            <Leaf className="w-4 h-4 flex-shrink-0 text-green-600" aria-hidden="true" />
            {tMock(tr, model.siteLabel)}
          </span>
          <span className="min-w-0 text-surface-600">
            {t('sust.scope')} <span className="font-medium text-surface-900">{t('sust.scopeValue')}</span>
          </span>
          <MockDataBadge className="ml-auto" />
        </div>

        {layout.isVisible('sustainability-scorecard') && (
          <section aria-label={t('sust.scorecard')}>
            <h3 className="font-semibold text-surface-900 mb-2">{t('sust.scorecard')}</h3>
            <CardGrid columns={model.scorecard.length > 3 ? 3 : model.scorecard.length}>
              {model.scorecard.map((k) => (
                <ScoreTile key={k.id} kpi={k} />
              ))}
            </CardGrid>
          </section>
        )}

        {layout.isVisible('energy-carbon-trend') && (
          <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
            <h3 className="font-semibold text-surface-900 mb-1">{t('sust.trend')}</h3>
            <p className="text-xs text-surface-500 mb-4">{t('sust.trendHint')}</p>
            <div ref={trendBox} className="h-72 2xl:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 8, right: trendCompact ? 0 : 16, bottom: 8, left: trendCompact ? 0 : 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="month" tick={trendTick} stroke={chart.axis} />
                  <YAxis yAxisId="energy" tick={trendTick} stroke={chart.axis} width={trendAxisWidth} tickFormatter={formatIntensity} />
                  <YAxis yAxisId="carbon" orientation="right" tick={trendTick} stroke={chart.axis} width={trendAxisWidth} tickFormatter={formatIntensity} />
                  <Tooltip formatter={formatIntensity} />
                  <Legend formatter={legendText} />
                  <Line yAxisId="energy" type="monotone" dataKey="energyKwhPerUnit" name={t('sust.seriesEnergy')} stroke="#ec4899" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line yAxisId="energy" type="monotone" dataKey="energyTarget" name={t('sust.seriesEnergyTarget')} stroke={chart.target} strokeWidth={2} strokeDasharray="5 5" dot={false} isAnimationActive={false} />
                  <Line yAxisId="carbon" type="monotone" dataKey="carbonKgPerUnit" name={t('sust.seriesCarbon')} stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <SplitGrid even>
          {layout.isVisible('process-breakdown') && (
            <div className="min-w-0 bg-white rounded-xl shadow-card p-4 sm:p-5">
              <h3 className="font-semibold text-surface-900 mb-1">{t('sust.breakdown')}</h3>
              <p className="text-xs text-surface-500 mb-4">{t('sust.breakdownHint', { total: totalEnergy })}</p>
              <div ref={barBox} className="h-64 2xl:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={breakdown} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                    <XAxis type="number" tick={{ fontSize: barAxis.valueFontSize }} stroke={chart.axis} tickFormatter={formatValue} />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={barAxis.width}
                      tick={{ fontSize: barAxis.fontSize }}
                      stroke={chart.axis}
                      tickFormatter={(label: string) => clipWords(label, barTickChars)}
                    />
                    <Tooltip formatter={formatValue} />
                    <Bar dataKey="energyKwh" name={t('sust.seriesEnergyKwh')} fill="#ec4899" radius={[0, 4, 4, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {/* Karta gecis esigi kutunun yazi boyuna baglidir (index.css: 42em). Dort dar
                  sutun 23rem'e kadar tablo olarak sigar: 42 x 0.55rem. Tablo kendi boyunu kullanir. */}
              <div className="table-box overflow-x-auto mt-3" style={{ fontSize: '0.55rem' }}>
                <table className="table-cards w-full text-xs">
                  <thead>
                    <tr className="text-left text-surface-500 border-b border-surface-200">
                      <th className="py-1 pr-2 font-medium">{t('sust.thProcess')}</th>
                      <th className="py-1 pr-2 font-medium text-right">{t('sust.thKwh')}</th>
                      <th className="py-1 pr-2 font-medium text-right">{t('sust.thShare')}</th>
                      <th className="py-1 font-medium text-right">{t('sust.thCarbon')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {breakdown.map((r) => (
                      <tr key={r.process} className="border-b border-surface-100">
                        <td className="py-1 pr-2 text-surface-800">{r.label}</td>
                        <td data-label={t('sust.thKwh')} className="py-1 pr-2 text-right tabular-nums text-surface-700">{formatNumber(r.energyKwh)}</td>
                        <td data-label={t('sust.thShare')} className="py-1 pr-2 text-right tabular-nums text-surface-700">{formatPercent(r.sharePct)}</td>
                        <td data-label={t('sust.thCarbon')} className="py-1 text-right tabular-nums text-surface-700">{formatNumber(r.carbonKg)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {layout.isVisible('circularity-actions') && (
            <div className="min-w-0 bg-white rounded-xl shadow-card p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-1">
                <h3 className="font-semibold text-surface-900">{t('sust.actions')}</h3>
                <span className="text-xs text-surface-500">{t('sust.expectedTotal', { value: totalCo2Reduction })}</span>
              </div>
              <p className="text-xs text-surface-500 mb-3">{t('sust.actionsHint')}</p>
              <ul className="divide-y divide-surface-100">
                {model.actions.map((a) => (
                  // Iki grup: yer varsa yan yana (her satirda ayni hizada), dar kartta alt alta
                  <li key={a.id} className="py-2.5 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                    <div className="grow basis-72 min-w-0 flex items-baseline gap-2">
                      <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[a.status]}`}>{tMock(tr, a.status)}</span>
                      <span className="min-w-0 break-words font-medium text-surface-900">{tMock(tr, a.title)}</span>
                    </div>
                    <div className="grow basis-80 min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-xs">
                      <span className="min-w-0 text-surface-500">
                        {t('sust.ownerDue', { owner: tMock(tr, a.owner), date: fmtMonth(a.due, locale) })}
                      </span>
                      <span className="ml-auto tabular-nums text-green-700 whitespace-nowrap">{t('sust.co2Reduction', { value: a.expectedCo2ReductionT })}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </SplitGrid>
      </div>
    </div>
  );
}
