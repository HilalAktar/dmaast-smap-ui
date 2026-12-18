import { useEffect, useMemo, useRef, useState } from 'react';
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
  ReferenceLine,
} from 'recharts';
import { Play, RotateCcw, Settings, Loader2, Lock, CheckCircle2, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import CardGrid from '../../components/shared/CardGrid';
import ImpactSummary, { type ImpactItem } from '../../components/shared/ImpactSummary';
import ComparisonView, { type ComparisonMetric } from '../../components/shared/ComparisonView';
import { MockDataBadge, MockDataNotice } from '../../components/shared/MockDataBadge';
import { useCompany } from '../../contexts/CompanyContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useRole } from '../../contexts/RoleContext';
import { usePageLayout } from '../../hooks/usePageLayout';
import { formatQuantity, tUnit } from '../../i18n/dataLabels';
import { tMock } from '../../i18n/mockText';
import type { MessageKey } from '../../i18n/translate';
import { useChartTheme } from '../../theme/chartTheme';
import {
  MFG_SIM_BASELINES,
  MFG_SIM_MOCK_PROVENANCE,
  getMfgSimParameters,
  getMfgSimScenarios,
  runMockManufacturingSim,
  type MfgSimKpis,
  type MfgSimParams,
  type MfgSimResult,
  type MfgSimSeverity,
} from '../../data/mock/manufacturingSimMock';

/**
 * Manufacturing DT sayfasinin Simulasyon sekmesi — MOCK simülasyon modülü.
 * (T4.2 toplantisi 2026-12-17: simulasyon, ikizin kendi sayfasinin altinda.)
 *
 * Kullanıcı kararı (Asrınalp Şahin, 2026-09-17): "Planned" yer tutucu yerine
 * senaryo seçimi → parametre girişi → çalıştırma → sonuç görünümü akışı.
 * Veri ve motor: src/data/mock/manufacturingSimMock.ts (sentetik, deterministik).
 * Kart görünürlüğü pageLayouts 'manufacturing-sim' kaydı + admin paneli ile
 * rol bazlı; çalıştırma yetkisi RoleContext `canRunSimulations`.
 *
 * Mock verideki metinler (senaryo, parametre, istasyon adi) Ingilizce durur;
 * ekrana basilirken tMock ile secili dile cevrilir.
 */

type RunStatus = 'idle' | 'running' | 'completed';

interface RunLogEntry {
  id: number;
  /** Veri dosyasindaki Ingilizce ad; gosterilirken cevrilir */
  scenarioName: string;
  seed: number;
  durationMs: number;
  at: Date;
}

interface KpiSpec {
  key: keyof MfgSimKpis;
  labelKey: MessageKey;
  unit: string;
  higherIsBetter: boolean;
  category: ImpactItem['category'];
}

const KPI_SPECS: KpiSpec[] = [
  { key: 'throughputUnitsPerDay', labelKey: 'dmetric.throughput', unit: 'units/day', higherIsBetter: true, category: 'production' },
  { key: 'oeePct', labelKey: 'dkpi.oee', unit: '%', higherIsBetter: true, category: 'other' },
  { key: 'yieldPct', labelKey: 'mfgsim.kpiYield', unit: '%', higherIsBetter: true, category: 'quality' },
  { key: 'leadTimeDays', labelKey: 'dmetric.leadTime', unit: 'days', higherIsBetter: false, category: 'time' },
  { key: 'wipUnits', labelKey: 'mfgsim.kpiWip', unit: 'units', higherIsBetter: false, category: 'other' },
  { key: 'backlogUnits', labelKey: 'mfgsim.kpiBacklog', unit: 'units', higherIsBetter: false, category: 'production' },
];

const SEVERITY_STYLE: Record<MfgSimSeverity, { badge: string; labelKey: MessageKey }> = {
  ok: { badge: 'bg-green-50 text-green-700 border-green-200', labelKey: 'mfgsim.sevOk' },
  watch: { badge: 'bg-amber-50 text-amber-700 border-amber-200', labelKey: 'mfgsim.sevWatch' },
  critical: { badge: 'bg-red-50 text-red-700 border-red-200', labelKey: 'mfgsim.sevCritical' },
};

const MOCK_LATENCY_MS = 600;
const WATCH_LOAD_PCT = 85;
const CRITICAL_LOAD_PCT = 100;

function deltaPct(base: number, scn: number): number {
  if (base === 0) return 0;
  return ((scn - base) / base) * 100;
}

/** Bir ondalik; -0 ekrana "-0%" diye dusmesin */
function round1(value: number): number {
  return Math.round(value * 10) / 10 || 0;
}

function KpiPair({ spec, baseline, scenario }: { spec: KpiSpec; baseline: number; scenario: number }) {
  const tr = useLanguage();
  const { t, formatNumber, formatPercent } = tr;
  const d = deltaPct(baseline, scenario);
  const improved = spec.higherIsBetter ? d > 0.5 : d < -0.5;
  const worsened = spec.higherIsBetter ? d < -0.5 : d > 0.5;
  const tone = improved ? 'text-green-700' : worsened ? 'text-red-700' : 'text-surface-500';
  const delta = round1(d);
  // Ok degisimin yonunu, renk iyi mi kotu mu oldugunu gosterir (KpiCard ile ayni)
  const DeltaIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  // Yuzde isaretinin yeri dile gore degisir ("%96,8" / "96,8 %"): sayiyla birlikte yazilir
  const isPercent = spec.unit === '%';
  return (
    <div className="min-w-0 bg-white rounded-xl shadow-card border-l-4 border-primary-400 p-4 flex flex-col">
      <span className="text-sm font-medium text-surface-600 break-words leading-tight">{t(spec.labelKey)}</span>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-1">
        <span className="text-2xl font-semibold text-surface-900 tabular-nums">
          {isPercent ? formatPercent(scenario) : formatNumber(scenario)}
        </span>
        {!isPercent && <span className="text-sm text-surface-500">{tUnit(tr, spec.unit)}</span>}
      </div>
      <div className="mt-auto pt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs">
        <span className="min-w-0 text-surface-500">
          {t('mfgsim.baselineValue', { value: formatQuantity(tr, baseline, spec.unit) })}
        </span>
        <span className={`inline-flex items-center gap-1 font-medium tabular-nums ${tone}`}>
          <DeltaIcon className="w-3.5 h-3.5" aria-hidden="true" />
          {delta > 0 ? '+' : ''}
          {formatPercent(delta)}
        </span>
      </div>
    </div>
  );
}

export default function ManufacturingSimSection() {
  const tr = useLanguage();
  const { t, formatPercent, formatValue, formatDateTime, formatTime } = tr;
  const chart = useChartTheme();
  const { company, config } = useCompany();
  const { hasPermission, role } = useRole();
  const layout = usePageLayout('manufacturing-sim');

  const canRun = hasPermission('canRunSimulations');
  const baseline = MFG_SIM_BASELINES[company];
  const scenarios = useMemo(() => getMfgSimScenarios(company), [company]);
  const parameters = useMemo(() => getMfgSimParameters(company), [company]);

  const [scenarioId, setScenarioId] = useState<string>('baseline');
  const [params, setParams] = useState<MfgSimParams>({});
  const [seed, setSeed] = useState<number>(42);
  const [status, setStatus] = useState<RunStatus>('completed');
  const [result, setResult] = useState<MfgSimResult>(() => runMockManufacturingSim(company, 'baseline', {}, 42));
  const [runLog, setRunLog] = useState<RunLogEntry[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const selectScenario = (id: string) => {
    const s = scenarios.find((x) => x.id === id);
    setScenarioId(id);
    setParams(s ? { ...s.params } : {});
    setStatus('idle');
  };

  const setParam = (key: keyof MfgSimParams, value: number) => {
    setParams((prev) => ({ ...prev, [key]: value }));
    setStatus('idle');
  };

  const handleReset = () => selectScenario('baseline');

  const handleRun = () => {
    if (!canRun || status === 'running') return;
    setStatus('running');
    const started = performance.now();
    timer.current = setTimeout(() => {
      const next = runMockManufacturingSim(company, scenarioId, params, seed);
      setResult(next);
      setStatus('completed');
      const scenarioName = scenarios.find((s) => s.id === scenarioId)?.name ?? scenarioId;
      setRunLog((log) => [
        { id: log.length + 1, scenarioName, seed, durationMs: Math.round(performance.now() - started), at: new Date() },
        ...log,
      ].slice(0, 5));
    }, MOCK_LATENCY_MS);
  };

  const impacts: ImpactItem[] = KPI_SPECS.map((spec) => ({
    id: String(spec.key),
    label: t(spec.labelKey),
    change: round1(deltaPct(result.baseline[spec.key], result.scenario[spec.key])),
    unit: '%',
    category: spec.category,
    higherIsBetter: spec.higherIsBetter,
  }));

  const comparisonMetrics: ComparisonMetric[] = KPI_SPECS.map((spec) => ({
    id: String(spec.key),
    name: t(spec.labelKey),
    currentValue: result.baseline[spec.key],
    scenarioValue: result.scenario[spec.key],
    unit: tUnit(tr, spec.unit),
    format: spec.unit === '%' ? 'percentage' : 'number',
    higherIsBetter: spec.higherIsBetter,
  }));

  // Istasyon adlari grafik ekseninde ve tabloda secili dilde
  const stationUtilization = result.stationUtilization.map((r) => ({ ...r, station: tMock(tr, r.station) }));

  const resultScenarioName = tMock(tr, scenarios.find((s) => s.id === result.scenarioId)?.name ?? result.scenarioId);
  const isStale = status === 'idle';

  return (
    <>
      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        <p className="text-sm text-surface-600">{t('mfgsim.subtitle')}</p>
        <MockDataNotice text={MFG_SIM_MOCK_PROVENANCE.note} />

        {/* Provenance strip */}
        <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${config.accent}`}>{config.label}</span>
          <span className="min-w-0 flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-surface-500">{t('mfgsim.product')}</span>
            <span className="min-w-0 font-medium text-surface-900 break-all">{baseline.productId}</span>
            <span className="min-w-0 text-surface-500">· {tMock(tr, baseline.productLabel)}</span>
          </span>
          <span className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-surface-500">{t('mfgsim.horizon')}</span>
            <span className="font-medium text-surface-900">{formatQuantity(tr, baseline.horizonDays, 'days')}</span>
          </span>
          <span className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-surface-500">{t('mfgsim.role')}</span>
            <span className="font-medium text-surface-900">{t(`role.${role}`)}</span>
          </span>
          <MockDataBadge className="ml-auto" />
        </div>

        {/* 1 — Scenario selection */}
        <section className="bg-white rounded-xl shadow-card p-4 sm:p-5" aria-labelledby="mfgsim-scenarios">
          <h3 id="mfgsim-scenarios" className="font-semibold text-surface-900 flex items-center gap-2 mb-1">
            <Settings className="w-4 h-4 flex-shrink-0 text-primary-500" aria-hidden="true" />
            {t('mfgsim.scenarioSelect')}
          </h3>
          <p className="text-xs text-surface-500 mb-4">
            {t('mfgsim.scenarioHint')}
          </p>
          <div role="radiogroup" aria-label={t('mfgsim.scenarioPresetsAria')}>
            <CardGrid columns={4}>
              {scenarios.map((s) => {
                const active = s.id === scenarioId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => selectScenario(s.id)}
                    className={`min-w-0 text-left rounded-lg border p-3 transition-colors ${
                      active ? 'border-primary-500 bg-primary-50' : 'border-surface-200 hover:bg-surface-50'
                    }`}
                  >
                    <span className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                      <span className="min-w-0 inline-flex items-start gap-1.5 font-medium text-surface-900 text-sm">
                        {/* Secili kart yalniz renkle belli olmasin */}
                        {active && <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary-600" aria-hidden="true" />}
                        <span className="min-w-0 break-words">{tMock(tr, s.name)}</span>
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          s.category === 'stress'
                            ? 'bg-red-50 text-red-700'
                            : s.category === 'improvement'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-surface-100 text-surface-600'
                        }`}
                      >
                        {tMock(tr, s.category)}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs text-surface-500">{tMock(tr, s.description)}</span>
                  </button>
                );
              })}
            </CardGrid>
          </div>
        </section>

        {/* 2 — Parameters + run */}
        <section className="bg-white rounded-xl shadow-card p-4 sm:p-5" aria-labelledby="mfgsim-params">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <h3 id="mfgsim-params" className="font-semibold text-surface-900">
              {t('mfgsim.parameters')}
            </h3>
            <label className="flex items-center gap-2 text-xs text-surface-600">
              {t('mfgsim.seed')}
              <input
                type="number"
                value={seed}
                min={0}
                max={9999}
                disabled={!canRun}
                onChange={(e) => {
                  setSeed(Number(e.target.value) || 0);
                  setStatus('idle');
                }}
                className="w-20 rounded border border-surface-200 px-2 py-1 text-sm tabular-nums disabled:opacity-60"
                aria-label={t('mfgsim.seedAria')}
              />
            </label>
          </div>
          <p className="text-xs text-surface-500 mb-3">
            {t('mfgsim.paramsHint')}
          </p>

          {!canRun && (
            <p className="flex items-center gap-2 text-xs text-surface-600 bg-surface-50 border border-surface-200 rounded-lg px-3 py-2 mb-4">
              <Lock className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
              {t('mfgsim.noRunPermission')}
            </p>
          )}

          {/* Kaydirici basina en az 18rem: sigdigi kadar sutun, telefonda tek sutun */}
          <div className="card-grid-auto">
            {parameters.map((p) => {
              const v = params[p.key] ?? 0;
              const label = tMock(tr, p.label);
              const description = tMock(tr, p.description);
              return (
                <label key={p.key} className="min-w-0 flex flex-col gap-1">
                  <span className="flex items-baseline justify-between gap-2 text-sm text-surface-700">
                    <span className="min-w-0 break-words">{label}</span>
                    <span className={`flex-shrink-0 tabular-nums text-xs font-medium ${v === 0 ? 'text-surface-500' : 'text-primary-600'}`}>
                      {v > 0 ? '+' : ''}{formatPercent(v)}
                    </span>
                  </span>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={v}
                    disabled={!canRun}
                    onChange={(e) => setParam(p.key, Number(e.target.value))}
                    className="w-full accent-primary-500 disabled:opacity-60"
                    aria-label={label}
                  />
                  <span className="text-xs text-surface-500">{description}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-5">
            <button
              type="button"
              onClick={handleRun}
              disabled={!canRun || status === 'running'}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {status === 'running' ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4" aria-hidden="true" />
              )}
              {status === 'running'
                ? t('mfgsim.running')
                : t('mfgsim.run')}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={!canRun || status === 'running'}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm text-surface-600 hover:bg-surface-100 rounded-lg border border-surface-200 disabled:opacity-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {t('common.reset')}
            </button>
            <span className="min-w-0 text-xs text-surface-500" aria-live="polite">
              {status === 'running' && t('mfgsim.statusRunning')}
              {status === 'completed' && (
                <span className="inline-flex items-start gap-1 text-green-700">
                  <CheckCircle2 className="w-3.5 h-3.5 mt-px flex-shrink-0" aria-hidden="true" />
                  {t('mfgsim.statusCompleted', { scenario: resultScenarioName, seed: String(result.seed) })}
                </span>
              )}
              {status === 'idle' && t('mfgsim.statusStale')}
            </span>
          </div>
        </section>

        {/* 3 — Results */}
        <div className={isStale ? 'opacity-60 transition-opacity' : 'transition-opacity'} aria-busy={status === 'running'}>
          <div className="space-y-4 lg:space-y-6">
            {layout.isVisible('baseline-metrics') && (
              <section aria-label={t('mfgsim.kpisAria')}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-2">
                  <h3 className="min-w-0 font-semibold text-surface-900 break-words">{t('mfgsim.resultsFor', { scenario: resultScenarioName })}</h3>
                  <span className="text-xs text-surface-500">{formatDateTime(new Date(result.generatedAt))}</span>
                </div>
                <CardGrid columns={6}>
                  {KPI_SPECS.map((spec) => (
                    <KpiPair key={String(spec.key)} spec={spec} baseline={result.baseline[spec.key]} scenario={result.scenario[spec.key]} />
                  ))}
                </CardGrid>
              </section>
            )}

            {layout.isVisible('impact-summary') && (
              <ImpactSummary impacts={impacts} title={t('mfgsim.impact')} scenarioName={resultScenarioName} />
            )}

            {layout.isVisible('comparison-view') && (
              <ComparisonView
                metrics={comparisonMetrics}
                chartData={stationUtilization.map((r) => ({ label: r.station, current: r.baseline, scenario: r.scenario }))}
                chartType="bar"
                title={t('mfgsim.comparison')}
              />
            )}

            {layout.isVisible('production-output') && (
              <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
                <h3 className="font-semibold text-surface-900 mb-1">{t('mfgsim.outputChart')}</h3>
                <p className="text-xs text-surface-500 mb-4">{t('mfgsim.outputAxes', { unit: tUnit(tr, 'units/day') })}</p>
                <div className="h-72 2xl:h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={result.dailyOutput} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke={chart.axis} />
                      <YAxis tick={{ fontSize: 12 }} stroke={chart.axis} width={56} tickFormatter={formatValue} />
                      <Tooltip formatter={formatValue} labelFormatter={(day) => t('mfgsim.day', { n: Number(day) })} />
                      <Legend />
                      <Line type="monotone" dataKey="demand" name={t('mfgsim.chartDemand')} stroke="#8b5cf6" strokeWidth={2} strokeDasharray="5 5" dot={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey="baseline" name={t('mfgsim.chartBaselineOutput')} stroke={chart.baseline} strokeWidth={2} dot={false} isAnimationActive={false} />
                      <Line type="monotone" dataKey="scenario" name={t('mfgsim.chartScenarioOutput')} stroke={chart.primary} strokeWidth={2} dot={false} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {layout.isVisible('machine-utilization') && (
              <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
                <h3 className="font-semibold text-surface-900 mb-1">{t('mfgsim.utilChart')}</h3>
                <p className="text-xs text-surface-500 mb-4">
                  {t('mfgsim.utilHint', { watch: formatPercent(WATCH_LOAD_PCT), critical: formatPercent(CRITICAL_LOAD_PCT) })}
                </p>
                {/* Yatay cubuk: istasyon adlari telefonda da ust uste binmeden okunur */}
                <div className="h-72 2xl:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stationUtilization} layout="vertical" margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                      <XAxis type="number" tick={{ fontSize: 12 }} stroke={chart.axis} domain={[0, 140]} tickFormatter={formatValue} />
                      <YAxis type="category" dataKey="station" tick={{ fontSize: 11 }} stroke={chart.axis} width={104} />
                      <Tooltip formatter={formatValue} />
                      <Legend />
                      <ReferenceLine x={WATCH_LOAD_PCT} stroke="#f59e0b" strokeDasharray="4 4" />
                      <ReferenceLine x={CRITICAL_LOAD_PCT} stroke="#ef4444" strokeDasharray="4 4" />
                      <Bar dataKey="baseline" name={t('mfgsim.baseline')} fill={chart.baseline} radius={[0, 4, 4, 0]} isAnimationActive={false} />
                      <Bar dataKey="scenario" name={t('mfgsim.scenario')} fill={chart.primary} radius={[0, 4, 4, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {layout.isVisible('bottleneck-analysis') && (
              <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
                <h3 className="font-semibold text-surface-900 mb-3">{t('mfgsim.bottlenecks')}</h3>
                <div className="table-box overflow-x-auto">
                  <table className="table-cards w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs uppercase tracking-wider text-surface-500 border-b border-surface-200">
                        <th scope="col" className="py-2 pr-4">{t('mfgsim.thStation')}</th>
                        <th scope="col" className="py-2 pr-4 text-right">{t('mfgsim.thLoad')}</th>
                        <th scope="col" className="py-2 pr-4 text-right">{t('mfgsim.thQueue')}</th>
                        <th scope="col" className="py-2 pr-4">{t('mfgsim.thSeverity')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.bottlenecks.map((b) => (
                        <tr key={b.station} className="border-b border-surface-100">
                          <td className="py-2 pr-4 font-medium text-surface-900">
                            <span className="min-w-0 break-words">{tMock(tr, b.station)}</span>
                          </td>
                          <td data-label={t('mfgsim.thLoad')} className="py-2 pr-4 text-right tabular-nums">
                            {formatPercent(Math.round(b.loadPct))}
                          </td>
                          <td data-label={t('mfgsim.thQueue')} className="py-2 pr-4 text-right tabular-nums">
                            <span className="whitespace-nowrap">{formatQuantity(tr, b.queueUnits, 'units')}</span>
                          </td>
                          <td data-label={t('mfgsim.thSeverity')} className="py-2 pr-4">
                            <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${SEVERITY_STYLE[b.severity].badge}`}>
                              {t(SEVERITY_STYLE[b.severity].labelKey)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Run log — reproducibility (scenario, seed, duration) */}
            <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
              <h3 className="font-semibold text-surface-900 mb-2">{t('mfgsim.runLog')}</h3>
              {runLog.length === 0 ? (
                <p className="text-sm text-surface-500">{t('mfgsim.runLogEmpty')}</p>
              ) : (
                <ul className="divide-y divide-surface-100 text-sm">
                  {runLog.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                      <span className="font-mono text-xs text-surface-500">#{r.id}</span>
                      <span className="min-w-0 font-medium text-surface-900 break-words">{tMock(tr, r.scenarioName)}</span>
                      <span className="text-surface-500">{t('mfgsim.runLogSeed', { seed: String(r.seed) })}</span>
                      <span className="text-surface-500">{t('mfgsim.durationMs', { ms: r.durationMs })}</span>
                      <span className="ml-auto text-xs text-surface-500">{formatTime(r.at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
