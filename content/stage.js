// Staging helpers the slice's shots share: the wrong-landing vignettes, the hermitage and throne-room setups,
// Mahati on a lap, Ravana's instrument, the HOLD string, torn paper and the 8-bit rewrite.
// Ported from the first build and moved onto the Stage 0/1 engine (clocks, run tokens, no setTimeout).
import * as Bhava from 'bhava-js';
import { G, gsap, wait, A_, guard, each, onClear, svgEl, svgHTML, clamp, div } from '../engine/game.js';
import { TEST } from '../engine/clocks.js';
import { setPlace, cast, carryVeena, toPct } from '../engine/scene.js';
import { cue, synth as S } from '../engine/audio.js';
import { on as onInput } from '../engine/input.js';
import { headsOn } from '../cast/heads.js';
import { placeholderTag } from '../engine/boot.js';

export { carryVeena };

/* ---------- a separate picture over the world (the wrong landings) ---------- */
export function vignette(bg) {
  const d = div('vignette', null);
  G.game.insertBefore(d, G.screen.hud);
  const st = new Bhava.Stage(d, { width: G.W, height: G.H, groundY: G.GY + 60, background: bg, boil: false, step: 'ones' });
  st.defs.insertAdjacentHTML('beforeend', `<filter id="ar-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  const destroy = () => { try { st.destroy(); } catch (e) { /* gone */ } d.remove(); };
  onClear(destroy);
  return { d, st, destroy };
}
/** A whip-pan: the picture rushes in from the right (or out to the left) with motion blur. */
export async function whip(d, dir = 'in') {
  const from = dir === 'in' ? { xPercent: 100, filter: 'blur(14px)' } : { xPercent: 0, filter: 'blur(0px)' };
  const to = dir === 'in' ? { xPercent: 0, filter: 'blur(0px)' } : { xPercent: -100, filter: 'blur(14px)' };
  S.whoosh(0.14, 0.3, dir === 'in');
  gsap.set(d, from);
  await A_(new Promise((r) => gsap.to(d, { ...to, duration: 0.28, ease: 'power3.inOut', onComplete: r })));
}
/** The same camera for a separate picture: frame a point (fractions) of element e at a zoom. */
export function frameEl(e, { fx = 0.5, fy = 0.5, zoom = 1, at = [0.5, 0.5], over = 0, ease = 'sine.inOut' } = {}) {
  let tx = at[0] - zoom * fx, ty = at[1] - zoom * fy;
  tx = Math.min(0, Math.max(1 - zoom, tx)); ty = Math.min(0, Math.max(1 - zoom, ty));
  e.style.transformOrigin = '0 0';
  const v = { transform: `translate(${tx * 100}%, ${ty * 100}%) scale(${zoom})` };
  if (!over) { e.style.transform = v.transform; return Promise.resolve(); }
  return A_(new Promise((res) => gsap.to(e, { ...v, duration: over, ease, onComplete: res })));
}
export async function naradaPops(st, x, opts = {}) {
  const n = new Bhava.Figure(st, 'narada', { x, scale: G.SC * (opts.scale ?? 1.05) });
  n.y = st.groundY; n.angleMode = 'auto';
  const v = carryVeena(n);
  n.feel('curious', 0.7);
  S.pluck(S.note(7, 1), { vol: 0.35, bus: 'sfx' });
  return { n, v };
}
export const pluckBeat = async (n) => { n.react('hasya', 0.4); cue('mahati.pluck2'); await wait(0.35); };

/* ---------- the hermitage on the Tamasa ---------- */
export async function setupTamasa() {
  if (G.tamasa) return G.tamasa;
  await setPlace('tamasa', { time: 6.1, weather: 'clear' });
  const v = cast('valmiki', 0.4, { face: -1 });
  v.pose('sit', { duration: 0.01 });
  v.feel('shanta', 0.6);
  const p = v.hold('palmleaf', { hand: 1 });
  G.tamasa = { v, leaf: p };
  onClear(() => { try { p.destroy(); } catch (e) { /* gone */ } G.tamasa = null; });
  return G.tamasa;
}
function waterPic(x, y, draw) {
  const g = svgEl('g', { class: 'river-pic' }, G.under);
  svgEl('ellipse', { cx: x, cy: y + 20, rx: 120, ry: 44, fill: 'rgba(255,240,200,.35)' }, g);
  const ink = svgEl('g', { transform: `translate(${x},${y})`, stroke: '#2a3a4a', 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.85 }, g);
  draw(ink);
  return g;
}
const P = (d, g, extra = {}) => svgEl('path', { d, ...extra }, g);
export const PICS = [
  // Rama with the bow, the forest path, the bridge of stones: pictures blooming on the river (5B)
  (x, y) => waterPic(x, y, (g) => { P('M0,-60 a10,10 0 1,0 0.1,0', g, { fill: 'rgba(60,90,140,.5)' }); P('M0,-40 L0,0 M0,0 L-12,30 M0,0 L12,30 M0,-30 L-22,-20 M0,-30 L26,-34', g); P('M28,-62 Q46,-34 28,-6', g, { stroke: '#7a4a2a' }); P('M28,-62 L28,-6', g, { 'stroke-width': 1 }); }),
  (x, y) => waterPic(x, y, (g) => { P('M-80,40 Q-20,0 0,-10 Q20,-20 60,-60', g, { stroke: '#7a5a3a', 'stroke-width': 4 }); P('M-70,30 l0,-60 M-60,24 l-14,-30 M-52,20 l12,-26', g, { stroke: '#3a5a2a' }); P('M50,10 l0,-70 M44,-40 l-16,-12 M56,-50 l16,-14', g, { stroke: '#3a5a2a' }); }),
  (x, y) => waterPic(x, y, (g) => { for (let i = 0; i < 7; i++) P(`M${-90 + i * 28},${-6 + Math.sin(i) * 4} q12,-12 24,0 q-12,10 -24,0`, g, { fill: 'rgba(140,130,120,.6)' }); P('M-100,14 q20,-6 40,0 q20,6 40,0 q20,-6 40,0 q20,6 40,0 q20,-6 40,0', g, { stroke: '#4a7a9a', 'stroke-width': 2 }); }),
];

/* ---------- the throne room (the slip and Level 1) ---------- */
export async function setupThrone({ narada = 'none' } = {}) {
  if (G.throne) return G.throne;
  await setPlace('lanka-throne', { time: 22.5, weather: 'clear' });
  const r = cast('ravana', 0.2, { face: 1, scale: 1.05 });
  const heads = headsOn(r);
  r.pose('sit', { duration: 0.01 });
  const T = { r, heads, n: null };
  T.rh = instrumentOn(r);
  if (narada === 'asleep') { T.n = cast('narada', 0.85, { face: -1 }); asleep(T); }
  G.throne = T;
  onClear(() => { G.throne = null; });
  const tag = placeholderTag(G.screen.hud, 'Ravana: procedural stand-in, child body', 0.02, 0.86);
  onClear(() => tag.remove());
  return T;
}
export function instrumentOn(r) {
  const inst = r.hold('ravanahatha', { hand: 0 });
  const bow = r.hold('rhbow', { hand: 1 });
  const h = { inst, bow: bow.g, bowX: 0, visible: true, set(v) { this.visible = v; inst.g.style.display = bow.g.style.display = v ? '' : 'none'; } };
  const off = r.stage.on('tick', () => {
    const f = r.facing || 1;
    inst.inner.setAttribute('transform', `scale(${f},1) rotate(-62) translate(-26,0)`);
    bow.inner.setAttribute('transform', `scale(${f},1) translate(${h.bowX * 0.6},-4) rotate(8) translate(-45,0)`);
  });
  onClear(off);
  return h;
}
/** Narada asleep by the fire with Mahati across his lap; a slow "z" every few seconds. */
export function asleep(T) {
  const n = T.n;
  n.pose('sit', { duration: 0.01 });
  n.feel('sleepy', 1);
  if (!T.lap) T.lap = lapVeena(n);
  if (T.zzz) T.zzz();
  let acc = 0;
  T.zzz = each((dt) => { acc += dt; if (acc > 3.2) { acc = 0; if (n._asleep !== false) n.emote && n.emote('zzz'); } });
}
export function sleepOff(T) { if (T.zzz) T.zzz(); T.zzz = null; }
export function lapVeena(n) {
  const st = n.stage;
  const p = new Bhava.Prop(st, 'veena', { x: n.x, y: n.y });
  const lap = { g: p.g, prop: p, off: 0, rot: -12 };
  const off = st.on('tick', () => {
    const f = n.facing;
    p.x = n.x + (14 + lap.off) * f * n.scale; p.y = n.y - 34 * n.scale; p.scale = n.scale * 1.3; p.rot = 0; p._place();
    p.inner.setAttribute('transform', `scale(${f},1) rotate(${lap.rot}) translate(-40,0)`);
  });
  lap.remove = () => { off(); try { p.destroy(); } catch (e) { /* gone */ } };
  onClear(lap.remove);
  return lap;
}

/* ---------- HUD bits for the cold open and Level 1 ---------- */
export function prompt(html, cls = '') {
  let p = G.screen.game.querySelector('#prompt');
  if (!p) { p = div('', G.screen.game); p.id = 'prompt'; }
  p.innerHTML = html; p.className = html ? 'on ' + cls : '';
}
export const meters = {
  list: new Map(),
  el() { let m = G.screen.game.querySelector('#meters'); if (!m) { m = div('', G.screen.game); m.id = 'meters'; } return m; },
  add(key, label, { color = '#e8b23a', value = 0, icon = '', side = 'left' } = {}) {
    const d = div('meter ' + side, this.el(), `<label>${icon} ${label}</label><div class="bar"><i style="background:${color}"></i></div>`);
    const m = { d, i: d.querySelector('i'), v: 0, set(v) { this.v = clamp(v, 0, 1); this.i.style.width = (this.v * 100).toFixed(1) + '%'; d.classList.toggle('hot', this.v > 0.75); } };
    m.set(value);
    this.list.set(key, m);
    return m;
  },
  clear() { this.el().innerHTML = ''; this.list.clear(); },
};
/** The touch layer for Level 1 controls (lane, tiles, slide). */
export function touch() {
  let t = G.screen.game.querySelector('#touch');
  if (!t) { t = div('', G.screen.game); t.id = 'touch'; }
  return t;
}
/** The on-screen string: hold it until it fills (6C). Resolves when held long enough. */
export function holdString(label = 'HOLD', { secs = 2 } = {}) {
  const id = G.run, t = touch();
  t.className = 'hold';
  t.innerHTML = `<div class="string"><i></i></div><div class="hold-label"></div>`;
  t.querySelector('.hold-label').textContent = label;
  const fill = t.querySelector('.string i');
  let held = 0, down = false;
  return new Promise((res, rej) => {
    const offs = [onInput('hold', () => { down = true; S.pluck(S.note(0, 1), { vol: 0.15 }); }), onInput('holdend', () => { down = false; })];
    const stop = each((dt) => {
      if (id !== G.run) { cleanup(); return rej(Object.assign(new Error('abort'), { abort: true })); }
      held = clamp(held + (down || TEST ? dt : -dt * 1.5), 0, secs);
      fill.style.width = (held / secs) * 100 + '%';
      t.classList.toggle('down', down);
      if (held >= secs) { cleanup(); res(); }
    });
    function cleanup() { stop(); offs.forEach((f) => f()); t.className = ''; t.innerHTML = ''; }
  });
}
/** A burst of torn watercolour scraps from a point (stage units). */
export function tornBurst(x, y, { n = 26, colors = ['#e8b23a', '#8a1f22', '#c8742f', '#f4ecdc', '#5a1838', '#6a9aa8'], layer = G.over, spread = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const s = 8 + Math.random() * 26, pts = [];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, r = s * (0.55 + Math.random() * 0.5); pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`); }
    const p = svgEl('polygon', { points: pts.join(' '), fill: colors[i % colors.length], stroke: '#2a1d17', 'stroke-width': 1.2, opacity: 0.92 }, layer);
    const ang = Math.random() * Math.PI * 2, d = (120 + Math.random() * 380) * spread;
    gsap.fromTo(p, { x, y, rotation: 0, scale: 0.3 }, { x: x + Math.cos(ang) * d, y: y + Math.sin(ang) * d * 0.7 - 80, rotation: (Math.random() - 0.5) * 720, scale: 1, opacity: 0, duration: 1.4 + Math.random() * 0.8, ease: 'power2.out', onComplete: () => p.remove() });
  }
}
export function cardHTML(title, sub, { colors = ['#f2c14e', '#d9662a'], torn = false } = {}) {
  return `<div class="card ${torn ? 'torn' : ''}" style="--c1:${colors[0]};--c2:${colors[1]}"><div class="art"></div><b>${title}</b><small>${sub}</small></div>`;
}
/**
 * Ravana's first rewrite (L4): the palace flips to 8-bit for a few seconds. The world's layers are drawn small,
 * posterised and blown up with hard pixels, refreshed a few times a second on the game clock.
 */
export function pixelate({ px = 7, every = 0.2 } = {}) {
  const w = G.world, L = w.layers, src = L.cv.sky;
  const big = document.createElement('canvas');
  big.className = 'pixel-view';
  G.screen.cam.appendChild(big);
  const small = document.createElement('canvas');
  let live = true, busy = false;
  const draw = () => {
    if (!live || busy) return; busy = true;
    const W = src.width, H = src.height, sw = Math.max(32, Math.round(W / (px * (W / G.game.clientWidth)))), sh = Math.round(sw * H / W);
    const full = document.createElement('canvas'); full.width = W; full.height = H;
    const c = full.getContext('2d');
    for (const k of ['sky', 'back', 'mid', 'front', 'fx']) if (L.cv[k]) c.drawImage(L.cv[k], 0, 0);
    small.width = sw; small.height = sh;
    const s = small.getContext('2d', { willReadFrequently: true }); s.imageSmoothingEnabled = true; s.drawImage(full, 0, 0, sw, sh);
    const d = s.getImageData(0, 0, sw, sh), a = d.data;
    for (let i = 0; i < a.length; i += 4) { a[i] = Math.round(a[i] / 42) * 42; a[i + 1] = Math.round(a[i + 1] / 42) * 42; a[i + 2] = Math.round(a[i + 2] / 52) * 52; }
    s.putImageData(d, 0, 0);
    big.width = sw; big.height = sh;
    big.getContext('2d').drawImage(small, 0, 0);
    busy = false;
  };
  draw();
  let acc = 0;
  const stop = each((dt) => { acc += dt; if (acc >= every) { acc = 0; draw(); } });
  return () => { live = false; stop(); big.remove(); };
}
/** A placeholder card for something boarded but built in a later stage. */
export async function laterCard(title, body) {
  const c = div('ph-card ui', G.screen.game, `<b>PLACEHOLDER</b><h3></h3><p></p><small>Tap to go on</small>`);
  c.querySelector('h3').textContent = title; c.querySelector('p').textContent = body;
  const { tapOrWait } = await import('../engine/game.js');
  await tapOrWait(1e6, 0.6);
  c.remove();
}
export { guard, toPct, div };
