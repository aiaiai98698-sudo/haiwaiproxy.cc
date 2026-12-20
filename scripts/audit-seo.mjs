import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const isIndexableEnv = process.env.INDEXABLE !== 'false';

function walk(dir) {
  let res = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) res = res.concat(walk(p));
    else if (ent.name.endsWith('.html')) res.push(p);
  }
  return res;
}

function unescapeHtml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

const files = walk(distDir);
const titles = new Map();
const issues = [];
let indexableCount = 0;
let faqPagesVerified = 0;

for (const f of files) {
  const rel = path.relative(distDir, f);
  const html = fs.readFileSync(f, 'utf8');
  const htmlNoScript = html.replace(/<script[\s\S]*?<\/script>/g, '');
  const t = html.match(/<title>([^<]+)<\/title>/)?.[1] || '';
  const d = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] || '';
  const canon = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] || '';
  const h1Count = (html.match(/<h1\b/g) || []).length;

  if (!t) issues.push(`${rel}: missing <title>`);
  if (!d) issues.push(`${rel}: missing meta description`);
  if (!canon.startsWith('https://haiwaiproxy.cc/')) issues.push(`${rel}: bad canonical (${canon})`);
  if (h1Count !== 1) issues.push(`${rel}: expected 1 <h1>, got ${h1Count}`);
  if (/\*\*/.test(htmlNoScript)) issues.push(`${rel}: unparsed ** found`);
  if (/\/Users\//.test(html)) issues.push(`${rel}: leaked local absolute path /Users/`);

  // Check duplicate h2
  const h2s = Array.from(htmlNoScript.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)).map((m) =>
    unescapeHtml(m[1].replace(/<[^>]+>/g, '')).trim(),
  );
  const seenH2 = new Set();
  for (const h of h2s) {
    if (h && seenH2.has(h)) issues.push(`${rel}: duplicate <h2> "${h}"`);
    seenH2.add(h);
  }

  // Validate JSON-LD parsing, no duplicate FAQPage, and verbatim FAQ sync with visible DOM
  const visibleText = unescapeHtml(htmlNoScript.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ');
  const ldBlocks = Array.from(html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g));
  let faqPageCount = 0;
  for (const b of ldBlocks) {
    try {
      const parsed = JSON.parse(b[1]);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const obj of items) {
        if (obj?.['@type'] === 'FAQPage') {
          faqPageCount++;
          const mainEntity = Array.isArray(obj.mainEntity) ? obj.mainEntity : [];
          for (const q of mainEntity) {
            const qName = String(q?.name || '').trim();
            const aText = String(q?.acceptedAnswer?.text || '').trim();
            if (!qName || !aText) {
              issues.push(`${rel}: empty FAQPage Q or A`);
            } else if (!visibleText.includes(qName)) {
              issues.push(`${rel}: FAQPage question not found verbatim in DOM: "${qName.slice(0, 40)}"`);
            }
          }
          faqPagesVerified++;
        }
      }
    } catch (e) {
      issues.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }
  if (faqPageCount > 1) issues.push(`${rel}: duplicate FAQPage JSON-LD blocks (${faqPageCount})`);

  if (robots.includes('index, follow')) indexableCount++;
  if (rel !== '404.html' && !rel.startsWith('search/')) {
    if (titles.has(t)) issues.push(`${rel}: duplicate title with ${titles.get(t)} (${t})`);
    titles.set(t, rel);
  }
}

// Check robots.txt
const robotsTxt = fs.existsSync(path.join(distDir, 'robots.txt'))
  ? fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8')
  : '';
if (isIndexableEnv && !robotsTxt.includes('Allow: /')) {
  issues.push('robots.txt missing Allow: / in production mode');
}
if (!isIndexableEnv && !robotsTxt.includes('Disallow: /')) {
  issues.push('robots.txt missing Disallow: / in preview mode');
}
if (fs.existsSync(path.join(distDir, 'private-sources'))) issues.push('private-sources leaked into dist/');

console.log(`[audit:seo] Checked ${files.length} HTML pages | indexable=${indexableCount} | faqPagesVerified=${faqPagesVerified} | issues=${issues.length}`);
if (issues.length) {
  for (const i of issues) console.error(' -', i);
  process.exit(1);
}
console.log('[audit:seo] All SEO & FAQPage sync checks passed.');
