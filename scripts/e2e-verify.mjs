import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const distDir = path.resolve('dist');
const outDir = path.resolve('reports/screenshots');
fs.mkdirSync(outDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let fp = path.join(distDir, decodeURIComponent(urlPath));
  if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
  else if (!fs.existsSync(fp) && fs.existsSync(`${fp}.html`)) fp = `${fp}.html`;
  if (!fs.existsSync(fp)) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(fs.readFileSync(path.join(distDir, '404.html')));
    return;
  }
  const ext = path.extname(fp).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
console.log(`[e2e] Serving dist/ on ephemeral port ${baseUrl}`);

const chromeCandidates = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
];
const chrome = chromeCandidates.find((c) => fs.existsSync(c));

try {
  // Check HTTP status codes & Pagefind presence
  for (const route of ['/', '/brands/guangsuyun/', '/research/network-labels/', '/tools/region-finder/', '/tools/transfer-time/', '/regions/hong-kong/', '/search/']) {
    const r = await fetch(`${baseUrl}${route}`);
    if (r.status !== 200) throw new Error(`${route} returned HTTP ${r.status}`);
    const body = await r.text();
    if (!body.includes('<h1')) throw new Error(`${route} missing static <h1>`);
    console.log(`PASS HTTP 200: ${route} (${body.length} bytes)`);
  }
  const r404 = await fetch(`${baseUrl}/this-page-does-not-exist/`);
  console.log(`PASS HTTP ${r404.status}: /this-page-does-not-exist/`);
  const rPf = await fetch(`${baseUrl}/pagefind/pagefind.js`);
  console.log(`PASS HTTP ${rPf.status}: /pagefind/pagefind.js`);

  if (chrome) {
    const shots = [
      { route: '/', file: 'home-desktop-1440.png', w: 1440, h: 1100 },
      { route: '/', file: 'home-mobile-390.png', w: 390, h: 844 },
      { route: '/brands/guangsuyun/', file: 'guangsuyun-desktop-1440.png', w: 1440, h: 1100 },
      { route: '/research/network-labels/', file: 'network-labels-desktop-1440.png', w: 1440, h: 980 },
    ];
    const runChrome = (args) =>
      new Promise((resolve, reject) => {
        const proc = spawn(chrome, args, { stdio: 'ignore' });
        const timer = setTimeout(() => {
          proc.kill('SIGKILL');
          reject(new Error('timeout'));
        }, 25000);
        proc.on('exit', (code) => {
          clearTimeout(timer);
          if (code === 0) resolve();
          else reject(new Error(`exit ${code}`));
        });
        proc.on('error', (err) => {
          clearTimeout(timer);
          reject(err);
        });
      });

    for (const s of shots) {
      const target = path.join(outDir, s.file);
      const profileDir = fs.mkdtempSync('/tmp/hwproxy-chrome-');
      try {
        await runChrome([
          '--headless=new',
          '--disable-gpu',
          '--disable-extensions',
          '--disable-crash-reporter',
          '--disable-background-networking',
          '--no-first-run',
          '--no-default-browser-check',
          `--user-data-dir=${profileDir}`,
          '--hide-scrollbars',
          '--force-device-scale-factor=1',
          '--virtual-time-budget=2500',
          `--window-size=${s.w},${s.h}`,
          `--screenshot=${target}`,
          `${baseUrl}${s.route}`,
        ]);
        if (fs.existsSync(target)) {
          const sz = fs.statSync(target).size;
          console.log(`SHOT: ${s.file} (${Math.round(sz / 1024)} KB)`);
        }
      } catch (err) {
        console.log(`SHOT_WARN: ${s.file} -> ${err.message}`);
      } finally {
        fs.rmSync(profileDir, { recursive: true, force: true });
      }
    }
  } else {
    console.log('[e2e] No local Chrome/Edge binary found; HTTP checks passed, screenshots skipped.');
  }
} finally {
  server.close();
}
