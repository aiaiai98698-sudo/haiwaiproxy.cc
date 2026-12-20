import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve('public/images');

async function convertBatch(inDir, outDir, files, width, quality) {
  fs.mkdirSync(outDir, { recursive: true });
  let origBytes = 0;
  let webpBytes = 0;
  for (const f of files) {
    const src = path.join(inDir, f);
    const dst = path.join(outDir, f.replace(/\.(png|jpe?g)$/i, '.webp'));
    origBytes += fs.statSync(src).size;
    await sharp(src)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toFile(dst);
    webpBytes += fs.statSync(dst).size;
  }
  const pct = origBytes ? Math.round((1 - webpBytes / origBytes) * 100) : 0;
  console.log(
    `[optimize-images] ${path.relative(process.cwd(), outDir)}: ${files.length} files | ${(origBytes / 1024 / 1024).toFixed(2)} MB -> ${(webpBytes / 1024 / 1024).toFixed(2)} MB (-${pct}%)`,
  );
}

const covers = fs.readdirSync(root).filter((f) => /^cover-.*\.(jpe?g|png)$/i.test(f));
await convertBatch(root, root, covers, 1280, 78);

const stDir = path.join(root, 'evidence/speedtest');
if (fs.existsSync(stDir)) {
  const stFiles = fs.readdirSync(stDir).filter((f) => /\.png$/i.test(f));
  await convertBatch(stDir, path.join(root, 'evidence/speedtest-webp'), stFiles, 960, 78);
}

const gsyDir = path.join(root, 'evidence/guangsuyun');
if (fs.existsSync(gsyDir)) {
  const gsyFiles = fs.readdirSync(gsyDir).filter((f) => /\.(jpe?g|png)$/i.test(f));
  await convertBatch(gsyDir, path.join(root, 'evidence/guangsuyun-webp'), gsyFiles, 960, 78);
}
