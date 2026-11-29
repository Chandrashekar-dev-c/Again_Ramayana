// Chapter 8's drawn props: Lanka's golden rooftops at night, turned into the speed head's endless runner.
// Placeholders in the game's ink style until the friends' art arrives (A1). Each draws around its foot at 0,0.
import { G, gsap, svgEl, onClear } from '../../engine/game.js';
import { INK } from './ayodhya-props.js';
export { INK };
const g = (parent = G.under) => svgEl('g', {}, parent);
const at = (el, x, y) => (el.setAttribute('transform', `translate(${x},${y})`), el);
const keep = (el) => (onClear(() => el.remove()), el);
const PURPLE = '#7a4ab0';

/** A cat sitting on a wall (smallness). */
export function cat(x, y) {
  const c = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-40,0 h80 v-30 h-80 z', fill: '#c8a060', ...INK }, c);
  svgEl('path', { d: 'M-10,-30 q-4,-26 10,-30 l-4,-10 l8,6 l8,-6 l-2,10 q12,8 6,30 z M10,-34 q20,0 16,24', fill: '#3a3030', ...INK, 'stroke-width': 2 }, c);
  return c;
}
/** A palace gate (an arch with bars). open: nothing; the guards stand at its sides. */
export function gate(x, y) {
  const d = keep(at(g(), x, y));
  svgEl('path', { d: 'M-70,0 v-200 q70,-60 140,0 v200', fill: 'none', ...INK, 'stroke-width': 8 }, d);
  for (let i = -2; i <= 2; i++) svgEl('path', { d: `M${i * 24},0 v-${190 - Math.abs(i) * 6}`, ...INK, 'stroke-width': 3 }, d);
  svgEl('rect', { x: -70, y: -40, width: 140, height: 40, fill: 'rgba(20,10,30,.6)' }, d); // the gap under the bars a cat could walk through
  return d;
}
/** A loose roof tile on an eave at x, y (falling or force). drop(y1) lets it go. */
export function tile(x, y) {
  const t = keep(svgEl('path', { d: `M${x - 18},${y} h36 l-6,-12 h-24 z`, fill: '#c8742f', ...INK, 'stroke-width': 2 }, G.over));
  gsap.to(t, { rotation: 4, transformOrigin: '50% 100%', duration: 0.3, yoyo: true, repeat: -1 });
  return t;
}
/** A clay pot on a ledge. smash() breaks it. */
export function ledgePot(x, y) {
  const p = keep(at(g(G.over), x, y));
  const body = svgEl('path', { d: 'M-18,0 q-8,-30 10,-36 h16 q18,6 10,36 z', fill: '#a8622e', ...INK }, p);
  return { el: p, smash: () => gsap.to(body, { scaleY: 0.2, scaleX: 1.6, opacity: 0.4, transformOrigin: '50% 100%', duration: 0.15 }) };
}
/** A chimney stack (where the sea wind's howl can go). */
export function chimney(x, y) {
  const c = keep(at(g(), x, y));
  svgEl('path', { d: 'M-22,0 v-110 h44 v110', fill: '#8a5a3a', ...INK }, c);
  const smoke = svgEl('path', { d: 'M0,-114 q-14,-30 0,-60', fill: 'none', stroke: '#c8c0d0', 'stroke-width': 6, opacity: 0.6 }, c);
  return { el: c, smoke };
}
/** A painted gap between two roofs at x (a dark alley seen from above), w wide. */
export function roofGap(x, y, w) {
  return keep(svgEl('rect', { x: x - w / 2, y: y - 4, width: w, height: G.H - y + 8, fill: '#140c1c' }, G.over));
}
/** Steam rising from a kitchen vent at x, y (floating). */
export function steam(x, y) {
  const s = keep(svgEl('path', { d: `M${x},${y} q-20,-40 0,-80 q20,-40 0,-80`, fill: 'none', stroke: '#eef0f4', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.7 }, G.over));
  gsap.to(s, { x: 8, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  return s;
}
/** A rope bridge over a gap, from x0 to x1 at y, rigged with purple to drop. drop() lets it fall; still() calms it. */
export function ropeBridge(x0, x1, y) {
  const b = keep(g(G.over));
  const deck = svgEl('path', { d: `M${x0},${y} Q${(x0 + x1) / 2},${y + 30} ${x1},${y}`, fill: 'none', stroke: '#a8783a', 'stroke-width': 10 }, b);
  svgEl('path', { d: `M${x0},${y - 50} Q${(x0 + x1) / 2},${y - 20} ${x1},${y - 50}`, fill: 'none', stroke: PURPLE, 'stroke-width': 3 }, b);
  const sway = gsap.to(deck, { attr: { d: `M${x0},${y} Q${(x0 + x1) / 2},${y + 44} ${x1},${y}` }, duration: 0.5, yoyo: true, repeat: -1 });
  onClear(() => sway.kill());
  return { el: b, drop: () => { sway.kill(); gsap.to(deck, { attr: { d: `M${x0},${y} Q${x0},${y + 200} ${x0 + 10},${y + 260}` }, duration: 0.5, ease: 'power2.in' }); }, still: () => sway.pause() };
}
/** A guard's spear, held at x, y; drop() lets it fall to the roof at y1. */
export function spear(x, y, y1) {
  const s = keep(svgEl('path', { d: `M${x},${y} v-180 m-6,0 l6,-16 l6,16`, fill: '#c8c0b0', ...INK, 'stroke-width': 3 }, G.over));
  return { el: s, drop: () => gsap.to(s, { y: y1 - y + 10, rotation: 80, transformOrigin: `${x}px ${y}px`, duration: 0.5, ease: 'power2.in' }) };
}
/** An ember to collect in the runner (purely cosmetic in the rooms). */
export function ember(x, y) {
  const e = keep(svgEl('circle', { cx: x, cy: y, r: 6, fill: '#ffb03a', stroke: '#e8742f', 'stroke-width': 2 }, G.over));
  gsap.to(e, { attr: { r: 8 }, duration: 0.4, yoyo: true, repeat: -1 });
  return e;
}
