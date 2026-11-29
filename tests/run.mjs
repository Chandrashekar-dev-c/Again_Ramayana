// The test harness (F5). Runs every page headless in Chromium with a fixed seed and a fixed 1/60 s time step,
// checks each page's own result, compares key frames with the pictures in tests/snapshots/, and checks frame
// time and painted memory against budgets.
//   node tests/run.mjs            run everything
//   node tests/run.mjs --update   write new snapshot pictures (do this only when a change is meant)
//   node tests/run.mjs spike:height   run one
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist'), snaps = join(root, 'tests/snapshots'), out = join(root, 'tests/out');
mkdirSync(snaps, { recursive: true }); mkdirSync(out, { recursive: true });
const UPDATE = process.argv.includes('--update');
const ONLY = process.argv.slice(2).find((a) => !a.startsWith('--'));
const BUDGET = { workMs: 12, memoryMB: 400, snapDiff: 0.02 }; // desktop headless; the phone pass (V15) sets the real ones

const fails = [];
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  // seed Math.random before any module runs, so every run paints the same frames
  let a = 1;
  Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
});

const url = (page, q) => pathToFileURL(join(dist, page + '.html')).href + '?test=1&seed=1' + (q ? '&' + q : '');
async function open(page, q) {
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto(url(page, q));
  await p.waitForFunction(() => typeof window.__step === 'function');
  return { p, errors };
}
// step the game until cond() is true in the page, letting real time pass a little for bake workers
async function stepUntil(p, cond, maxFrames = 60 * 30) {
  for (let f = 0; f < maxFrames; f += 10) {
    await p.evaluate(() => window.__step(10));
    if (await p.evaluate(cond)) return true;
    if (f % 120 === 0) await p.waitForTimeout(5);
  }
  return false;
}
async function snap(p, name) {
  // system-font text (notes, placeholder tags, debug bar) differs between machines, so it is hidden for the picture
  const buf = await p.screenshot({ style: '#note,.ph-tag,#dbg{visibility:hidden!important}' });
  writeFileSync(join(out, name + '.png'), buf);
  const ref = join(snaps, name + '.png');
  if (UPDATE || !existsSync(ref)) { writeFileSync(ref, buf); return `snapshot ${name} written`; }
  const a = PNG.sync.read(readFileSync(ref)), b = PNG.sync.read(buf);
  if (a.width !== b.width || a.height !== b.height) return fail(`${name}: snapshot size changed`);
  const diff = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.15 });
  const frac = n / (a.width * a.height);
  if (frac > BUDGET.snapDiff) { writeFileSync(join(out, name + '.diff.png'), PNG.sync.write(diff)); return fail(`${name}: ${(frac * 100).toFixed(1)}% of pixels differ from the snapshot`); }
  return `snapshot ${name} matches (${(frac * 100).toFixed(2)}% differ)`;
}
function fail(s) { fails.push(s); return 'FAIL ' + s; }

const TESTS = {};
for (const c of ['freeze', 'height', 'mouth', 'frozen-render', 'memory']) {
  TESTS['spike:' + c] = async () => {
    const { p, errors } = await open('spike', 'case=' + c);
    const ok = await stepUntil(p, () => window.__spike && window.__spike.done);
    const r = await p.evaluate(() => window.__spike);
    const stats = await p.evaluate(() => ({ work: window.__bhavaStats?.() }));
    const lines = [...(r?.notes || [])];
    if (!ok) lines.push(fail(`spike ${c}: did not finish`));
    else if (!r.pass) lines.push(fail(`spike ${c}: ${r.notes.join(' | ')}`));
    if (r?.memory && r.memory.two > BUDGET.memoryMB) lines.push(fail(`spike memory: ${r.memory.two} MB over ${BUDGET.memoryMB} MB`));
    lines.push(await snap(p, 'spike-' + c));
    if (errors.length) lines.push(fail(`spike ${c}: page errors: ${errors.slice(0, 3).join(' | ')}`));
    void stats;
    await p.close();
    return lines;
  };
}
TESTS['shell:input'] = async () => {
  const { p, errors } = await open('shell');
  await p.evaluate(() => window.__step(30));
  const box = await p.locator('#game').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const lines = [];
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.evaluate(() => window.__step(5)); await p.mouse.up();
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.evaluate(() => window.__step(30)); await p.mouse.up();
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 80, cy, { steps: 4 }); await p.mouse.up();
  await p.evaluate(() => window.__step(60 * 9));
  const s = await p.evaluate(() => window.__shell);
  lines.push(`tap ${s.tap}, hold ${s.hold}/${s.holdend}, drag ${s.dragstart}/${s.dragend}, idle ${s.idle}`);
  if (!(s.tap === 1 && s.hold === 1 && s.holdend === 1 && s.dragstart === 1 && s.dragend === 1 && s.idle >= 1)) lines.push(fail('shell: gestures not recognised as expected'));
  // pause: an upright phone shows the rotate card and every clock stops
  const before = await p.evaluate(() => window.__step(1) && document.querySelector('#note').textContent);
  await p.setViewportSize({ width: 400, height: 800 });
  // the orientation change reaches the page a moment later on some machines: wait for the card, then step
  await p.waitForFunction(() => document.getElementById('rotate').classList.contains('on'), null, { timeout: 5000 }).catch(() => {});
  const atCard = await p.evaluate(() => document.querySelector('#note').textContent);
  await p.evaluate(() => window.__step(120));
  const during = await p.evaluate(() => document.querySelector('#note').textContent);
  const card = await p.evaluate(() => document.getElementById('rotate').classList.contains('on'));
  await p.setViewportSize({ width: 960, height: 540 });
  await p.waitForTimeout(400); // Bhava repaints after a resize on its own 200 ms real-time delay
  await p.evaluate(() => window.__step(120));
  const story = (t) => Number((t.match(/story ([\d.]+)/) || [])[1]);
  lines.push(`rotate card ${card}, story clock ${story(atCard)} s when the card showed, ${story(during)} s after 2 s upright`);
  if (!card || Math.abs(story(during) - story(atCard)) > 0.05) lines.push(fail('shell: upright phone did not pause the story clock'));
  lines.push(await snap(p, 'shell'));
  if (errors.length) lines.push(fail('shell: page errors: ' + errors.slice(0, 3).join(' | ')));
  await p.close();
  return lines;
};
TESTS['layout:late-frame'] = async () => {
  // Regression for the blank screen in the Stage 0 preview: the page opens before its frame has a size (as inside
  // the preview viewer), then gets one. The World must wait and then fill the frame.
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 300, height: 1 });
  await p.goto(url('spike', 'case=height'));
  await p.waitForTimeout(300);
  await p.setViewportSize({ width: 960, height: 540 });
  await p.waitForFunction(() => typeof window.__step === 'function');
  await p.evaluate(() => window.__step(30));
  const r = await p.evaluate(() => { const g = document.getElementById('game'), c = document.querySelector('#world canvas'); return { g: g.clientHeight, c: c ? c.clientHeight : 0 }; });
  await p.close();
  return [Math.abs(r.g - r.c) <= 1 ? `world canvas ${r.c} px high fills the ${r.g} px frame` : fail(`layout: world canvas ${r.c} px high in a ${r.g} px frame`)];
};
TESTS['layout:no-flash'] = async () => {
  // Regression for the grey flash on phones: the address bar sliding in and out resizes the page a little, over and
  // over. The painted world must not repaint from blank each time; it is stretched, and repainted only on a big change.
  const { p, errors } = await open('spike', 'case=height');
  await p.evaluate(() => window.__step(30));
  const px = () => p.evaluate(() => { const c = document.querySelector('#world canvas'); return c.width; });
  const before = await px();
  for (const h of [500, 540, 470, 540, 510, 500]) { await p.setViewportSize({ width: 960, height: h }); await p.waitForTimeout(120); await p.evaluate(() => window.__step(6)); }
  await p.waitForTimeout(300); await p.evaluate(() => window.__step(60));
  const after = await px();
  await p.setViewportSize({ width: 960, height: 300 }); // a big change: now it should repaint once, sharp
  await p.waitForTimeout(300); await p.evaluate(() => window.__step(60));
  const big = await px();
  await p.setViewportSize({ width: 960, height: 540 });
  await p.close();
  const lines = [`canvas ${before} px wide, ${after} px after six small resizes, ${big} px after a big one`];
  if (after !== before) lines.push(fail('layout: small resizes repainted the world (it flashes grey on phones)'));
  if (big === before) lines.push(fail('layout: a big resize never repainted the world'));
  if (errors.length) lines.push(fail('layout no-flash: page errors: ' + errors.slice(0, 3).join(' | ')));
  return lines;
};
TESTS['speed:spike-freeze'] = async () => {
  // frame cost with a painted place, Ravana walking and Narada live; desktop headless, so only a guard rail
  const { p } = await open('spike', 'case=freeze');
  await p.evaluate(() => window.__step(60));
  const t = await p.evaluate(() => { const a = performance.now(); window.__step(120); return (performance.now() - a) / 120; });
  await p.close();
  return [t > BUDGET.workMs ? fail(`speed: ${t.toFixed(1)} ms a frame, budget ${BUDGET.workMs}`) : `speed: ${t.toFixed(1)} ms a frame (budget ${BUDGET.workMs} ms, desktop)`];
};

// The slice (V14): walk a stretch of shots in test mode (every stage plays itself) and check it reaches its end
// without a page error. Each stretch starts at a shot with ?at= so the runs stay short.
const shotNow = () => { const d = window.__G && window.__G.director; return d && d.shots[d.i] ? d.shots[d.i].id : ''; };
function stretch(name, from, to, { q = '', snaps = [], secs = 420 } = {}) {
  TESTS['game:' + name] = async () => {
    const { p, errors } = await open('game', 'at=' + from + (q ? '&' + q : ''));
    const lines = [], seen = [];
    for (const want of [...snaps.map((s) => s[0]), to]) {
      const ok = await stepUntil(p, new Function(`return (${shotNow})() === ${JSON.stringify(want)}`), 60 * secs);
      if (!ok) { lines.push(fail(`game ${name}: never reached shot ${want} (stuck at ${await p.evaluate(shotNow)})`)); break; }
      seen.push(want);
      const sn = snaps.find((s) => s[0] === want);
      if (sn && sn[2]) await stepUntil(p, new Function(`return !!(${sn[2]})`), 60 * 60);
      if (sn) { await p.evaluate((n) => window.__step(n), sn[1]); lines.push(await snap(p, `game-${want}`)); }
    }
    lines.unshift(`reached ${seen.join(', ')}`);
    if (errors.length) lines.push(fail(`game ${name}: page errors: ${errors.slice(0, 3).join(' | ')}`));
    await p.close();
    return lines;
  };
}
stretch('coldopen', '1A', '8A', { snaps: [['1C', 240], ['6A3', 150]] });
stretch('slip', '8A', 'L0', { snaps: [['12', 200]] });
stretch('level1', 'L0', 'A1', { snaps: [['L2', 420], ['L4', 300]] });
stretch('again', 'A1', '2.1', { snaps: [['A4', 300]] });
stretch('room-cow', '2.1', 'end', { snaps: [['R2A1', 240, 'window.__G.room && window.__G.room.stringEl']] });
TESTS['game:room-watchman'] = async () => {
  // way two: stillness off the sleeping watchman; the room must be solved, not failed
  const { p, errors } = await open('game', 'at=R2A1&way=2');
  const ok = await stepUntil(p, () => window.__G && window.__G.room && window.__G.room.done, 60 * 60);
  const r = await p.evaluate(() => ({ fails: window.__G.room?.fails, lent: window.__G.room?.things.find((t) => t.id === 'cart')?.lent }));
  await p.close();
  const lines = [ok ? `solved with the watchman's stillness, ${r.fails} fails` : fail('game room-watchman: room not solved')];
  if (errors.length) lines.push(fail('game room-watchman: page errors: ' + errors.slice(0, 3).join(' | ')));
  return lines;
};
TESTS['game:room-fail'] = async () => {
  // leave the cart alone: it reaches the crowd, the room fails and rewinds, and the cart is back up the hill
  const { p, errors } = await open('game', 'at=R2A1&way=none');
  const ok = await stepUntil(p, () => window.__G && window.__G.room && window.__G.room.fails > 0 && !window.__G.room.failing, 60 * 60);
  const r = await p.evaluate(() => ({ x: window.__G.room.state.cart.x / window.__G.W, crowd: window.__G.room.state.crowdX / window.__G.W }));
  await p.close();
  const lines = [ok ? `failed once and rewound: cart at ${r.x.toFixed(2)} of the lane, crowd at ${r.crowd.toFixed(2)}` : fail('game room-fail: the cart never reached the crowd')];
  if (ok && r.x > r.crowd - 0.05) lines.push(fail('game room-fail: the rewind did not put the cart back'));
  if (errors.length) lines.push(fail('game room-fail: page errors: ' + errors.slice(0, 3).join(' | ')));
  return lines;
};

for (const [name, run] of Object.entries(TESTS)) {
  if (ONLY && name !== ONLY) continue;
  let lines;
  try { lines = await run(); } catch (e) { lines = [fail(`${name}: ${e.message}`)]; }
  console.log(`\n${name}\n  ` + lines.join('\n  '));
}
await browser.close();
console.log(fails.length ? `\n${fails.length} failed:\n  ` + fails.join('\n  ') : '\nall tests passed');
process.exit(fails.length ? 1 : 0);
