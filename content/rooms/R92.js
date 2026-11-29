// Room R92, the rejected pile (frames R92a to R92e). Two gaps in the line, and only stones stamped REJECTED left.
//   way one: the stamps' purple weight to the leaves: the REJECTED ink slides onto the leaves, which sink,
//            embarrassed; the vanaras carry the clean stones into both gaps, and they float
//   way two: the stamps' weight to the sea: the stones, clean, go in after it and float
// Stones and leaves are drawn placeholders; the vanaras are stand-ins.
import { gsap, wait, onClear, G } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { stone, leaves } from './shore-props.js';
import { X, gy, wy } from './shore-room.js';

const READY = 22;
export default {
  id: 'R92', place: 'southern-shore', time: 11, breath: 8,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'pile', line: 'R92b.1' },
  tear: { line: 'TR92.1', map: 'flags' },
  fragment: 'weight',
  solve: [[['pile', 'leaves']], [['pile', 'sea']]],
  build(R) {
    const s = R.state;
    [0.66, 0.92].forEach((f) => stone(X(f), wy(X(f)))); // the line, with two gaps at 0.75 and 0.83
    s.pile = [0.3, 0.36].map((f) => stone(X(f), gy(X(f)), { stamp: 'REJECTED' }));
    R.thing({ id: 'pile', name: 'the rejected stones', x: X(0.33), y: gy(X(0.33)) - 30, w: 140, h: 70, moments: [{ tag: 'weight', purple: true }] });
    const lx = X(0.52); s.lv = leaves(lx, wy(lx));
    R.thing({ id: 'leaves', name: 'the leaves', x: lx, y: wy(lx) - 10, w: 100, h: 30, moments: [{ tag: 'floating' }],
      on: { weight: async () => { s.done = 'leaves'; s.lv.sink(); await wait(0.6); } } });
    const ex = X(0.9);
    R.thing({ id: 'sea', name: 'the sea', x: ex, y: wy(ex) + 20, w: 160, h: 60, moments: [],
      on: { weight: async () => { s.done = 'sea'; cue('splash'); await wait(0.6); } } });
    s.v = [0.22, 0.44].map((f, i) => cast('youngvanara', X(f), { face: 1, key: 'v' + i, scale: 0.85 }));
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Stones and leaves: drawn placeholders; the vanaras are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state; if (!s.done) return null;
    s.pile.forEach((p) => p.clean()); await wait(0.5);
    s.pile.forEach((p, i) => { const tx = X(i ? 0.83 : 0.75); gsap.to(p.el, { x: `+=${tx - X(i ? 0.36 : 0.3)}`, y: `+=${wy(tx) - gy(X(0.33))}`, duration: 1.2, ease: 'sine.inOut' }); }); // into both gaps
    s.v.forEach((v) => { v.motion.walk = 1; gsap.to(v, { x: v.x + X(0.2), duration: 1.2 }); });
    await wait(1.3); s.v.forEach((v) => { v.motion.walk = 0; v.feel('harsha', 0.8); });
    cue('splash'); await wait(0.6); return 'solved';
  },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; },
};
