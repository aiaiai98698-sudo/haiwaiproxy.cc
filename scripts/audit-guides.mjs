import fs from 'node:fs';
import path from 'node:path';

const guidesDir = path.resolve('src/content/guides');
const distDir = path.resolve('dist');

const expectedGuides = [
  { id: 'regions-hub', route: '/regions/' },
  { id: 'region-hong-kong', route: '/regions/hong-kong/' },
  { id: 'region-taiwan', route: '/regions/taiwan/' },
  { id: 'region-japan', route: '/regions/japan/' },
  { id: 'region-singapore', route: '/regions/singapore/' },
  { id: 'region-united-states', route: '/regions/united-states/' },
  { id: 'region-malaysia', route: '/regions/malaysia/' },
  { id: 'region-united-kingdom', route: '/regions/united-kingdom/' },
  { id: 'region-france', route: '/regions/france/' },
  { id: 'region-germany', route: '/regions/germany/' },
  { id: 'region-turkey', route: '/regions/turkey/' },
  { id: 'region-thailand', route: '/regions/thailand/' },
  { id: 'region-brazil', route: '/regions/brazil/' },
  { id: 'network-hub', route: '/network/' },
  { id: 'proxy-hub', route: '/proxy/' },
  { id: 'proxy-native-ip', route: '/proxy/native-ip/' },
  { id: 'proxy-residential', route: '/proxy/residential/' },
  { id: 'proxy-static', route: '/proxy/static/' },
  { id: 'proxy-dedicated', route: '/proxy/dedicated/' },
  { id: 'network-iepl', route: '/network/iepl/' },
  { id: 'network-iplc', route: '/network/iplc/' },
  { id: 'brands-hub', route: '/brands/' },
  { id: 'brand-guangsuyun', route: '/brands/guangsuyun/' },
  { id: 'brand-twilight', route: '/brands/twilight/' },
  { id: 'brand-flycat', route: '/brands/flycat/' },
  { id: 'brand-breezenet', route: '/brands/breezenet/' },
  { id: 'brand-dalaoyun', route: '/brands/dalaoyun/' },
  { id: 'brand-xingdaomeng', route: '/brands/xingdaomeng/' },
  { id: 'brand-jilianyun', route: '/brands/jilianyun/' },
  { id: 'brand-speedworld', route: '/brands/speedworld/' },
  { id: 'brand-invisible', route: '/brands/invisible/' },
  { id: 'brand-u1s1', route: '/brands/u1s1/' },
  { id: 'brand-weitu', route: '/brands/weitu/' },
  { id: 'brand-guangnianti', route: '/brands/guangnianti/' },
  { id: 'brand-kuaili', route: '/brands/kuaili/' },
  { id: 'brand-ermaoyun', route: '/brands/ermaoyun/' },
  { id: 'brand-roxi', route: '/brands/roxi/' },
  { id: 'brand-xiaoming-cloud', route: '/brands/xiaoming-cloud/' },
  { id: 'brand-worryfree', route: '/brands/worryfree/' },
  { id: 'brand-firefly', route: '/brands/firefly/' },
  { id: 'brand-yuzoucloud', route: '/brands/yuzoucloud/' },
  { id: 'brand-civetnet', route: '/brands/civetnet/' },
  { id: 'brand-yifanyun', route: '/brands/yifanyun/' },
  { id: 'brand-sogoyun', route: '/brands/sogoyun/' },
  { id: 'brand-kexinyun', route: '/brands/kexinyun/' },
  { id: 'brand-flashleap', route: '/brands/flashleap/' },
  { id: 'brand-globalcloud', route: '/brands/globalcloud/' },
  { id: 'brand-shandianshu', route: '/brands/shandianshu/' },
  { id: 'brand-yunjiexian', route: '/brands/yunjiexian/' },
  { id: 'brand-liulianyun', route: '/brands/liulianyun/' },
  { id: 'brand-shenxing', route: '/brands/shenxing/' },
  { id: 'brand-huanqiuti', route: '/brands/huanqiuti/' },
  { id: 'brand-tiziyun', route: '/brands/tiziyun/' },
  { id: 'brand-lingdongcloud', route: '/brands/lingdongcloud/' },
  { id: 'brand-wavenet', route: '/brands/wavenet/' },
  { id: 'brand-edgenova', route: '/brands/edgenova/' },
  { id: 'research-network-labels', route: '/research/network-labels/' },
  { id: 'research-line-evidence', route: '/research/line-evidence/' },
  { id: 'research-performance', route: '/research/performance/' },
  { id: 'scenarios-hub', route: '/scenarios/' },
  { id: 'scenario-remote-work', route: '/scenarios/remote-work/' },
  { id: 'scenario-ecommerce', route: '/scenarios/ecommerce/' },
  { id: 'knowledge-clients', route: '/knowledge/clients/' },
  { id: 'ai-hub', route: '/ai/' },
  { id: 'resources-hub', route: '/resources/' },
  { id: 'tools-hub', route: '/tools/' },
  { id: 'tool-region-finder', route: '/tools/region-finder/' },
  { id: 'tool-ip-glossary', route: '/tools/ip-glossary/' },
  { id: 'tool-line-comparison', route: '/tools/line-comparison/' },
  { id: 'tool-network-needs', route: '/tools/network-needs/' },
  { id: 'tool-service-type', route: '/tools/service-type/' },
  { id: 'tool-transfer-time', route: '/tools/transfer-time/' },
  { id: 'tool-budget', route: '/tools/budget/' },
  { id: 'tool-brand-compare', route: '/tools/brand-compare/' },
];

function cjkCount(text) {
  return (text.match(/[\u4e00-\u9fa5]/g) || []).length;
}
function nonWsCount(text) {
  return text.replace(/\s+/g, '').length;
}
function stripMarkup(text) {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_#|>-]/g, '')
    .replace(/\s+/g, '');
}
function ngrams(text, n = 4) {
  const clean = stripMarkup(text);
  const map = new Map();
  for (let i = 0; i <= clean.length - n; i++) {
    const g = clean.slice(i, i + n);
    map.set(g, (map.get(g) || 0) + 1);
  }
  return map;
}
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const [k, v] of a) {
    na += v * v;
    if (b.has(k)) dot += v * b.get(k);
  }
  for (const v of b.values()) nb += v * v;
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

const rows = [];
const issues = [];
const vecs = [];

for (const g of expectedGuides) {
  const fp = path.join(guidesDir, `${g.id}.md`);
  if (!fs.existsSync(fp)) {
    issues.push(`MISSING guide file: ${g.id}.md`);
    continue;
  }
  const raw = fs.readFileSync(fp, 'utf8');
  const body = raw.replace(/^---[\s\S]*?---/, '');
  const cjk = cjkCount(body);
  const chars = nonWsCount(raw);
  const h1s = (body.match(/^#\s+/gm) || []).length;
  const h2s = Array.from(body.matchAll(/^##\s+(.+)$/gm)).map((m) => m[1].trim());
  const dupH2 = h2s.filter((h, i) => h2s.indexOf(h) !== i);
  if (h1s > 0) issues.push(`${g.id}.md: contains ${h1s} H1 heading(s) in body`);
  if (dupH2.length > 0) issues.push(`${g.id}.md: duplicate H2: ${dupH2.join(', ')}`);
  if (/\/Users\//.test(raw)) issues.push(`${g.id}.md: contains /Users/ absolute path`);

  // Built HTML <main> length if dist exists
  const htmlPath = path.join(distDir, g.route.replace(/^\//, ''), 'index.html');
  let mainCjk = null;
  if (fs.existsSync(htmlPath)) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    const mainMatch = html.match(/<main[\s\S]*?<\/main>/);
    const plain = (mainMatch ? mainMatch[0] : html)
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/<[^>]+>/g, '');
    mainCjk = cjkCount(plain);
  }

  vecs.push({ id: g.id, vec: ngrams(body, 4) });
  rows.push({ id: g.id, route: g.route, mdCjk: cjk, mdNonWs: chars, htmlMainCjk: mainCjk, h2Count: h2s.length });
}

// Compute top similarity pairs across all 27 guides
const pairs = [];
for (let i = 0; i < vecs.length; i++) {
  for (let j = i + 1; j < vecs.length; j++) {
    pairs.push({ a: vecs[i].id, b: vecs[j].id, sim: Number(cosine(vecs[i].vec, vecs[j].vec).toFixed(4)) });
  }
}
pairs.sort((x, y) => y.sim - x.sim);

const totalMdCjk = rows.reduce((s, r) => s + r.mdCjk, 0);
const totalHtmlMainCjk = rows.reduce((s, r) => s + (r.htmlMainCjk || 0), 0);

console.log('=== DEEP GUIDES AUDIT ===');
console.log(`Guides found: ${rows.length}/${expectedGuides.length} | Total MD CJK chars: ${totalMdCjk.toLocaleString()} | Total HTML <main> CJK chars: ${totalHtmlMainCjk.toLocaleString()}`);
for (const r of rows) {
  console.log(`  ${r.id.padEnd(26)} ${r.route.padEnd(28)} mdCJK=${String(r.mdCjk).padStart(6)}  nonWs=${String(r.mdNonWs).padStart(6)}  htmlCJK=${String(r.htmlMainCjk ?? '-').padStart(6)}  h2=${r.h2Count}`);
}
console.log('Top 5 pairwise 4-gram cosine similarity:');
for (const p of pairs.slice(0, 5)) console.log(`  ${p.a} <-> ${p.b}: ${p.sim}`);

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/guides-audit.json', JSON.stringify({ rows, totalMdCjk, totalHtmlMainCjk, topPairs: pairs.slice(0, 10), issues }, null, 2) + '\n');

if (issues.length > 0) {
  console.error('ISSUES:');
  for (const iss of issues) console.error(' -', iss);
  process.exit(1);
}
console.log('All guide structural checks passed.');
