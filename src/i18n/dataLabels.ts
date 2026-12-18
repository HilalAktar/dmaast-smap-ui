import type { Alert, DigitalTwinNode, KpiCluster, KpiData } from '../types';
import type { LayoutItemDefinition } from '../types/pageLayout';
import type { MessageKey, Translator } from './translate';

/*
 * Veriden gelen etiketlerin cevirisi.
 *
 * KPI adi, birim, dugum adi gibi metinler veri dosyalarinda (mockData.ts,
 * pageLayouts.ts, alerts.ts) Ingilizce durur. Veri degismez; ekrana basilirken
 * kararli kimlik (kpi.id, node.id, alert.id) uzerinden secili dile cozulur.
 * Sozlukte karsiligi olmayan metin oldugu gibi, Ingilizce gorunur.
 *
 * CEVRILMEZ: ham ERP tablo/kolon adlari ve olcum dayanagi tasiyan `dataSource`
 * dizeleri ("KAM · Receipts Inspected Qty — usable 20.8%"). Bunlar kaynaga isaret
 * eder, cevrilirse kaynak bulunamaz.
 */

type T = Pick<Translator, 'tData'>;

const UNIT_KEYS: Record<string, MessageKey> = {
  'units/day': 'dunit.unitsPerDay',
  days: 'dunit.days',
  'turns/year': 'dunit.turnsPerYear',
  'kWh/unit': 'dunit.kwhPerUnit',
  'kg CO2/unit': 'dunit.kgco2PerUnit',
  units: 'dunit.units',
  value: 'dunit.value',
};

const METRIC_KEYS: Record<string, MessageKey> = {
  'Lead Time': 'dmetric.leadTime',
  Reliability: 'dmetric.reliability',
  Throughput: 'dmetric.throughput',
  'Delivery Accuracy': 'dmetric.deliveryAccuracy',
  'Avg Transit Time': 'dmetric.avgTransitTime',
  Satisfaction: 'dmetric.satisfaction',
  'Weekly Demand': 'dmetric.weeklyDemand',
};

/** Modul/sayfa adlari menudekiyle ayni olsun (tek ad). */
const MODULE_KEYS: Record<string, MessageKey> = {
  Dashboard: 'nav.dashboard',
  'Value Chain DT': 'nav.valueChain',
  'Value Chain Simulation': 'nav.valueChainSim',
  'Manufacturing DT': 'nav.manufacturing',
  'Manufacturing Simulation': 'nav.manufacturingSim',
  Logistics: 'dt.tab.logistics',
  'Sustainability Assessment': 'nav.sustainability',
  'Decision Support': 'nav.decisionSupport',
  'Decision Knowledge Graph': 'nav.knowledgeGraph',
  'Alert Center': 'nav.alertCenter',
  Glossary: 'nav.glossary',
  'Help & Training': 'nav.helpTraining',
  'Digital Twin': 'module.digitalTwin',
  Platform: 'module.platform',
  Simulation: 'module.simulation',
};

export function tKpiLabel({ tData }: T, kpi: Pick<KpiData, 'id' | 'label'>): string {
  return tData(`dkpi.${kpi.id}`, kpi.label);
}

export function tKpiDefinition({ tData }: T, kpi: Pick<KpiData, 'id' | 'definition'>): string {
  return kpi.definition ? tData(`dkpi.${kpi.id}.def`, kpi.definition) : '';
}

export function tCluster({ tData }: T, cluster: KpiCluster): string {
  return tData(`dcluster.${cluster}`, cluster);
}

export function tUnit({ tData }: T, unit: string): string {
  return tData(UNIT_KEYS[unit] ?? '', unit);
}

/** Modul adi; taninmayan metin (ham veri dayanagi) aynen doner. */
export function tModule({ tData }: T, name: string): string {
  // Menu icin konan yumusak tireler burada gereksiz; aramada da eslesmeyi bozar
  return tData(MODULE_KEYS[name] ?? '', name).replace(/\u00AD/g, '');
}

export function tNodeName({ tData }: T, node: Pick<DigitalTwinNode, 'id' | 'name'>): string {
  return tData(`dnode.${node.id}`, node.name);
}

export function tNodeType({ tData }: T, type: DigitalTwinNode['type']): string {
  return tData(`dtype.${type}`, type);
}

export function tMetricLabel({ tData }: T, label: string): string {
  return tData(METRIC_KEYS[label] ?? '', label);
}

/** Deger + birim: "96,8 %", "1.300 enheder/dag", "4,2/5". Birim sayiya yapismaz. */
export function formatQuantity(tr: Translator, value: number, unit: string): string {
  if (unit === '%') return tr.formatPercent(value);
  if (unit.startsWith('/')) return `${tr.formatNumber(value)}${unit}`;
  return `${tr.formatNumber(value)} ${tUnit(tr, unit)}`;
}

/** Uyarinin olculmus degerleri; adi "Pct" ile bitenler yuzde olarak yazilir. */
function alertParams(tr: Translator, alert: Pick<Alert, 'values'>) {
  return Object.fromEntries(
    Object.entries(alert.values ?? {}).map(([name, value]) => [
      name,
      name.endsWith('Pct') ? tr.formatPercent(value) : value,
    ]),
  );
}

export function tAlertTitle(tr: Translator, alert: Pick<Alert, 'id' | 'title' | 'values'>): string {
  return tr.tData(`dalert.${alert.id}.title`, alert.title, alertParams(tr, alert));
}

export function tAlertMessage(tr: Translator, alert: Pick<Alert, 'id' | 'message' | 'values'>): string {
  return tr.tData(`dalert.${alert.id}.msg`, alert.message, alertParams(tr, alert));
}

export function formatTimeAgo({ t }: Pick<Translator, 't'>, date: Date, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60000));
  const hours = Math.floor(minutes / 60);
  if (minutes < 60) return t('time.minutesAgo', { n: minutes });
  if (hours < 24) return t('time.hoursAgo', { n: hours });
  return t('time.daysAgo', { n: Math.floor(hours / 24) });
}

/** Kart adlarinin admin panelindeki karsiligi: sayfadaki baslikla ayni anahtar. */
const LAYOUT_ITEM_KEYS: Record<string, MessageKey> = {
  'quick-stats': 'dashboard.quickStats',
  'kpi-primary': 'dashboard.primaryKpis',
  'kpi-secondary': 'dashboard.secondaryKpis',
  'production-trend': 'dashboard.productionTrend',
  alerts: 'dashboard.alerts',
  'supply-chain-flow': 'vcdt.supplyChainFlow',
  'lead-time-trend': 'vcdt.leadTimeTrend',
  'order-status': 'vcdt.orderStatus',
  'network-nodes': 'vcdt.networkNodes',
  'production-output': 'mfg.productionOutput',
  'cycle-time-analysis': 'mfg.cycleTime',
  'oee-breakdown': 'admin.item.oee-breakdown',
  'machine-status': 'mfg.machineStatus',
  'material-readiness': 'mfg.materialReadiness',
  'actual-vs-planned-hours': 'mfg.actualVsPlanned',
  'shipment-stats': 'admin.item.shipment-stats',
  'volume-trend': 'logi.volumeTrend',
  'active-shipments': 'logi.activeShipments',
  // Mock sayfalarin kartlari (yalniz mock veri surumu)
  'objective-weights': 'modss.weights',
  'pareto-front': 'modss.pareto',
  'solution-comparison': 'admin.item.solution-comparison',
  'strategy-ranking': 'modss.ranking',
  'ai-recommendations': 'modss.recommendations',
  'sustainability-scorecard': 'sust.scorecard',
  'energy-carbon-trend': 'sust.trend',
  'process-breakdown': 'sust.breakdown',
  'circularity-actions': 'sust.actions',
  'baseline-metrics': 'mfgsim.kpisAria',
  'impact-summary': 'mfgsim.impact',
  'comparison-view': 'mfgsim.comparison',
  'machine-utilization': 'mfgsim.utilChart',
  'bottleneck-analysis': 'mfgsim.bottlenecks',
  // Kayit defterindeki adi KPI katalogundakinden farkli olan iki KPI
  'inventory-turnover': 'admin.item.inventory-turnover',
  'cost-efficiency': 'admin.item.cost-efficiency',
};

export function tLayoutItem({ tData }: T, item: Pick<LayoutItemDefinition, 'id' | 'title'>): string {
  return tData(LAYOUT_ITEM_KEYS[item.id] ?? `dkpi.${item.id}`, item.title);
}
