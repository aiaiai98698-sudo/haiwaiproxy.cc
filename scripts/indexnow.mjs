#!/usr/bin/env node
/**
 * IndexNow submission tool for haiwaiproxy.cc.
 * Supports --dry-run (safe default when no INDEXNOW_KEY env is configured).
 * Never submits when INDEXABLE=false.
 */
import fs from 'node:fs';
import path from 'node:path';

const isDryRun = process.argv.includes('--dry-run');
const isIndexable = process.env.INDEXABLE !== 'false';
const key = process.env.INDEXNOW_KEY || '';
const host = 'haiwaiproxy.cc';
const sitemapPath = path.resolve('dist/sitemap.xml');

if (!isIndexable) {
  console.log('[indexnow] Skipped because INDEXABLE=false.');
  process.exit(0);
}
if (!fs.existsSync(sitemapPath)) {
  console.error('[indexnow] dist/sitemap.xml not found. Run npm run build first.');
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, 'utf8');
const urlList = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);

if (isDryRun || !key) {
  console.log(
    JSON.stringify(
      {
        mode: isDryRun ? 'dry-run' : 'key-missing-dry-run',
        host,
        keyConfigured: Boolean(key),
        urlCount: urlList.length,
        sampleUrls: urlList.slice(0, 5),
        endpoint: 'https://api.indexnow.org/indexnow',
        note: key
          ? 'Dry run complete. Re-run without --dry-run after deployment and host verification.'
          : 'INDEXNOW_KEY env var not set; no network request sent.',
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

const keyLocation = `https://${host}/${key}.txt`;
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation, urlList }),
});
console.log(`[indexnow] Submitted ${urlList.length} URLs -> HTTP ${res.status}`);
if (!res.ok) process.exit(1);
