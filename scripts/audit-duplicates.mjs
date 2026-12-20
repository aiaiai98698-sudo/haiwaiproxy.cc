import fs from 'node:fs';
import path from 'node:path';

// Optional: --external-corpus <dir> for authorized cross-site body comparison
const extIdx = process.argv.indexOf('--external-corpus');
const extDir = extIdx !== -1 ? process.argv[extIdx + 1] : null;

function stripMarkup(md) {
  return md
    .replace(/^---[\s\S]*?---/, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_#|>-]/g, '')
    .replace(/\s+/g, '');
}
function ngrams(text, n = 4) {
  const map = new Map();
  for (let i = 0; i <= text.length - n; i++) {
    const g = text.slice(i, i + n);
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

function loadDocs(dir, prefix) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') || f.endsWith('.mdx'))
    .map((f) => ({
      file: `${prefix}/${f}`,
      vec: ngrams(stripMarkup(fs.readFileSync(path.join(dir, f), 'utf8')), 4),
    }));
}

const articles = loadDocs(path.resolve('src/content/articles'), 'articles');
const guides = loadDocs(path.resolve('src/content/guides'), 'guides');
const allDocs = [...articles, ...guides];

const pairs = [];
let exactDupes = 0;
for (let i = 0; i < allDocs.length; i++) {
  for (let j = i + 1; j < allDocs.length; j++) {
    const sim = Number(cosine(allDocs[i].vec, allDocs[j].vec).toFixed(4));
    if (sim >= 0.99) exactDupes++;
    pairs.push({ a: allDocs[i].file, b: allDocs[j].file, cosine4gram: sim });
  }
}
pairs.sort((x, y) => y.cosine4gram - x.cosine4gram);

let crossSite = {
  status: 'NOT_EXECUTED',
  reason: '未提供其他自有网站正文对照语料，可通过 --external-corpus <dir> 传入执行。',
};
if (extDir && fs.existsSync(extDir)) {
  const extDocs = loadDocs(path.resolve(extDir), 'external');
  const extPairs = [];
  for (const a of allDocs) {
    for (const b of extDocs) {
      extPairs.push({ a: a.file, b: b.file, cosine4gram: Number(cosine(a.vec, b.vec).toFixed(4)) });
    }
  }
  extPairs.sort((x, y) => y.cosine4gram - x.cosine4gram);
  crossSite = {
    status: (extPairs[0]?.cosine4gram || 0) < 0.85 ? 'PASS' : 'REVIEW_REQUIRED',
    externalDocCount: extDocs.length,
    maxSimilarity: extPairs[0]?.cosine4gram || 0,
    topPairs: extPairs.slice(0, 5),
  };
}

const report = {
  executedAt: '2026-12-20',
  method: '去 HTML/Markdown 标记后中文字符 4-gram TF 余弦相似度',
  thresholdForHumanReview: 0.85,
  intraSite: {
    articleCount: articles.length,
    guideCount: guides.length,
    totalDocuments: allDocs.length,
    totalPairsChecked: pairs.length,
    exactDuplicates: exactDupes,
    maxSimilarity: pairs[0]?.cosine4gram || 0,
    topPairs: pairs.slice(0, 10),
    status: exactDupes === 0 && (pairs[0]?.cosine4gram || 0) < 0.85 ? 'PASS' : 'REVIEW_REQUIRED',
  },
  crossSite,
};

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/duplicates-report.json', JSON.stringify(report, null, 2) + '\n');
console.log('[audit:duplicates]', JSON.stringify(report, null, 2));
if (exactDupes > 0) process.exit(1);
