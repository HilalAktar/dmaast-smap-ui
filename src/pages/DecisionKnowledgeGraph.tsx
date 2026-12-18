import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Share2, Search, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import Header from '../components/layout/Header';
import { SplitGrid } from '../components/shared/CardGrid';
import { MockDataBadge, MockDataNotice } from '../components/shared/MockDataBadge';
import { useCompany } from '../contexts/CompanyContext';
import { useLanguage } from '../contexts/LanguageContext';
import { tMock } from '../i18n/mockText';
import {
  DKG_MOCK,
  DKG_MOCK_PROVENANCE,
  DKG_NODE_TYPES,
  getNeighbours,
  type DkgEdge,
  type DkgNodeType,
} from '../data/mock/knowledgeGraphMock';

/**
 * Decision Knowledge Graph — MOCK bilgi grafiği.
 *
 * Kullanıcı kararı (Asrınalp Şahin, 2026-09-17): "Planned" yer tutucu yerine
 * tür filtresi + SVG düğüm-kenar görünümü + seçili düğüm ayrıntısı + düğüm
 * tablosu. Veri: src/data/mock/knowledgeGraphMock.ts (firma bazlı).
 * Sayfa tüm rollere açık (App.tsx rotası izin kapısı taşımaz).
 */

/* Tur rengi metin sinifi olarak durur: SVG'de fill="currentColor", rozet noktasinda
   bg-current ile okunur. Koyu tema ve High Contrast eslemeleri boylece kendiliginden gecerli. */
const TYPE_DOT: Record<DkgNodeType, string> = {
  decision: 'text-primary-500',
  kpi: 'text-stock',
  scenario: 'text-cost',
  process: 'text-resource',
  datasource: 'text-surface-500',
  actor: 'text-energy',
};

const TYPE_BADGE: Record<DkgNodeType, string> = {
  decision: 'bg-primary-50 text-primary-700 border-primary-200',
  kpi: 'bg-stock-light text-stock-dark border-stock',
  scenario: 'bg-cost-light text-cost-dark border-cost',
  process: 'bg-resource-light text-resource-dark border-resource',
  datasource: 'bg-surface-100 text-surface-600 border-surface-300',
  actor: 'bg-energy-light text-energy-dark border-energy',
};

const TYPE_LABEL = Object.fromEntries(DKG_NODE_TYPES.map((x) => [x.type, x.label])) as Record<DkgNodeType, string>;

interface Canvas {
  /** Cizim alani (px). viewBox ayni olculerle kurulur: 1 birim = 1 px, yazi ve dugum boyu ekranda sabit kalir */
  w: number;
  h: number;
  /** Etiket yazi boyu (px): text-xs, yazi boyu ayarini izler */
  font: number;
}

const INITIAL_CANVAS: Canvas = { w: 720, h: 490, font: 12 };
const PAD_X = 20;
const PAD_TOP = 20;
/** Bundan (em) dar alanda etiketler ust uste biner: yalniz secili dugumun adi yazilir */
const COMPACT_BELOW_EM = 40;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const round1 = (value: number) => Math.round(value * 10) / 10;
const isCompact = (canvas: Canvas) => canvas.w < COMPACT_BELOW_EM * canvas.font;

/* Dar alanda cizim dikey tutulur (dugumler parmakla basilacak kadar ayrik kalsin); genis
   alanda yukseklik sinirlidir, alt alta duran dugumlerin arasina iki satir etiket sigar. */
function fitCanvas(w: number, font: number): Canvas {
  const compact = isCompact({ w, h: 0, font });
  return { w, font, h: Math.round(compact ? clamp(w * 1.25, 320, 460) : clamp(w * 0.68, 490, 620)) };
}

const SOFT_HYPHEN = '\u00AD';
/** Yumusak tiresiz metin: erisilebilir ad, ipucu ve arama icin */
const plain = (text: string) => text.replace(/\u00AD/g, '');

/** Kabaca metin genisligi (em). SVG metni kendiliginden kirilmaz; olcmeden satira bolmek icin. */
function textEm(text: string): number {
  let em = 0;
  for (const ch of text) {
    if (ch === SOFT_HYPHEN) continue;
    if ((ch.codePointAt(0) ?? 0) >= 0x2e80) em += 1;
    else if (/[A-Z0-9_&%]/.test(ch)) em += 0.68;
    else if (" .,:;·/()'’-".includes(ch)) em += 0.32;
    else em += 0.56;
  }
  return em;
}

/** Etiketi satirlara boler: bosluktan, sigmayan uzun sozcugu tireden ya da yumusak tireden. */
function wrapLabel(text: string, maxEm: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const whole = plain(word);
    const joined = line ? `${line} ${whole}` : whole;
    if (textEm(joined) <= maxEm) {
      line = joined;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    if (textEm(whole) <= maxEm) {
      line = whole;
      continue;
    }
    for (const part of word.replace(/-(?=.)/g, `-${SOFT_HYPHEN}`).split(SOFT_HYPHEN)) {
      if (line && textEm(line + part) + 0.32 > maxEm) {
        lines.push(line.endsWith('-') ? line : `${line}-`);
        line = part;
      } else {
        line += part;
      }
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

type LabelSide = 'below' | 'right' | 'left' | 'above';
const LABEL_SIDES: LabelSide[] = ['below', 'right', 'left', 'above'];

/** Etiket blogunun yeri; `gap` dugum merkezinden bloga uzaklik */
function labelSpot(side: LabelSide, cx: number, cy: number, gap: number, width: number, height: number, canvasW: number) {
  if (side === 'right') return { anchor: 'start' as const, x: cx + gap + 2, top: cy - height / 2, left: cx + gap + 2 };
  if (side === 'left') return { anchor: 'end' as const, x: cx - gap - 2, top: cy - height / 2, left: cx - gap - 2 - width };
  // Alt ve ust: ortali, cizim alaninin disina tasmayacak kadar iceri cekilir
  const x = clamp(cx, width / 2 + 2, canvasW - width / 2 - 2);
  return { anchor: 'middle' as const, x, top: side === 'below' ? cy + gap : cy - gap - height, left: x - width / 2 };
}

/**
 * Etiketin duracagi kenar: once dugumun alti; orada baska bir dugume, daha once
 * yerlesmis bir etikete biniyor ya da cizimden tasiyorsa sag, sol ve ust denenir.
 * Aralik secime gore degisir (halka); kutu en yakin ve en uzak yeri birlikte kaplar,
 * boylece secim degisince etiketler kenar degistirmez.
 */
function pickLabelSide(
  cx: number,
  cy: number,
  gapNear: number,
  gapFar: number,
  width: number,
  height: number,
  canvas: Canvas,
  otherNodes: { x: number; y: number }[],
  nodeReach: number,
  placed: Box[],
): { side: LabelSide; box: Box } {
  let best: { side: LabelSide; box: Box } | null = null;
  let bestCost = Infinity;
  for (const [order, side] of LABEL_SIDES.entries()) {
    const near = labelSpot(side, cx, cy, gapNear, width, height, canvas.w);
    const far = labelSpot(side, cx, cy, gapFar, width, height, canvas.w);
    const box: Box = {
      l: Math.min(near.left, far.left),
      r: Math.max(near.left, far.left) + width,
      t: Math.min(near.top, far.top),
      b: Math.max(near.top, far.top) + height,
    };
    let cost = order;
    if (box.l < 0 || box.r > canvas.w || box.t < 0 || box.b > canvas.h) cost += 100;
    for (const m of otherNodes) {
      if (Math.hypot(clamp(m.x, box.l, box.r) - m.x, clamp(m.y, box.t, box.b) - m.y) < nodeReach) cost += 10;
    }
    for (const other of placed) {
      if (box.l < other.r && other.l < box.r && box.t < other.b && other.t < box.b) cost += 10;
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = { side, box };
    }
  }
  return best ?? { side: 'below', box: { l: cx, r: cx, t: cy, b: cy } };
}

type NodeState = 'selected' | 'neighbour' | 'other';

export default function DecisionKnowledgeGraph() {
  const tr = useLanguage();
  const { t, formatNumber, locale } = tr;
  const { company, config } = useCompany();
  const model = DKG_MOCK[company];

  const [activeTypes, setActiveTypes] = useState<Set<DkgNodeType>>(() => new Set(DKG_NODE_TYPES.map((x) => x.type)));
  const [selectedId, setSelectedId] = useState<string | null>(model.nodes[0]?.id ?? null);
  const [query, setQuery] = useState('');

  // Cizim alani kutunun gercek genisligini izler (kenar menu, yan kart, telefon)
  const boxRef = useRef<HTMLDivElement>(null);
  const [canvas, setCanvas] = useState<Canvas>(INITIAL_CANVAS);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => {
      const w = Math.round(box.clientWidth);
      if (w <= 0) return;
      const next = fitCanvas(w, parseFloat(getComputedStyle(box).fontSize) || INITIAL_CANVAS.font);
      setCanvas((prev) => (prev.w === next.w && prev.h === next.h && prev.font === next.font ? prev : next));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const nodeById = useMemo(() => new Map(model.nodes.map((n) => [n.id, n])), [model]);
  const degree = useMemo(() => {
    const d = new Map<string, number>();
    for (const e of model.edges) {
      d.set(e.from, (d.get(e.from) ?? 0) + 1);
      d.set(e.to, (d.get(e.to) ?? 0) + 1);
    }
    return d;
  }, [model]);

  const isVisible = (id: string) => {
    const n = nodeById.get(id);
    return !!n && activeTypes.has(n.type);
  };
  const selected = selectedId ? nodeById.get(selectedId) ?? null : null;
  const neighbours = selected ? getNeighbours(model, selected.id) : [];
  const neighbourIds = new Set(neighbours.map((n) => n.other.id));

  const toggleType = (type: DkgNodeType) =>
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });

  const typeLabel = (type: DkgNodeType) => tMock(tr, TYPE_LABEL[type]);
  // "ERP: {name}": ad kalin yazilir, iki nokta ve bosluk dile gore sozlukten gelir
  const [erpBefore, erpAfter] = t('dkg.erp').split('{name}');
  // Iliski adi veride kimliktir ("sourced_from"); sozcuk olarak gosterilir
  const relationLabel = (relation: string) => tMock(tr, relation).replace(/_/g, ' ');

  // Arama ekranda gorunen (cevrilmis) metinde yapilir
  const q = query.trim().toLocaleLowerCase(locale);
  const tableNodes = model.nodes.filter((n) => {
    if (!activeTypes.has(n.type)) return false;
    if (q === '') return true;
    const shown = plain(`${tMock(tr, n.label)} ${tMock(tr, n.description)} ${typeLabel(n.type)}`);
    return shown.toLocaleLowerCase(locale).includes(q);
  });

  const compact = isCompact(canvas);
  const nodeR = compact ? 12 : 13;
  const padBottom = Math.round(canvas.font * 3.4);
  const px = (x: number) => PAD_X + (x / 100) * (canvas.w - 2 * PAD_X);
  const py = (y: number) => PAD_TOP + (y / 100) * (canvas.h - PAD_TOP - padBottom);
  const maxEm = compact ? clamp(canvas.w / canvas.font - 2, 8, 10) : clamp(canvas.w / canvas.font / 6.5, 6.5, 11);

  const visibleNodes = model.nodes.filter((n) => activeTypes.has(n.type));
  const visibleEdges = model.edges.filter((e) => isVisible(e.from) && isVisible(e.to));

  // Vurgu yalniz secili dugum cizimdeyse yapilir (turu filtreyle gizlenmis olabilir)
  const shownSelected = selected && activeTypes.has(selected.type) ? selected : null;
  const stateOf = (id: string): NodeState => {
    if (!shownSelected) return 'other';
    if (shownSelected.id === id) return 'selected';
    return neighbourIds.has(id) ? 'neighbour' : 'other';
  };
  const radiusOf = (state: NodeState) => (state === 'selected' ? round1(nodeR * 1.15) : nodeR);
  // Halkalar dahil dis yaricap: oklar ve etiketler buradan baslar
  const outerOf = (state: NodeState) => round1(radiusOf(state) + (state === 'selected' ? 5 : state === 'neighbour' ? 4 : 1));

  const isActiveEdge = (e: DkgEdge) => !!shownSelected && (e.from === shownSelected.id || e.to === shownSelected.id);
  // Secili dugumun kenarlari en ustte cizilir
  const drawnEdges = [...visibleEdges].sort((a, b) => Number(isActiveEdge(a)) - Number(isActiveEdge(b)));

  // Dar alanda yalniz secili dugumun etiketi yazilir
  const placedLabels: Box[] = [];
  const labels = visibleNodes
    .filter((n) => !compact || stateOf(n.id) === 'selected')
    .map((n) => {
      const lines = wrapLabel(tMock(tr, n.label), maxEm);
      const width = Math.max(0, ...lines.map(textEm)) * canvas.font;
      const height = lines.length * 1.2 * canvas.font;
      const otherNodes = visibleNodes.filter((m) => m.id !== n.id).map((m) => ({ x: px(m.x), y: py(m.y) }));
      const { side, box } = pickLabelSide(px(n.x), py(n.y), outerOf('other') + 2, outerOf('selected') + 2, width, height, canvas, otherNodes, outerOf('neighbour'), placedLabels);
      placedLabels.push(box);
      return { node: n, lines, width, height, side };
    });

  return (
    <div className="min-h-screen">
      <Header
        title={t('dkg.title')}
        subtitle={t('dkg.subtitle')}
      />

      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        <MockDataNotice text={DKG_MOCK_PROVENANCE.note} />

        <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${config.accent}`}>{config.label}</span>
          <span className="text-surface-600 inline-flex items-center gap-1">
            <Share2 className="w-4 h-4 text-primary-500" aria-hidden="true" />
            {t('dkg.counts', { nodes: model.nodes.length, edges: model.edges.length })}
          </span>
          <span className="text-surface-600">{erpBefore}<span className="font-medium text-surface-900">{config.erp}</span>{erpAfter}</span>
          <MockDataBadge className="ml-auto" />
        </div>

        {/* Type filter */}
        <div className="bg-white rounded-xl shadow-card p-4 flex flex-wrap items-center gap-2" role="group" aria-label={t('dkg.filterLabel')}>
          <span className="text-xs text-surface-500 mr-2">{t('dkg.filter')}</span>
          {DKG_NODE_TYPES.map((tp) => {
            const on = activeTypes.has(tp.type);
            return (
              <button
                key={tp.type}
                type="button"
                aria-pressed={on}
                onClick={() => toggleType(tp.type)}
                className={`inline-flex min-h-[1.5rem] items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${on ? TYPE_BADGE[tp.type] : 'bg-white text-surface-500 border-surface-300 line-through'}`}
              >
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full bg-current ${TYPE_DOT[tp.type]}`} aria-hidden="true" />
                {typeLabel(tp.type)}
              </button>
            );
          })}
        </div>

        <SplitGrid>
          {/* Graph */}
          <div className="min-w-0 bg-white rounded-xl shadow-card p-4 sm:p-5">
            <h3 className="font-semibold text-surface-900 mb-1">{t('dkg.graph')}</h3>
            <p className="text-xs text-surface-500 mb-3">{t('dkg.graphHint')}</p>
            {compact && <p className="text-xs text-surface-500 mb-3">{t('dkg.compactHint')}</p>}
            <div ref={boxRef} className="min-w-0 text-xs">
              <svg
                viewBox={`0 0 ${canvas.w} ${canvas.h}`}
                className="block w-full h-auto max-h-[40rem] overflow-visible"
                role="group"
                aria-label={t('dkg.graphLabel', { nodes: visibleNodes.length, edges: visibleEdges.length })}
              >
                {/* Kenarlar: iliskiler ayrinti kartinda metin olarak da var */}
                <g aria-hidden="true">
                  {drawnEdges.map((e) => {
                    const a = nodeById.get(e.from)!;
                    const b = nodeById.get(e.to)!;
                    const ax = px(a.x);
                    const ay = py(a.y);
                    const bx = px(b.x);
                    const by = py(b.y);
                    const len = Math.hypot(bx - ax, by - ay) || 1;
                    const ux = (bx - ax) / len;
                    const uy = (by - ay) / len;
                    const active = isActiveEdge(e);
                    const head = active ? 9 : 7;
                    // Ok ucu hedef dugumun hemen disinda, cizgi okun tabaninda biter
                    const tipGap = outerOf(stateOf(b.id)) + 2;
                    const tipX = bx - ux * tipGap;
                    const tipY = by - uy * tipGap;
                    const baseX = tipX - ux * head;
                    const baseY = tipY - uy * head;
                    const startGap = outerOf(stateOf(a.id));
                    return (
                      <g key={`${e.from}-${e.to}-${e.relation}`} className={active ? 'text-primary-500' : 'text-surface-500'}>
                        <line
                          x1={round1(ax + ux * startGap)}
                          y1={round1(ay + uy * startGap)}
                          x2={round1(baseX)}
                          y2={round1(baseY)}
                          stroke="currentColor"
                          strokeWidth={active ? 2.5 : 1.25}
                        />
                        <polygon
                          points={`${round1(tipX)},${round1(tipY)} ${round1(baseX - uy * head * 0.5)},${round1(baseY + ux * head * 0.5)} ${round1(baseX + uy * head * 0.5)},${round1(baseY - ux * head * 0.5)}`}
                          fill="currentColor"
                        />
                      </g>
                    );
                  })}
                </g>
                {visibleNodes.map((n) => {
                  const state = stateOf(n.id);
                  const r = radiusOf(state);
                  const outer = outerOf(state);
                  const frame = round1(outer + 4);
                  const name = plain(t('dkg.nodeName', { type: typeLabel(n.type), label: tMock(tr, n.label) }));
                  return (
                    <g
                      key={n.id}
                      transform={`translate(${round1(px(n.x))} ${round1(py(n.y))})`}
                      role="button"
                      tabIndex={0}
                      aria-label={name}
                      aria-pressed={selectedId === n.id}
                      onClick={() => setSelectedId(n.id)}
                      onKeyDown={(ev) => {
                        if (ev.key === 'Enter' || ev.key === ' ') {
                          ev.preventDefault();
                          setSelectedId(n.id);
                        }
                      }}
                      className="group cursor-pointer focus-visible:outline-0"
                    >
                      <title>{name}</title>
                      {/* Dokunma alani: gorunen daireden biraz genis */}
                      <circle r={round1(outer + 3)} fill="transparent" />
                      {/* Odak cercevesi: kare, secim halkalariyla karismaz; rengi koyu temada acilir */}
                      <rect
                        x={-frame}
                        y={-frame}
                        width={2 * frame}
                        height={2 * frame}
                        rx={5}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        className="text-primary-500 opacity-0 group-focus-visible:opacity-100"
                      />
                      {/* Secim renkle degil halkayla gosterilir: secili kalin, komsu ince */}
                      {state === 'selected' && (
                        <circle r={round1(r + 3.5)} fill="none" stroke="currentColor" strokeWidth={2.5} className="text-surface-900" />
                      )}
                      {state === 'neighbour' && (
                        <circle r={r + 3} fill="none" stroke="currentColor" strokeWidth={1.5} className="text-primary-500" />
                      )}
                      <circle r={r} fill="currentColor" strokeWidth={2} style={{ stroke: 'rgb(var(--card))' }} className={TYPE_DOT[n.type]} />
                    </g>
                  );
                })}
                {/* Etiketler en ustte; kart renginde kontur kenar ve dugum uzerinde okunur kalmalarini saglar */}
                {labels.map(({ node: n, lines, width, height, side }) => {
                  const state = stateOf(n.id);
                  const spot = labelSpot(side, px(n.x), py(n.y), outerOf(state) + 2, width, height, canvas.w);
                  const x = round1(spot.x);
                  return (
                    <text
                      key={n.id}
                      x={x}
                      y={round1(spot.top)}
                      textAnchor={spot.anchor}
                      aria-hidden="true"
                      fill="currentColor"
                      style={{ stroke: 'rgb(var(--card))', strokeWidth: 3, strokeLinejoin: 'round', paintOrder: 'stroke' }}
                      className={`pointer-events-none select-none ${state === 'selected' ? 'font-semibold text-surface-900' : state === 'neighbour' ? 'font-medium text-surface-900' : 'text-surface-600'}`}
                    >
                      {lines.map((line, i) => (
                        <tspan key={i} x={x} dy={i === 0 ? '0.9em' : '1.2em'}>{line}</tspan>
                      ))}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Details */}
          <div className="min-w-0 bg-white rounded-xl shadow-card p-4 sm:p-5">
            <h3 className="font-semibold text-surface-900 mb-3">{t('dkg.details')}</h3>
            {!selected ? (
              <p className="text-sm text-surface-500">{t('dkg.noSelection')}</p>
            ) : (
              <>
                <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TYPE_BADGE[selected.type]}`}>{typeLabel(selected.type)}</span>
                <h4 className="mt-2 text-lg font-semibold text-surface-900 break-words">{tMock(tr, selected.label)}</h4>
                <p className="mt-1 text-sm text-surface-600">{tMock(tr, selected.description)}</p>
                <p className="mt-1 font-mono text-xs text-surface-500 break-words">{t('dkg.idDegree', { id: selected.id, n: degree.get(selected.id) ?? 0 })}</p>
                <h5 className="mt-4 text-xs font-medium uppercase tracking-wider text-surface-500">{t('dkg.relations')}</h5>
                {neighbours.length === 0 ? (
                  <p className="mt-1 text-sm text-surface-500">{t('dkg.noRelations')}</p>
                ) : (
                  <ul className="mt-1 divide-y divide-surface-100">
                    {neighbours.map(({ edge, other, direction }) => (
                      <li key={`${edge.from}-${edge.to}-${edge.relation}`}>
                        <button type="button" onClick={() => setSelectedId(other.id)} className="btn-row group flex w-full items-start gap-2 py-2 text-left text-sm">
                          {direction === 'out' ? <ArrowRight className="mt-0.5 w-4 h-4 text-surface-500" aria-hidden="true" /> : <ArrowLeft className="mt-0.5 w-4 h-4 text-surface-500" aria-hidden="true" />}
                          <span className="sr-only">{t(direction === 'out' ? 'dkg.outgoing' : 'dkg.incoming')}</span>
                          <span className="min-w-0 flex-1">
                            {/* Tur adi yazili: nokta rengi tek ayirici degil */}
                            <span className="block text-xs text-surface-500">{relationLabel(edge.relation)} · {typeLabel(other.type)}</span>
                            <span className="flex items-center gap-1.5 font-medium text-surface-900">
                              <span className={`h-2 w-2 shrink-0 rounded-full bg-current ${TYPE_DOT[other.type]}`} aria-hidden="true" />
                              <span className="min-w-0 break-words group-hover:underline">{tMock(tr, other.label)}</span>
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </SplitGrid>

        {/* Node table */}
        <div className="bg-white rounded-xl shadow-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h3 className="font-semibold text-surface-900">{t('dkg.table')}</h3>
            <label className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('dkg.search')}
                className="w-full rounded-lg border border-surface-200 pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label={t('dkg.searchLabel')}
              />
            </label>
          </div>
          {tableNodes.length === 0 ? (
            <p className="py-4 text-center text-sm text-surface-500">{t('dkg.empty')}</p>
          ) : (
            <div className="table-box overflow-x-auto">
              <table className="table-cards w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-surface-500 border-b border-surface-200">
                    <th className="py-2 pr-4 font-medium">{t('dkg.thLabel')}</th>
                    <th className="py-2 pr-4 font-medium">{t('dkg.thType')}</th>
                    <th className="py-2 pr-4 font-medium">{t('dkg.thDescription')}</th>
                    <th className="py-2 pl-2 text-right font-medium">{t('dkg.thDegree')}</th>
                  </tr>
                </thead>
                <tbody>
                  {tableNodes.map((n) => {
                    const isSel = selectedId === n.id;
                    return (
                      <tr
                        key={n.id}
                        onClick={() => setSelectedId(n.id)}
                        className={`cursor-pointer border-b border-surface-100 ${isSel ? 'bg-primary-50' : 'hover:bg-surface-50'}`}
                      >
                        <td className="py-2 pr-4">
                          {/* Klavye icin dugme; secili satir renge ek olarak onay isaretiyle belirtilir */}
                          <button
                            type="button"
                            aria-pressed={isSel}
                            onClick={() => setSelectedId(n.id)}
                            className="btn-inline inline-flex items-center gap-1.5 py-1 text-left font-medium text-surface-900 hover:underline"
                          >
                            {isSel && <Check className="w-4 h-4 text-primary-600" aria-hidden="true" />}
                            <span className="min-w-0 break-words">{tMock(tr, n.label)}</span>
                          </button>
                        </td>
                        <td data-label={t('dkg.thType')} className="py-2 pr-4">
                          <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TYPE_BADGE[n.type]}`}>{typeLabel(n.type)}</span>
                        </td>
                        <td data-label={t('dkg.thDescription')} className="py-2 pr-4 text-surface-600">{tMock(tr, n.description)}</td>
                        <td data-label={t('dkg.thDegree')} className="py-2 pl-2 text-right tabular-nums">{formatNumber(degree.get(n.id) ?? 0)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
