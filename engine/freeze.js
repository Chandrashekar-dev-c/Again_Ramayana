// Freeze and the breath timer (V7). Narada touches a glowing string: the world stops (its clock, its stage and
// every world figure's tweens, see clocks.freezeWorld), colour drains 40% and cools, the camera pushes in 3% and
// drifts so the depth layers part, and the breath ring fills the top right corner. Narada stays live on his own
// stage. The freeze ends when the player thaws (taps the string again) or the breath runs out.
import { G, gsap, div, each } from './game.js';
import { freezeWorld, thawWorld, clocks } from './clocks.js';
import { cue } from './audio.js';
import { nudge } from './camera.js';

let ring = null;
let active = null; // the freeze now running, so a skip or a cleared scene can end it
function breathRing() {
  if (ring) return ring;
  ring = div('breath ui', G.screen.hud, `<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="bg"/><circle cx="22" cy="22" r="18" class="fg"/></svg>`);
  ring.fg = ring.querySelector('.fg');
  return ring;
}

/**
 * Start a freeze. o: { breath (seconds, default 8), drift (default 0.04), onBreathOut }
 * Returns { thaw(), left (seconds), done (promise resolving when thawed, with 'player' | 'breath') }.
 */
export function startFreeze(o = {}) {
  const breath = o.breath ?? 8;
  if (!freezeWorld()) return null;
  cue('freeze.in');
  G.screen.game.classList.add('frozen');
  const r = breathRing();
  r.classList.add('on');
  const C = 2 * Math.PI * 18;
  r.fg.style.strokeDasharray = C;
  nudge(0.03, 0.5);
  let resolve;
  const f = { left: breath, breath, done: new Promise((res) => (resolve = res)), over: false };
  const t0 = clocks.wall;
  // the camera drifts sideways while everything is still, so near, mid and far slide apart (U2, R2A1b)
  const drift = o.drift ?? 0.04, cam = G.cam;
  const tx0 = cam.tx;
  const stop = each(() => {
    const t = clocks.wall - t0;
    f.left = Math.max(0, breath - t);
    r.fg.style.strokeDashoffset = (C * (1 - f.left / breath)).toFixed(1);
    r.classList.toggle('low', f.left < 1.5);
    if (cam.z > 1.001) { cam.tx = Math.max(1 - cam.z, Math.min(0, tx0 - drift * 0.5 * Math.sin(Math.min(1, t / breath) * Math.PI / 2))); G.camApply && G.camApply(); }
    if (f.left <= 0) f.thaw('breath');
  });
  f.thaw = (why = 'player') => {
    if (f.over) return;
    f.over = true;
    if (active === f) active = null;
    stop();
    thawWorld();
    cue('freeze.out');
    G.screen.game.classList.remove('frozen');
    r.classList.remove('on', 'low');
    nudge(-0.03, 0.4);
    gsap.to(cam, { tx: tx0, duration: 0.4 });
    resolve(why);
  };
  f.end = () => { // ended from outside (a skip, a restart): no sounds or camera moves, just everything back as it was
    if (f.over) return;
    f.over = true;
    stop();
    thawWorld();
    G.screen.game.classList.remove('frozen');
    r.classList.remove('on', 'low');
    gsap.killTweensOf(cam, 'tx'); cam.tx = tx0;
  };
  active = f;
  return f;
}
/** End any freeze still running, quietly. clearScene() and every jump call this. */
export function endFreeze() {
  const f = active; active = null;
  if (f) f.end();
  else if (clocks.frozen) thawWorld(); // a freeze started without startFreeze (the debug bar's button)
  G.screen?.game?.classList.remove('frozen');
  if (ring) ring.classList.remove('on', 'low');
}
