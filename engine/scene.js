// The scene: one painted World for the page, Narada's front stage over it, our own SVG layers, cinema bars,
// and the calls shots use to put in a place and a cast. Places are prebaked one ahead (V5) and every figure and
// drawing a shot makes is cleared when the next place goes in.
import { keepWorldSize } from './resize.js';
import { useHeights } from './height.js';
import * as Bhava from 'bhava-js';
import { World } from 'bhava-js/world';
import { G, A_, svgEl, onClear, killLoops } from './game.js';
import { attachWorld, TEST } from './clocks.js';
import { testHooks } from './boot.js';
import { bakedFiles } from './baked-files.js';
const FILES = typeof location !== 'undefined' && /[?&]bakedFiles=1/.test(location.search); // prototype: places from image files

/** Build the World and the front stage inside the screen parts from makeScreen(). */
export function makeScene(screen, { place = 'mahati-void', time = 19.5 } = {}) {
  const H = screen.game.clientHeight;
  const w = new World(Bhava, screen.world, { place, time, pan: false, height: H, cache: true, quality: TEST ? 'high' : 'auto', files: FILES ? bakedFiles() : undefined });
  w.layers.clockEl.style.display = 'none';
  if (TEST) testHooks(w);
  w.dayRun = false;
  attachWorld(w);
  useHeights(w); // figures can stand on balconies and float (setLift)
  Object.assign(G, { world: w, stage: w.stage, W: w.W, H: w.H, GY: w.GY, SC: w.SC, screen, game: screen.game, worldEl: screen.world });
  G.front = new Bhava.Stage(screen.front, { width: w.W, height: w.H, groundY: w.GY, background: 'none', boil: false, step: 'ones' });
  const glow = `<filter id="ar-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  G.stage.defs.insertAdjacentHTML('beforeend', glow);
  G.front.defs.insertAdjacentHTML('beforeend', glow);
  G.blackout = document.createElement('div'); G.blackout.className = 'blackout'; screen.game.appendChild(G.blackout);
  if (TEST) G.blackout.style.transition = 'none'; // a CSS fade runs on real time, not the stepped clock: in test runs it would land wherever the machine's speed put it
  G.under = svgEl('g', { class: 'ar-under' }, G.stage.layers.bg);
  G.over = svgEl('g', { class: 'ar-over' }, G.stage.layers.fx);
  G.frontUnder = svgEl('g', {}, G.front.layers.bg);
  G.frontOver = svgEl('g', {}, G.front.layers.fx);
  keepWorldSize(w, screen.game);
  return G;
}

/** Put in a place, optionally under a Bhava cut ('flash' | 'wipe' | 'whip'). Clears the scene unless keepCast. */
export async function setPlace(name, { time, weather = 'clear', cut = null, then, keepCast = false } = {}) {
  const w = G.world;
  const change = async () => {
    if (!keepCast) clearScene();
    if (time != null) w.setTime(time);
    w.setWeather(weather, { instant: true });
    if (then) await then();
  };
  if (w.place?.id === name && !cut) { await change(); return; }
  if (FILES && w.place?.name !== name) { try { await w.prebake(name); } catch (e) { /* painted on the spot */ } } // load its files (or paint it) before the cut
  if (cut) await A_(w.cut(cut, { place: name, then: change }));
  else { w.setPlace(name); await change(); }
}
/** Start painting the next place now, so the cut to it never waits (one place ahead, never more). */
export function prebake(name) { try { G.world.prebake(name); } catch (e) { /* unknown place: the cut will paint it */ } }

/** Remove the cast, our drawings and anything a shot registered with onClear(). */
export function clearScene() {
  const w = G.world;
  w.clearCast();
  for (const f of [...G.stage.actors]) if (f._ar) { try { f.destroy(); } catch (e) { /* already gone */ } }
  for (const f of [...G.front.actors]) { try { f.destroy(); } catch (e) { /* already gone */ } }
  G.under.innerHTML = ''; G.over.innerHTML = ''; G.frontUnder.innerHTML = ''; G.frontOver.innerHTML = '';
  G.worldEl.style.transform = ''; G.worldEl.style.filter = ''; G.worldEl.style.visibility = '';
  G.camReset && G.camReset();
  killLoops();
  const list = G.cleanups; G.cleanups = [];
  for (const f of list) { try { f(); } catch (e) { /* best effort */ } }
}

/** A character in the world, on the ground (x as a fraction of the place, or stage units). */
export function cast(id, x, o = {}) {
  const f = G.world.cast(o.key ?? id, { x, scale: o.scale ?? 1, face: o.face, character: id }); // key: a second one of the same character
  if (o.feel) f.feel(o.feel, o.intensity ?? 0.7);
  if (o.pose) f.pose(o.pose, { duration: 0.01 });
  return f;
}
/** A free character on a stage (not snapped to the ground): leaps, close-ups, Narada's asides on the front. */
export function free(id, x, y, o = {}) {
  const st = o.front ? G.front : G.stage;
  const f = new Bhava.Figure(st, id, { x, scale: (o.scale ?? 1) * G.SC });
  f.y = y; f._ar = true; f.angleMode = 'auto';
  if (o.face) f.face(o.face);
  if (o.feel) f.feel(o.feel, o.intensity ?? 0.7);
  return f;
}

/** Cinema bars on or off (they slide; the ticker in shot 2 needs them off). */
export function cinema(on) { for (const i of G.screen.bars.children) i.style.height = on ? '7.8%' : '0'; G.cinema = on; }

/** Turn to the player: front view, eyes out of the screen. And back. */
export function toPlayer(f) { f.turnTo(0); f.follow(() => ({ x: f.x, y: f.headPos.y + 4 })); }
export function fromPlayer(f) { f.angleMode = 'auto'; f.lookAhead(); }

/** Mahati in a hand, tilted over the shoulder (the 'veena' prop from cast/cast.js). */
export function carryVeena(fig, { angle = -45, dx = -6, dy = 26, hand = 0 } = {}) {
  const p = fig.hold('veena', { hand });
  const inner = p.inner;
  const cfg = { angle, dx, dy };
  let was = '', wasO = ''; // touch the DOM only when something changed, not every frame
  const place = () => { const t = `scale(${fig.facing || 1},1) translate(${cfg.dx},${cfg.dy}) rotate(${cfg.angle}) translate(-30,0)`; if (t !== was) { was = t; inner.setAttribute('transform', t); } };
  place();
  const off = fig.stage.on('tick', () => { place(); const o = String(fig.root.style.opacity || 1); if (o !== wasO) { wasO = o; p.g.style.opacity = o; } });
  const v = { g: p.g, prop: p, cfg, remove() { off(); if (fig._held && fig._held[hand] === p) fig._held[hand] = null; try { p.destroy(); } catch (e) { /* gone */ } } };
  onClear(() => v.remove());
  return v;
}
/** Stage units to percentages of the game frame, through the current camera. */
export function toPct(x, y, front = false) {
  const c = G.cam || { z: 1, tx: 0, ty: 0 };
  const cx = front ? 0 : (G.world.cam.x || 0), cy = front ? 0 : (G.world.cam.y || 0);
  const ux = (x - cx) / G.W, uy = (y - cy) / G.H;
  return { x: (c.tx + c.z * ux) * 100, y: (c.ty + c.z * uy) * 100 };
}
