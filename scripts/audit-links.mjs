import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
function walk(dir) {
  let res = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) res = res.concat(walk(p));
    else if (ent.name.endsWith('.html')) res.push(p);
  }
  return res;
}

const files = walk(distDir);
const broken = [];
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
  const hrefs = Array.from(html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)).map((m) => m[1]);
  for (const h of hrefs) {
    if (h.startsWith('/pagefind/')) continue;
    const candidate = path.join(distDir, h);
    const exists =
      fs.existsSync(candidate) ||
      fs.existsSync(path.join(candidate, 'index.html')) ||
      fs.existsSync(`${candidate}.html`);
    if (!exists) broken.push(`${path.relative(distDir, f)} -> ${h}`);
  }
}
const uniq = [...new Set(broken)];
console.log(`[audit:links] Checked ${files.length} pages | broken internal links/assets=${uniq.length}`);
if (uniq.length) {
  uniq.slice(0, 30).forEach((b) => console.error(' -', b));
  process.exit(1);
}
console.log('[audit:links] Zero broken internal links or missing local assets.');
