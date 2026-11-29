// Chapter 5's drawn props: the forest kitchen at Panchavati, turned into the hungry head's cooking show.
// Placeholders in the game's ink style until the friends' art arrives (A1). Each draws around its foot at 0,0.
import { G, gsap, svgEl, onClear } from '../../engine/game.js';
import { INK } from './ayodhya-props.js';
export { INK };
const g = (parent = G.under) => svgEl('g', {}, parent);
const at = (el, x, y) => (el.setAttribute('transform', `translate(${x},${y})`), el);
const keep = (el) => (onClear(() => el.remove()), el);
const PURPLE = '#7a4ab0';

/** A clay pot on three stones. boil(on) froths it over; simmer() settles it to a gentle bubble; raw() stops it. */
export function pot(x, y, { purple = false } = {}) {
  const p = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-30,0 l8,-14 M30,0 l-8,-14 M0,0 v-12', ...INK, 'stroke-width': 5 }, p);
  svgEl('path', { d: 'M-34,-16 q-6,-40 20,-50 h28 q26,10 20,50 z', fill: '#a8622e', ...INK, stroke: purple ? PURPLE : INK.stroke }, p);
  const froth = svgEl('path', { d: 'M-24,-64 q8,-16 16,-4 q8,-16 16,-2 q8,-14 16,4', fill: '#f6ead0', ...INK, 'stroke-width': 2, opacity: 0 }, p);
  const steam = svgEl('path', { d: 'M-8,-74 q-10,-20 0,-40 M10,-74 q10,-20 0,-40', fill: 'none', stroke: '#e8eef2', 'stroke-width': 4, opacity: 0 }, p);
  const tw = [];
  const stopAll = () => { tw.forEach((t) => t.kill()); tw.length = 0; };
  return { el: p,
    boil() { stopAll(); gsap.set(froth, { opacity: 1 }); tw.push(gsap.to(froth, { y: -6, duration: 0.25, yoyo: true, repeat: -1 })); gsap.set(steam, { opacity: 0.9 }); },
    simmer() { stopAll(); gsap.to(froth, { opacity: 0, y: 0, duration: 0.4 }); gsap.set(steam, { opacity: 0.6 }); tw.push(gsap.to(steam, { y: -6, duration: 1, yoyo: true, repeat: -1 })); },
    raw() { stopAll(); gsap.set([froth, steam], { opacity: 0 }); },
  };
}
/** A shallow dish over embers. burn(k) chars it toward black (0..1); save() brings back its colour. */
export function dish(x, y) {
  const d = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-30,0 h60', stroke: '#e04a3a', 'stroke-width': 6, 'stroke-linecap': 'round' }, d);
  const food = svgEl('path', { d: 'M-34,-6 q34,18 68,0 q-34,-22 -68,0 z', fill: '#e8b23a', ...INK, 'stroke-width': 2 }, d);
  return { el: d, burn: (k) => food.setAttribute('fill', k > 0.66 ? '#2a1d17' : k > 0.33 ? '#8a4a1a' : '#e8b23a'), save: () => food.setAttribute('fill', '#e8b23a') };
}
/** A cold clay stove (a ring of stones). light() puts fire in it. */
export function stove(x, y) {
  const s = keep(at(g(), x, y));
  svgEl('path', { d: 'M-36,0 q36,-30 72,0 z', fill: '#8a7466', ...INK }, s);
  const fire = svgEl('path', { d: 'M-16,-6 q4,-30 16,-36 q12,10 16,36 z', fill: '#ffb03a', opacity: 0 }, s);
  return { el: s, light: () => gsap.to(fire, { opacity: 1, scaleY: 1.3, transformOrigin: '50% 100%', duration: 0.4, yoyo: true, repeat: 3 }).then(() => gsap.set(fire, { opacity: 1 })) };
}
/** The noon sun, low and kind, a sky thing. */
export function sun(x, y) {
  const s = keep(at(g(G.under), x, y));
  svgEl('circle', { r: 34, fill: '#ffd36a', stroke: '#e8742f', 'stroke-width': 3 }, s);
  return s;
}
/** A rain barrel (cool water). */
export function barrel(x, y) {
  const b = keep(at(g(), x, y));
  svgEl('path', { d: 'M-26,0 q-6,-40 0,-80 h52 q6,40 0,80 z', fill: '#6b4a33', ...INK }, b);
  svgEl('path', { d: 'M-28,-26 h56 M-28,-56 h56', ...INK, 'stroke-width': 2 }, b);
  svgEl('ellipse', { cx: 0, cy: -80, rx: 26, ry: 6, fill: '#6a9ab8', ...INK, 'stroke-width': 2 }, b);
  return b;
}
/** A woodpile (weight). */
export function woodpile(x, y) {
  const w = keep(at(g(), x, y));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) svgEl('circle', { cx: -26 + i * 26 + r * 13, cy: -12 - r * 22, r: 12, fill: '#a8783a', ...INK, 'stroke-width': 2 }, w);
  return w;
}
/** A thatch roof edge on fire. grow(k) makes it bigger; out() puts it out in a puff of steam. */
export function thatchFire(x, y) {
  const f = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-70,0 l70,-40 l70,40 z', fill: '#c8a050', ...INK }, f);
  const fl = svgEl('path', { d: 'M-20,-30 q6,-40 20,-50 q14,12 20,50 z', fill: '#ff7a2a', stroke: PURPLE, 'stroke-width': 3 }, f);
  return { el: f, grow: (k) => gsap.set(fl, { scale: 0.6 + k * 1.2, transformOrigin: '50% 100%' }), out: () => gsap.to(fl, { opacity: 0, scale: 0.2, duration: 0.5 }), reset: () => gsap.set(fl, { opacity: 1 }) };
}
/** A basket hanging on a hook from a branch; drop(x, y) lets it fall over a spot. */
export function hookBasket(x, y) {
  const b = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M0,-120 v80', ...INK, 'stroke-width': 2 }, b);
  const bk = svgEl('path', { d: 'M-24,-40 h48 l-6,40 h-36 z', fill: '#c8a050', ...INK }, b);
  return { el: b, bk, drop: (dy) => gsap.to(bk, { y: dy, rotation: 180, transformOrigin: '50% 50%', duration: 0.4, ease: 'power2.in' }) };
}
/** A small monkey thief (not Hanuman: a forest monkey), drawn. Moves with .x; sit() plonks him down. */
export function monkey(x, y) {
  const m = keep(at(g(G.over), x, y));
  const body = svgEl('g', {}, m);
  svgEl('path', { d: 'M12,-20 q30,0 26,-30', fill: 'none', ...INK, 'stroke-width': 3 }, body);
  svgEl('ellipse', { cx: 0, cy: -24, rx: 16, ry: 20, fill: '#8a6a4a', ...INK, 'stroke-width': 2 }, body);
  svgEl('circle', { cx: -4, cy: -52, r: 12, fill: '#8a6a4a', ...INK, 'stroke-width': 2 }, body);
  svgEl('ellipse', { cx: -8, cy: -50, rx: 6, ry: 5, fill: '#e8c8a0' }, body);
  const M = { el: m, x, y, set() { m.setAttribute('transform', `translate(${M.x},${M.y})`); }, sit: () => gsap.to(body, { scaleY: 0.75, transformOrigin: '50% 100%', duration: 0.3 }) };
  gsap.to(body, { y: -6, duration: 0.2, yoyo: true, repeat: -1 });
  return M;
}
/** A fruit basket on the ground. */
export function fruit(x, y) {
  const f = keep(at(g(G.over), x, y));
  svgEl('path', { d: 'M-26,0 h52 l6,-24 h-64 z', fill: '#c8a050', ...INK }, f);
  ['#e04a3a', '#f2c14e', '#4a8a5a'].forEach((c, i) => svgEl('circle', { cx: -14 + i * 14, cy: -30, r: 8, fill: c, ...INK, 'stroke-width': 1.5 }, f));
  return f;
}
/** A sleeping dog, curled up (stillness). */
export function dog(x, y) {
  const d = keep(at(g(), x, y));
  svgEl('path', { d: 'M-34,0 q0,-34 34,-34 q34,0 34,34 z', fill: '#c8a878', ...INK }, d);
  svgEl('path', { d: 'M18,-24 l10,-12 l4,14', fill: '#c8a878', ...INK, 'stroke-width': 2 }, d);
  return d;
}
/** A big stew pot tipped on its edge, about to spill. right() stands it back up; hold() freezes it at its angle. */
export function tippingPot(x, y) {
  const p = keep(at(g(G.over), x, y));
  const body = svgEl('g', {}, p);
  svgEl('path', { d: 'M-36,0 q-8,-50 24,-60 h24 q32,10 24,60 z', fill: '#8a5a3a', ...INK, stroke: PURPLE }, body);
  svgEl('path', { d: 'M-14,-60 q14,-10 28,0', fill: '#c8742f', ...INK, 'stroke-width': 2 }, body);
  const P = { el: p, body, tip: (k) => gsap.set(body, { rotation: 8 + k * 50, svgOrigin: '36 0' }), right: () => gsap.to(body, { rotation: 0, svgOrigin: '36 0', duration: 0.8, ease: 'back.out' }) };
  return P;
}
/** The golden deer (Maricha in disguise): a drawn placeholder, gold with purple at its edges while the head holds it. */
export function goldenDeer(x, y) {
  const d = keep(at(g(G.over), x, y));
  const b = svgEl('g', {}, d);
  svgEl('path', { d: 'M-40,-60 q40,-14 70,0 l10,-30 l6,4 l-4,30 q6,10 -4,14 l-6,48 h-6 l-2,-40 h-44 l-4,40 h-6 l-4,-48 q-10,-6 -6,-18 z', fill: '#e8b23a', ...INK, 'stroke-width': 2.5 }, b);
  svgEl('path', { d: 'M38,-92 l-6,-18 m6,18 l10,-16', ...INK, 'stroke-width': 2 }, b);
  for (let i = 0; i < 5; i++) svgEl('circle', { cx: -28 + i * 12, cy: -52 + (i % 2) * 6, r: 3, fill: '#fff3c0' }, b);
  return { el: d, body: b, leap: () => gsap.to(d, { x: '-=600', y: '-=60', duration: 1.2, ease: 'power1.in' }) };
}
