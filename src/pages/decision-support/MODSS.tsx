import { useMemo, useState, type ReactNode } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Target, Check, X, Sparkles, ShieldCheck, Lock } from 'lucide-react';
import Header from '../../components/layout/Header';
import CardGrid from '../../components/shared/CardGrid';
import ComparisonView, { type ComparisonMetric } from '../../components/shared/ComparisonView';
import { MockDataBadge, MockDataNotice } from '../../components/shared/MockDataBadge';
import { useCompany } from '../../contexts/CompanyContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useRole, type UserRole } from '../../contexts/RoleContext';
import { usePageLayout } from '../../hooks/usePageLayout';
import { tUnit } from '../../i18n/dataLabels';
import { tMock } from '../../i18n/mockText';
import { useChartTheme } from '../../theme/chartTheme';
import { MODSS_MOCK, MODSS_MOCK_PROVENANCE, rankSolutions, type ModssObjective } from '../../data/mock/modssMock';

/**
 * MO-DSS — Multi-Objective Decision Support (MOCK).
 *
 * Kullanıcı kararı (Asrınalp Şahin, 2026-09-17): "Planned" yer tutucu yerine
 * amaç ağırlıkları → Pareto görünümü → strateji sıralaması → çözüm karşılaştırma
 * → insan onayı (HITL karar kaydı) akışı. Veri: src/data/mock/modssMock.ts.
 * Kart görünürlüğü pageLayouts 'mo-dss' kaydı ile rol bazlı; onay/override
 * eylemleri RoleContext `canOverrideOptimization` iznine bağlı.
 */

type DecisionAction = 'approved' | 'rejected';

interface DecisionLogEntry {
  id: number;
  solutionId: string;
  /** Verideki Ingilizce ad; ekranda secili dile cevrilir */
  solutionName: string;
  action: DecisionAction;
  comment: string;
  role: UserRole;
  at: Date;
}

interface ParetoPoint {
  id: string;
  name: string;
  x: number;
  y: number;
  pareto: boolean;
}

const CONFIDENCE_STYLE: Record<'low' | 'medium' | 'high', string> = {
  low: 'bg-surface-100 text-surface-600',
  medium: 'bg-amber-50 text-amber-700',
  high: 'bg-green-50 text-green-700',
};

// Pareto-optimal olmayan noktanin ici kart zemini rengi: koyu temada beyaz disk kalmaz
const CARD_FILL = 'rgb(var(--card))';
// Secili noktanin halkasi; iki zeminde de yeterli kontrast
const SELECTED_STROKE = '#f59e0b';

/** "Etiket: deger". Iki nokta sozluk satirindan gelir; Fransizca ve Cince farkli yazar. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <span className="inline-flex min-w-0 flex-wrap items-baseline gap-x-1 text-surface-600">
      <span>{t('modss.labelColon', { label })}</span>
      <span className="font-medium text-surface-900">{children}</span>
    </span>
  );
}

function Swatch({ fill, stroke, strokeWidth = 1.5 }: { fill: string; stroke: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <circle cx="8" cy="8" r="5" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    </svg>
  );
}

export default function MODSS() {
  const tr = useLanguage();
  const { t, formatNumber, formatPercent, formatValue, formatTime, locale } = tr;
  const chart = useChartTheme();
  const { company, config } = useCompany();
  const { hasPermission, role } = useRole();
  const layout = usePageLayout('mo-dss');
  const canDecide = hasPermission('canOverrideOptimization');

  const model = MODSS_MOCK[company];
  const baseline = model.solutions.find((s) => s.id === model.baselineId) ?? model.solutions[0];

  const [weights, setWeights] = useState<Record<string, number>>(() => ({ ...model.defaultWeights }));
  const [xObj, setXObj] = useState(model.objectives[0].id);
  const [yObj, setYObj] = useState(model.objectives[1]?.id ?? model.objectives[0].id);
  const [selectedId, setSelectedId] = useState<string>(model.recommendations[0]?.solutionId ?? baseline.id);
  const [comment, setComment] = useState('');
  const [decisionLog, setDecisionLog] = useState<DecisionLogEntry[]>([]);

  const ranked = useMemo(() => rankSolutions(model, weights), [model, weights]);
  // Puan her zaman tek ondalikla ("81,0"), secili dilin sayi bicimiyle
  const scoreFormat = useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [locale],
  );
  const selected = model.solutions.find((s) => s.id === selectedId) ?? baseline;
  const selectedRank = ranked.find((r) => r.solution.id === selectedId);
  const weightTotal = model.objectives.reduce((s, o) => s + (weights[o.id] ?? 0), 0);

  const objectiveById = (id: string) => model.objectives.find((o) => o.id === id) ?? model.objectives[0];
  const xMeta = objectiveById(xObj);
  const yMeta = objectiveById(yObj);

  // Yumusak tire (\u00AD) dar basliklarda satir bolmek icindir; secenek ve aria metninde gereksiz
  const plain = (text: string) => text.replace(/\u00AD/g, '');
  const objectiveName = (o: ModssObjective) => tMock(tr, o.label);
  // '%' aynen kalir; bilinen birimler tUnit'ten, digerleri (idx, kEUR) mock sozlugunden gelir
  const unitLabel = (unit: string) => {
    if (unit === '%') return unit;
    const known = tUnit(tr, unit);
    return known !== unit ? known : tMock(tr, unit);
  };
  const quantity = (value: number, unit: string) =>
    unit === '%' ? formatPercent(value) : `${formatNumber(value)} ${unitLabel(unit)}`;
  const nameWithUnit = (o: ModssObjective) =>
    t('modss.labelNote', { label: objectiveName(o), note: unitLabel(o.unit) });
  const axisTick = (unit: string) => (value: unknown) =>
    unit === '%' && typeof value === 'number' ? formatPercent(value) : formatValue(value);

  const selectedName = tMock(tr, selected.name);
  const selectedStrategy = tMock(tr, selected.strategy);
  const paretoCount = model.solutions.filter((s) => s.paretoOptimal).length;

  const paretoPoints: ParetoPoint[] = model.solutions.map((s) => ({
    id: s.id,
    name: tMock(tr, s.name),
    x: s.objectives[xObj] ?? 0,
    y: s.objectives[yObj] ?? 0,
    pareto: s.paretoOptimal,
  }));

  const comparisonMetrics: ComparisonMetric[] = model.objectives.map((o) => ({
    id: o.id,
    name: t('modss.labelNote', { label: plain(objectiveName(o)), note: tMock(tr, o.window) }),
    currentValue: baseline.objectives[o.id] ?? 0,
    scenarioValue: selected.objectives[o.id] ?? 0,
    unit: unitLabel(o.unit),
    format: o.unit === '%' ? 'percentage' : 'number',
    higherIsBetter: o.direction === 'max',
  }));

  const record = (action: DecisionAction) => {
    if (!canDecide) return;
    setDecisionLog((log) => [
      {
        id: log.length + 1,
        solutionId: selected.id,
        solutionName: selected.name,
        action,
        comment: comment.trim(),
        role,
        at: new Date(),
      },
      ...log,
    ]);
    setComment('');
  };

  const resetWeights = () => setWeights({ ...model.defaultWeights });

  return (
    <div className="min-h-screen">
      <Header
        title={t('modss.title')}
        subtitle={t('modss.subtitle')}
      />

      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        <MockDataNotice text={MODSS_MOCK_PROVENANCE.note} />

        <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${config.accent}`}>{config.label}</span>
          <Fact label={t('modss.baselinePlan')}>{tMock(tr, baseline.name)}</Fact>
          <Fact label={t('modss.candidates')}>
            {formatNumber(model.solutions.length)}
            <span className="font-normal text-surface-500"> · {t('modss.paretoCount', { count: paretoCount })}</span>
          </Fact>
          <Fact label={t('admin.role')}>{t(`role.${role}`)}</Fact>
          <MockDataBadge className="ml-auto" />
        </div>

        {layout.isVisible('objective-weights') && (
          <section className="bg-white rounded-xl shadow-card p-4 sm:p-5" aria-labelledby="modss-weights">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mb-1">
              <h3 id="modss-weights" className="min-w-0 font-semibold text-surface-900 flex items-center gap-2">
                <Target className="w-4 h-4 shrink-0 text-primary-500" aria-hidden="true" />
                {t('modss.weights')}
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-xs text-surface-500">
                <span className="inline-flex items-baseline gap-x-1">
                  <span>{t('modss.labelColon', { label: t('modss.weightTotal') })}</span>
                  <span className="tabular-nums font-medium text-surface-900">{formatNumber(weightTotal)}</span>
                </span>
                <button type="button" onClick={resetWeights} className="rounded border border-surface-200 px-2 py-1 hover:bg-surface-100">
                  {t('common.reset')}
                </button>
              </div>
            </div>
            <p className="text-xs text-surface-500 mb-4">
              {t('modss.weightsHint')}
            </p>
            <CardGrid columns={2}>
              {model.objectives.map((o) => (
                <label key={o.id} className="flex min-w-0 flex-col gap-1">
                  <span className="flex items-start justify-between gap-2 text-sm text-surface-700">
                    <span className="min-w-0" title={plain(tMock(tr, o.description))}>
                      {objectiveName(o)}{' '}
                      <span className="text-xs text-surface-500">
                        {t('modss.objectiveMeta', {
                          direction: t(o.direction === 'max' ? 'modss.maximise' : 'modss.minimise'),
                          unit: unitLabel(o.unit),
                        })}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-xs font-medium text-primary-600">{formatNumber(weights[o.id] ?? 0)}</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={weights[o.id] ?? 0}
                    onChange={(e) => setWeights((w) => ({ ...w, [o.id]: Number(e.target.value) }))}
                    className="w-full accent-primary-500"
                    aria-label={t('modss.weightAria', { name: plain(objectiveName(o)) })}
                  />
                </label>
              ))}
            </CardGrid>
          </section>
        )}

        {layout.isVisible('pareto-front') && (
          <section className="bg-white rounded-xl shadow-card p-4 sm:p-5" aria-labelledby="modss-pareto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h3 id="modss-pareto" className="font-semibold text-surface-900">{t('modss.pareto')}</h3>
              {/* Dar ekranda iki secici basligin altina iner, sigmazsa alt alta dizilir */}
              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-sm">
                <select
                  value={xObj}
                  onChange={(e) => setXObj(e.target.value)}
                  className="min-w-0 max-w-full rounded border border-surface-200 bg-white px-2 py-1"
                  aria-label={t('modss.xAxisAria')}
                >
                  {model.objectives.map((o) => (
                    <option key={o.id} value={o.id}>{t('modss.xAxisOption', { name: plain(objectiveName(o)) })}</option>
                  ))}
                </select>
                <select
                  value={yObj}
                  onChange={(e) => setYObj(e.target.value)}
                  className="min-w-0 max-w-full rounded border border-surface-200 bg-white px-2 py-1"
                  aria-label={t('modss.yAxisAria')}
                >
                  {model.objectives.map((o) => (
                    <option key={o.id} value={o.id}>{t('modss.yAxisOption', { name: plain(objectiveName(o)) })}</option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-xs text-surface-500 mb-3">
              {t('modss.axes', { x: nameWithUnit(xMeta), y: nameWithUnit(yMeta) })}
            </p>
            <div className="h-72 2xl:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 16, bottom: 12, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart.grid} />
                  <XAxis type="number" dataKey="x" name={plain(objectiveName(xMeta))} tick={{ fontSize: 12 }} stroke={chart.axis} domain={['auto', 'auto']} tickFormatter={axisTick(xMeta.unit)} />
                  <YAxis type="number" dataKey="y" name={plain(objectiveName(yMeta))} tick={{ fontSize: 12 }} stroke={chart.axis} domain={['auto', 'auto']} width={56} tickFormatter={axisTick(yMeta.unit)} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ active, payload }) => {
                      const point = active ? (payload?.[0]?.payload as ParetoPoint | undefined) : undefined;
                      if (!point) return null;
                      return (
                        <div className="max-w-[16rem] rounded-lg border border-surface-200 bg-white px-3 py-2 text-xs shadow-lg">
                          <p className="font-medium text-surface-900">{point.name}</p>
                          <p className="mt-1 text-surface-600">
                            {t('modss.pair', { label: objectiveName(xMeta), value: quantity(point.x, xMeta.unit) })}
                          </p>
                          <p className="text-surface-600">
                            {t('modss.pair', { label: objectiveName(yMeta), value: quantity(point.y, yMeta.unit) })}
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={paretoPoints} isAnimationActive={false}>
                    {paretoPoints.map((p) => (
                      <Cell
                        key={p.id}
                        fill={p.id === baseline.id ? chart.baseline : p.pareto ? chart.primary : CARD_FILL}
                        stroke={p.id === selectedId ? SELECTED_STROKE : chart.primary}
                        strokeWidth={p.id === selectedId ? 4 : 1.5}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-surface-600" aria-label={t('modss.legend')}>
              <li className="inline-flex items-center gap-1.5">
                <Swatch fill={chart.primary} stroke={chart.primary} />
                {t('modss.legendPareto')}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Swatch fill={CARD_FILL} stroke={chart.primary} />
                {t('modss.legendOther')}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Swatch fill={chart.baseline} stroke={chart.primary} />
                {t('modss.baseline')}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Swatch fill="none" stroke={SELECTED_STROKE} strokeWidth={3} />
                {t('modss.selected')}
              </li>
            </ul>
            <ul className="link-list mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-surface-600" aria-label={t('modss.pointsAria')}>
              {paretoPoints.map((p) => {
                const active = p.id === selectedId;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      aria-pressed={active}
                      className={`btn-inline py-1 text-left hover:underline ${active ? 'font-semibold text-amber-700 underline' : ''}`}
                    >
                      {t('modss.pair', { label: p.name, value: `${formatNumber(p.x)} / ${formatNumber(p.y)}` })}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {layout.isVisible('strategy-ranking') && (
          <section className="bg-white rounded-xl shadow-card p-4 sm:p-5" aria-labelledby="modss-ranking">
            <h3 id="modss-ranking" className="font-semibold text-surface-900 mb-1">{t('modss.ranking')}</h3>
            <p className="text-xs text-surface-500 mb-3">{t('modss.rankingHint')}</p>
            {/* Alti sutun: yer dar ise her satir etiketli bir karta doner (index.css, .table-cards) */}
            <div className="table-box table-box-wide overflow-x-auto">
              <table className="table-cards w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-surface-500 border-b border-surface-200">
                    <th className="py-2 pr-3 font-medium">
                      <span className="flex gap-3">
                        <span className="w-6 shrink-0">
                          <span aria-hidden="true">#</span>
                          <span className="sr-only">{t('modss.thRank')}</span>
                        </span>
                        <span>{t('modss.thStrategy')}</span>
                      </span>
                    </th>
                    {model.objectives.map((o) => (
                      <th key={o.id} className="py-2 px-3 text-right font-medium">
                        {objectiveName(o)}
                        <span className="block text-[11px] normal-case tracking-normal">{unitLabel(o.unit)}</span>
                      </th>
                    ))}
                    <th className="py-2 pl-3 text-right font-medium">{t('modss.thScore')}</th>
                  </tr>
                </thead>
                <tbody>
                  {ranked.map((r) => {
                    const active = r.solution.id === selectedId;
                    const isBaseline = r.solution.id === baseline.id;
                    return (
                      <tr
                        key={r.solution.id}
                        onClick={() => setSelectedId(r.solution.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(r.solution.id);
                          }
                        }}
                        tabIndex={0}
                        aria-selected={active}
                        className={`cursor-pointer border-b border-surface-100 focus-visible:-outline-offset-2 ${active ? 'bg-primary-50' : 'hover:bg-surface-50 focus-visible:bg-surface-100'}`}
                      >
                        <td className="py-2 pr-3">
                          <div className="flex items-start gap-3">
                            <span className="w-6 shrink-0 tabular-nums text-surface-600">{r.rank}</span>
                            <div className="min-w-0">
                              <span className="block font-medium text-surface-900">{tMock(tr, r.solution.name)}</span>
                              <span className="block text-xs text-surface-600">{tMock(tr, r.solution.strategy)}</span>
                              {(r.solution.paretoOptimal || isBaseline || active) && (
                                <span className="mt-1 flex flex-wrap gap-1 text-[11px] font-medium">
                                  {r.solution.paretoOptimal && (
                                    <span className="rounded bg-primary-100 px-1.5 text-primary-700">{t('modss.paretoChip')}</span>
                                  )}
                                  {isBaseline && (
                                    <span className="rounded bg-surface-100 px-1.5 text-surface-600">{t('modss.baseline')}</span>
                                  )}
                                  {/* Secim yalniz zemin rengiyle degil, sozcukle de gosterilir */}
                                  {active && (
                                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-1.5 text-amber-700">
                                      <Check className="w-3 h-3" aria-hidden="true" />
                                      {t('modss.selected')}
                                    </span>
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        {model.objectives.map((o) => {
                          const value = r.solution.objectives[o.id];
                          return (
                            <td key={o.id} data-label={nameWithUnit(o)} className="py-2 px-3 text-right tabular-nums text-surface-700">
                              {value === undefined ? '–' : formatNumber(value)}
                            </td>
                          );
                        })}
                        <td data-label={t('modss.thScore')} className="py-2 pl-3 text-right tabular-nums font-semibold text-surface-900">
                          {scoreFormat.format(r.score)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {layout.isVisible('solution-comparison') && (
          <ComparisonView
            metrics={comparisonMetrics}
            showChart={false}
            title={t('modss.comparison', { name: selectedName })}
          />
        )}

        {/* Selected solution + HITL decision (audit trail in session state) */}
        <section className="bg-white rounded-xl shadow-card p-4 sm:p-5" aria-labelledby="modss-decision">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 id="modss-decision" className="font-semibold text-surface-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 mt-1 shrink-0 text-primary-500" aria-hidden="true" />
                <span className="min-w-0">{t('modss.decision', { name: selectedName })}</span>
              </h3>
              <p className="text-xs text-surface-500 mt-0.5">
                {selectedRank
                  ? t('modss.strategyRank', {
                      strategy: selectedStrategy,
                      rank: selectedRank.rank,
                      score: scoreFormat.format(selectedRank.score),
                    })
                  : selectedStrategy}
              </p>
            </div>
            {!canDecide && (
              <span className="inline-flex min-w-0 items-start gap-1.5 text-xs text-surface-600 bg-surface-50 border border-surface-200 rounded-lg px-3 py-1.5">
                <Lock className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden="true" />
                {t('modss.noDecidePermission')}
              </span>
            )}
          </div>

          <div className="mt-4">
            <CardGrid columns={selected.decisions.length} variant="compact">
              {selected.decisions.map((d) => (
                <div key={d.label} className="min-w-0 rounded-lg border border-surface-200 p-3">
                  <p className="text-xs text-surface-500">{tMock(tr, d.label)}</p>
                  <p className="mt-0.5 text-sm font-medium text-surface-900">{tMock(tr, d.value)}</p>
                </div>
              ))}
            </CardGrid>
          </div>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="flex min-w-0 flex-1 basis-64 flex-col gap-1 text-xs text-surface-600">
              {t('modss.comment')}
              <input
                type="text"
                value={comment}
                disabled={!canDecide}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t('modss.commentPlaceholder')}
                className="w-full min-w-0 rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm disabled:opacity-60"
              />
            </label>
            {/* Telefonda dugmeler satiri paylasir, sigmazsa alt alta tam genislik */}
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button
                type="button"
                disabled={!canDecide}
                onClick={() => record('approved')}
                className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-60 sm:flex-none"
              >
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                {t('modss.approve')}
              </button>
              <button
                type="button"
                disabled={!canDecide}
                onClick={() => record('rejected')}
                className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 px-3 py-2 text-sm text-surface-700 rounded-lg border border-surface-200 hover:bg-surface-100 disabled:opacity-50 sm:flex-none"
              >
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                {t('modss.reject')}
              </button>
            </div>
          </div>

          <div className="mt-4">
            <h4 className="text-xs font-medium uppercase tracking-wider text-surface-500 mb-1">{t('modss.log')}</h4>
            {decisionLog.length === 0 ? (
              <p className="text-sm text-surface-500">{t('modss.logEmpty')}</p>
            ) : (
              <ul className="divide-y divide-surface-100 text-sm">
                {decisionLog.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${e.action === 'approved' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {e.action === 'approved'
                        ? <Check className="w-3 h-3" aria-hidden="true" />
                        : <X className="w-3 h-3" aria-hidden="true" />}
                      {t(`modss.action.${e.action}`)}
                    </span>
                    <span className="font-medium text-surface-900">{tMock(tr, e.solutionName)}</span>
                    <span className="text-surface-500">{t('modss.byRole', { role: t(`role.${e.role}`) })}</span>
                    {e.comment && <span className="min-w-0 text-surface-600">{t('modss.quoted', { text: e.comment })}</span>}
                    <span className="ml-auto text-xs text-surface-500">{formatTime(e.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {layout.isVisible('ai-recommendations') && (
          <section className="bg-white rounded-xl shadow-card p-4 sm:p-5" aria-labelledby="modss-reco">
            <h3 id="modss-reco" className="font-semibold text-surface-900 flex flex-wrap items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 shrink-0 text-primary-500" aria-hidden="true" />
              {t('modss.recommendations')}
              <span className="text-xs font-normal text-surface-500">{t('modss.mockTag')}</span>
            </h3>
            <CardGrid columns={model.recommendations.length}>
              {model.recommendations.map((r) => {
                const active = r.solutionId === selectedId;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.solutionId)}
                    aria-pressed={active}
                    className={`flex min-w-0 flex-col text-left rounded-lg border p-3 transition-colors ${active ? 'border-primary-500 bg-primary-50' : 'border-surface-200 hover:bg-surface-50'}`}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="min-w-0 text-sm font-medium text-surface-900">{tMock(tr, r.title)}</span>
                      {active && <Check className="w-4 h-4 mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />}
                    </span>
                    <span className="mt-1 text-xs text-surface-500">{tMock(tr, r.rationale)}</span>
                    <span className={`mt-2 self-start rounded px-1.5 py-0.5 text-[11px] font-medium ${CONFIDENCE_STYLE[r.confidence]}`}>
                      {t(`modss.confidence.${r.confidence}`)}
                    </span>
                  </button>
                );
              })}
            </CardGrid>
          </section>
        )}
      </div>
    </div>
  );
}
