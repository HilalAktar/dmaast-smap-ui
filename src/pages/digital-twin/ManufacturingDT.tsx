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
  LabelList,
} from 'recharts';
import { Navigate } from 'react-router-dom';
import Header from '../../components/layout/Header';
import CardGrid from '../../components/shared/CardGrid';
import FilterBar from '../../components/shared/FilterBar';
import KpiCard from '../../components/shared/KpiCard';
import PageTabs from '../../components/shared/PageTabs';
import ExportPanel from '../../components/shared/ExportPanel';
import { getVisibleKpis } from '../../data/pageLayouts';
import { usePageLayout } from '../../hooks/usePageLayout';
import { OVERVIEW_TAB, usePageTabs } from '../../hooks/usePageTabs';
import { useChartTheme } from '../../theme/chartTheme';
import { useLanguage } from '../../contexts/LanguageContext';
import type { MessageKey } from '../../i18n/translate';
import { productionTrendData } from '../../data/mockData';
import ManufacturingSimSection from './ManufacturingSimSection';

/* ---------------------------------------------------------------------------
 * OEE ve Makine Durumu — GERI ALINDI 2026-08-31 (Isil onayi).
 *
 * 2026-08-30'da "veri yok" gerekcesiyle cikarilmislardi. O gerekce ELIMIZDEKI
 * ERP IHRACI icin dogruydu, ama HEDEF VERI MODELI icin degil: KAM Data sources
 * belgesindeki `unit_states` yapisi PackML durumu + UnitMode (Production ·
 * Maintenance · Manual · Changeover) tasiyor, yani Availability'yi saglıyor.
 * Ayrica OEE'yi KAM tarafinda koordinator (IDE), JPB tarafinda JPB kendisi
 * KPI tablosuna eklemis.
 *
 * 🔴 UYDURMA RAKAM YOK. Bu kartlar bilerek DEGER GOSTERMIYOR; her bacagin
 * arkasindaki kaynagi ve o kaynagin bugun bagli olup olmadigini gosteriyorlar.
 * Amac kapsam sorusunu cevaplamak: "boyle bir veri API'dan gelse arayuzde
 * karsiligi var mi?" — evet, yeri burasi.
 * Denetim: work/smap-arayuz/02-kpi-veri-kaynagi-denetimi.md
 * ------------------------------------------------------------------------- */

interface SourceLeg {
  labelKey: MessageKey;
  /** Bugun bagli mi — ERP ihracindan hesaplanabiliyor mu */
  connected: boolean;
  /** Arkasindaki gercek tablo/alan */
  source: string;
  noteKey: MessageKey;
  /** Nottaki olculmus sayilar; `Pct` ile biten yuzdedir */
  noteValues?: Record<string, number>;
}

const OEE_LEGS: SourceLeg[] = [
  {
    labelKey: 'mfg.legAvailability',
    connected: false,
    source: 'unit_states — modes.production vs modes.maintenance / changeover',
    noteKey: 'mfg.noteAvailability',
  },
  {
    labelKey: 'mfg.legPerformance',
    connected: true,
    source: 'JPB · POINT.TPSPASSE against GAMME planned time',
    noteKey: 'mfg.notePerformance',
  },
  {
    labelKey: 'mfg.legQuality',
    connected: true,
    source: 'JPB · POINT.NBPIEABIME / NBPIE · CtrlCommande.TypeDefaut',
    noteKey: 'mfg.noteQuality',
    noteValues: { damaged: 595785, produced: 1025229565, pct: 0.058 },
  },
];

/** PackML UnitMode'lari — unit_states.modes altindaki dort mod */
const UNIT_MODES: SourceLeg[] = [
  { labelKey: 'mfg.modeProduction', connected: false, source: 'unit_states.modes.production', noteKey: 'mfg.noteModeProduction' },
  { labelKey: 'mfg.modeMaintenance', connected: false, source: 'unit_states.modes.maintenance', noteKey: 'mfg.noteModeMaintenance' },
  { labelKey: 'mfg.modeManual', connected: false, source: 'unit_states.modes.manual', noteKey: 'mfg.noteModeManual' },
  { labelKey: 'mfg.modeChangeover', connected: false, source: 'unit_states.modes.changeover', noteKey: 'mfg.noteModeChangeover' },
];

function SourceLegRow({ leg }: { leg: SourceLeg }) {
  const { t, formatPercent } = useLanguage();
  const { pct, ...counts } = leg.noteValues ?? {};
  return (
    <div className="flex items-start gap-3 border-b border-surface-100 py-3 last:border-b-0">
      <span
        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
          leg.connected ? 'bg-green-500' : 'bg-surface-300'
        }`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium text-surface-900">{t(leg.labelKey)}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              leg.connected
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-surface-100 text-surface-500 border border-surface-200'
            }`}
          >
            {t(leg.connected ? 'mfg.sourceAvailable' : 'mfg.awaitingStream')}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-surface-600">{t(leg.noteKey, pct === undefined ? counts : { ...counts, pct: formatPercent(pct) })}</p>
        <p className="mt-1 font-mono text-xs text-surface-400 break-words">{leg.source}</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * KAM — Material Readiness.
 * OLCULEN degerler: KAM IFS ihraci "Shop Orders  Assembly.xlsx", 970 is emri,
 * kolon "Shop Order Material Summary Status" (tekil = 3).
 * Bu kart uydurma sayi TASIMAZ; asagidaki adetler ham veriden sayilmistir.
 * ------------------------------------------------------------------------- */
const MATERIAL_READINESS = [
  { labelKey: 'mfg.matCompletelyIssued', count: 760, bar: 'bg-green-500' },
  { labelKey: 'mfg.matPartiallyIssued', count: 208, bar: 'bg-amber-500' },
  { labelKey: 'mfg.matNotReserved', count: 2, bar: 'bg-red-500' },
] as const;
const MATERIAL_READINESS_TOTAL = MATERIAL_READINESS.reduce((s, x) => s + x.count, 0);

/* ---------------------------------------------------------------------------
 * JPB — Actual vs Planned Hours.
 * OLCULEN toplamlar: TBL_GAMME (244.290 satir), GA_NBH (plan) / GA_NBHR (fiili),
 * COFRAIS (operasyon faz kodu) bazinda toplanmistir. Saat cinsinden.
 * DISARIDA BIRAKILANLAR: LIVRA (plan 147 s / fiili 50.551 s) ve OUV10
 * (plan 7 s / fiili 43.930 s) — bu fazlarda plan saati tutulmuyor, sapma anlamsiz.
 * ------------------------------------------------------------------------- */
const ACTUAL_VS_PLANNED = [
  { phase: 'USI10', planned: 165626, actual: 190455 },
  { phase: 'CONTR', planned: 66677, actual: 29144 },
  { phase: 'CARRE', planned: 26365, actual: 26066 },
  { phase: 'EBAVM', planned: 26019, actual: 24088 },
];

const cycleTimeData = [
  { station: 1, actual: 42, target: 45 },
  { station: 2, actual: 38, target: 40 },
  { station: 3, actual: 55, target: 50 },
  { station: 4, actual: 32, target: 35 },
  { station: 5, actual: 48, target: 45 },
];

export default function ManufacturingDT() {
  const { t } = useLanguage();
  const { tabs, active, basePath, isKnown } = usePageTabs('manufacturing');

  // Bu role kapali ya da var olmayan sekme: genel bakisa don
  if (!isKnown) return <Navigate to={basePath} replace />;

  return (
    <div className="min-h-screen">
      <Header
        title={t('mfg.title')}
        subtitle={t('mfg.subtitle')}
      />
      <PageTabs tabs={tabs} />
      {active === OVERVIEW_TAB && <ManufacturingOverview />}
      {active === 'simulation' && <ManufacturingSimSection />}
    </div>
  );
}

function ManufacturingOverview() {
  const chart = useChartTheme();
  const { t, formatNumber, formatPercent, formatValue } = useLanguage();
  const layout = usePageLayout('manufacturing');
  const visibleKpis = getVisibleKpis(layout.items);
  const trendData = productionTrendData.map((d) => ({ ...d, date: t(`day.${d.date}`) }));
  const stationData = cycleTimeData.map((d) => ({ ...d, station: t('mfg.station', { n: d.station }) }));

  return (
    <>
      <FilterBar
        actions={
          <ExportPanel
            reportTitle={t('mfg.exportReport')}
            onExport={(format, sections) => console.log('Exporting:', format, sections)}
          />
        }
      />

      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6" id="printable-content">
        {visibleKpis.length > 0 && (
          <CardGrid columns={visibleKpis.length}>
            {visibleKpis.map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} />
            ))}
          </CardGrid>
        )}

        {layout.isVisible('production-output') && (
          <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
            <h3 className="font-semibold text-surface-900 mb-4">{t('mfg.productionOutput')}</h3>
            <div className="h-64 2xl:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 24, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke={chart.axis} />
                  <YAxis tick={{ fontSize: 12 }} stroke={chart.axis} tickFormatter={formatValue} />
                  <Tooltip formatter={formatValue} />
                  <Legend />
                  <Line type="monotone" dataKey="actual" stroke={chart.primary} strokeWidth={2} name={t('dt.actual')}>
                  <LabelList dataKey="actual" position="top" formatter={formatValue} fontSize={10} fill={chart.primary} offset={8} />
                </Line>
                  <Line type="monotone" dataKey="target" stroke={chart.target} strokeWidth={2} strokeDasharray="5 5" name={t('dt.target')} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* KAM — Material Readiness. Rakamlar KAM IFS ihracindan OLCULDU
            (Shop Orders Assembly, 970 is emri, 'Shop Order Material Summary Status'). */}
        {/* OEE — KPI tablolarinda tanimli (KAM: IDE · JPB: kendi). Deger yok, kaynak var. */}
        {layout.isVisible('oee-breakdown') && (
        <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="font-semibold text-surface-900">{t('mfg.oeeTitle')}</h3>
            <span className="text-xs text-surface-400">{t('mfg.oeeKpiBy')}</span>
          </div>
          <p className="mb-3 text-sm text-surface-500">
            {t('mfg.oeeDesc')}
          </p>
          <div>
            {OEE_LEGS.map((leg) => (
              <SourceLegRow key={leg.labelKey} leg={leg} />
            ))}
          </div>
        </div>
        )}

        {/* Makine durumu — unit_states PackML modlari. */}
        {layout.isVisible('machine-status') && (
        <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="font-semibold text-surface-900">{t('mfg.machineStatus')}</h3>
            <span className="text-xs text-surface-400">unit_states · PackML</span>
          </div>
          <p className="mb-3 text-sm text-surface-500">
            {t('mfg.machineStatusDesc')}
          </p>
          <div>
            {UNIT_MODES.map((mode) => (
              <SourceLegRow key={mode.labelKey} leg={mode} />
            ))}
          </div>
          <p className="mt-3 font-mono text-xs text-surface-400 break-words">
            KAM · unit_states — unit_name / unit_id / window_start / duration / modes / throttled / raw_states
          </p>
        </div>
        )}

        {layout.isVisible('material-readiness') && (
          <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 mb-1">
              <h3 className="font-semibold text-surface-900">{t('mfg.materialReadiness')}</h3>
              <span className="text-xs text-surface-400">
                {t('common.sourceOf', { source: 'Shop Orders · Material Summary Status' })}
              </span>
            </div>
            <p className="text-sm text-surface-500 mb-4">
              {t('mfg.materialReadinessDesc')}
            </p>

            <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-100">
              {MATERIAL_READINESS.map((s) => (
                <div
                  key={s.labelKey}
                  className={s.bar}
                  style={{ width: `${(s.count / MATERIAL_READINESS_TOTAL) * 100}%` }}
                  title={`${t(s.labelKey)}: ${formatNumber(s.count)}`}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MATERIAL_READINESS.map((s) => (
                <div key={s.labelKey} className="rounded-lg border border-surface-200 p-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${s.bar}`} />
                    <span className="text-sm text-surface-600">{t(s.labelKey)}</span>
                  </div>
                  <p className="mt-1 text-2xl font-semibold text-surface-900">{formatNumber(s.count)}</p>
                  <p className="text-xs text-surface-500">
                    {t('mfg.pctOfTotal', {
                      pct: formatPercent(Math.round((s.count / MATERIAL_READINESS_TOTAL) * 1000) / 10),
                      total: MATERIAL_READINESS_TOTAL,
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* JPB — Actual vs Planned Hours. Toplamlar TBL_GAMME'den OLCULDU
            (GA_NBH plan / GA_NBHR fiili, COFRAIS bazinda). Plan saati tutulmayan
            operasyonlar (LIVRA, OUV*) disarida birakildi — sapma anlamsiz olurdu. */}
        {layout.isVisible('actual-vs-planned-hours') && (
          <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 mb-1">
              <h3 className="font-semibold text-surface-900">{t('mfg.actualVsPlanned')}</h3>
              <span className="text-xs text-surface-400">{t('common.sourceOf', { source: 'Routing · GA_NBH / GA_NBHR' })}</span>
            </div>
            <p className="text-sm text-surface-500 mb-4">
              {t('mfg.actualVsPlannedDesc')}
            </p>
            <div className="h-64 2xl:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ACTUAL_VS_PLANNED}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis dataKey="phase" tick={{ fontSize: 12 }} stroke={chart.axis} />
                  <YAxis tick={{ fontSize: 12 }} stroke={chart.axis} tickFormatter={formatValue} />
                  <Tooltip formatter={formatValue} />
                  <Legend />
                  <Bar dataKey="planned" fill={chart.muted} name={t('dt.planned')} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" fill={chart.primary} name={t('dt.actual')} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {layout.isVisible('cycle-time-analysis') && (
        <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
          <h3 className="font-semibold text-surface-900 mb-4">{t('mfg.cycleTime')}</h3>
          <div className="h-64 2xl:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stationData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                <XAxis dataKey="station" tick={{ fontSize: 12 }} stroke={chart.axis} />
                <YAxis tick={{ fontSize: 12 }} stroke={chart.axis} tickFormatter={formatValue} />
                <Tooltip formatter={formatValue} />
                <Legend />
                <Bar dataKey="actual" fill={chart.primary} name={t('mfg.actualSec')} radius={[4, 4, 0, 0]}>
                <LabelList dataKey="actual" position="top" formatter={formatValue} fontSize={10} fill={chart.label} />
              </Bar>
                <Bar dataKey="target" fill={chart.target} name={t('mfg.targetSec')} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        )}
      </div>
    </>
  );
}
