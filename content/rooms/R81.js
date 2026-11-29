// Room R81, cat-sized (frames R81a to R81e). Hanuman's trail goes through a guarded gate.
//   way one: the cat on the wall's smallness to Narada: cat-sized, he walks under the gate between the guards' feet
//   way two: the sleeping dog's stillness to the guards: they stand like statues; Narada walks past and straightens
//            one's helmet
// Gate, cat and dog are drawn placeholders; the guards are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { dog } from './forest-kitchen-props.js';
import { cat, gate } from './lanka-props.js';

const READY = 20;
export default {
  id: 'R81', place: 'lanka-roofs', time: 22, breath: 7,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'cat', line: 'R81b.1' },
  tear: { line: 'TR81.1', map: 'flags' },
  fragment: 'smallness',
  solve: [[['cat', 'narada']], [['dog', 'guards']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const cx = X(0.26); cat(cx, gy(cx));
    R.thing({ id: 'cat', name: 'the cat on the wall', x: cx, y: gy(cx) - 50, w: 60, h: 60, moments: [{ tag: 'smallness' }] });
    const dx = X(0.38); dog(dx, gy(dx));
    R.thing({ id: 'dog', name: 'the sleeping dog', x: dx, y: gy(dx) - 20, w: 70, h: 40, moments: [{ tag: 'stillness' }] });
    const gx = (s.gx = X(0.64)); gate(gx, gy(gx));
    s.g = [-1, 1].map((k, i) => cast('nightguard', gx + k * 90, { face: -k, key: 'guard' + i, scale: 0.9 }));
    R.thing({ id: 'guards', name: 'the guards', x: gx, y: gy(gx) - 110, w: 240, h: 220, moments: [],
      on: { stillness: async () => { s.done = 'still'; s.g.forEach((q) => { q.feel('shanta', 0.2); q.motion.walk = 0; }); await wait(0.3); } } });
    R.thing({ id: 'narada', name: 'Narada', fig: R.narada, w: 60, h: 170, moments: [],
      on: { smallness: async () => { s.done = 'small'; cue('shrink'); await new Promise((r) => gsap.to(R.narada, { scale: G.SC * 0.35, duration: 0.6, onComplete: r })); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Gate, cat, dog: drawn placeholders; the guards are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('R81a.1', R.state.g[0], { auto: true }); R.state.going = true; }, // the night guard
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; s.g.forEach((q, i) => q.lookAt(R.narada.x, R.narada.y - 100 * (i + 1))); if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state; if (!s.done) return null;
    const n = R.narada; n.face(1);
    await new Promise((r) => { n.walkTo(G.W * 0.84, { speed: 160 }).then(r, r); }); // under the gate, between their feet (or past the statues)
    if (s.done === 'small') s.g[1].react('harsha', 0.6); // one guard: "Nice kitty." (a beat; the board gives it no line of its own)
    gsap.to(n, { scale: G.SC, duration: 0.4 });
    await wait(0.6); return 'solved';
  },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; gsap.set(R.narada, { scale: G.SC }); },
};
