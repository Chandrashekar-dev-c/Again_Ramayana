// Chapter 2A's drawn props, shared by the rooms: placeholders in the game's ink style until the friends' art
// arrives (A1). Each returns an SVG group drawn around its foot at 0,0, ready to be a Thing's el.
import { G, gsap, svgEl, each, onClear } from '../../engine/game.js';
import { clocks } from '../../engine/clocks.js';
import { cue } from '../../engine/audio.js';

export const INK = { stroke: '#2a1d17', 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
const g = (parent = G.under) => svgEl('g', {}, parent);

/** A balcony: a ledge with a rail, its top at y. Returns the surface for the room's ground. */
export function balcony(x0, x1, y) {
  const b = g();
  svgEl('rect', { x: x0, y, width: x1 - x0, height: 16, fill: '#a8783a', ...INK }, b);
  for (let x = x0 + 8; x < x1; x += 22) svgEl('path', { d: `M${x},${y} v-34`, ...INK, 'stroke-width': 2 }, b);
  svgEl('path', { d: `M${x0},${y - 34} H${x1}`, ...INK }, b);
  svgEl('path', { d: `M${x0 + 10},${y + 16} l14,40 M${x1 - 10},${y + 16} l-14,40`, ...INK, 'stroke-width': 2 }, b); // brackets
  onClear(() => b.remove());
  return { x0, x1, y };
}
export function pot() {
  const p = g();
  svgEl('path', { d: 'M-16,-4 q-6,-20 6,-30 h20 q12,10 6,30 z', fill: '#c0642e', ...INK }, p);
  svgEl('path', { d: 'M-10,-34 h20', ...INK }, p);
  return p;
}
/** A cloth awning on two poles, its cloth at height h above the ground. */
export function awning(x, y, w = 190, h = 180) {
  const a = g();
  svgEl('path', { d: `M${x - w / 2},${y} v-${h} M${x + w / 2},${y} v-${h}`, ...INK }, a);
  const cloth = svgEl('path', { d: `M${x - w / 2 - 10},${y - h} q${w / 2 + 10},-24 ${w + 20},0 l-6,26 q-${w / 2},14 -${w + 8},0 z`, fill: '#d8742f', ...INK }, a);
  gsap.to(cloth, { attr: { transform: 'skewX(2)' }, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' }); // the two-frame sway
  onClear(() => a.remove());
  return { el: a, cloth, top: y - h };
}
export function trough(x, y) {
  const t = g();
  svgEl('path', { d: `M${x - 50},${y - 40} h100 l-8,40 h-84 z`, fill: '#8a6a4a', ...INK }, t);
  svgEl('path', { d: `M${x - 44},${y - 30} h88`, stroke: '#6a9ab8', 'stroke-width': 5 }, t);
  onClear(() => t.remove());
  return { x, y: y - 30 };
}
/** A torch that follows a figure's raised hand (k 0 at the hip, 1 at full height); a flame you can put out. */
export function torch(fig, { purple = false } = {}) {
  const t = g(G.over);
  const stick = svgEl('path', { d: 'M0,0 v-70', ...INK, 'stroke-width': 6 }, t);
  const flame = svgEl('path', { d: 'M0,-68 c-20,-10 -10,-36 0,-56 c10,20 20,46 0,56z', fill: '#f2a03a', stroke: purple ? '#7a4ab0' : '#c0392b', 'stroke-width': 3 }, t); // a purple edge: the head's
  const T = { el: t, k: 0, held: true, x: 0, y: 0, lit: true, hidden: false };
  const stop = each(() => {
    if (T.held) { T.x = fig.x + fig.facing * 34; T.y = fig.y - 110 - T.k * 120; } // from the shoulder to over his head
    t.setAttribute('transform', `translate(${T.x},${T.y})`);
    t.style.opacity = T.hidden ? 0 : 1;
    if (T.lit && !clocks.frozen) flame.setAttribute('transform', `scale(${1 + 0.08 * Math.sin(performance.now() / 90)},1)`);
  });
  T.out = () => { if (!T.lit) return; T.lit = false; cue('shh'); gsap.to(flame, { opacity: 0, duration: 0.3 }); };
  T.relight = () => { T.lit = true; gsap.set(flame, { opacity: 1 }); };
  T.stick = stick;
  onClear(() => { stop(); t.remove(); });
  return T;
}
/** Drop a held torch to y (into a trough: it hisses out). */
export function dropTorch(T, y, { wet = true } = {}) {
  T.held = false;
  return new Promise((r) => gsap.to(T, { y, duration: 0.5, ease: 'power2.in', onComplete: () => { if (wet) T.out(); r(); } }));
}
/** Three juggling balls over a figure's hands; they keep falling (the juggler's moment) until it is lifted. */
export function balls(fig) {
  const b = g(G.over);
  const dots = ['#e04a3a', '#f2c14e', '#3f6f8a'].map((c) => svgEl('circle', { r: 7, fill: c, ...INK, 'stroke-width': 1.5 }, b));
  const B = { el: b, falling: true, ph: 0 };
  const stop = each((dt) => {
    if (!clocks.frozen && B.falling) B.ph += dt * 3.2;
    const x0 = fig.x, y0 = fig.y - 150;
    dots.forEach((d, i) => { const a = B.ph + (i * Math.PI * 2) / 3; d.setAttribute('cx', x0 + Math.cos(a) * 26); d.setAttribute('cy', B.falling ? y0 - Math.abs(Math.sin(a)) * 60 : y0 - 20 - i * 16); });
  });
  onClear(() => { stop(); b.remove(); });
  return B;
}
/** A baby asleep in a sling hung from a branch. */
export function sling(x, y) {
  const s = g();
  svgEl('path', { d: `M${x - 30},${y - 150} q30,40 60,0`, fill: 'none', ...INK, 'stroke-width': 2 }, s);
  svgEl('path', { d: `M${x - 28},${y - 120} q28,34 56,0 q-28,10 -56,0z`, fill: '#e8d6a0', ...INK }, s);
  svgEl('circle', { cx: x - 8, cy: y - 116, r: 9, fill: '#c98d62', ...INK, 'stroke-width': 2 }, s);
  const z = svgEl('text', { x: x + 14, y: y - 140, class: 'fx-shh' }, s); z.textContent = 'z';
  gsap.to(z, { y: '-=14', opacity: 0, duration: 1.6, repeat: -1 });
  onClear(() => s.remove());
  return s;
}
/** Dust kicked along the street by the hot gust (cheap: dots, WE2A). */
export function dust(x0, x1, y) {
  const d = g(G.over), dots = Array.from({ length: 14 }, (_, i) => svgEl('circle', { cx: x0 + ((i * 97) % 100) / 100 * (x1 - x0), cy: y - ((i * 37) % 30), r: 2 + (i % 3), fill: '#c9a878', opacity: 0.6 }, d));
  const stop = each((dt) => { if (clocks.frozen) return; for (const c of dots) { let cx = +c.getAttribute('cx') + dt * 90; if (cx > x1) cx = x0; c.setAttribute('cx', cx); } });
  onClear(() => { stop(); d.remove(); });
  return d;
}
