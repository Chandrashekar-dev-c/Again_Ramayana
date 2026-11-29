// Chapter 7's drawn props: Kishkindha's rocks, turned into the fighter head's arena. Placeholders in the game's ink
// style until the friends' art arrives (A1). Each draws around its foot at 0,0 unless it says otherwise.
import { G, gsap, svgEl, onClear } from '../../engine/game.js';
import { INK } from './ayodhya-props.js';
export { INK };
const g = (parent = G.under) => svgEl('g', {}, parent);
const at = (el, x, y) => (el.setAttribute('transform', `translate(${x},${y})`), el);
const keep = (el) => (onClear(() => el.remove()), el);
const PURPLE = '#7a4ab0';

/** A coconut that keeps dropping from a palm at x, from y0 to the ground y1 (falling, so it carries force). */
export function coconut(x, y0, y1) {
  const c = keep(svgEl('circle', { cx: x, cy: y0, r: 12, fill: '#6b4a33', ...INK, 'stroke-width': 2 }, G.over));
  const tw = gsap.fromTo(c, { attr: { cy: y0 } }, { attr: { cy: y1 - 12 }, duration: 0.9, ease: 'power2.in', repeat: -1, repeatDelay: 0.8 });
  onClear(() => tw.kill());
  return { el: c, tw };
}
/** A big round boulder (rolling, with the fighter head's purple push in it). */
export function rollingBoulder(x, y) {
  const b = keep(at(g(G.over), x, y));
  const r = svgEl('g', {}, b);
  svgEl('circle', { cx: 0, cy: -46, r: 46, fill: '#8a7466', ...INK, stroke: PURPLE, 'stroke-width': 4 }, r);
  svgEl('path', { d: 'M-20,-70 q10,10 4,24 M14,-30 q10,-6 18,4', fill: 'none', ...INK, 'stroke-width': 2 }, r);
  return { el: b, r, set(x2, y2, rot) { b.setAttribute('transform', `translate(${x2},${y2})`); r.setAttribute('transform', `rotate(${rot} 0 -46)`); } };
}
/** An empty wooden cart. */
export function cart(x, y) {
  const c = keep(at(g(), x, y));
  svgEl('path', { d: 'M-50,-24 h100 v-30 h-100 z', fill: '#a8783a', ...INK }, c);
  svgEl('circle', { cx: -30, cy: -14, r: 14, fill: '#6b4a33', ...INK }, c); svgEl('circle', { cx: 30, cy: -14, r: 14, fill: '#6b4a33', ...INK }, c);
  return c;
}
/** A fallen log (stillness). */
export function log(x, y) {
  const l = keep(at(g(), x, y));
  svgEl('rect', { x: -60, y: -26, width: 120, height: 26, rx: 13, fill: '#7a5a3a', ...INK }, l);
  svgEl('ellipse', { cx: 54, cy: -13, rx: 8, ry: 12, fill: '#c8a878', ...INK, 'stroke-width': 2 }, l);
  return l;
}
/** A stone door in a rock face. burst() flings it open. */
export function stoneDoor(x, y) {
  const d = keep(at(g(), x, y));
  svgEl('path', { d: 'M-80,0 v-220 h160 v220', fill: '#6f665a', ...INK }, d);
  const slab = svgEl('rect', { x: -56, y: -190, width: 112, height: 190, fill: '#8a8070', ...INK }, d);
  return { el: d, burst: () => gsap.to(slab, { x: 140, rotation: 20, opacity: 0.2, transformOrigin: '100% 100%', duration: 0.5, ease: 'power3.out' }) };
}
/** A waterfall down the rock at x, from the top y0 to y1 (force). */
export function waterfall(x, y0, y1) {
  const w = keep(g(G.under));
  const sheet = svgEl('rect', { x: x - 26, y: y0, width: 52, height: y1 - y0, fill: '#9ac8e0', opacity: 0.8 }, w);
  svgEl('path', { d: `M${x - 30},${y1} q30,-20 60,0`, fill: '#e8f4fa', opacity: 0.9 }, w);
  gsap.to(sheet, { opacity: 0.6, duration: 0.3, yoyo: true, repeat: -1 });
  return w;
}
/** A seesaw log over a stone. tip(dir) slams it the other way. */
export function seesaw(x, y) {
  const s = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-16,0 l16,-26 l16,26 z', fill: '#8a7466', ...INK }, s);
  const plank = svgEl('rect', { x: -90, y: -36, width: 180, height: 12, fill: '#a8783a', ...INK, transform: 'rotate(-12 0 -30)' }, s);
  return { el: s, tip: () => gsap.fromTo(plank, { attr: { transform: 'rotate(14 0 -30)' } }, { attr: { transform: 'rotate(-14 0 -30)' }, duration: 0.15 }) };
}
/** A low monsoon cloud hanging at the cliff's foot (floating). */
export function lowCloud(x, y) {
  const c = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-80,0 q-20,-30 10,-38 q10,-30 50,-20 q30,-26 60,0 q40,-4 40,30 q16,24 -20,28 z', fill: '#d8dce4', ...INK, 'stroke-width': 2, opacity: 0.92 }, c);
  return c;
}
/** A purple special move: a crackling ball of the fighter head's force, hanging mid-strike between the brothers. */
export function specialMove(x, y, label) {
  const outer = keep(at(g(G.over), x, y)), m = svgEl('g', {}, outer); // m moves and scales; outer holds the place
  const ball = svgEl('circle', { r: 34, fill: '#b48ae8', stroke: PURPLE, 'stroke-width': 5 }, m);
  gsap.to(ball, { attr: { r: 40 }, duration: 0.2, yoyo: true, repeat: -1 });
  if (label) { const t = svgEl('text', { x: 0, y: -50, 'text-anchor': 'middle', class: 'ph-voice' }, m); t.textContent = label; }
  return { el: m, fling: (tx, ty) => gsap.to(m, { x: tx, y: ty, scale: 0.2, svgOrigin: '0 0', duration: 0.7, ease: 'power2.in' }) };
}
/** A distant rockslide on the hills at x: a few stones tumbling, a puff of dust. */
export function rockslide(x, y) {
  const r = keep(g(G.under));
  for (let i = 0; i < 6; i++) { const s = svgEl('circle', { cx: x + i * 10 - 30, cy: y, r: 5 + (i % 3) * 2, fill: '#8a7466', ...INK, 'stroke-width': 1 }, r); gsap.to(s, { attr: { cy: y + 90 + i * 6, cx: x + i * 16 - 10 }, duration: 0.9 + i * 0.1, ease: 'power2.in' }); }
  const dust = svgEl('ellipse', { cx: x, cy: y + 90, rx: 10, ry: 6, fill: '#c8b8a0', opacity: 0.8 }, r);
  gsap.to(dust, { attr: { rx: 90, ry: 30 }, opacity: 0, duration: 1.6 });
  return r;
}
