// Chapter 3's drawn props: the contest hall turned into a game-show studio. Placeholders in the game's ink style
// until the friends' art arrives (A1). Each draws around its foot at 0,0 unless it says otherwise.
import { G, gsap, svgEl, onClear } from '../../engine/game.js';
import { INK } from './ayodhya-props.js';
export { INK };
const g = (parent = G.under) => svgEl('g', {}, parent);
const at = (el, x, y) => (el.setAttribute('transform', `translate(${x},${y})`), el);
const keep = (el) => (onClear(() => el.remove()), el);

/** A row of minion audience heads on benches, from x0 to x1. */
export function audience(x0, x1, y, n = 6) {
  const a = keep(g(G.over));
  svgEl('rect', { x: x0 - 10, y: y - 12, width: x1 - x0 + 20, height: 16, fill: '#6b4a33', ...INK }, a);
  const heads = [];
  for (let i = 0; i < n; i++) { const h = svgEl('circle', { cx: x0 + (i + 0.5) * ((x1 - x0) / n), cy: y - 30, r: 16, fill: '#7a5a9a', ...INK, 'stroke-width': 2 }, a); heads.push(h); }
  const A = { el: a, heads, clap: () => gsap.fromTo(heads, { attr: { cy: y - 30 } }, { attr: { cy: y - 40 }, duration: 0.12, yoyo: true, repeat: 5, stagger: 0.03 }) };
  return A;
}
/** A big drum on a stand. */
export function drum(x, y) {
  const d = keep(at(g(), x, y));
  svgEl('path', { d: 'M-30,0 l10,-30 M30,0 l-10,-30', ...INK }, d);
  svgEl('ellipse', { cx: 0, cy: -60, rx: 36, ry: 30, fill: '#a8622e', ...INK }, d);
  svgEl('ellipse', { cx: 0, cy: -60, rx: 14, ry: 26, fill: '#e8d6a0', ...INK, 'stroke-width': 2 }, d);
  return d;
}
/** A gong in a frame, with the stage curtain beside it (open() pulls the curtain). */
export function gong(x, y, curtainX0, curtainX1) {
  const gg = keep(at(g(), x, y));
  svgEl('path', { d: 'M-50,0 v-170 h100 v170', fill: 'none', ...INK, 'stroke-width': 5 }, gg);
  const disc = svgEl('circle', { cx: 0, cy: -100, r: 40, fill: '#e8b23a', ...INK }, gg);
  const c = keep(g(G.over));
  const L = svgEl('rect', { x: curtainX0, y: y - 340, width: (curtainX1 - curtainX0) / 2, height: 340, fill: '#8a1f22', ...INK }, c);
  const R = svgEl('rect', { x: (curtainX0 + curtainX1) / 2, y: y - 340, width: (curtainX1 - curtainX0) / 2, height: 340, fill: '#8a1f22', ...INK }, c);
  return { el: gg, disc, ring: () => gsap.fromTo(disc, { scale: 1.12, transformOrigin: 'center' }, { scale: 1, duration: 0.6, ease: 'elastic.out' }), open: () => gsap.to([L, R], { attr: { width: 8 }, x: (i) => (i ? (curtainX1 - curtainX0) / 2 - 8 : 0), duration: 1.2, ease: 'power2.inOut' }) };
}
/** A chain of hanging lamps with a mallet hooked on its end (over the gong). */
export function lampChain(x0, x1, y) {
  const c = keep(g(G.over));
  svgEl('path', { d: `M${x0},${y} Q${(x0 + x1) / 2},${y + 30} ${x1},${y}`, fill: 'none', ...INK, 'stroke-width': 2 }, c);
  for (let i = 1; i < 4; i++) { const lx = x0 + (i / 4) * (x1 - x0); svgEl('path', { d: `M${lx},${y + 20} v14 m-8,0 h16 l-4,10 h-8z`, fill: '#e8b23a', ...INK, 'stroke-width': 1.5 }, c); }
  const mallet = svgEl('path', { d: `M${x1},${y} v40 m-8,0 h16 v14 h-16z`, fill: '#8a5a2a', ...INK, 'stroke-width': 2 }, c);
  return { el: c, mallet };
}
/** A tall ladder with the host's cue cards at the top. */
export function ladder(x, y, h = 280) {
  const l = keep(at(g(), x, y));
  svgEl('path', { d: `M-18,0 L-10,-${h} M18,0 L10,-${h}`, ...INK, 'stroke-width': 4 }, l);
  for (let k = 30; k < h; k += 34) svgEl('path', { d: `M-16,-${k} h32`, ...INK, 'stroke-width': 3 }, l);
  return l;
}
/** A painted statue prop: a king in a heroic pose, flat plywood on a stand. */
export function statue(x, y) {
  const s = keep(at(g(), x, y));
  svgEl('path', { d: 'M-24,0 h48 v-14 h-48z M-10,-14 v-80 h20 v80 M-30,-120 q30,-40 60,0 q-30,14 -60,0z M10,-80 l34,-40', fill: '#c8c0b0', ...INK }, s);
  return s;
}
/** The host's screen: a big frame above the stage with a face scrawled in it (the self-narrator head). */
export function hostScreen(x, y) {
  const s = keep(at(g(G.over), x, y));
  svgEl('rect', { x: -110, y: -80, width: 220, height: 140, rx: 8, fill: '#1b1626', ...INK }, s);
  const face = g(s);
  svgEl('circle', { cx: 0, cy: -10, r: 40, fill: '#7a5a9a', ...INK, 'stroke-width': 2 }, face);
  svgEl('path', { d: 'M-16,-20 h8 M8,-20 h8', ...INK }, face);
  const mouth = svgEl('path', { d: 'M-14,8 q14,10 28,0', fill: 'none', ...INK }, face);
  return { el: s, face, mouth, laugh: () => gsap.to(face, { y: -4, duration: 0.1, yoyo: true, repeat: 15 }), test: () => { face.style.display = 'none'; ['#e04a3a', '#f2c14e', '#4a8a5a', '#3f6f8a', '#7a5a9a'].forEach((c, i) => svgEl('rect', { x: -110 + i * 44, y: -80, width: 44, height: 140, fill: c }, s)); } };
}
/** A sandbag hung on the stage rigging by a rope. */
export function sandbag(x, y) {
  const s = keep(at(g(G.over), x, y));
  const rope = svgEl('path', { d: 'M0,-200 v190', ...INK, 'stroke-width': 2 }, s);
  const bag = svgEl('path', { d: 'M-22,-12 q-4,40 22,44 q26,-4 22,-44 z', fill: '#c8a878', ...INK }, s);
  return { el: s, rope, bag };
}
/** A big prop boulder (papier mache). */
export function boulder(x, y) {
  const b = keep(at(g(), x, y));
  svgEl('path', { d: 'M-60,0 q-10,-70 50,-80 q70,4 70,80 z', fill: '#9a9080', ...INK }, b);
  return b;
}
/** Incense smoke curling up from a stand. */
export function incense(x, y) {
  const i = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-8,0 h16 l-4,-30 h-8z', fill: '#a8622e', ...INK, 'stroke-width': 2 }, i);
  const smoke = svgEl('path', { d: 'M0,-30 q-14,-30 0,-60 q14,-30 0,-60', fill: 'none', stroke: '#d8d0e0', 'stroke-width': 5, opacity: 0.7 }, i);
  gsap.to(smoke, { x: 6, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  return { el: i, smoke };
}
/** The tent flap at the stage edge, lifting in the winter breeze. */
export function tentFlap(x, y) {
  const f = keep(at(g(G.over), x, y));
  const cloth = svgEl('path', { d: 'M0,-320 q40,160 0,320 h-40 v-320z', fill: '#d8742f', ...INK }, f);
  gsap.to(cloth, { attr: { d: 'M0,-320 q70,160 20,320 h-60 v-320z' }, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  return f;
}
/** Shiva's bow on its stand (the great bow of the set piece, and of the restored episode on its cart). */
export function greatBow(x, y, { cart = false } = {}) {
  const b = keep(at(g(), x, y));
  if (cart) { svgEl('rect', { x: -170, y: -40, width: 340, height: 30, fill: '#8a5a2a', ...INK }, b); for (let i = 0; i < 4; i++) svgEl('circle', { cx: -150 + i * 100, cy: -8, r: 14, fill: '#6b4a33', ...INK }, b); }
  else svgEl('path', { d: 'M-120,0 v-40 h240 v40', fill: '#6b4a33', ...INK }, b);
  const bow = g(b);
  svgEl('path', { d: 'M-160,-50 q160,-70 320,0', fill: 'none', stroke: '#3a2a1a', 'stroke-width': 12, 'stroke-linecap': 'round' }, bow);
  svgEl('path', { d: 'M-160,-50 q160,-70 320,0', fill: 'none', stroke: '#e8b23a', 'stroke-width': 4, 'stroke-linecap': 'round' }, bow);
  return { el: b, bow };
}
/** Cue cards in a hand at (x, y); scatter() throws them across the floor. */
export function cueCards(x, y) {
  const c = keep(g(G.over));
  const cards = Array.from({ length: 4 }, (_, i) => svgEl('rect', { x: x - 14 + i * 3, y: y - 20 - i * 2, width: 28, height: 20, fill: '#f6ead0', ...INK, 'stroke-width': 1.5 }, c));
  return { el: c, cards, scatter: (floor) => cards.forEach((k, i) => gsap.to(k, { attr: { x: x - 160 + i * 90, y: floor - 10 }, rotation: 40 * (i % 2 ? 1 : -1), transformOrigin: 'center', duration: 0.9 + i * 0.15, ease: 'power1.in' })) };
}
