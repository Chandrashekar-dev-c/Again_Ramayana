// Room R41, the door that slams (frames R41a to R41e). A palace door has been slamming all evening, carried by the
// poet head's purple slam, and a maid is walking toward it with her tray of lamps. Reverse: play the slam backwards.
//   way one: lift the door's purple slam, flip it, lend it back to the door: it swings open instead; the maid walks
//            through without noticing anything
//   way two: the statue's stillness to the door: it stops mid-swing and stays there; the maid ducks under it, tutting
// The door, tray and statue are drawn placeholders; the maid is a stand-in.
import { G, gsap, wait, each, svgEl, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { statue } from './mithila-props.js';
import { door, INK } from './palace-props.js';

const READY = 22;
/** A maid's tray of little lamps, carried at her hand. */
export function tray(fig) {
  const t = svgEl('g', {}, G.over); onClear(() => t.remove());
  svgEl('path', { d: 'M-24,0 h48', ...INK, 'stroke-width': 4 }, t);
  for (const dx of [-14, 0, 14]) { svgEl('path', { d: `M${dx - 6},-2 q6,6 12,0 z`, fill: '#a8622e', ...INK, 'stroke-width': 1.5 }, t); svgEl('path', { d: `M${dx},-6 q-3,-6 0,-10 q3,4 0,10`, fill: '#ffd36a' }, t); }
  const stop = each(() => t.setAttribute('transform', `translate(${fig.x - fig.facing * 18},${fig.y - 112})`)); onClear(stop);
  return t;
}
export default {
  id: 'R41', place: 'palace-corridor', time: 21, breath: 7,
  string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
  flags: { reverse: true },
  hint: { thing: 'door', line: 'R41b.1' },
  tear: { line: 'TR41.1', map: 'flags' },
  fragment: 'slam',
  solve: [[['door', 'door', 'rev']], [['statue', 'door']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const sx = X(0.34); statue(sx, gy(sx));
    R.thing({ id: 'statue', name: 'the statue', x: sx, y: gy(sx) - 60, w: 70, h: 120, moments: [{ tag: 'stillness' }] });
    const dx = X(0.56); s.door = door(dx, gy(dx));
    s.sway = gsap.to({}, { duration: 1.1, repeat: -1, onRepeat: () => { if (!clocks.frozen && !s.done) { s.door.ajar(0.7); s.door.slam(); } } }); // it has been slamming all evening
    onClear(() => s.sway.kill());
    s.dT = R.thing({ id: 'door', name: 'the door', x: dx, y: gy(dx) - 110, w: 100, h: 220, moments: [{ tag: 'slam', purple: true }],
      on: {
        slam: async ({ rev }) => { if (!rev) { s.door.slam(); return; } s.done = 'open'; s.door.open(0.9); await wait(0.9); },
        stillness: async () => { s.done = 'still'; s.door.stop(0.55); await wait(0.5); },
      } });
    const m = (s.maid = cast('maid', X(0.92), { face: -1 }));
    m.motion.walk = 1; tray(m);
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Door, tray, statue: drawn placeholders; the maid is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return;
    s.k += dt / READY; s.maid.x = G.W * (0.92 - 0.3 * Math.min(1, s.k));
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.done && !s.dT.moments.some((m) => m.purple)) s.done = 'open'; // lifted off and set down elsewhere
    if (!s.done) return null;
    const m = s.maid; m.motion.walk = 1;
    if (s.done === 'still') { m.pose('kneel', { duration: 0.3 }); await wait(0.3); m.react('amarsha', 0.8); } // she ducks under it, tutting
    await new Promise((r) => gsap.to(m, { x: G.W * 0.3, duration: 3, ease: 'none', onComplete: r }));
    m.pose('stand', { duration: 0.3 });
    return 'solved';
  },
  async failBeat(R) { R.state.door.slam(); cue('slam'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; s.maid.motion.walk = 1; },
};
