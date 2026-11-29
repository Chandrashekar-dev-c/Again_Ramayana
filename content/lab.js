// The moments lab (Stage 2 preview): one riverside room with a source for each of the eleven moments, a gold thing
// with a purple moment painted on it, the sky's weather pieces, a ledge, a marked slope and the river, plus a panel
// to switch the verbs on and try every Stage 2 system: fragments, the ink blot, pause hints, genre skins, scene
// transitions, effects, the camera's new moves, hold and survive, and the quality presets.
// Everything here is placeholder art. ?test=1 runs a scripted tour (tests/run.mjs lab:*).
import '../cast/cast.js';
import './places.js';
import { definePlace } from 'bhava-js/world';
import { boot, landscapeReady, placeholderTag } from '../engine/boot.js';
import { G, gsap, wait, svgEl, div } from '../engine/game.js';
import { makeScene, cast, setPlace } from '../engine/scene.js';
import { TEST } from '../engine/clocks.js';
import { startAudio } from '../engine/audio.js';
import { pauseMenu } from '../engine/menus.js';
import { Room } from '../engine/room.js';
import { rain, wind, sun, cloud } from '../engine/weather.js';
import { P, addFragment, habit, loadProfile } from '../engine/profile.js';
import { setSkin, skin } from '../engine/skins.js';
import { transition } from '../engine/transitions.js';
import { effect } from '../engine/effects.js';
import { ots, crashZoom, splitGrid, shot, foreground } from '../engine/camera.js';
import { holdAndSurvive } from '../engine/survive.js';
import { quality } from '../engine/quality.js';
import { MOMENTS } from '../engine/moments.js';

definePlace('lab-ghat', {
  kind: 'outdoor', palette: 'ashram', length: 1,
  sky: { clouds: 0.3 },
  background: [{ type: 'hills', color: '#9fb0b0', height: 190, parallax: 0.1 }, { type: 'temples', color: '#c9b49a', height: 160, parallax: 0.2 }],
  water: { x0: 0.7, x1: 1, level: -40, color: '#6a9aa8' },
  terrain: { points: [[0, 60], [0.36, 60], [0.56, -10], [0.68, -40], [0.72, -80], [1, -80]], surfaces: [[0, 0.68, 'grass'], [0.66, 0.72, 'sand']] },
  life: [{ type: 'birds', count: 3 }],
  items: [{ type: 'tree', x: 0.03, h: 420 }, { type: 'reeds', x: 0.69 }, { type: 'lotus', x: 0.86 }],
});

const INK = { stroke: '#2a1d17', 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
const draw = (markup) => { const g = svgEl('g', {}, G.under); g.innerHTML = markup; for (const e of g.querySelectorAll('*')) for (const k in INK) if (!e.hasAttribute(k) && e.tagName !== 'text') e.setAttribute(k, INK[k]); return g; };
const ART = {
  mango: '<path d="M0,-44 v14" /><ellipse cx="0" cy="-16" rx="13" ry="17" fill="#f2c14e"/>',
  bell: '<path d="M-24,-80 h48" /><path d="M0,-80 v10"/><path d="M-20,-20 q0,-48 20,-50 q20,2 20,50 z" fill="#d8a23a"/><circle cx="0" cy="-14" r="5" fill="#2a1d17"/><path d="M-30,0 v-80 M30,0 v-80" />',
  stone: '<path d="M-34,0 q-6,-30 18,-40 q30,-6 46,14 q8,18 -6,26 z" fill="#8a8a90"/>',
  feather: '<path d="M-26,-4 q20,-30 52,-26 q-18,26 -52,26 z" fill="#f4f1ea"/><path d="M-26,-4 l44,-22" />',
  door: '<rect x="-34" y="-150" width="68" height="150" fill="#8a5a2a"/><circle cx="20" cy="-70" r="4" fill="#e8b23a"/>',
  lamp: '<path d="M-20,0 h40 l-6,-14 h-28 z" fill="#c8742f"/><path d="M0,-14 c-14,-10 -6,-26 0,-40 c6,14 14,30 0,40 z" fill="#f7a23a"/>',
  pot: '<path d="M-24,0 q-12,-30 4,-46 h40 q16,16 4,46 z" fill="#4a7a9a"/><ellipse cx="0" cy="-46" rx="20" ry="5" fill="#cfe6f2"/>',
  ball: '<circle cx="0" cy="-22" r="22" fill="#c0392b"/><path d="M-22,-22 q22,10 44,0" fill="none"/>',
  mouse: '<ellipse cx="0" cy="-12" rx="22" ry="12" fill="#a8a0a0"/><circle cx="-20" cy="-18" r="6" fill="#c8c0c0"/><path d="M22,-10 q20,4 22,-12" fill="none"/>',
  fire: '<path d="M-40,0 h80" stroke-width="6"/><path d="M-26,-4 c-10,-30 10,-40 4,-70 c24,20 34,40 22,70 z" fill="#f08a2a"/><path d="M-6,-4 c-4,-16 6,-22 4,-36 c12,10 14,24 6,36 z" fill="#ffd24a"/>',
  shelf: '<rect x="-80" y="-10" width="160" height="10" fill="#8a5a2a"/><path d="M-70,0 v140 M70,0 v140" />',
};

const s = await boot({ world: false });
await landscapeReady(s.game);
makeScene(s, { place: 'lab-ghat', time: 9 });
await setPlace('lab-ghat', { time: 9, weather: 'cloudy' }); // cloudy: the sky's own sun stays out, the borrowable one is ours
startAudio();
await loadProfile();
const pm = pauseMenu({});
if (TEST) window.__G = G;
placeholderTag(s.hud, 'Moments lab: placeholder art and sound', 0.02, 0.95);

const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x);
const LEDGE = { x0: X(0.2) - 80, x1: X(0.2) + 80, y: gy(X(0.2)) - 150 };
const def = {
  id: 'lab', breath: 12, string: { x: 0.1 }, start: { x: 0.02, walk: 0.06 }, deck: true,
  ground: { surfaces: [LEDGE], ceiling: 150, slopes: [{ x0: X(0.36), x1: X(0.68) }] },
  hint: { thing: 'fire', line: 'U10.1' },
  ink: { stillness: 'U13.1' },
  build(R) {
    const put = (id, name, art, x, foot, w, h, moments, extra = {}) => {
      const el = draw(ART[art]);
      return R.thing({ id, name, el, x, y: foot - h / 2, w, h, moments: moments.map((m) => (typeof m === 'string' ? { tag: m } : m)), ...extra });
    };
    draw(ART.shelf).setAttribute('transform', `translate(${X(0.2)},${LEDGE.y})`);
    put('mango', 'a mango', 'mango', X(0.16), LEDGE.y - 70, 40, 50, ['falling']); // hangs above the shelf
    put('feather', 'a feather', 'feather', X(0.23), LEDGE.y, 60, 30, ['floating']);
    put('stone', 'a stone', 'stone', X(0.3), gy(X(0.3)), 80, 44, ['weight']);
    put('bell', 'a bell', 'bell', X(0.4), gy(X(0.4)), 70, 90, ['sound']);
    put('door', 'a door', 'door', X(0.46), gy(X(0.46)), 70, 150, ['slam'], { door: true });
    put('ball', 'a ball', 'ball', X(0.52), gy(X(0.52)), 46, 44, ['force'], { dir: 1 });
    put('lamp', 'a lamp', 'lamp', X(0.12), gy(X(0.12)), 40, 56, ['heat'], { fire: true });
    put('pot', 'a water pot', 'pot', X(0.58), gy(X(0.58)), 50, 50, ['cool']);
    put('mouse', 'a mouse', 'mouse', X(0.63), gy(X(0.63)), 50, 26, ['smallness']);
    put('fire', 'the sacred fire', 'fire', X(0.34), gy(X(0.34)), 80, 76, ['heat', { tag: 'weight', purple: true }], { sacredKind: 'sacred-fire', fire: true });
    const w = cast('watchman', X(0.27), { face: -1 }); w.pose('sit', { duration: 0.01 }); w.feel('sleepy', 1);
    R.thing({ id: 'sleeper', name: 'the sleeper', fig: w, w: 70, h: 120, asleep: true, moments: [{ tag: 'stillness' }, { tag: 'hush' }], woke: () => { w.react('bhaya', 1); w.pose('stand', { duration: 0.3 }); } });
    sun(R, { x: X(0.9), y: 70 });
    cloud(R, { x: X(0.6), y: 110 });
    rain(R, { x0: X(0.76), x1: X(0.98), count: Math.round(60 * quality.decor) });
    wind(R, { x: X(0.32), y: 150, dir: 1 });
  },
  thaw() { return null; }, // a lab never ends: try anything
};

const room = (G.labRoom = new Room(def));
const panel = div('lab-panel ui', s.game, `
  <b>Moments lab</b>
  <label><input type="checkbox" data-f="chain"> chain</label><label><input type="checkbox" data-f="reverse"> reverse</label><label><input type="checkbox" data-f="two"> hold two</label>
  <button data-a="frags">+3 fragments</button><button data-a="ink">teach the ink</button>
  <select data-a="skin"><option value="">no skin</option><option>strategy</option><option>footage</option><option>studio</option><option>soap</option><option>kitchen</option></select>
  <select data-a="tr"><option value="">transition…</option><option>smash</option><option>whip</option><option>ripple</option><option>torn</option><option>palm</option></select>
  <select data-a="fx"><option value="">effect…</option><option>flashback</option><option>eightBit</option><option>crack</option><option>cardFold</option><option>strings</option><option>inkBlot</option><option>again</option></select>
  <select data-a="cam"><option value="">camera…</option><option>ots</option><option>crash</option><option>grid</option><option>foreground</option><option>wide</option></select>
  <button data-a="survive">hold and survive</button>
  <select data-a="q"><option>high</option><option>medium</option><option>low</option><option>auto</option></select>`);
const sync = () => { for (const c of panel.querySelectorAll('[data-f]')) c.checked = !!room.flags?.[c.dataset.f]; };
panel.onchange = async (e) => {
  const t = e.target, a = t.dataset.a, f = t.dataset.f;
  if (f) { room.flags[f] = t.checked; P.flags[f] = t.checked; }
  if (a === 'skin') setSkin(t.value || null);
  if (a === 'q') quality.set(t.value);
  if (a === 'tr' && t.value) { const v = t.value; t.value = ''; await transition(v, { then: async () => { G.world.setTime(G.world.atmos.hour > 12 ? 9 : 17.5); } }); }
  if (a === 'fx' && t.value) { const v = t.value; t.value = ''; await runEffect(v); }
  if (a === 'cam' && t.value) { const v = t.value; t.value = ''; await runCam(v); }
};
panel.onclick = async (e) => {
  const a = e.target.dataset.a;
  if (a === 'frags') { for (const tag of ['falling', 'force', 'cool']) addFragment(tag); room.deck && room.deck.draw(); }
  if (a === 'ink') { for (let i = 0; i < 3; i++) habit('lend', 'stillness'); const n = room.moments.inkBlot('stillness'); effect('inkBlot', { x: 0.3, y: 0.5 }); return n; }
  if (a === 'survive') {
    const r = await holdAndSurvive(room.narada, [{ t: 0.5, dur: 1.5, strength: 0.6, pull: -1 }, { t: 2.5, dur: 1, strength: 1, pull: 1 }, { t: 4, dur: 2, strength: 0.8, pull: 0 }]);
    const m = div('lab-note ui', s.game, r === 'survived' ? 'Survived' : 'Released: this is where the tear and the rewind go');
    gsap.to(m, { opacity: 0, delay: 1.6, duration: 0.5, onComplete: () => m.remove() });
  }
};
async function runEffect(v) {
  if (v === 'again') return effect('again', { restore: async () => {} });
  if (v === 'cardFold') { const off = await effect('cardFold', { title: 'Lanka' }); await wait(1.2, 'wall'); off && off(); return effect('cardFold', { unfold: true }); }
  const off = effect(v, {});
  await wait(v === 'eightBit' ? 3 : 2, 'wall');
  off && off();
}
async function runCam(v) {
  const n = room.narada, w = room.things.find((q) => q.id === 'sleeper').fig;
  if (v === 'ots') return ots(n, w, { over: 0.6 });
  if (v === 'crash') return crashZoom(n);
  if (v === 'wide') return shot(null, { over: 0.5 });
  if (v === 'grid') { const g = await splitGrid([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ rect: [(i % 4) * 0.25, Math.floor(i / 4) * 0.5, 0.25, 0.5], label: 'LIVE ' + (i + 1) }))); await wait(2.5, 'wall'); return g.close(); }
  if (v === 'foreground') { const fg = foreground(); fg.add('<path d="M-40,0 q-10,-300 30,-640 h60 q-30,340 -10,640 z" fill="#3a2a1a" opacity=".85"/>', G.W * 0.2); fg.add('<path d="M0,0 q40,-180 160,-220 q-60,90 -40,220 z" fill="#2f4a26" opacity=".85"/>', G.W * 0.8); await shot(n, { size: 0.8, over: 2 }); await shot(null, { over: 2 }); fg.remove(); }
}
room.play().catch((e) => { if (!e.abort) console.error(e); });
await wait(0.1, 'wall');
sync();
if (TEST) window.__lab = { room, MOMENTS, skin, setSkin, runEffect, runCam, transition, effect, holdAndSurvive, quality, P, addFragment, habit, pm };
