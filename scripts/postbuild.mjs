import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const isIndexable = process.env.INDEXABLE !== 'false';
const siteUrl = 'https://haiwaiproxy.cc';

if (!fs.existsSync(distDir)) {
  console.error('dist/ does not exist. Run astro build first.');
  process.exit(1);
}

// Build real per-URL lastmod map from content frontmatter updatedAt fields
const lastmodMap = new Map();
function collectFrontmatterDates(dir, routePrefix) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md') && !f.endsWith('.mdx')) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const fm = raw.match(/^---\s*\n([\s\S]*?)\n---/)?.[1] || '';
    const updated = fm.match(/updatedAt:\s*"?(\d{4}-\d{2}-\d{2})"?/)?.[1];
    const explicitRoute = fm.match(/route:\s*"([^"]+)"/)?.[1];
    if (updated) {
      if (explicitRoute) {
        lastmodMap.set(`${siteUrl}${explicitRoute}`, updated);
      } else if (routePrefix) {
        const slug = f.replace(/\.(md|mdx)$/, '');
        lastmodMap.set(`${siteUrl}${routePrefix}${slug}/`, updated);
      }
    }
  }
}
collectFrontmatterDates(path.resolve('src/content/articles'), '/blog/');
collectFrontmatterDates(path.resolve('src/content/guides'), null);

const defaultDate = '2026-12-20';

// 1. Write robots.txt according to INDEXABLE env (default ON for production)
const robotsContent = isIndexable
  ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsContent, 'utf8');

// 2. Emit dist/sitemap.xml with real per-URL lastmod values
const sitemap0 = path.join(distDir, 'sitemap-0.xml');
const sitemapIndex = path.join(distDir, 'sitemap-index.xml');
if (isIndexable && fs.existsSync(sitemap0)) {
  const raw = fs.readFileSync(sitemap0, 'utf8');
  const withRealDates = raw.replace(
    /<url><loc>([^<]+)<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?([\s\S]*?)<\/url>/g,
    (_, loc, rest) => {
      const mod = lastmodMap.get(loc) || defaultDate;
      return `<url><loc>${loc}</loc><lastmod>${mod}</lastmod>${rest}</url>`;
    },
  );
  fs.writeFileSync(sitemap0, withRealDates, 'utf8');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), withRealDates, 'utf8');
  console.log(`[postbuild] Emitted per-URL lastmod using ${lastmodMap.size} content dates.`);
} else if (isIndexable && fs.existsSync(sitemapIndex)) {
  fs.copyFileSync(sitemapIndex, path.join(distDir, 'sitemap.xml'));
} else if (!isIndexable) {
  const emptyMap = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), emptyMap, 'utf8');
}

console.log(`[postbuild] INDEXABLE=${isIndexable} | robots.txt & sitemap.xml updated.`);
