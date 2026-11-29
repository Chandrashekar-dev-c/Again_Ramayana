// One game loop and the three clocks (architecture plan, F3).
//   wall:  real time while the game is running. Speech boxes, taps and Narada's own stage run on it.
//   story: the Director's clock. Shots and beats are timed on it. It stops when the game pauses.
//   world: the painted World and everyone on its stage. A freeze stops it; so does a pause.
// Pause (menu, rotate card, app in background) stops all three. gsap is moved onto this loop, so no tween
// moves while paused. Nothing in the game uses setTimeout or setInterval: wait() and every() below run on
// these clocks instead, so a pause or a freeze holds them too (tools/check.mjs fails the build otherwise).
import * as Bhava from 'bhava-js';

export const clocks = { wall: 0, story: 0, world: 0, frame: 0, frozen: false, paused: false, why: new Set() };

const timers = []; // { at, clock, resolve } kept sorted loosely; small lists, scanned each frame
const ticks = new Set(); // per-frame callbacks: f(dt, clocks)
let world = null;
let running = false;
let lastNow = 0;

/** Test mode (tests/run.mjs): no requestAnimationFrame, the harness steps the loop with a fixed time step. */
export const TEST = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');

export function attachWorld(w) { world = w; if (w) w.running = !clocks.frozen && !clocks.paused; }

/** Advance every clock by dt seconds and run one frame. */
/** Test mode: CSS animations (pulses, blinks, the hard cut's flash) run on the stepped clock too, not on real time. */
function stepCss(dt) {
  if (!document.getAnimations) return;
  for (const a of document.getAnimations()) {
    if (a.playState === 'finished' || !(a instanceof CSSAnimation)) continue;
    if (a.playState !== 'paused') a.pause();
    const end = a.effect && a.effect.getComputedTiming().endTime;
    const t = (a.currentTime || 0) + dt * 1000;
    if (end != null && isFinite(end) && t >= end) a.finish(); else a.currentTime = t;
  }
}
export function step(dt) {
  clocks.frame++;
  if (TEST) stepCss(dt);
  if (clocks.paused) return;
  clocks.wall += dt;
  clocks.story += dt;
  if (!clocks.frozen) clocks.world += dt;
  for (const f of ticks) f(dt, clocks);
  Bhava.frame.tick(dt);
  for (let i = timers.length - 1; i >= 0; i--) {
    const t = timers[i];
    if (clocks[t.clock] >= t.at) { timers.splice(i, 1); t.resolve(); }
  }
}

const holding = new Set();
if (TEST && typeof window !== "undefined") window.__holding = holding;
/** Test mode: hold the stepped clock until this promise settles (see startLoop). Elsewhere it does nothing. */
export function holdSteps(promise) {
  if (!TEST || !promise || !promise.then) return promise;
  holding.add(promise); const off = () => holding.delete(promise); promise.then(off, off);
  return promise;
}
export function startLoop() {
  if (running) return;
  running = true;
  Bhava.frame.useOwnLoop(Bhava.gsap);
  if (TEST) {
    // A place painting on a worker finishes in real time, however many frames the harness steps meanwhile, so a
    // cut waiting for it would land on a different frame on a slower machine. While anything is held, the step
    // waits (in real time, up to 10 s) instead of moving the story on, so every frame count is the same everywhere.
    const frameWait = () => new Promise((r) => requestAnimationFrame(() => r()));
    window.__step = (n = 1, dt = 1 / 60) => {
      let i = 0;
      const run = async () => {
        const t0 = performance.now();
        while (holding.size && performance.now() - t0 < 10000) await frameWait();
        holding.clear();
        return go();
      };
      const go = () => { for (; i < n; i++) { if (holding.size) return run(); step(dt); } return clocks.frame; };
      return go();
    };
    return;
  }
  lastNow = performance.now();
  const loop = (now) => {
    step(Math.min(0.1, (now - lastNow) / 1000));
    lastNow = now;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => setPaused('background', document.hidden));
}

/** Run f(dt, clocks) every frame while the game runs. Returns a function that stops it. */
export function onFrame(f) { ticks.add(f); return () => ticks.delete(f); }

/** Resolve after s seconds of the given clock ('wall', 'story' or 'world'). */
export function wait(s, clock = 'wall') {
  return new Promise((resolve) => timers.push({ at: clocks[clock] + s, clock, resolve }));
}

/** Pause for a named reason (menu, rotate, background). The game runs again when no reason is left. */
export function setPaused(why, on) {
  if (on) clocks.why.add(why); else clocks.why.delete(why);
  const p = clocks.why.size > 0;
  if (p === clocks.paused) return;
  clocks.paused = p;
  if (world) world.running = !p && !clocks.frozen;
  if (!p) lastNow = performance.now(); // no jump after a long pause
  for (const f of pauseSubs) f(p);
}
const pauseSubs = new Set();
export function onPause(f) { pauseSubs.add(f); return () => pauseSubs.delete(f); }

/* ---------- freeze ---------- */
// The world stage pauses, and so does every gsap tween that belongs to a world figure: stage.pause() alone does
// not stop a walkTo (spike F2, case freeze). Narada lives on his own stage and keeps moving.
let held = [];
export function freezeWorld() {
  if (clocks.frozen || !world) return false;
  clocks.frozen = true;
  world.running = false;
  world.stage.pause();
  held = [];
  for (const f of worldFigures()) {
    for (const tl of Object.values(f._ch || {})) if (tl && tl.paused && !tl.paused()) { tl.pause(); held.push(tl); }
    for (const tw of Bhava.gsap.getTweensOf([f, f.motion].filter(Boolean))) if (!tw.paused()) { tw.pause(); held.push(tw); }
  }
  for (const f of freezeSubs) f(true);
  return true;
}
export function thawWorld() {
  if (!clocks.frozen) return false;
  clocks.frozen = false;
  if (world) { world.running = !clocks.paused; world.stage.resume(); }
  for (const t of held) t.resume();
  held = [];
  for (const f of freezeSubs) f(false);
  return true;
}
const freezeSubs = new Set();
export function onFreeze(f) { freezeSubs.add(f); return () => freezeSubs.delete(f); }
export function worldFigures() { return world ? Object.values(world.figs).concat(world.living?.figs || []) : []; }
export function heldCount() { return held.length; }
