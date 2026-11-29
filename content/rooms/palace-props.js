// Chapter 4's drawn props: the palace on coronation eve, turned into a daily soap. Placeholders in the game's ink
// style until the friends' art arrives (A1). Each draws around its foot at 0,0 unless it says otherwise.
import { G, gsap, svgEl, onClear } from '../../engine/game.js';
import { INK } from './ayodhya-props.js';
export { INK };
const g = (parent = G.under) => svgEl('g', {}, parent);
const at = (el, x, y) => (el.setAttribute('transform', `translate(${x},${y})`), el);
const keep = (el) => (onClear(() => el.remove()), el);
const PURPLE = '#7a4ab0';

/** A tall palace door in its frame, hinged on the left. open(over) swings it wide; slam() bangs it shut; stop(k) holds it part-way. */
export function door(x, y, { w = 90, h = 220, fill = '#6b3a22', label } = {}) {
  const d = keep(at(g(), x, y));
  svgEl('rect', { x: -w / 2 - 10, y: -h - 10, width: w + 20, height: h + 10, fill: '#2a1810', ...INK }, d);
  const leaf = svgEl('g', {}, d);
  svgEl('rect', { x: -w / 2, y: -h, width: w, height: h, fill, ...INK }, leaf);
  svgEl('path', { d: `M${-w / 2 + 12},${-h + 14} h${w - 24} v${h * 0.4} h${-(w - 24)}z M${-w / 2 + 12},${-h * 0.5} h${w - 24} v${h * 0.4} h${-(w - 24)}z`, fill: 'none', ...INK, 'stroke-width': 2 }, leaf);
  svgEl('circle', { cx: w / 2 - 14, cy: -h * 0.5, r: 5, fill: '#e8b23a', ...INK, 'stroke-width': 1.5 }, leaf);
  if (label) { const t = svgEl('text', { x: 0, y: -h - 18, 'text-anchor': 'middle', class: 'ph-voice' }, d); t.textContent = label; }
  const hinge = `${-w / 2} 0`;
  const to = (s, duration, ease) => gsap.to(leaf, { scaleX: s, svgOrigin: hinge, duration, ease });
  return { el: d, leaf, open: (over = 0.8) => to(0.12, over, 'sine.out'), slam: () => to(1, 0.1, 'power4.in'), stop: (k = 0.55) => { gsap.killTweensOf(leaf); gsap.set(leaf, { scaleX: k, svgOrigin: hinge }); }, ajar: (k) => gsap.set(leaf, { scaleX: k, svgOrigin: hinge }) };
}
/** A purple storm cloud under the ceiling, with a bolt. flash() lights it; roll(up) sends it back up, out of sight. */
export function thunderCloud(x, y) {
  const c = keep(at(g(G.over), x, y));
  const puff = svgEl('path', { d: 'M-90,0 q-30,-40 10,-50 q10,-40 60,-30 q30,-36 70,-6 q50,-10 50,40 q20,30 -20,46 z', fill: '#4a3a62', stroke: PURPLE, 'stroke-width': 4 }, c);
  const bolt = svgEl('path', { d: 'M10,40 l-24,50 h22 l-18,52', fill: 'none', stroke: '#c9a8ee', 'stroke-width': 5, opacity: 0 }, c);
  return { el: c, puff, bolt,
    flash: () => gsap.fromTo(bolt, { opacity: 1 }, { opacity: 0, duration: 0.5, ease: 'power2.in' }),
    roll: () => gsap.to(c, { y: -260, scaleX: 0.3, opacity: 0, duration: 1.6, ease: 'power2.in', transformOrigin: 'center' }) };
}
/** A heavy stage curtain on a rail, from x0 to x1, hanging down to y; rail at top. drop(k) lets it down by k (0..1). */
export function hangingCurtain(x0, x1, top, y) {
  const c = keep(g(G.over));
  svgEl('path', { d: `M${x0 - 10},${top} H${x1 + 10}`, ...INK, 'stroke-width': 6 }, c);
  const cloth = svgEl('rect', { x: x0, y: top, width: x1 - x0, height: 0, fill: '#7a1f22', stroke: PURPLE, 'stroke-width': 4 }, c);
  const folds = svgEl('path', { d: '', fill: 'none', stroke: '#4a1014', 'stroke-width': 3 }, c);
  const H = y - top;
  const set = (k) => { const h = H * k; cloth.setAttribute('height', h); folds.setAttribute('d', [0.25, 0.5, 0.75].map((f) => `M${x0 + f * (x1 - x0)},${top} v${h}`).join(' ')); };
  set(0);
  return { el: c, cloth, set, rise: (over = 1.2) => { const o = { k: 1 }; return gsap.to(o, { k: 0, duration: over, ease: 'sine.inOut', onUpdate: () => set(o.k) }); } };
}
/** A tall pair of window shutters (closed); open() swings them wide, and moonlight falls across the floor. */
export function shutters(x, y, { w = 120, h = 160 } = {}) {
  const s = keep(at(g(), x, y));
  svgEl('rect', { x: -w / 2, y: -h, width: w, height: h, fill: '#1b2a44', ...INK }, s);
  const L = svgEl('rect', { x: -w / 2, y: -h, width: w / 2, height: h, fill: '#6b3a22', ...INK }, s);
  const R = svgEl('rect', { x: 0, y: -h, width: w / 2, height: h, fill: '#6b3a22', ...INK }, s);
  return { el: s, open: (over = 0.8) => { gsap.to(L, { scaleX: 0.15, svgOrigin: `${x - w / 2} 0`, duration: over }); gsap.to(R, { scaleX: 0.15, svgOrigin: `${x + w / 2} 0`, duration: over }); } };
}
/** Moonlight across the floor from a point, as a pale wedge (fades in). */
export function moonlight(x, y, floorY, spread = 260) {
  const m = keep(svgEl('path', { d: `M${x - 50},${y} L${x + 50},${y} L${x + 90 + spread},${floorY} L${x - 10 + spread * 0.2},${floorY}z`, fill: '#dce6ff', opacity: 0 }, G.under));
  gsap.to(m, { opacity: 0.35, duration: 1.4 });
  return m;
}
/** An arch over the courtyard door, and a marigold garland fallen at its foot. climb() puts it back on the arch. */
export function archGarland(x, y, { h = 240 } = {}) {
  const a = keep(at(g(), x, y));
  svgEl('path', { d: `M-80,0 v-${h - 60} q80,-90 160,0 v${h - 60}`, fill: 'none', ...INK, 'stroke-width': 8 }, a);
  const gar = svgEl('path', { d: 'M-70,-8 q70,20 140,0', fill: 'none', stroke: '#e8742f', 'stroke-width': 10, 'stroke-dasharray': '4 4', 'stroke-linecap': 'round' }, a);
  return { el: a, gar, climb: (over = 1.4) => gsap.to(gar, { attr: { d: `M-70,-${h - 50} q70,30 140,0` }, duration: over, ease: 'sine.out' }) };
}
/** A purple twist on a scroll, unrolling down from the ceiling. down(k) sets how far it has come (0..1). */
export function twistScroll(x, top, floorY, text) {
  const s = keep(at(g(G.over), x, top));
  const H = floorY - top - 60;
  const paper = svgEl('g', {}, s);
  svgEl('rect', { x: -70, y: -30, width: 140, height: 60, rx: 6, fill: '#e2d6f2', stroke: PURPLE, 'stroke-width': 4 }, paper);
  const t = svgEl('text', { x: 0, y: 6, 'text-anchor': 'middle', class: 'ph-voice' }, paper); t.textContent = text;
  return { el: s, paper, down: (k) => gsap.set(paper, { y: H * k }), up: (over = 1.2) => gsap.to(paper, { y: -200, opacity: 0, duration: over, ease: 'power2.in' }) };
}
