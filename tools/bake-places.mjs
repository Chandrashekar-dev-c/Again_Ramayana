// Save Bhava's painted places as image files (prototype for "bake backgrounds to images").
//   node build.mjs && node tools/bake-places.mjs [--k=1,2] [place ...] && node build.mjs
// Paints each place in a real browser at each resolution k (image pixels per world unit; the world is
// 1138 x 640 units, so k=1 is a 1138 x 640 screen and k=2 a 2276 x 1280 one) and writes
// baked/<place>@<k>.json plus one WebP per layer tile, and baked/manifest.json. The game loads them with
// ?bakedFiles=1 (engine/baked-files.js). These files are also what a painter could paint over.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), dist = join(root, 'dist'), outDir = join(root, 'baked');
const args = process.argv.slice(2);
const KS = (args.find((a) => a.startsWith('--k=')) || '--k=1,2').slice(4).split(',').map(Number);
const PLACES = args.filter((a) => !a.startsWith('--'));
if (!PLACES.length) PLACES.push('ayodhya-market', 'kishkindha', 'ayodhya-longstreet');
const server = createServer((req, res) => {
  const p = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': extname(p) === '.html' ? 'text/html' : 'text/javascript' }); res.end(readFileSync(p));
}).listen(0);
mkdirSync(outDir, { recursive: true });
const manPath = join(outDir, 'manifest.json');
const man = existsSync(manPath) ? JSON.parse(readFileSync(manPath, 'utf8')) : { places: {} };

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/game.html?perf=1&unlock=all&at=2.3`);
await page.waitForFunction(() => window.__G && window.__G.world && window.__serializeBaked, null, { timeout: 120000 });
for (const name of PLACES) for (const k of KS) {
  const r = await page.evaluate(async ([name, k]) => {
    const w = window.__G.world, K0 = w.K;
    w.dropPrebaked(); w.K = k; w.setPlace(name); // paints at k
    const s = await window.__serializeBaked(w.baked);
    w.K = K0;
    return { ...s, W: w.W, H: w.H };
  }, [name, k]);
  const files = r.images.map((im, i) => { const f = `${name}@${k}-${i}.webp`; writeFileSync(join(outDir, f), Buffer.from(im.b64, 'base64')); return f; });
  r.meta.files = files;
  writeFileSync(join(outDir, `${name}@${k}.json`), JSON.stringify(r.meta));
  const bytes = r.images.reduce((a, im) => a + Buffer.from(im.b64, 'base64').length, 0);
  const px = r.images.reduce((a, im) => a + im.w * im.h, 0);
  Object.assign(man, { W: r.W, H: r.H });
  (man.places[name] ||= {})[k] = { meta: `${name}@${k}.json`, bytes, images: files.length, pixels: px };
  console.log(`${name} @${k}: ${files.length} images, ${(px / 1e6).toFixed(1)} Mpx, ${(bytes / 1024).toFixed(0)} KB WebP`);
}
writeFileSync(manPath, JSON.stringify(man, null, 1));
await browser.close(); server.close();
