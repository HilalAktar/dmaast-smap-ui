/*
 * QA static verification for the four formerly "planned" pages (2026-09-17, dmaast-qa-agent).
 * Independent of tests/mock-modules.verify.cjs: checks source wiring, mock marking,
 * secret/live-data hygiene and permission gating by reading the TS/TSX sources.
 * Run: node tests/qa-mock-pages.verify.cjs
 *
 * 2026-12-18: the two simulation pages became the "Simulation" tabs of Value Chain DT and
 * Manufacturing DT (T4.2 meeting, 2026-12-17). Paths and route checks follow that structure.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const APP = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(APP, rel), 'utf8');

const PAGES = {
  'src/pages/digital-twin/ManufacturingSimSection.tsx': 'MFG_SIM_MOCK_PROVENANCE',
  'src/pages/decision-support/MODSS.tsx': 'MODSS_MOCK_PROVENANCE',
  'src/pages/digital-twin/SustainabilityDT.tsx': 'SUSTAINABILITY_MOCK_PROVENANCE',
  'src/pages/DecisionKnowledgeGraph.tsx': 'DKG_MOCK_PROVENANCE',
  // 2026-10-12: Value Chain Simulation = 1:1 twin UI on a mock engine (no backend)
  'src/pages/digital-twin/ValueChainSimSection.tsx': 'VCSIM_MOCK_PROVENANCE',
};
const MOCKS = [
  'src/data/mock/manufacturingSimMock.ts',
  'src/data/mock/modssMock.ts',
  'src/data/mock/sustainabilityMock.ts',
  'src/data/mock/knowledgeGraphMock.ts',
  'src/data/mock/valueChainSimMock.ts',
  'src/data/mock/valueChainHierarchy.ts',
];

let passed = 0;
function test(name, fn) {
  try { fn(); passed += 1; console.log(`PASS ${name}`); }
  catch (e) { console.log(`FAIL ${name}: ${e.message}`); process.exitCode = 1; }
}

test('pages: no PlannedModule import or JSX usage in the mock pages and tabs', () => {
  for (const rel of Object.keys(PAGES)) {
    const src = read(rel);
    assert.ok(!/from\s+['"].*PlannedModule['"]/.test(src), `${rel} imports PlannedModule`);
    assert.ok(!/<Planned(Module|Notice)\b/.test(src), `${rel} renders a planned placeholder`);
  }
});

test('pages: each page renders MockDataBadge and MockDataNotice with its provenance note', () => {
  for (const [rel, prov] of Object.entries(PAGES)) {
    const src = read(rel);
    assert.ok(/<MockDataBadge\b/.test(src), `${rel} missing <MockDataBadge>`);
    assert.ok(new RegExp(`<MockDataNotice[^>]*${prov}\.note`).test(src), `${rel} missing <MockDataNotice text={${prov}.note}>`);
  }
});

test('mocks: every mock module exports a kind=mock provenance constant', () => {
  // valueChainHierarchy.ts is a structure-only helper module; provenance lives in valueChainSimMock.ts.
  for (const rel of MOCKS.filter((m) => !m.endsWith('valueChainHierarchy.ts'))) {
    const src = read(rel);
    assert.ok(/export const \w+_MOCK_PROVENANCE\s*=/.test(src), `${rel} missing *_MOCK_PROVENANCE`);
    assert.ok(/kind:\s*'mock'/.test(src), `${rel} missing kind: 'mock'`);
  }
});

test('vcsim: page and twin components perform no network or storage access', () => {
  const bad = /(fetch\(|axios|XMLHttpRequest|localStorage|sessionStorage|import\.meta\.env|process\.env|https?:\/\/)/i;
  const dir = path.join(APP, 'src/components/value-chain-sim');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const files = walk(dir).filter((f) => /\.(ts|tsx)$/.test(f));
  assert.ok(files.length >= 15, 'twin component tree present');
  for (const f of files) {
    read(path.relative(APP, f)).split(/\r?\n/).forEach((line, i) => {
      assert.ok(!bad.test(line), `${path.relative(APP, f)}:${i + 1} suspicious content: ${line.trim().slice(0, 80)}`);
    });
  }
  const app = read('src/App.tsx');
  const vcdt = read('src/pages/digital-twin/ValueChainDT.tsx');
  assert.ok(/path="value-chain\/:tab\?"/.test(app) && vcdt.includes('<ValueChainSimSection />'), 'Value Chain DT must still mount the simulation tab');
});

test('hygiene: no secrets, credentials, URLs or live-data access in mocks and pages', () => {
  const bad = /(secret|token|password|passwd|api[_-]?key|bearer|authorization|supabase|postgres:\/\/|mongodb:\/\/|https?:\/\/|import\.meta\.env|process\.env|fetch\(|axios|XMLHttpRequest|localStorage|eyJ[A-Za-z0-9_-]{10,}|sk-[A-Za-z0-9]{10,})/i;
  for (const rel of [...MOCKS, ...Object.keys(PAGES)]) {
    const lines = read(rel).split(/\r?\n/);
    lines.forEach((line, i) => {
      assert.ok(!bad.test(line), `${rel}:${i + 1} suspicious content: ${line.trim().slice(0, 80)}`);
    });
  }
});

test('permissions: run/decide actions are gated by hasPermission in the pages', () => {
  const mfg = read('src/pages/digital-twin/ManufacturingSimSection.tsx');
  assert.ok(/hasPermission\('canRunSimulations'\)/.test(mfg), 'ManufacturingSim does not query canRunSimulations');
  assert.ok((mfg.match(/disabled=\{!canRun/g) || []).length >= 2, 'ManufacturingSim run controls not disabled by canRun');
  assert.ok(/if \(!canRun/.test(mfg), 'ManufacturingSim handleRun lacks canRun guard');
  const modss = read('src/pages/decision-support/MODSS.tsx');
  assert.ok(/hasPermission\('canOverrideOptimization'\)/.test(modss), 'MODSS does not query canOverrideOptimization');
  assert.ok((modss.match(/disabled=\{!canDecide\}/g) || []).length >= 2, 'MODSS approve/reject not disabled by canDecide');
  assert.ok(/if \(!canDecide\) return;/.test(modss), 'MODSS record() lacks canDecide guard');
  const role = read('src/contexts/RoleContext.tsx');
  assert.ok(/canRunSimulations: boolean/.test(role) && /canOverrideOptimization: boolean/.test(role), 'RoleContext lacks the permission keys');
});

test('config: adminConfig has no page with planned:true; routes and tabs exist for all mock modules', () => {
  const admin = read('src/data/adminConfig.ts');
  assert.ok(!/planned:\s*true/.test(admin), 'adminConfig still flags a page as planned');
  const app = read('src/App.tsx');
  for (const r of ['mo-dss', 'sustainability', 'knowledge-graph', 'value-chain/:tab?', 'manufacturing/:tab?']) {
    assert.ok(app.includes(`path="${r}"`), `App.tsx missing route ${r}`);
  }
  for (const c of ['MODSS', 'SustainabilityDT', 'DecisionKnowledgeGraph', 'ValueChainDT', 'ManufacturingDT']) {
    assert.ok(app.includes(`<${c} />`) || app.includes(`<${c}/>`), `App.tsx does not mount ${c}`);
  }
  // simulation tabs: registered as tabs of their twin page and mounted there
  for (const key of ['value-chain-sim', 'manufacturing-sim']) {
    assert.ok(new RegExp(`key: '${key}'[^\\n]*tab: 'simulation'`).test(admin), `adminConfig does not list ${key} as a simulation tab`);
  }
  assert.ok(read('src/pages/digital-twin/ManufacturingDT.tsx').includes('<ManufacturingSimSection />'), 'Manufacturing DT does not mount the simulation tab');
});

console.log(`\n${passed} test(s) passed${process.exitCode ? ', with failures' : ''}.`);
