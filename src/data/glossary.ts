import type { CardScope } from '../types/pageLayout';
import type { Company } from '../contexts/CompanyContext';
import type { MessageKey } from '../i18n/translate';
import { PAGE_LAYOUTS } from './pageLayouts';

/**
 * Terimler Sozlugu kaydi (HCD-106/107/108).
 *
 * Ad ve tanimlar yedi dilde src/i18n/messages/glossaryTerms.ts'tedir; burada terimin
 * kategorisi, ilgili sayfasi, kaynagi ve iliskileri durur.
 *
 * DURUM: 'approved' yalnizca gozden gecirilmis terimler icindir. Yeni eklenen ve
 * acilimi duzeltilen terimler 'pending-review' olarak girer (HCD-108: yeni ya da
 * degisen terim tutarlilik icin incelenir). Onaylanan terimin satirindaki tarihi ve
 * durumu degistirmek yeterlidir.
 */
export type TermCategory = 'General' | 'Technical' | 'Business' | 'Module-specific';
export type ReviewStatus = 'approved' | 'pending-review' | 'draft';

type DefKeyId<K> = K extends `term.${infer Id}.def` ? Id : never;
type KpiKeyId<K> = K extends `dkpi.${infer Id}.def` ? Id : never;
/** Tanimi glossaryTerms.ts'te yazili terimler */
type TermId = DefKeyId<MessageKey>;
/** Adi ve tanimi KPI katalogundan gelen terimler */
type KpiTermId = KpiKeyId<MessageKey>;

type GlossaryModule =
  | 'Platform'
  | 'Dashboard'
  | 'Digital Twin'
  | 'Value Chain DT'
  | 'Manufacturing DT'
  | 'Logistics DT'
  | 'Product DT'
  | 'Simulation'
  | 'Decision Support'
  | 'Sustainability Assessment'
  | 'Decision Knowledge Graph'
  | 'Alert Center';

export interface GlossaryTerm {
  id: string;
  nameKey: MessageKey;
  defKey: MessageKey;
  category: TermCategory;
  relatedModule: GlossaryModule;
  lastUpdated: string;
  reviewStatus: ReviewStatus;
  lastReviewedBy?: string;
  /** Tanimin dayandigi proje belgesi ya da gorev; genel sektor terimlerinde bos */
  source?: string;
  /** Yalniz bir kullanim senaryosuna ait terim digerinde gosterilmez (kartlarla ayni kural) */
  scope: CardScope;
  related: string[];
}

interface TermOptions {
  source?: string;
  related?: (TermId | KpiTermId)[];
  /** Ad arayuzde zaten varsa (menu, kart basligi) o anahtar kullanilir: tek ad */
  nameKey?: MessageKey;
  scope?: CardScope;
  /** Verilirse terim bu tarihte onaylanmistir */
  approved?: string;
}

const ADDED = '2026-12-17';

function term(id: TermId, category: TermCategory, relatedModule: GlossaryModule, options: TermOptions = {}): GlossaryTerm {
  return {
    id,
    nameKey: options.nameKey ?? (`term.${id}.name` as MessageKey),
    defKey: `term.${id}.def`,
    category,
    relatedModule,
    lastUpdated: options.approved ?? ADDED,
    reviewStatus: options.approved ? 'approved' : 'pending-review',
    lastReviewedBy: options.approved ? 'Admin' : undefined,
    source: options.source,
    scope: options.scope ?? 'both',
    related: options.related ?? [],
  };
}

/** KPI'nin kapsami kart kayit defterinden okunur: kart hangi senaryodaysa terim de orada. */
function kpiScope(id: string): CardScope {
  const scopes = new Set(
    Object.values(PAGE_LAYOUTS).flatMap((page) =>
      page.items
        .filter((item) => item.id === id || item.kpiIds?.includes(id))
        .map((item) => (item.id === id ? item.scope ?? 'both' : 'both')),
    ),
  );
  return scopes.size === 1 ? [...scopes][0] : 'both';
}

function kpi(id: KpiTermId, relatedModule: GlossaryModule, related: (TermId | KpiTermId)[] = []): GlossaryTerm {
  return {
    id,
    nameKey: `dkpi.${id}`,
    defKey: `dkpi.${id}.def`,
    category: 'Business',
    relatedModule,
    lastUpdated: ADDED,
    reviewStatus: 'pending-review',
    scope: kpiScope(id),
    related: ['kpi', ...related],
  };
}

const GA = 'Grant Agreement';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // Proje ve platform
  term('dmaast', 'General', 'Platform', { source: GA, related: ['smap', 'maas', 'use-case'] }),
  term('smap', 'General', 'Platform', { source: GA, related: ['dmaast', 'platform-layers'] }),
  term('platform-layers', 'General', 'Platform', { source: 'MS8', related: ['dkg', 'cdt', 'mo-ddss'] }),
  term('maas', 'Business', 'Platform', { source: GA, related: ['manufacturing-ecosystem', 'resilience'] }),
  term('manufacturing-ecosystem', 'Business', 'Platform', { source: GA, related: ['value-chain', 'two-level-dt'] }),
  term('resilience', 'Business', 'Platform', { source: GA, related: ['disruption', 'shock'] }),
  term('use-case', 'General', 'Platform', { source: GA, related: ['dmaast', 'user-role'] }),
  term('user-role', 'General', 'Platform', { source: 'MS8', related: ['use-case'] }),
  term('hcd', 'General', 'Platform', { source: 'D1.2', related: ['hitl', 'wcag'] }),
  term('lite-mode', 'Module-specific', 'Platform', { source: 'D4.3', nameKey: 'a11y.lite', related: ['high-contrast', 'hcd'] }),
  term('high-contrast', 'Module-specific', 'Platform', { source: 'D4.3', nameKey: 'a11y.highContrast', related: ['lite-mode', 'wcag'] }),
  term('wcag', 'Technical', 'Platform', { source: 'D4.3', related: ['high-contrast', 'hcd'] }),
  term('planned-module', 'Module-specific', 'Platform', { related: ['data-stream', 'provenance'] }),

  // Dijital ikizler ve simulasyon
  term('digital-twin', 'Technical', 'Digital Twin', { approved: '2025-12-01', related: ['cdt', 'two-level-dt', 'simulation'] }),
  term('cdt', 'Technical', 'Digital Twin', { approved: '2025-12-08', related: ['digital-twin', 'two-level-dt'] }),
  term('two-level-dt', 'Technical', 'Digital Twin', { source: GA, related: ['value-chain-dt', 'manufacturing-dt'] }),
  term('value-chain-dt', 'Module-specific', 'Value Chain DT', { source: 'T3.3', nameKey: 'nav.valueChain', related: ['two-level-dt', 'des', 'lead-time'] }),
  term('manufacturing-dt', 'Module-specific', 'Manufacturing DT', { source: 'T3.2', nameKey: 'nav.manufacturing', related: ['two-level-dt', 'petri-net', 'oee'] }),
  term('logistics-dt', 'Module-specific', 'Logistics DT', { source: 'D4.3', nameKey: 'nav.logistics', related: ['delivery-accuracy', 'eta', 'inbound-outbound'] }),
  term('product-dt', 'Module-specific', 'Product DT', { source: 'D4.3', nameKey: 'nav.product', related: ['traceability', 'yield-rate', 'defect-rate'] }),
  term('simulation', 'General', 'Simulation', { approved: '2025-12-11', related: ['scenario', 'what-if', 'des'] }),
  term('scenario', 'General', 'Simulation', { approved: '2025-12-10', related: ['baseline', 'shock', 'what-if'] }),
  term('what-if', 'General', 'Simulation', { source: 'MS8', related: ['scenario', 'baseline'] }),
  term('baseline', 'General', 'Simulation', { related: ['scenario', 'what-if'] }),
  term('shock', 'Technical', 'Simulation', { source: 'T3.3', related: ['scenario', 'disruption'] }),
  term('disruption', 'Business', 'Simulation', { source: 'T3.3', related: ['resilience', 'shock'] }),
  term('bottleneck', 'Business', 'Simulation', { related: ['cycle-time', 'critical-path'] }),
  term('des', 'Technical', 'Simulation', { source: 'T3.3', related: ['monte-carlo', 'petri-net', 'value-chain-dt'] }),
  term('monte-carlo', 'Technical', 'Simulation', { source: 'T3.3', related: ['des'] }),
  term('petri-net', 'Technical', 'Simulation', { source: 'D2.1', related: ['des', 'manufacturing-dt'] }),
  term('calibration', 'Technical', 'Simulation', { source: 'T3.3', related: ['digital-twin'] }),

  // Karar destek
  term('mo-ddss', 'Technical', 'Decision Support', { source: 'D1.1', related: ['pareto-front', 'objective-weights', 'hitl', 'fdrl'] }),
  term('optimization-target', 'Business', 'Decision Support', { approved: '2025-12-05', related: ['objective-weights', 'mo-ddss'] }),
  term('objective-weights', 'Module-specific', 'Decision Support', { source: 'MS8', related: ['optimization-target', 'pareto-front'] }),
  term('pareto-front', 'Technical', 'Decision Support', { approved: '2025-12-09', related: ['mo-ddss', 'objective-weights'] }),
  term('hitl', 'General', 'Decision Support', { approved: '2025-12-03', related: ['mo-ddss', 'hcd'] }),
  term('fdrl', 'Technical', 'Decision Support', { source: GA, related: ['mo-ddss'] }),

  // Veri ve bilgi grafi
  term('dkg', 'Technical', 'Decision Knowledge Graph', { source: 'D4.1', related: ['knowledge-asset', 'ontology', 'decision-knowledge-graph'] }),
  term('decision-knowledge-graph', 'Module-specific', 'Decision Knowledge Graph', { nameKey: 'nav.knowledgeGraph', related: ['dkg'] }),
  term('ontology', 'Technical', 'Decision Knowledge Graph', { source: 'D2.1', related: ['dkg', 'interoperability'] }),
  term('knowledge-asset', 'Technical', 'Decision Knowledge Graph', { source: 'D4.1', related: ['dkg', 'ual'] }),
  term('ual', 'Technical', 'Decision Knowledge Graph', { source: 'D2.2', related: ['knowledge-asset'] }),
  term('epcis', 'Technical', 'Decision Knowledge Graph', { source: 'D2.2', related: ['traceability', 'ontology'] }),
  term('interoperability', 'Technical', 'Decision Knowledge Graph', { source: 'D2.1', related: ['ontology', 'dkg'] }),
  term('provenance', 'General', 'Platform', { related: ['erp-extract', 'sample-alert'] }),
  term('data-stream', 'Technical', 'Platform', { related: ['unit-mode', 'erp-extract'] }),
  term('erp', 'Technical', 'Platform', { related: ['erp-extract', 'mrp'] }),
  term('erp-extract', 'Technical', 'Platform', { related: ['erp', 'data-stream'] }),
  term('mes', 'Technical', 'Platform', { related: ['erp', 'scada'] }),
  term('scada', 'Technical', 'Platform', { related: ['mes', 'iot'] }),
  term('iot', 'Technical', 'Platform', { related: ['scada', 'data-stream'] }),
  term('packml', 'Technical', 'Manufacturing DT', { related: ['unit-mode'] }),
  term('unit-mode', 'Module-specific', 'Manufacturing DT', { related: ['packml', 'changeover'] }),

  // Performans gostergeleri
  term('kpi', 'Business', 'Dashboard', { approved: '2025-12-12', related: ['scorecard'] }),
  term('scorecard', 'Business', 'Dashboard', { approved: '2025-12-07', related: ['kpi'] }),
  kpi('production-throughput', 'Manufacturing DT', ['cycle-time', 'bottleneck']),
  kpi('yield-rate', 'Manufacturing DT', ['defect-rate', 'first-pass-yield']),
  kpi('defect-rate', 'Manufacturing DT', ['yield-rate', 'scrap']),
  kpi('oee', 'Manufacturing DT', ['availability', 'performance', 'quality']),
  kpi('completion-rate', 'Manufacturing DT', ['shop-order']),
  kpi('cost-efficiency', 'Dashboard'),
  kpi('lead-time', 'Value Chain DT', ['critical-path']),
  kpi('inventory-turnover', 'Value Chain DT', ['safety-stock']),
  kpi('supplier-reliability', 'Value Chain DT', ['otd']),
  kpi('delivery-accuracy', 'Logistics DT', ['otd']),
  kpi('late-delivery-rate', 'Logistics DT', ['otd']),
  kpi('avg-transit-time', 'Logistics DT', ['eta']),
  kpi('dispatch-conformity', 'Logistics DT', ['non-conformity']),
  kpi('first-pass-yield', 'Product DT', ['yield-rate', 'rework-rate']),
  kpi('rework-rate', 'Product DT', ['scrap', 'first-pass-yield']),
  kpi('quality-hold-rate', 'Product DT', ['quality-hold']),
  kpi('inspection-coverage', 'Product DT', ['receipt-inspection']),
  kpi('energy-per-unit', 'Sustainability Assessment', ['carbon-footprint']),
  kpi('carbon-footprint', 'Sustainability Assessment', ['impact-category', 'lca']),

  // Uretim
  term('availability', 'Technical', 'Manufacturing DT', { related: ['oee', 'performance', 'quality'] }),
  term('performance', 'Technical', 'Manufacturing DT', { related: ['oee', 'availability', 'quality'] }),
  term('quality', 'Technical', 'Manufacturing DT', { related: ['oee', 'availability', 'performance'] }),
  term('cycle-time', 'Business', 'Manufacturing DT', { related: ['production-throughput', 'bottleneck'] }),
  term('changeover', 'Business', 'Manufacturing DT', { nameKey: 'mfg.modeChangeover', related: ['unit-mode', 'availability'] }),
  term('scrap', 'Business', 'Manufacturing DT', { related: ['defect-rate', 'rework-rate'] }),
  term('shop-order', 'Business', 'Manufacturing DT', { related: ['routing', 'material-readiness'] }),
  term('routing', 'Business', 'Manufacturing DT', { related: ['shop-order', 'cycle-time'] }),
  term('material-readiness', 'Module-specific', 'Manufacturing DT', { nameKey: 'mfg.materialReadiness', scope: 'kam', related: ['shop-order'] }),

  // Deger zinciri ve lojistik
  term('value-chain', 'Business', 'Value Chain DT', { approved: '2025-11-20', related: ['manufacturing-ecosystem', 'supply-chain-flow'] }),
  term('supply-chain-flow', 'Module-specific', 'Value Chain DT', { nameKey: 'vcdt.supplyChainFlow', related: ['value-chain', 'inbound-outbound'] }),
  term('network-node', 'Module-specific', 'Value Chain DT', { related: ['supply-chain-flow'] }),
  term('inbound-outbound', 'Business', 'Logistics DT', { related: ['supply-chain-flow', 'eta'] }),
  term('eta', 'Business', 'Logistics DT', { related: ['avg-transit-time', 'otd'] }),
  term('otd', 'Business', 'Logistics DT', { source: 'T3.3', related: ['delivery-accuracy', 'lead-time'] }),
  term('safety-stock', 'Business', 'Value Chain DT', { source: 'T3.3', related: ['stockout', 'mrp'] }),
  term('stockout', 'Business', 'Value Chain DT', { source: 'T3.3', related: ['safety-stock', 'backlog'] }),
  term('backlog', 'Business', 'Value Chain DT', { source: 'T3.3', related: ['service-level', 'stockout'] }),
  term('service-level', 'Business', 'Value Chain DT', { source: 'T3.3', related: ['backlog', 'otd'] }),
  term('bom', 'Business', 'Value Chain DT', { related: ['mrp', 'critical-path'] }),
  term('mrp', 'Business', 'Value Chain DT', { related: ['bom', 'safety-stock', 'erp'] }),
  term('ipap', 'Business', 'Value Chain DT', { source: 'T3.3', scope: 'kam', related: ['mrp', 'value-chain-dt'] }),
  term('critical-path', 'Business', 'Value Chain DT', { source: 'T3.3', related: ['lead-time', 'bom'] }),

  // Kalite ve izlenebilirlik
  term('traceability', 'Business', 'Product DT', { source: 'D2.2', related: ['lot', 'dpp', 'epcis'] }),
  term('lot', 'Business', 'Product DT', { related: ['batch', 'quality-hold', 'traceability'] }),
  term('batch', 'Business', 'Product DT', { related: ['lot'] }),
  term('quality-hold', 'Business', 'Product DT', { related: ['lot', 'non-conformity'] }),
  term('receipt-inspection', 'Module-specific', 'Product DT', { nameKey: 'prod.receiptInspection', scope: 'kam', related: ['inspection-coverage', 'scrap'] }),
  term('non-conformity', 'Business', 'Product DT', { related: ['quality-hold', 'defect-rate'] }),
  term('dpp', 'Business', 'Product DT', { source: 'D2.2', related: ['traceability', 'plca'] }),

  // Surdurulebilirlik
  term('sca', 'Business', 'Sustainability Assessment', { source: `${GA}, T1.4`, related: ['lcsa', 'plca', 'circularity'] }),
  term('lcsa', 'Technical', 'Sustainability Assessment', { approved: '2025-11-25', related: ['lca', 'lcc', 's-lca'] }),
  term('plca', 'Technical', 'Sustainability Assessment', { source: 'D1.1', related: ['lca', 'lcsa', 'traceability'] }),
  term('lca', 'Technical', 'Sustainability Assessment', { source: 'D1.1', related: ['lcsa', 'lci', 'impact-category'] }),
  term('lcc', 'Technical', 'Sustainability Assessment', { source: 'D1.1', related: ['lcsa'] }),
  term('s-lca', 'Technical', 'Sustainability Assessment', { source: 'D1.1', related: ['lcsa'] }),
  term('lci', 'Technical', 'Sustainability Assessment', { source: 'D1.1', related: ['lca', 'functional-unit'] }),
  term('functional-unit', 'Technical', 'Sustainability Assessment', { source: 'D1.1', related: ['lca'] }),
  term('impact-category', 'Technical', 'Sustainability Assessment', { source: 'D1.1', related: ['lca', 'carbon-footprint'] }),
  term('circularity', 'Business', 'Sustainability Assessment', { source: GA, related: ['sca', 'dpp'] }),

  // Uyarilar
  term('alert', 'General', 'Alert Center', { approved: '2025-11-28', related: ['severity', 'acknowledgement'] }),
  term('severity', 'Module-specific', 'Alert Center', { related: ['alert', 'acknowledgement'] }),
  term('acknowledgement', 'Module-specific', 'Alert Center', { related: ['alert', 'severity'] }),
  term('sample-alert', 'Module-specific', 'Alert Center', { related: ['alert', 'provenance'] }),
];

/** Kullanicinin kendi senaryosunda gecerli terimler (kart ve uyarilarla ayni kural). */
export function getCompanyTerms(company: Company): GlossaryTerm[] {
  return GLOSSARY_TERMS.filter((t) => t.scope === 'both' || t.scope === company);
}
