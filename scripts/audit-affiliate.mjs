import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const gsyHtml = fs.readFileSync(path.join(distDir, 'brands/guangsuyun/index.html'), 'utf8');
const expected = 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y';

if (!gsyHtml.includes(expected)) {
  console.error('FAIL: Guangsuyun exact affiliate URL missing or altered!');
  process.exit(1);
}
if (!gsyHtml.includes('rel="nofollow sponsored noopener"')) {
  console.error('FAIL: Guangsuyun affiliate link missing rel="nofollow sponsored noopener"');
  process.exit(1);
}
if (!gsyHtml.includes('含推广链接，通过链接注册可能为本站带来佣金')) {
  console.error('FAIL: Missing adjacent commercial disclosure');
  process.exit(1);
}
console.log('[audit:affiliate] Exact URL, rel attributes, and disclosures verified.');
