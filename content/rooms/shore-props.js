// Chapter 9's drawn props: the southern shore, turned into the rules head's permits office. Placeholders in the
// game's ink style until the friends' art arrives (A1). Each draws around its foot at 0,0 unless it says otherwise.
import { G, gsap, svgEl, onClear } from '../../engine/game.js';
import { INK } from './ayodhya-props.js';
export { INK };
const g = (parent = G.under) => svgEl('g', {}, parent);
const at = (el, x, y) => (el.setAttribute('transform', `translate(${x},${y})`), el);
const keep = (el) => (onClear(() => el.remove()), el);
const PURPLE = '#7a4ab0';
const label = (parent, x, y, text, cls = 'ph-voice') => { const t = svgEl('text', { x, y, 'text-anchor': 'middle', class: cls }, parent); t.textContent = text; return t; };

/** A bridge stone sitting on the water at x, y (its waterline). purple: the rules head's ink weighs it down;
 *  stamp: a REJECTED stamp on it. sink() and float() move an inner group, so the outer one holds its place. */
export function stone(x, y, { purple = false, stamp = '' } = {}) {
  const outer = keep(at(g(G.over), x, y)), s = svgEl('g', {}, outer);
  svgEl('path', { d: 'M-36,6 q-6,-30 20,-34 h34 q22,6 18,34 z', fill: '#9a9488', ...INK, stroke: purple ? PURPLE : INK.stroke, 'stroke-width': purple ? 4 : INK['stroke-width'] }, s);
  svgEl('text', { x: 0, y: -6, 'text-anchor': 'middle', class: 'ph-voice', fill: '#c8742f' }, s).textContent = 'राम';
  const st = stamp ? label(s, 0, -36, stamp) : null;
  if (st) st.setAttribute('fill', PURPLE);
  const bob = gsap.to(s, { y: 3, duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' }); onClear(() => bob.kill());
  return { el: outer, s, stamp: st,
    sink: (d = 1.4) => { bob.pause(); return gsap.to(s, { y: 140, opacity: 0.25, duration: d, ease: 'power2.in' }); },
    float: (d = 0.8) => { gsap.killTweensOf(s); gsap.to(s, { y: 0, opacity: 1, duration: d, ease: 'back.out' }); },
    clean: () => { outer.querySelector('path').setAttribute('stroke', INK.stroke); if (st) gsap.to(st, { opacity: 0, duration: 0.4 }); } };
}
/** The rules head's permits counter: a desk with a stamp, a token machine and a sign. */
export function counter(x, y, sign = 'PERMITS') {
  const c = keep(at(g(G.over), x, y)), inner = svgEl('g', {}, c);
  svgEl('path', { d: 'M-70,0 v-70 h140 v70 z', fill: '#c8b08a', ...INK }, inner);
  svgEl('path', { d: 'M-80,-70 h160 v-10 h-160 z', fill: '#8a6a4a', ...INK, 'stroke-width': 2 }, inner);
  svgEl('rect', { x: -60, y: -140, width: 120, height: 34, fill: '#f4ecd8', ...INK, 'stroke-width': 2 }, inner);
  const t = label(inner, 0, -116, sign);
  svgEl('path', { d: 'M40,-80 v-16 h12 v16 M34,-96 h24', fill: '#7a4ab0', ...INK, 'stroke-width': 2 }, inner); // the stamp
  return { el: c, inner, sign: t };
}
/** A token machine: NOW SERVING. */
export function tokenMachine(x, y, n = '0001') {
  const m = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-22,0 v-110 h44 v110 z', fill: '#d8d0c4', ...INK }, m);
  svgEl('rect', { x: -16, y: -100, width: 32, height: 22, fill: '#1a2a1a' }, m);
  const t = svgEl('text', { x: 0, y: -84, 'text-anchor': 'middle', fill: '#8ae88a', 'font-size': 12, 'font-family': 'monospace' }, m); t.textContent = n;
  return m;
}
/** A sign hanging over the sea. */
export function seaSign(x, y, text) {
  const s = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-90,-40 v-40 M90,-40 v-40', ...INK, 'stroke-width': 2 }, s);
  svgEl('rect', { x: -110, y: -40, width: 220, height: 40, fill: '#f4ecd8', ...INK, 'stroke-width': 2 }, s);
  label(s, 0, -14, text);
  return s;
}
/** A raft of leaves riding the waves at x, y (floating). */
export function leaves(x, y) {
  const outer = keep(at(g(G.over), x, y)), l = svgEl('g', {}, outer);
  for (let i = 0; i < 5; i++) svgEl('path', { d: `M${-40 + i * 18},0 q8,-14 18,0 q-8,8 -18,0`, fill: '#6a9a3a', ...INK, 'stroke-width': 1.5 }, l);
  const bob = gsap.to(l, { y: -4, rotation: 3, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' }); onClear(() => bob.kill());
  return { el: outer, l, sink: () => { bob.kill(); gsap.to(l, { y: 90, opacity: 0.2, duration: 1.2, ease: 'power2.in' }); } };
}
/** A wave breaking on the beach at x, y (force). */
export function wave(x, y) {
  const w = keep(at(g(G.over), x, y));
  const crest = svgEl('path', { d: 'M-70,0 q20,-60 70,-50 q30,6 30,30 q-16,-14 -30,-4 q20,10 40,24 z', fill: '#6aa0c0', stroke: '#e8f4fa', 'stroke-width': 4 }, w);
  const tw = gsap.fromTo(crest, { x: 40, opacity: 0.4 }, { x: -20, opacity: 1, duration: 1.4, ease: 'sine.in', repeat: -1 }); onClear(() => tw.kill());
  return w;
}
/** A still lagoon behind a sand bar, from x0 to x1 at y (hush). */
export function lagoon(x0, x1, y) {
  const l = keep(g(G.under));
  svgEl('ellipse', { cx: (x0 + x1) / 2, cy: y, rx: (x1 - x0) / 2, ry: 14, fill: '#8ac0c8', opacity: 0.9 }, l);
  return l;
}
/** A squirrel rolling in the sand at x, y. */
export function squirrel(x, y) {
  const s = keep(at(g(G.over), x, y)), b = svgEl('g', {}, s);
  svgEl('ellipse', { cx: 0, cy: -10, rx: 14, ry: 9, fill: '#a87a4a', ...INK, 'stroke-width': 1.5 }, b);
  svgEl('path', { d: 'M-12,-12 q-18,-20 -4,-30', fill: 'none', stroke: '#a87a4a', 'stroke-width': 7, 'stroke-linecap': 'round' }, b);
  svgEl('path', { d: 'M-6,-17 h12 M-6,-13 h12', stroke: '#f4ecd8', 'stroke-width': 1.5 }, b);
  return { el: s, b };
}
export { PURPLE };
