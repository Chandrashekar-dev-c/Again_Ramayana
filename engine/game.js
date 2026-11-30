// The game's shared state and the run token that lets a skip or a jump stop a running shot cleanly.
//   G.run       bumps whenever the Director leaves a shot early; any wait from an older run throws Abort
//   G.world     the painted World (one per page), G.stage its Bhava stage, G.front Narada's own stage
//   G.W, G.H    stage units (640 high), G.GY the ground line, G.SC the cast scale
import * as Bhava from 'bhava-js';
import { wait as clockWait, onFrame, clocks, TEST } from './clocks.js';
import { on as onInput } from './input.js';

// Our gsap: Bhava's own copy, except that every endless tween (repeat: -1) a scene starts is remembered, so
// clearScene() can kill it. Without that a stumbling king or a flickering fire keeps ticking after its scene is gone.
// Bhava's internal tweens use Bhava.gsap directly and are never touched.
const loops = new Set();
const keep = (t, v) => { if (v && v.repeat === -1) loops.add(t); return t; };
const own = {
  to: (t, v) => keep(Bhava.gsap.to(t, v), v),
  from: (t, v) => keep(Bhava.gsap.from(t, v), v),
  fromTo: (t, a, b) => keep(Bhava.gsap.fromTo(t, a, b), b),
  timeline: (v) => keep(Bhava.gsap.timeline(v), v),
};
const bound = new Map();
export const gsap = new Proxy(Bhava.gsap, {
  get(o, k) {
    if (k in own) return own[k];
    const x = o[k];
    if (typeof x !== 'function') return x;
    if (!bound.has(k)) bound.set(k, x.bind(o));
    return bound.get(k);
  },
});
/** Kill every endless tween the scene started (clearScene calls this). */
export function killLoops() { for (const t of loops) t.kill(); loops.clear(); }
export const G = { run: 0, cleanups: [], skipping: false };
export class Abort extends Error { constructor() { super('abort'); this.abort = true; } }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/** Throw Abort if the shot this code belongs to is no longer the current one. */
export function guard(id) { if (id !== G.run) throw new Abort(); }
/** Await a promise, then make sure the shot is still current. */
export async function A_(p) { const id = G.run; const r = await p; guard(id); return r; }
/** Wait s seconds of the story clock (or another), then check the shot is still current. */
export async function wait(s, clock = 'story') { const id = G.run; await clockWait(s, clock); guard(id); }
/** Wait for a tap after at least min seconds; resolves early on a tap, or after max seconds. */
export function tapOrWait(max = 1e6, min = 0.3) {
  if (TEST) max = Math.min(max, 0.8); // test runs play themselves
  const id = G.run, t0 = clocks.wall;
  return new Promise((res, rej) => {
    const offTap = onInput('tap', () => { if (clocks.wall - t0 >= min) done(); });
    const offT = onFrame(() => { if (id !== G.run) done(); else if (clocks.wall - t0 >= max) done(); });
    function done() { offTap(); offT(); id === G.run ? res() : rej(new Abort()); }
  });
}
export const tap = () => tapOrWait(1e6, 0.15);
/** Run f(dt) every frame until the shot ends or the returned stop() is called. */
export function each(f) {
  const id = G.run;
  const off = onFrame((dt) => { if (id !== G.run) { off(); return; } f(dt); });
  G.cleanups.push(off);
  return off;
}
/** Register something to undo when the scene is cleared. */
export const onClear = (f) => { G.cleanups.push(f); return f; };
/** A gsap tween as a promise that respects the run token. */
export const tween = (target, vars) => A_(new Promise((r) => gsap.to(target, { ...vars, onComplete: r })));

export function svgEl(tag, attrs = {}, parent) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
export function svgHTML(markup, parent) { const g = svgEl('g', {}, parent); g.innerHTML = markup; return g; }
export function div(cls, parent, html = '') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; if (parent) parent.appendChild(d); return d; }
