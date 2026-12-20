import fs from 'node:fs';
import path from 'node:path';

const errors = [];
const ok = (msg) => console.log('PASS:', msg);
const fail = (msg) => errors.push(msg);

// 1. Cloudflare Pages Node 22 auto-selection
const nodeVer = fs.existsSync('.node-version') ? fs.readFileSync('.node-version', 'utf8').trim() : '';
if (nodeVer === '22') ok('.node-version === 22');
else fail(`.node-version expected 22, got "${nodeVer}"`);

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
if (pkg.engines?.node === '>=20') ok('package.json engines.node === ">=20"');
else fail('package.json missing engines.node >=20');

// 2. dist/ production artifacts
const reqFiles = [
  'dist/index.html',
  'dist/404.html',
  'dist/robots.txt',
  'dist/sitemap.xml',
  'dist/rss.xml',
  'dist/_headers',
  'dist/.htaccess',
  'dist/pagefind/pagefind.js',
];
for (const f of reqFiles) {
  if (fs.existsSync(f)) ok(`Artifact present: ${f}`);
  else fail(`Missing artifact: ${f}`);
}

// 3. Indexing policy check (production default ON)
const robots = fs.existsSync('dist/robots.txt') ? fs.readFileSync('dist/robots.txt', 'utf8') : '';
if (robots.includes('Allow: /') && robots.includes('Sitemap: https://haiwaiproxy.cc/sitemap.xml')) {
  ok('dist/robots.txt allows crawling and declares sitemap.xml');
} else {
  fail('dist/robots.txt invalid for production');
}

const headers = fs.existsSync('dist/_headers') ? fs.readFileSync('dist/_headers', 'utf8') : '';
if (!/X-Robots-Tag:\s*noindex/i.test(headers)) ok('dist/_headers has no X-Robots-Tag: noindex');
else fail('dist/_headers contains X-Robots-Tag: noindex');

const htaccess = fs.existsSync('dist/.htaccess') ? fs.readFileSync('dist/.htaccess', 'utf8') : '';
if (htaccess.includes('ErrorDocument 404 /404.html')) ok('dist/.htaccess declares real 404 handler');
else fail('dist/.htaccess missing ErrorDocument 404');

// 4. Privacy & repo hygiene (zero /Users/ paths in source/docs/dist)
const scanRoots = ['src', 'public', 'tests', 'deployment', 'README.md', 'package.json', 'astro.config.mjs'];
function walk(p) {
  if (!fs.existsSync(p)) return [];
  const st = fs.statSync(p);
  if (st.isFile()) return [p];
  return fs.readdirSync(p).flatMap((n) => walk(path.join(p, n)));
}
let pathLeaks = 0;
for (const root of scanRoots) {
  for (const fp of walk(root)) {
    if (/\.(png|jpe?g|webp|avif|svg|ico|woff2)$/i.test(fp)) continue;
    const txt = fs.readFileSync(fp, 'utf8');
    if (txt.includes('/Users/')) {
      fail(`Local path leak (/Users/) in ${fp}`);
      pathLeaks++;
    }
  }
}
if (pathLeaks === 0) ok('Zero /Users/ absolute path leaks across repo source/docs');

if (!fs.existsSync('dist/private-sources')) ok('dist/ does not contain private-sources/');
else fail('private-sources leaked into dist/');

if (errors.length) {
  console.error('\n[prelaunch:check] FAILED:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log('\n[prelaunch:check] ALL P0 deployment readiness gates PASSED.');
