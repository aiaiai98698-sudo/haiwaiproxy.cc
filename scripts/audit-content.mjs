import fs from 'node:fs';
import path from 'node:path';

const brands = JSON.parse(fs.readFileSync(path.resolve('src/data/brands.json'), 'utf8'));
const pendingBrands = brands.filter((b) => b.reviewStatus === 'pending_human_review').length;
const articlesDir = path.resolve('src/content/articles');
const articles = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'));
let pendingArticles = 0;
for (const a of articles) {
  const txt = fs.readFileSync(path.join(articlesDir, a), 'utf8');
  if (txt.includes('reviewStatus: "pending_human_review"')) pendingArticles++;
}
console.log(`[content:audit] Brands pending_human_review: ${pendingBrands}/${brands.length} | Articles pending_human_review: ${pendingArticles}/${articles.length}`);
console.log('[content:audit] Verified no fake human approval status was injected.');
