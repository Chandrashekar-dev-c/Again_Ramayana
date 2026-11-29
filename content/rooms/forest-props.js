// Chapter 2B's drawn props, shared by the rooms and shots: placeholders in the game's ink style until the friends'
// art arrives (A1). Each draws around its foot at 0,0 unless it says otherwise.
import { G, gsap, svgEl, onClear } from '../../engine/game.js';
import { INK } from './ayodhya-props.js';
export { INK };
const g = (parent = G.under, attrs = {}) => svgEl('g', attrs, parent);
const at = (el, x, y) => (el.setAttribute('transform', `translate(${x},${y})`), el);

/** An owl on a branch at (x, y): two big eyes that blink. */
export function owl(x, y) {
  const o = at(g(), x, y);
  svgEl('path', { d: 'M-60,6 q60,-10 120,0', fill: 'none', ...INK, 'stroke-width': 6 }, o); // the branch
  svgEl('path', { d: 'M-18,4 q-6,-40 18,-46 q24,6 18,46 z', fill: '#8a6a4a', ...INK }, o);
  svgEl('path', { d: 'M-14,-40 l-4,-10 l10,6 M14,-40 l4,-10 l-10,6', fill: '#8a6a4a', ...INK, 'stroke-width': 2 }, o);
  const eyes = g(o);
  for (const ex of [-7, 7]) { svgEl('circle', { cx: ex, cy: -30, r: 7, fill: '#f2e6a0', ...INK, 'stroke-width': 2 }, eyes); svgEl('circle', { cx: ex, cy: -30, r: 2.5, fill: '#2a1d17' }, eyes); }
  gsap.to(eyes, { scaleY: 0.1, transformOrigin: '0px -30px', duration: 0.08, yoyo: true, repeat: -1, repeatDelay: 2.6 });
  onClear(() => o.remove());
  return o;
}
/** A round stone on the path. */
export function stone(x, y) {
  const s = at(g(), x, y);
  svgEl('path', { d: 'M-26,0 q-4,-26 22,-30 q28,0 30,30 z', fill: '#8a8a80', ...INK }, s);
  onClear(() => s.remove());
  return s;
}
/** A long band of night mist along the ground between x0 and x1. */
export function mist(x0, x1, y) {
  const m = g(G.over, { class: 'ph-mist' });
  for (let i = 0; i < 5; i++) svgEl('ellipse', { cx: x0 + ((i + 0.5) / 5) * (x1 - x0), cy: y - 20 - (i % 2) * 14, rx: (x1 - x0) / 4, ry: 22, fill: '#dfe8e4', opacity: 0.35 }, m);
  gsap.to(m, { x: 24, duration: 4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  onClear(() => m.remove());
  return m;
}
/** A voice with no body: a speech scrawl that hangs in the air, in purple ink. */
export function voice(x, y, text) {
  const v = at(g(G.over), x, y);
  const t = svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', class: 'ph-voice' }, v); t.textContent = text;
  gsap.to(v, { opacity: 0.55, duration: 0.8, yoyo: true, repeat: -1 });
  onClear(() => v.remove());
  return { el: v, text: t };
}
/** A frog on a lily pad. */
export function frog(x, y) {
  const f = at(g(), x, y);
  svgEl('ellipse', { cx: 0, cy: 0, rx: 26, ry: 6, fill: '#4a8a5a', ...INK, 'stroke-width': 2 }, f);
  svgEl('path', { d: 'M-12,-2 q-2,-16 12,-16 q14,0 12,16 z', fill: '#7ab85a', ...INK, 'stroke-width': 2 }, f);
  for (const ex of [-6, 6]) svgEl('circle', { cx: ex, cy: -18, r: 3.5, fill: '#f2e6a0', ...INK, 'stroke-width': 1.5 }, f);
  onClear(() => f.remove());
  return f;
}
/** A cardboard monster on a stick: a flat painted head with a big mouth, to be held by a figure. */
export function cardboardMonster() {
  const c = g(G.over);
  svgEl('path', { d: 'M0,0 v-150', ...INK, 'stroke-width': 5 }, c);
  const head = g(c);
  svgEl('path', { d: 'M-60,-150 q-10,-80 60,-90 q70,10 60,90 q-60,24 -120,0z', fill: '#6a4a8a', ...INK }, head);
  svgEl('path', { d: 'M-40,-200 l-12,-30 l22,16 M40,-200 l12,-30 l-22,16', fill: '#6a4a8a', ...INK, 'stroke-width': 2 }, head);
  for (const ex of [-22, 22]) svgEl('circle', { cx: ex, cy: -196, r: 9, fill: '#f2e6a0', ...INK, 'stroke-width': 2 }, head);
  const mouth = svgEl('path', { d: 'M-34,-168 q34,30 68,0 q-34,8 -68,0z', fill: '#2a1d17', ...INK, 'stroke-width': 2 }, head);
  const M = { el: c, head, mouth, held: null, x: 0, y: 0, tip: 0 };
  M.open = (k) => mouth.setAttribute('d', `M-34,-168 q34,${8 + 40 * k} 68,0 q-34,8 -68,0z`);
  onClear(() => c.remove());
  return M;
}
/** The ferry on its rope: a flat boat on the water at x, tied back to a post on the bank. */
export function ferry(x, y, postX) {
  const f = at(g(), x, y);
  svgEl('path', { d: 'M-70,-6 h140 l-14,18 h-112 z', fill: '#8a5a2a', ...INK }, f);
  const rope = svgEl('path', { d: `M-70,-6 L${postX - x},-30`, fill: 'none', ...INK, 'stroke-width': 2 }, f);
  svgEl('path', { d: `M${postX - x},0 v-40`, ...INK, 'stroke-width': 6 }, f);
  onClear(() => f.remove());
  return { el: f, rope };
}
/** A temple bell hung from a branch over a ledge; returns its group (pivot at the hook). */
export function bell(x, y) {
  const b = at(g(), x, y);
  svgEl('path', { d: 'M-50,0 q50,-12 100,0', fill: 'none', ...INK, 'stroke-width': 6 }, b);
  const hang = g(b);
  svgEl('path', { d: 'M0,0 v14', ...INK, 'stroke-width': 2 }, hang);
  svgEl('path', { d: 'M-14,44 q0,-30 14,-30 q14,0 14,30 z', fill: '#c8a03a', ...INK }, hang);
  svgEl('circle', { cx: 0, cy: 48, r: 4, fill: '#8a6a2a', ...INK, 'stroke-width': 1.5 }, hang);
  gsap.to(hang, { rotation: 4, svgOrigin: '0 0', duration: 1.3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  onClear(() => b.remove());
  return { el: b, hang };
}
/** A leaf drifting down, forever (its moment is falling, until it is lifted). */
export function leafFalling(x, y0, y1) {
  const l = g(G.over);
  svgEl('path', { d: 'M0,-8 q10,8 0,16 q-10,-8 0,-16z', fill: '#c8a03a', ...INK, 'stroke-width': 1.5 }, l);
  const L = { el: l, x, y: y0, falling: true };
  const tl = gsap.timeline({ repeat: -1 });
  tl.fromTo(L, { y: y0 }, { y: y1, duration: 4, ease: 'none', onUpdate: () => l.setAttribute('transform', `translate(${L.x + Math.sin(L.y / 30) * 16},${L.y}) rotate(${Math.sin(L.y / 20) * 30})`) });
  L.tl = tl;
  onClear(() => { tl.kill(); l.remove(); });
  return L;
}
/** A word in the air: a sound made visible, rising and fading. */
export function soundWord(x, y, text, cls = 'ph-sound') {
  const t = svgEl('text', { x, y, 'text-anchor': 'middle', class: cls }, G.over); t.textContent = text;
  gsap.fromTo(t, { opacity: 1 }, { y: '-=40', opacity: 0, duration: 1.4, ease: 'sine.out', onComplete: () => t.remove() });
  return t;
}
