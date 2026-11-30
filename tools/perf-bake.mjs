// Measure what painting places costs on a phone (the "bake backgrounds to images?" question).
//   NOMIN=1 node build.mjs && node tools/perf-bake.mjs [shot ...] [--files] [--runs=3]
// Phone landscape 844x390 at DPR 3, CPU throttled 4x (a mid-range phone). For each shot, a fresh profile
// (nothing kept on the device) and then a reload (places kept in IndexedDB from the first visit). Reports:
//   firstFrame  ms from navigation to the shot's place on screen
//   bakeMain    ms of that on the page's thread inside Bhava's place painting (bake*, tile*, paint pieces)
//   rebake      ms to paint the shot's place again on the page's thread (Bhava's generation cost by itself)
//   frame       script ms per frame and frames per second over 4 s playing, then 4 s in a freeze
//   heap        JS heap MB; layersMB is the pixels of the place's baked layers (GPU/canvas memory, not heap)
// --files serves dist/ with ?bakedFiles=1 so the game loads pre-made place images (the prototype).
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), dist = process.env.DIST || join(root, 'dist');
const args = process.argv.slice(2), FILES = args.includes('--files');
const RUNS = +(args.find((a) => a.startsWith('--runs=')) || '--runs=3').slice(7);
const SHOTS = args.filter((a) => !a.startsWith('--'));
if (!SHOTS.length) SHOTS.push('2.3', 'K2', '2.8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.avif': 'image/avif' };
const server = createServer((req, res) => {
  const p = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/game.html`;
const BAKE_FNS = new Set(['bake', 'bakePlace', 'bakePlaceSteps', '_finish', '_pump', 'tileSteps', 'tile', 'bakeClouds', 'loadBaked', 'saveBaked']);

function bakeMs(profile) {
  // inclusive time of the outermost Bhava-painting frames (no double counting of nested ones)
  const byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map();
  for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const self = new Map(); const dts = profile.timeDeltas;
  profile.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + (dts[i + 1] ?? 0) / 1000));
  const counted = (id) => { for (let p = parent.get(id); p != null; p = parent.get(p)) if (BAKE_FNS.has(byId.get(p).callFrame.functionName)) return false; return BAKE_FNS.has(byId.get(id).callFrame.functionName); };
  const incl = (id) => (self.get(id) || 0) + (byId.get(id).children || []).reduce((a, c) => a + incl(c), 0);
  let t = 0; for (const n of profile.nodes) if (counted(n.id)) t += incl(n.id);
  return t;
}

const browser = await chromium.launch();
const out = [];
for (const shot of SHOTS) for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  for (const visit of ['first', 'again']) {
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Performance.enable');
    await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); await cdp.send('Profiler.start');
    const url = `${base}?at=${encodeURIComponent(shot)}&perf=1&unlock=all${FILES ? '&bakedFiles=1' : ''}`;
    await page.goto(url);
    const r = await page.evaluate(async (shotId) => {
      const raf = () => new Promise((res) => requestAnimationFrame(res));
      // the shot's place is in when the director has run the shot and the world has a bake for it
      for (;;) { const w = window.__G && window.__G.world; if (w && w.baked && w.place && w.place.name && w.place.name !== 'mahati-void' && document.querySelector('.ar-under')) break; await raf(); }
      await raf(); await raf();
      const w = window.__G.world;
      return { firstFrame: performance.now(), place: w.place.name, K: w.K, dpr: w.layers.DPR };
    }, shot);
    const { profile } = await cdp.send('Profiler.stop');
    r.bakeMain = bakeMs(profile);
    if (process.env.DUMP) (await import('node:fs')).writeFileSync(process.env.DUMP + '-' + shot + '-' + visit + '.json', JSON.stringify(profile));
    const metric = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
    const window4s = async () => {
      const a = await metric();
      const frames = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); }));
      const b = await metric();
      return { fps: frames / 4, scriptMsPerFrame: ((b.ScriptDuration - a.ScriptDuration) * 1000) / frames, taskMsPerFrame: ((b.TaskDuration - a.TaskDuration) * 1000) / frames, heapMB: b.JSHeapUsedSize / 1e6 };
    };
    await page.waitForTimeout(1500);
    r.play = await window4s();
    r.freezeOk = await page.evaluate(() => !!(window.__fz = window.__freeze({ breath: 30 })));
    r.freeze = await window4s();
    await page.evaluate(() => window.__fz && window.__fz.thaw());
    Object.assign(r, await page.evaluate(() => {
      const w = window.__G.world, A = w.baked.A; let px = 0;
      for (const L of [...A.bgs, A.ter, A.back, A.front]) for (const t of L.tiles || []) px += t.c.width * t.c.height;
      for (const s of A.sway || []) { const c = s.c && s.c.c ? s.c.c : s.c; if (c) px += c.width * c.height; }
      const t0 = performance.now(); w.bake(); const rebake = performance.now() - t0;
      return { layersMB: (px * 4) / 1e6, rebake };
    }));
    out.push({ shot, run, visit, files: FILES, ...r });
    console.log(JSON.stringify(out[out.length - 1]));
    await page.close();
  }
  await ctx.close();
}
await browser.close(); server.close();
// medians per shot and visit
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log('\nshot  visit  firstFrame  bakeMain  rebake  play ms/f (fps)  freeze ms/f (fps)  heapMB  layersMB');
for (const shot of SHOTS) for (const visit of ['first', 'again']) {
  const rs = out.filter((r) => r.shot === shot && r.visit === visit), m = (f) => med(rs.map(f)).toFixed(1);
  console.log(`${shot.padEnd(5)} ${visit.padEnd(6)} ${m((r) => r.firstFrame).padStart(10)} ${m((r) => r.bakeMain).padStart(9)} ${m((r) => r.rebake).padStart(7)}  ${m((r) => r.play.scriptMsPerFrame)} (${m((r) => r.play.fps)})  ${m((r) => r.freeze.scriptMsPerFrame)} (${m((r) => r.freeze.fps)})  ${m((r) => r.play.heapMB)}  ${m((r) => r.layersMB)}`);
}
