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
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith('--')); // one or more test names
const BUDGET = { workMs: 12, memoryMB: 400, snapDiff: 0.02 }; // desktop headless; the phone pass (V15) sets the real ones

const fails = [];
const browser = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--js-flags=--expose-gc'] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  // seed Math.random before any module runs, so every run paints the same frames
  let a = 1;
  Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
});

const url = (page, q) => pathToFileURL(join(dist, page + '.html')).href + '?test=1&seed=1' + (q ? '&' + q : '');
async function open(page, q, fresh) {
  // fresh: its own context, so saved habits from earlier tests (an ink-blotted favourite) can't leak in
  const p = await (fresh ? await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 }) : ctx).newPage();
  const errors = [];
  p.on('pageerror', (e) => (errors.push(e.message), process.env.STACK && console.log(e.stack)));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  if (process.env.THROTTLE) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.THROTTLE }); // to mimic a slow CI machine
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
async function snap(p, name, budget = BUDGET.snapDiff) {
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
  if (frac > budget) {
    writeFileSync(join(out, name + '.diff.png'), PNG.sync.write(diff));
    // CI artifacts can't always be fetched, so the log also gets a rough map of where the pixels differ (32 x 9 cells)
    const GX = 32, GY = 9, cell = Array(GX * GY).fill(0);
    for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) { const i = (y * a.width + x) * 4; if (diff.data[i] === 255 && diff.data[i + 1] === 0) cell[((y * GY / a.height) | 0) * GX + ((x * GX / a.width) | 0)]++; }
    const per = (a.width / GX) * (a.height / GY);
    console.log(`  where ${name} differs:\n` + Array.from({ length: GY }, (_, r) => '    |' + cell.slice(r * GX, r * GX + GX).map((c) => ' .:*#'[Math.min(4, Math.ceil((c / per) * 8))]).join('') + '|').join('\n'));
    return fail(`${name}: ${(frac * 100).toFixed(1)}% of pixels differ from the snapshot`); }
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
    const { p, errors } = await open('game', 'at=' + from + (q ? '&' + q : ''), true); // fresh: no saved fragments or habits from earlier tests
    const lines = [], seen = [];
    for (const want of [...snaps.map((s) => s[0]), to]) {
      const ok = await stepUntil(p, new Function(`return (${shotNow})() === ${JSON.stringify(want)}`), 60 * secs);
      if (!ok) { lines.push(fail(`game ${name}: never reached shot ${want} (stuck at ${await p.evaluate(shotNow)})`)); break; }
      seen.push(want);
      const sn = snaps.find((s) => s[0] === want);
      if (sn && sn[2]) await stepUntil(p, new Function(`return !!(${sn[2]})`), 60 * 60);
      if (sn) { await p.evaluate((n) => window.__step(n), sn[1]); lines.push(await snap(p, `game-${want}`, sn[3])); }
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
// the roof shots (2.4, 2.9) and the tower on a crag (K5) stack seven heads and a shimmering water strip: on CI they land 2 to 4% off the
// local picture (1% locally run to run), so they get a looser budget than the rest
const ROOF = 0.05;
stretch('ch2a-market', '2.1', 'R2A1', { snaps: [['2.3', 60], ['2.4', 60, null, ROOF]] });
stretch('room-cow', 'R2A1', 'R2A2', { snaps: [['R2A1', 240, 'window.__G.room && window.__G.room.stringEl']] });
// Chapter 2A (Stage 3): every room solved both ways, the set piece, the restored episode and the cliffhanger
const settled = '!window.__G.world._cutEl'; // a wipe or flash has finished
const inRoom = (id) => `window.__G.room && window.__G.room.def.id === '${id}' && window.__G.room.stringEl`; // not the last room, still on screen under the wipe
stretch('ch2a-rooms', 'R2A2', '2.9', { snaps: [['R2A2', 200, inRoom('R2A2')], ['R2A4', 200, inRoom('R2A4')], ['2.8', 300, inRoom('2.8')]] });
stretch('ch2a-rooms-way2', 'R2A2', '2.9', { q: 'way=2' });
stretch('ch2a-restored', '2.9', 'B1', { snaps: [['2.9', 200, null, ROOF], ['2R3', 300], ['2.11', 150], ['2.13', 150]] });
stretch('ch2b-court', 'B1', 'R2B1', { snaps: [['B3', 40], ['B4', 200, settled]] });
stretch('ch2b-rooms', 'R2B1', 'BR1', { snaps: [['R2B1', 200, inRoom('R2B1')], ['R2B3', 200, inRoom('R2B3')], ['B9', 60, "!!(window.__G.world.figs || {}).minion"]] });
stretch('ch2b-rooms-way2', 'R2B1', 'BR1', { q: 'way=2' });
stretch('ch2b-restored', 'BR1', 'M1', { snaps: [['BR3', 300], ['BR6', 300]] });
stretch('ch3-city', 'M1', 'R31', { snaps: [['M2', 200, settled], ['M5', 200]] });
stretch('ch3-rooms', 'R31', 'MR1', { snaps: [['R31', 200, inRoom('R31')], ['R33', 200, inRoom('R33')]] });
stretch('ch3-rooms-way2', 'R31', 'M7', { q: 'way=2' });
stretch('ch3-restored', 'MR1', 'E1', { snaps: [['MR4', 300], ['MR7', 300]] });
stretch('ch4-city', 'E1', 'R41', { snaps: [['E3', 60], ['E5', 200]] });
stretch('ch4-rooms', 'R41', 'ER1', { snaps: [['R41', 200, inRoom('R41')], ['R44', 200, inRoom('R44')]] });
stretch('ch4-rooms-way2', 'R41', 'E6', { q: 'way=2' });
stretch('ch4-restored', 'ER1', 'P1', { snaps: [['ER4', 150, settled], ['ER6', 100, settled]] });
stretch('ch5-city', 'P1', 'R51', { snaps: [['P3', 60], ['P5', 200]] });
stretch('ch5-rooms', 'R51', 'PR1', { snaps: [['R51', 200, inRoom('R51')], ['R53', 200, inRoom('R53')]] });
stretch('ch5-rooms-way2', 'R51', 'P6', { q: 'way=2' });
stretch('ch5-restored', 'PR1', 'X1', { snaps: [['PR3', 150, settled], ['PR6', 150, settled]] });
stretch('ch6-hut', 'X1', 'X7', { snaps: [['X2', 200], ['X5', 200]] });
stretch('ch6-restored', 'X7', 'K1', { snaps: [['XR3', 120, settled], ['XR5', 360, settled]] });
stretch('ch7-city', 'K1', 'R71', { snaps: [['K5', 60, null, ROOF], ['K7', 200]] });
stretch('ch7-rooms', 'R71', 'KR1', { snaps: [['R71', 200, inRoom('R71')], ['R74', 200, inRoom('R74')]] });
stretch('ch7-rooms-way2', 'R71', 'K8', { q: 'way=2' });
stretch('ch7-restored', 'KR1', 'H1', { snaps: [['KR3', 150], ['KR4', 150]] });
stretch('ch8-city', 'H1', 'R81', { snaps: [['H1', 200], ['H3', 200]] });
stretch('ch8-rooms', 'R81', 'HR1', { snaps: [['R81', 200, inRoom('R81')], ['R84', 200, inRoom('R84')]] });
stretch('ch8-rooms-way2', 'R81', 'H4', { q: 'way=2' });
stretch('ch8-restored', 'HR1', 'S1', { snaps: [['HR4', 150], ['HR5', 150]] });
stretch('ch9-city', 'S1', 'R91', { snaps: [['S1', 200], ['S5', 200]] });
stretch('ch9-rooms', 'R91', 'SR1', { snaps: [['R92', 200, inRoom('R92')], ['R94', 200, inRoom('R94')]] });
stretch('ch9-rooms-way2', 'R91', 'S6', { q: 'way=2' });
stretch('ch9-restored', 'SR1', 'Z1', { snaps: [['SR2', 150], ['SR4', 200]] });
stretch('ch10-city', 'Z1', 'R10', { snaps: [['Z3', 200], ['Z6', 200]] });
stretch('ch10-stair', 'R10', 'ZR1', { snaps: [['Z8', 150]] });
stretch('ch10-restored', 'ZR1', 'end', { snaps: [['ZR3', 200], ['ZR5', 150]] });
// Explore mode (Stage 4): walk Ayodhya's gate into the palace street, talk to everyone there, travel to the Kali age,
// walk back, leave. Checks the city streams place to place and the age changes in place without a page error.
// The unlock list and the paywall (Stage 5, K1 and K2): with nothing bought, starting at The Boyhood plays the deck
// instead, and declining it goes on walking Ayodhya.
TESTS['game:locked'] = async () => {
  const { p, errors } = await open('game', 'at=B1&locked=1', true);
  const lines = [];
  const now = () => p.evaluate(shotNow);
  if (!(await stepUntil(p, new Function(`return (${shotNow})() === '2.13'`), 60 * 20))) lines.push(fail(`locked: a locked shot did not play the deck (at ${await now()})`));
  else if (!(await stepUntil(p, () => !!(window.__P.explore && window.__P.explore.at === 'market'), 60 * 60))) lines.push(fail('locked: declining the deck did not go on to walk Ayodhya'));
  else lines.push('a locked chapter plays the deck; declining walks Ayodhya');
  if (errors.length) lines.push(fail(`locked: page errors: ${errors.slice(0, 3).join(' | ')}`));
  await p.close();
  return lines;
};
TESTS['game:explore'] = async () => {
  const { p, errors } = await open('game', 'explore=ayodhya', true);
  const lines = [];
  const where = () => p.evaluate(() => { const E = (window.__P || {}).explore; return E ? `${E.at}/${E.age}` : ''; });
  const ok1 = await stepUntil(p, () => !!(window.__P && window.__P.explore && window.__P.explore.at === 'street'), 60 * 120);
  if (!ok1) lines.push(fail(`explore: never walked into the palace street (at ${await where()})`));
  else { await p.evaluate(() => window.__step(240)); lines.push(await snap(p, 'explore-street')); }
  const ok2 = await stepUntil(p, () => !!(window.__P.explore.age === 'kali'), 60 * 240);
  if (!ok2) lines.push(fail(`explore: never reached the Kali age (at ${await where()})`));
  else { await p.evaluate(() => window.__step(200)); lines.push(await snap(p, 'explore-kali')); }
  const ok3 = await stepUntil(p, () => !!window.__exploreDone, 60 * 240);
  if (!ok3) lines.push(fail(`explore: never left (at ${await where()})`));
  const talked = await p.evaluate(() => Object.keys(window.__P.explore.talked || {}).length);
  lines.unshift(`walked to ${await where()}, talked to ${talked}`);
  if (talked < 3) lines.push(fail(`explore: talked to ${talked} people in the palace street, expected 3`));
  if (errors.length) lines.push(fail(`explore: page errors: ${errors.slice(0, 3).join(' | ')}`));
  await p.close();
  return lines;
};
TESTS['game:ch2a-tear'] = async () => {
  // leave the raider alone: his torch reaches the awning, the tear shows the strategist's map, and the room rewinds
  const { p, errors } = await open('game', 'at=R2A2&way=none');
  const tore = await stepUntil(p, () => !!document.querySelector('.tear'), 60 * 60);
  const ok = tore && (await stepUntil(p, () => window.__G.room && window.__G.room.fails > 0 && !window.__G.room.failing, 60 * 30));
  const k = ok ? await p.evaluate(() => window.__G.room.state.k) : null;
  await p.close();
  const lines = [ok ? `tore, showed the war map and rewound: torch back at ${k.toFixed(2)} of its climb` : fail(`game ch2a-tear: ${tore ? 'never rewound' : 'the tear never opened'}`)];
  if (ok && k > 0.5) lines.push(fail('game ch2a-tear: the rewind did not lower the torch'));
  if (errors.length) lines.push(fail('game ch2a-tear: page errors: ' + errors.slice(0, 3).join(' | ')));
  return lines;
};
// The cast sheet (P2): every page draws without errors
TESTS['sheet:cast'] = async () => {
  const { p, errors } = await open('sheet', '', true);
  const ok = await stepUntil(p, () => window.__sheet && window.__sheet.done, 60 * 120);
  const r = ok ? await p.evaluate(() => window.__sheet) : null;
  await p.close();
  const lines = [ok ? `${r.people} characters and the animals on ${r.pages} pages` : fail('sheet: never finished its pages')];
  if (errors.length) lines.push(fail('sheet: page errors: ' + errors.slice(0, 3).join(' | ')));
  return lines;
};
// The bake step (P3) runs clean with no art and no recordings in the repo
TESTS['tools:bake'] = async () => {
  const { execFileSync } = await import('node:child_process');
  try { return [execFileSync('node', [join(root, 'tools/bake.mjs'), '--check'], { encoding: 'utf8' }).trim()]; } catch (e) { return [fail('bake --check failed: ' + (e.stdout || e.message))]; }
};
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

// The moments lab (Stage 2): every moment, verb and system, driven through window.__lab.
async function lab() {
  const { p, errors } = await open('lab', '', true);
  await stepUntil(p, () => window.__lab && window.__lab.room.rewinder, 60 * 20);
  await p.evaluate(() => window.__step(120));
  const freeze = async () => { await p.evaluate(() => { const R = window.__lab.room; if (!R.frozen) R.freeze(); }); await stepUntil(p, () => !!window.__lab.room.frozen, 60 * 5); };
  const thaw = async (secs = 4) => { await p.evaluate(() => window.__lab.room.frozen && window.__lab.room.frozen.thaw('player')); await p.evaluate((n) => window.__step(n), 60 * secs); };
  const touch = (...ids) => p.evaluate((ids) => { const R = window.__lab.room; return ids.map((id) => { const r = R.moments.touch(R.things.find((t) => t.id === id)); return r ? Object.keys(r).find((k) => k !== 'from' && k !== 'to' && k !== 'rev' && k !== 'chain') : 'none'; }); }, ids);
  const get = (id, keys) => p.evaluate(([id, keys]) => { const t = window.__lab.room.things.find((q) => q.id === id); return Object.fromEntries(keys.map((k) => [k, typeof t[k] === 'number' ? Math.round(t[k] * 100) / 100 : t[k]])); }, [id, keys]);
  const ground = (x) => p.evaluate((x) => Math.round(window.__G.world.groundAt(x)), x);
  return { p, errors, freeze, thaw, touch, get, ground };
}
const check = (lines, ok, msg) => lines.push(ok ? 'ok   ' + msg : fail('lab: ' + msg));
TESTS['lab:moments'] = async () => {
  const L = await lab(), lines = [];
  const before = { stone: await L.get('stone', ['cx', 'foot']), ball: await L.get('ball', ['cx']), door: await L.get('door', ['foot']), feather: await L.get('feather', ['cx', 'foot']) };
  await L.freeze();
  lines.push('touches: ' + (await L.touch('stone', 'ball', 'feather', 'stone', 'mango', 'feather', 'mouse', 'door')).join(' '));
  await L.thaw();
  const st = await L.get('stone', ['foot']), ball = await L.get('ball', ['cx']), door = await L.get('door', ['foot', 'sx']), fe = await L.get('feather', ['foot']);
  check(lines, st.foot < before.stone.foot - 150, `floating: the stone rose to the ceiling (${before.stone.foot} -> ${st.foot})`);
  check(lines, ball.cx > before.ball.cx + 100, `weight on the marked slope: the ball slid downhill (${before.ball.cx} -> ${ball.cx})`);
  check(lines, Math.abs(fe.foot - (await L.ground(before.feather.cx))) < 3, `falling: the feather dropped off the ledge to the ground (${before.feather.foot} -> ${fe.foot})`);
  check(lines, door.sx < 0.5 && Math.abs(door.foot - before.door.foot) < 1, `smallness: the door shrank where it stands (scale ${door.sx})`);
  // sound wakes a sleeper; gold refuses; purple on gold lifts
  await L.freeze();
  lines.push('touches: ' + (await L.touch('bell', 'lamp', 'fire', 'pot')).join(' '));
  const goldRefuses = (await L.touch('fire'))[0];
  await L.thaw();
  check(lines, (await L.get('sleeper', ['asleep'])).asleep === false, 'sound lent to the lamp woke the sleeper beside it');
  check(lines, goldRefuses === 'refused', 'gold: the sacred fire refuses a lend');
  check(lines, (await L.get('pot', ['heavy'])).heavy === true, 'purple weight lifted off the sacred fire and lent to the pot');
  if (L.errors.length) lines.push(fail('lab moments: page errors: ' + L.errors.slice(0, 3).join(' | ')));
  await L.p.close();
  return lines;
};
TESTS['lab:verbs'] = async () => {
  const L = await lab(), lines = [];
  const flags = (f) => L.p.evaluate((f) => Object.assign(window.__lab.room.flags, { chain: false, reverse: false, two: false }, f), f);
  // chain: lend the mango's falling to the bell, lift it off the bell again, lend it on to the feather
  await flags({ chain: true });
  await L.freeze();
  const chain = await L.touch('mango', 'bell', 'bell', 'feather');
  const log = await L.p.evaluate(() => window.__lab.room.moments.log.filter((e) => e.chain).length);
  check(lines, chain.join() === 'lifted,lent,lifted,lent' && log >= 2, `chain: ${chain.join(' ')} (${log} chained steps logged)`);
  await L.thaw();
  // reverse: lift the bell's sound, flip it, lend it to the sleeper: it plays as hush
  await flags({ reverse: true });
  await L.freeze();
  const r1 = await L.touch('bell');
  const flipped = await L.p.evaluate(() => window.__lab.room.moments.flip());
  const r2 = await L.touch('sleeper');
  await L.thaw();
  check(lines, flipped && (await L.get('sleeper', ['silent'])).silent === true, `reverse: the flipped sound played as hush on the sleeper (${r1} ${!!flipped} ${r2})`);
  // hold two: two cards at once, and both fly home when the breath runs out
  await flags({ two: true });
  await L.freeze();
  const two = await L.touch('stone', 'ball');
  const hands = await L.p.evaluate(() => window.__lab.room.moments.hands.length);
  await L.thaw();
  check(lines, two.join() === 'lifted,lifted' && hands === 2, `hold two: ${hands} cards held`);
  const home = await L.p.evaluate(() => ['stone', 'ball'].map((id) => window.__lab.room.things.find((t) => t.id === id).moments.length));
  check(lines, home.join() === '1,1', 'unspent cards flew home to their sources on thaw');
  if (L.errors.length) lines.push(fail('lab verbs: page errors: ' + L.errors.slice(0, 3).join(' | ')));
  await L.p.close();
  return lines;
};
TESTS['lab:systems'] = async () => {
  const L = await lab(), lines = [], p = L.p;
  // a fragment dragged onto the ball plays force at once and is spent
  const x0 = (await L.get('ball', ['cx'])).cx;
  await p.evaluate(() => { window.__lab.addFragment('force'); const R = window.__lab.room; R.lendFragment(R.things.find((t) => t.id === 'ball'), 'force'); window.__lab.P.fragments.pop(); });
  await p.evaluate(() => window.__step(120));
  check(lines, Math.abs((await L.get('ball', ['cx'])).cx - x0) > 60, 'fragment: force played at once on the ball');
  // ink: the favourite moment is sealed and refuses
  await p.evaluate(() => { for (let i = 0; i < 3; i++) window.__lab.habit('lend', 'stillness'); window.__lab.room.moments.inkBlot('stillness'); });
  await L.freeze();
  check(lines, (await L.touch('sleeper'))[0] === 'refused', 'ink blot: the sleeper\'s stillness is sealed');
  await L.thaw(1);
  // pause is the freeze, with a hint button
  const paused = await p.evaluate(() => { window.__lab.pm.open(); const r = { frozen: document.getElementById('game').classList.contains('frozen'), hint: !!document.querySelector('[data-a=hint]') }; window.__lab.pm.close(); return r; });
  check(lines, paused.frozen && paused.hint, 'pause: the world freezes and offers a hint');
  // skins, transitions, effects, camera, survive, quality: each runs without an error
  const ran = await p.evaluate(async () => {
    const L = window.__lab, out = [];
    for (const k of ['strategy', 'footage', 'studio', 'soap', 'kitchen']) { L.setSkin(k); out.push(k); }
    L.setSkin(null);
    const go = (pr) => { const t = Date.now(); return Promise.race([pr, new Promise((r) => { const f = () => (Date.now() - t > 4000 ? r('timeout') : (window.__step(10), setTimeout(f, 0))); f(); })]); };
    for (const k of ['smash', 'whip', 'ripple', 'torn', 'palm']) out.push(k + ':' + ((await go(L.transition(k, { then: async () => {} }))) || 'ok'));
    for (const k of ['flashback', 'crack', 'strings', 'inkBlot', 'eightBit', 'cardFold', 'again']) out.push(k + ':' + ((await go(L.runEffect(k))) || 'ok'));
    for (const k of ['ots', 'crash', 'grid', 'wide']) out.push(k + ':' + ((await go(L.runCam(k))) || 'ok'));
    out.push('survive:' + (await go(L.holdAndSurvive(L.room.narada, [{ t: 0.2, dur: 0.6, strength: 1, pull: 1 }]))));
    L.quality.set('low'); out.push('decor:' + L.quality.decor); L.quality.set('high');
    return out;
  });
  lines.push(ran.join(' '));
  check(lines, !ran.some((r) => r.includes('timeout')) && ran.includes('survive:survived') && ran.includes('decor:0.3'), 'every skin, transition, effect and camera move ran');
  if (L.errors.length) lines.push(fail('lab systems: page errors: ' + L.errors.slice(0, 3).join(' | ')));
  await p.close();
  return lines;
};
// Budgets (M13): frame cost in the busiest pages, against the plan's numbers (desktop headless: a guard rail; the
// phone reading is the real one).
for (const [name, page, q, ready] of [['lab', 'lab', '', () => window.__lab && window.__lab.room.rewinder], ['room', 'game', 'at=R2A1', () => window.__G && window.__G.room && window.__G.room.rewinder]]) {
  TESTS['budget:' + name] = async () => {
    const { p } = await open(page, q);
    await stepUntil(p, ready, 60 * 30);
    const r = await p.evaluate(() => { const f = []; for (let i = 0; i < 240; i++) { const a = performance.now(); window.__step(1); f.push(performance.now() - a); } f.sort((a, b) => a - b); return { avg: f.reduce((a, b) => a + b) / f.length, worst: f[Math.floor(f.length * 0.99)], mem: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0 }; });
    await p.close();
    const lines = [`average ${r.avg.toFixed(1)} ms, worst ${r.worst.toFixed(1)} ms, heap ${r.mem.toFixed(0)} MB`];
    if (r.avg > 16) lines.push(fail(`budget ${name}: average frame ${r.avg.toFixed(1)} ms over 16`));
    if (r.worst > 33) lines.push(fail(`budget ${name}: worst frame ${r.worst.toFixed(1)} ms over 33`));
    if (r.mem > 250) lines.push(fail(`budget ${name}: heap ${r.mem.toFixed(0)} MB over 250`));
    return lines;
  };
}
// Soak (M13): jump around the slice for SOAK_MIN minutes (default 1 here; `npm run soak` runs 60) and fail if
// memory climbs or frames get slower from the first lap to the last.
TESTS['soak'] = async () => {
  const mins = Number(process.env.SOAK_MIN || 1);
  const { p, errors } = await open('game', 'at=1A');
  const ids = ['1C', '5B', '7A', '10', '12', 'L1', 'L2', 'L4', 'A4', '2.2', 'R2A1'];
  const lap = async () => {
    for (const id of ids) { await p.evaluate((id) => { window.__G.director.jump(window.__G.director.index.get(id)); }, id); for (let k = 0; k < 6; k++) { await p.evaluate(() => window.__step(50)); await p.waitForTimeout(5); } }
    return p.evaluate(() => { if (window.gc) window.gc(); const a = performance.now(); window.__step(60); return { ms: (performance.now() - a) / 60, mem: performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0 }; });
  };
  const t0 = Date.now(), laps = [];
  while (Date.now() - t0 < mins * 60e3) laps.push(await lap());
  await p.close();
  const a = laps[1] || laps[0], b = laps[laps.length - 1];
  const lines = [`${laps.length} laps in ${mins} min: heap ${a.mem.toFixed(0)} -> ${b.mem.toFixed(0)} MB, frame ${a.ms.toFixed(1)} -> ${b.ms.toFixed(1)} ms`];
  if (b.mem > a.mem * 1.35 + 20) lines.push(fail(`soak: memory climbed ${a.mem.toFixed(0)} -> ${b.mem.toFixed(0)} MB`));
  if (b.ms > a.ms * 1.6 + 4) lines.push(fail(`soak: frames slowed ${a.ms.toFixed(1)} -> ${b.ms.toFixed(1)} ms`));
  if (errors.length) lines.push(fail('soak: page errors: ' + errors.slice(0, 3).join(' | ')));
  return lines;
};

for (const [name, run] of Object.entries(TESTS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  let lines;
  try { lines = await run(); } catch (e) { lines = [fail(`${name}: ${e.message}`)]; }
  console.log(`\n${name}\n  ` + lines.join('\n  '));
}
await browser.close();
console.log(fails.length ? `\n${fails.length} failed:\n  ` + fails.join('\n  ') : '\nall tests passed');
process.exit(fails.length ? 1 : 0);
