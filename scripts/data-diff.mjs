import fs from 'node:fs';
import path from 'node:path';

const manifest = JSON.parse(fs.readFileSync(path.resolve('src/data/source-manifest.json'), 'utf8'));
console.log(`[data:diff] Baseline manifest contains ${manifest.files.length} source files (importedAt=${manifest.importedAt}).`);
console.log('Re-run scripts/import_sources.py with new source snapshots to detect upstream changes.');
