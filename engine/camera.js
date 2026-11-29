// The film camera (V3): frames each shot as the storyboard draws it. Zoom is a CSS scale on the camera wrapper,
// so past about 1.3x the painted world softens (architecture plan) while figures stay sharp. Cheap first: cuts come
// from Bhava (scene.setPlace) and the Director; no over-the-shoulder rigs or special transitions yet (M7).
// It moves one wrapper (#cam: the painted world and the front stage) with a CSS transform, so a close-up is a
// real close-up of the same scene. The HUD, cinema bars and title stay put.
//
//   shot(narada, { size: 0.7, at: [0.66, 0.4] })          cut: Narada fills 70% of the screen height, his head at 66% / 40%
//   shot(narada, { size: 0.7, at: [...], over: 3 })       push or pull over 3 seconds
//   shot(ravana, { size: 0.3, track: true })              keep him framed while he walks (a pan that follows)
//   shot({ x, y }, { zoom: 4 })                           any point on the stage, at a plain zoom
//   shot(null)                                             back to the full wide frame
import { G, gsap, A_, each } from './game.js';

const S = { z: 1, tx: 0, ty: 0, el: null, follow: null, stop: null, tw: null, max: 2.6 };

function el() { return S.el || (S.el = document.getElementById('cam')); }
function apply() {
  const e = el(); if (!e) return;
  e.style.transform = S.z === 1 && !S.tx && !S.ty ? '' : `translate(${(S.tx * 100).toFixed(3)}%, ${(S.ty * 100).toFixed(3)}%) scale(${S.z.toFixed(4)})`;
}
/** a figure's drawn box on the unzoomed screen, as fractions: true to its pose (sitting, lying, leaping) */
function boxOf(f) {
  try {
    const r = f.root, svg = r.ownerSVGElement, b = r.getBBox(), m = r.getCTM();
    if (!svg || !m || !b.height) throw 0;
    const P = (x, y) => new DOMPoint(x, y).matrixTransform(m);
    const a = P(b.x, b.y), c = P(b.x + b.width, b.y + b.height);
    const w = svg.clientWidth || G.W, h = svg.clientHeight || G.H;
    return { x0: Math.min(a.x, c.x) / w, x1: Math.max(a.x, c.x) / w, y0: Math.min(a.y, c.y) / h, y1: Math.max(a.y, c.y) / h };
  } catch (e) {
    const cx = (G.world.cam.x || 0), cy = (G.world.cam.y || 0), on = f.stage === G.front;
    const ox = on ? 0 : cx, oy = on ? 0 : cy, hy = f.headPos ? f.headPos.y : f.y - 200;
    return { x0: (f.x - 30 - ox) / G.W, x1: (f.x + 30 - ox) / G.W, y0: (hy - 20 - oy) / G.H, y1: (f.y - oy) / G.H };
  }
}
/** where a figure or point is on the unzoomed screen, as fractions (0..1) */
function screenOf(t, aim) {
  if (Array.isArray(t)) { const ps = t.map((f) => screenOf(f, aim)); return { x: ps.reduce((a, p) => a + p.x, 0) / ps.length, y: ps.reduce((a, p) => a + p.y, 0) / ps.length }; }
  if (t && t.root) {
    const b = boxOf(t), hgt = b.y1 - b.y0;
    const y = aim === 'feet' ? b.y1 : aim === 'body' ? (b.y0 + b.y1) / 2 : aim === 'chest' ? b.y0 + hgt * 0.3 : b.y0 + hgt * 0.1;
    return { x: (b.x0 + b.x1) / 2, y };
  }
  const cx = (G.world && G.world.cam && G.world.cam.x) || 0, cy = (G.world && G.world.cam && G.world.cam.y) || 0;
  const ox = t.front ? 0 : cx, oy = t.front ? 0 : cy;
  return { x: (t.x - ox) / G.W, y: (t.y - oy) / G.H };
}
/** how tall a figure stands, as a fraction of the screen height */
function heightOf(t) {
  if (Array.isArray(t)) return Math.max(...t.map(heightOf));
  if (t && t.root) { const b = boxOf(t); return Math.max(0.02, b.y1 - b.y0); }
  return 0.3;
}
function solve(t, o) {
  if (!t) return { z: 1, tx: 0, ty: 0 };
  const p = screenOf(t, o.aim || (o.size >= 0.9 ? 'head' : 'body'));
  const z = Math.min(S.max, Math.max(1, o.zoom ?? (o.size ? o.size / heightOf(t) : 1)));
  const at = o.at || [0.5, o.size >= 0.9 ? 0.35 : 0.5];
  let tx = at[0] - z * p.x, ty = at[1] - z * p.y;
  // never show past the picture's edges
  tx = Math.min(0, Math.max(1 - z, tx)); ty = Math.min(0, Math.max(1 - z, ty));
  return { z, tx, ty };
}
function stopFollow() { if (S.stop) { S.stop(); S.stop = null; } S.follow = null; }

/** Frame a shot. Returns a promise that resolves when the move ends. */
export function shot(target, o = {}) {
  stopFollow();
  if (S.tw) { S.tw.kill(); S.tw = null; }
  const goal = solve(target, o);
  const over = o.over || 0;
  const done = over ? new Promise((res) => { S.tw = gsap.to(S, { ...goal, duration: over, ease: o.ease || 'sine.inOut', onUpdate: apply, onComplete: res }); }) : (Object.assign(S, goal), apply(), Promise.resolve());
  if (o.track && target) {
    // keep re-aiming at the moving target, smoothly (a following pan)
    const k = o.lag ?? 3;
    done.then(() => {
      if (S.follow !== null) return;
      S.follow = target;
      S.stop = each((dt) => { const g = solve(target, o); const a = 1 - Math.exp(-k * dt); S.z += (g.z - S.z) * a; S.tx += (g.tx - S.tx) * a; S.ty += (g.ty - S.ty) * a; apply(); });
    });
  }
  return A_(done);
}
/** A small push in (or out, with a negative amount) around the current framing's centre. */
export function nudge(k = 0.04, over = 0.5) {
  if (G.reducedMotion && k) return Promise.resolve(); // reduced motion (K7): no camera pushes
  stopFollow();
  const z = Math.max(1, S.z * (1 + k)), cx = (0.5 - S.tx) / S.z, cy = (0.5 - S.ty) / S.z;
  const tx = Math.min(0, Math.max(1 - z, 0.5 - z * cx)), ty = Math.min(0, Math.max(1 - z, 0.5 - z * cy));
  const p = A_(new Promise((res) => gsap.to(S, { z, tx, ty, duration: over, ease: 'sine.out', onUpdate: apply, onComplete: res })));
  p.catch(() => {}); // a slow push left running when the shot ends is fine: only an awaiting shot hears the abort
  return p;
}
/** Back to the full frame at once (scene changes call this). */
export function camReset() { stopFollow(); if (S.tw) S.tw.kill(); S.tw = null; S.z = 1; S.tx = 0; S.ty = 0; apply(); }
export const camState = S;

/**
 * The same camera for a separate picture (the wrong-landing vignettes): frame a stage point inside element `e`.
 * fx, fy are the point as fractions of that picture; at is where it should land on screen.
 */
export function frameEl(e, { fx = 0.5, fy = 0.5, zoom = 1, at = [0.5, 0.5], over = 0, ease = 'sine.inOut' } = {}) {
  let tx = at[0] - zoom * fx, ty = at[1] - zoom * fy;
  tx = Math.min(0, Math.max(1 - zoom, tx)); ty = Math.min(0, Math.max(1 - zoom, ty));
  e.style.transformOrigin = '0 0';
  const v = { transform: `translate(${tx * 100}%, ${ty * 100}%) scale(${zoom})` };
  if (!over) { e.style.transform = v.transform; return Promise.resolve(); }
  return A_(new Promise((res) => gsap.to(e, { ...v, duration: over, ease, onComplete: res })));
}
G.camReset = camReset;
G.cam = S;
G.camApply = apply;

/** Where a figure's head (or a stage point) is on screen now, as fractions of the frame, after the camera. */
export function onScreen(t, aim = 'head') {
  const p = screenOf(t, aim);
  return { x: S.tx + S.z * p.x, y: S.ty + S.z * p.y, h: t && t.root ? heightOf(t) * S.z : 0 };
}

/* ---------- camera v2 (M7) ---------- */
/**
 * Over-the-shoulder: the listener's shoulder big and soft at one edge, the speaker framed past it.
 * ots(narada, ravana) frames Ravana over Narada's shoulder.
 */
export function ots(over, at, o = {}) {
  const left = over.x < at.x;
  return shot([over, at], { aim: 'head', size: o.size ?? 1.05, at: left ? [0.62, 0.36] : [0.38, 0.36], over: o.over, ease: o.ease });
}
/** Crash zoom: a hard push onto a face with a small jolt at the end. */
export async function crashZoom(target, o = {}) {
  await shot(target, { aim: 'head', size: o.size ?? 2.2, at: o.at ?? [0.5, 0.42], over: o.over ?? 0.18, ease: 'power3.in' });
  gsap.fromTo(el(), { y: 8 }, { y: 0, duration: 0.3, ease: 'elastic.out(1,0.35)' });
}
/** Reusable shot setups by name (architecture plan): a shot can say setup: 'two-shot-throne' and get its framing. */
export const SETUPS = {};
export function defineSetup(name, f) { SETUPS[name] = f; }
export function setup(name, ...args) { const f = SETUPS[name]; return f ? f(...args) : shot(null); }

/**
 * The split-screen grid (the 8-box TV grid): a layout of small views, not a camera move. Each cell shows a still of
 * one region of the stage (or any canvas given), with an optional label. Returns { el, cells, close() }.
 */
export async function splitGrid(cells, { cols = 4, gap = 0.6 } = {}) {
  const { snapshot } = await import('./transitions.js');
  const snap = await snapshot();
  const grid = document.createElement('div');
  grid.className = 'split-grid';
  grid.style.cssText = `position:absolute;inset:0;z-index:9;display:grid;grid-template-columns:repeat(${cols},1fr);gap:${gap}%;background:#120c09;padding:${gap}%`;
  const out = cells.map((c) => {
    const d = document.createElement('div'); d.className = 'cell';
    const cv = document.createElement('canvas'); const r = c.rect || [0, 0, 1, 1];
    cv.width = Math.round(snap.width * r[2]); cv.height = Math.round(snap.height * r[3]);
    cv.getContext('2d').drawImage(c.canvas || snap, r[0] * snap.width, r[1] * snap.height, cv.width, cv.height, 0, 0, cv.width, cv.height);
    d.appendChild(cv);
    if (c.label) { const l = document.createElement('b'); l.textContent = c.label; d.appendChild(l); }
    grid.appendChild(d);
    return d;
  });
  G.screen.game.appendChild(grid);
  gsap.from(out, { scale: 0.6, opacity: 0, duration: 0.3, stagger: 0.04 });
  return { el: grid, cells: out, close: () => grid.remove() };
}
/**
 * The fast foreground layer: things in front of the action (a pillar, leaves) that slide faster than the camera,
 * so a pan or the freeze drift shows depth. add(svgMarkup, x) puts a piece at stage x; it moves k times the pan.
 */
export function foreground({ k = 1.6 } = {}) {
  const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  host.setAttribute('viewBox', `0 0 ${G.W} ${G.H}`); host.setAttribute('preserveAspectRatio', 'none');
  host.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:8;pointer-events:none';
  G.screen.game.insertBefore(host, G.screen.speech);
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); host.appendChild(g);
  const stop = each(() => { const z = S.z; g.setAttribute('transform', `translate(${(S.tx * k * G.W).toFixed(1)},${(S.ty * k * G.H).toFixed(1)}) scale(${(1 + (z - 1) * k).toFixed(3)})`); });
  return {
    add(markup, x, y = G.H) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.setAttribute('transform', `translate(${x},${y})`); p.innerHTML = markup; g.appendChild(p); return p; },
    remove() { stop(); host.remove(); },
  };
}
