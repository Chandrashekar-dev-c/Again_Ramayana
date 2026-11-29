// Room R84, one second (frames R84a to R84e). The rope bridge is rigged to drop (purple falling). One breath, short.
//   way one: lift the bridge's purple falling and lend it to the guard looking up: the bridge holds; his spear drops
//            instead, and he looks at his empty hands
//   way two: the sleeping guard's stillness to the bridge: it stays perfectly still under Narada's feet; the sleeping
//            guard sleeps on
// Bridge and spear are drawn placeholders; the guards are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { roofGap, ropeBridge, spear } from './lanka-props.js';

const READY = 16;
export default {
  id: 'R84', place: 'lanka-roofs', time: 22, breath: 3,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'bridge', line: 'R84b.1' },
  tear: { line: 'TR84.1', map: 'flags' },
  fragment: 'stillness',
  solve: [[['bridge', 'guard']], [['sleeper', 'bridge']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const sl = cast('nightguard', X(0.26), { face: 1, key: 'sleeper', scale: 0.85 }); sl.pose('sit', { duration: 0.01 }); sl.feel('sleepy', 1);
    R.thing({ id: 'sleeper', name: 'the sleeping guard', fig: sl, w: 80, h: 120, moments: [{ tag: 'stillness' }] });
    const gx = X(0.56), y = gy(gx); roofGap(gx, y, X(0.2));
    s.br = ropeBridge(gx - X(0.1), gx + X(0.1), y);
    s.B = R.thing({ id: 'bridge', name: 'the rope bridge', x: gx, y: y - 20, w: X(0.2), h: 60, moments: [{ tag: 'falling', purple: true }],
      on: { stillness: async () => { s.done = 'still'; s.br.still(); await wait(0.3); } } });
    const ux = X(0.84); const u = (s.u = cast('nightguard', ux, { face: -1, key: 'looker', scale: 0.85 }));
    s.sp = spear(ux - 26, gy(ux) - 60, gy(ux));
    R.thing({ id: 'guard', name: 'the guard looking up', fig: u, w: 80, h: 160, moments: [],
      on: { falling: async () => { s.done = 'spear'; s.sp.drop(); cue('thud'); await wait(0.5); u.react('vismaya', 1); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Bridge and spear: drawn placeholders; the guards are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state;
    if (!s.done && !s.B.moments.some((m) => m.purple)) s.done = 'lifted';
    if (!s.done) return null;
    const n = R.narada, L = R.naradaLift, gx = G.W * 0.56, y = G.world.groundAt(gx);
    await new Promise((r) => { n.walkTo(G.W * 0.74, { speed: 150 }).then(r, r); }); void L; void y; // across the bridge
    await wait(0.4); return 'solved';
  },
  async failBeat(R) { R.state.br.drop(); cue('crack'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; void gsap; },
};
