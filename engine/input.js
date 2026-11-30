// One gesture layer for the whole game (F4). Every system listens here, never to the DOM directly.
//   tap:   down and up within 12 px and 0.35 s
//   hold:  down for 0.35 s without moving; 'holdend' when released (Chapter 6 holds Narada for whole surges)
//   drag:  moved more than 12 px: 'dragstart', 'drag', 'dragend' with the point in frame units (0..1)
//   idle:  no input for idle seconds (default 8, wall clock), once per quiet spell
// Space or Enter is a tap; holding Space is a hold. Points are fractions of the 16:9 frame.
import { clocks, onFrame } from './clocks.js';
import { typing } from './debug.js';

const subs = {};
export function on(evt, f) { (subs[evt] ||= new Set()).add(f); return () => subs[evt].delete(f); }
function emit(evt, e) { for (const f of [...(subs[evt] || [])]) f(e); }

/** Back compatibility with the freeze test: onTap(f) and nextTap(). */
export const onTap = (f) => on('tap', f);
export const nextTap = () => new Promise((r) => { const off = on('tap', (e) => { off(); r(e); }); });

export const input = { idleAfter: 8, lastInput: 0, down: null, enabled: true };
let frameEl = null;

// The frame's box, measured once and again only when the layout changes (a resize, a rotation), not on every move.
let rect = null;
const box = () => rect || (rect = frameEl.getBoundingClientRect());
const pt = (e) => {
  const r = box();
  return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, target: e.target };
};

export function startInput(el) {
  frameEl = el;
  const stale = () => { rect = null; };
  addEventListener('resize', stale); addEventListener('scroll', stale, true); addEventListener('orientationchange', stale);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(stale).observe(el);
  const mark = () => { input.lastInput = clocks.wall; input.idled = false; };
  el.addEventListener('pointerdown', (e) => {
    if (!input.enabled || (e.target.closest && e.target.closest('button,a,input,select,.ui'))) return;
    mark();
    const p = pt(e);
    input.down = { id: e.pointerId, x0: p.x, y0: p.y, t0: clocks.wall, last: p, mode: 'press' };
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* old browsers */ }
  });
  el.addEventListener('pointermove', (e) => {
    const d = input.down;
    if (!d || d.id !== e.pointerId) return;
    const p = pt(e);
    d.last = p;
    const r = box();
    const moved = Math.hypot((p.x - d.x0) * r.width, (p.y - d.y0) * r.height);
    if (d.mode === 'press' && moved > 12) { d.mode = 'drag'; emit('dragstart', { ...p, x0: d.x0, y0: d.y0 }); }
    if (d.mode === 'drag') { mark(); emit('drag', { ...p, x0: d.x0, y0: d.y0 }); }
  });
  const up = (e) => {
    const d = input.down;
    if (!d || d.id !== e.pointerId) return;
    input.down = null;
    const p = pt(e);
    if (d.mode === 'press') emit('tap', p);
    else if (d.mode === 'hold') emit('holdend', p);
    else if (d.mode === 'drag') emit('dragend', { ...p, x0: d.x0, y0: d.y0 });
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', (e) => { if (input.down && input.down.mode === 'hold') emit('holdend', pt(e)); input.down = null; });
  addEventListener('keydown', (e) => {
    if (e.repeat || !input.enabled || typing(e)) return; // Space and Enter in the save-code box type, they don't tap
    if (e.key === ' ' || e.key === 'Enter') { mark(); input.down = { key: e.key, t0: clocks.wall, mode: 'press', last: { x: 0.5, y: 0.5 } }; e.preventDefault(); }
  });
  addEventListener('keyup', (e) => {
    const d = input.down;
    if (!d || d.key !== e.key || typing(e)) return;
    input.down = null;
    emit(d.mode === 'hold' ? 'holdend' : 'tap', d.last);
  });
  onFrame(() => {
    const d = input.down;
    if (d && d.mode === 'press' && clocks.wall - d.t0 >= 0.35) { d.mode = 'hold'; emit('hold', d.last); }
    if (!input.idled && clocks.wall - input.lastInput >= input.idleAfter) { input.idled = true; emit('idle', { after: input.idleAfter }); }
  });
}

/** For tests and the debug bar: act as if the player did something at (x, y). */
export function fake(evt, x = 0.5, y = 0.5) { input.lastInput = clocks.wall; input.idled = false; emit(evt, { x, y, fake: true }); }
