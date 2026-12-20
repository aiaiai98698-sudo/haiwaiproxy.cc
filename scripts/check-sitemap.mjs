import fs from 'node:fs';
import path from 'node:path';

const sm = fs.readFileSync(path.resolve('dist/sitemap.xml'), 'utf8');
const locs = Array.from(sm.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
const bad = locs.filter((u) => u.includes('/search/') || u.includes('404'));
if (bad.length) {
  console.error('FAIL: Forbidden URLs in sitemap.xml:', bad);
  process.exit(1);
}
if (process.env.INDEXABLE !== 'false' && locs.length < 50) {
  console.error(`FAIL: Expected >=50 URLs in production sitemap.xml, got ${locs.length}`);
  process.exit(1);
}
console.log(`[sitemap:check] Verified ${locs.length} clean canonical URLs in dist/sitemap.xml (0 forbidden).`);
