import fs from 'node:fs';
import path from 'node:path';

const articlesDir = path.resolve('src/content/articles');
const kwMap = new Map();
for (const f of fs.readdirSync(articlesDir).filter((x) => x.endsWith('.md'))) {
  const txt = fs.readFileSync(path.join(articlesDir, f), 'utf8');
  const kw = txt.match(/primaryKeyword:\s*"([^"]+)"/)?.[1];
  if (kw) {
    if (kwMap.has(kw)) {
      console.error(`FAIL: Duplicate primaryKeyword "${kw}" in ${kwMap.get(kw)} and ${f}`);
      process.exit(1);
    }
    kwMap.set(kw, f);
  }
}
console.log(`[audit:intent] ${kwMap.size} unique article primary keywords verified (zero cannibalization).`);
