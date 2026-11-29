// Room R2B1, the owl and the stone (frames R2B1a to R2B1e). A shape waits on the forest path and creeps toward the
// way through. An owl on a branch at the left, a stream beside it, a round stone past the shape.
//   way one: the owl's sound to the stone: hoo-hoo from the stone; the shape turns and creeps off after it
//   way two: the stream's hush to the shape: it cannot hear Narada at all; he tiptoes past, very pleased
// Props are drawn placeholders; the shape is a stand-in minion.
import { G, gsap, wait, svgEl, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { owl, stone, soundWord, INK } from './forest-props.js';

/** A narrow stream across the path, drawn; its moment is the river's hush. */
export function stream(x, y) {
  const s = svgEl('g', {}, G.under);
  svgEl('path', { d: `M${x - 60},${y + 4} q60,-12 120,0 q-60,10 -120,0z`, fill: '#4a6a78', ...INK, 'stroke-width': 2 }, s);
  onClear(() => s.remove());
  return s;
}
const CREEP = 14, REACH = 0.42;
export default {
  id: 'R2B1', place: 'horror-forest', time: 21, breath: 6,
  string: { x: 0.3 }, start: { x: 0.01, walk: 0.18 },
  hint: { thing: 'owl', line: 'R2B1b.1' },
  tear: { line: 'TR2B1.1', map: 'path' },
  fragment: 'sound',
  solve: [[['owl', 'stone']], [['river', 'shape']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const ox = X(0.14);
    owl(ox, gy(ox) - 250);
    R.thing({ id: 'owl', name: 'the owl', x: ox, y: gy(ox) - 280, w: 70, h: 70, moments: [{ tag: 'sound' }] });
    const rx = X(0.08); stream(rx, gy(rx));
    R.thing({ id: 'river', name: 'the stream', x: rx, y: gy(rx) - 6, w: 130, h: 40, moments: [{ tag: 'hush' }] });
    const stx = X(0.93); s.stone = stone(stx, gy(stx));
    R.thing({ id: 'stone', name: 'the stone', x: stx, y: gy(stx) - 16, w: 70, h: 44, moments: [],
      on: { sound: async () => { s.done = 'stone'; for (let i = 0; i < 2; i++) { cue('bird'); soundWord(stx, gy(stx) - 50, 'hoo-hoo'); await wait(0.6); } } } });
    const sh = (s.shape = cast('minion', X(0.74), { face: -1, key: 'shape' }));
    sh.feel('vitarka', 0.6); sh.motion.walk = 0.4; sh.root.style.filter = 'brightness(.45)'; // a shape in the dark
    R.thing({ id: 'shape', name: 'the shape', fig: sh, w: 80, h: 150, moments: [],
      on: { hush: async () => { s.done = 'hush'; sh.motion.walk = 0; sh.feel('shanka', 0.7); } } });
    s.tags = [placeholderTag(G.screen.hud, 'Owl, stream, stone: drawn placeholders; the shape is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await wait(0.5); R.state.going = true; },
  tick(R, dt) {
    const s = R.state;
    if (!s.going || s.done) return;
    s.shape.x -= CREEP * dt; // it creeps toward the path through
    if (s.shape.x <= G.W * REACH) R.fail();
  },
  async thaw(R) {
    const s = R.state, sh = s.shape;
    if (s.done === 'stone') { sh.face(1); sh.feel('autsukya', 0.7); await wait(0.3); gsap.to(sh, { x: G.W * 1.1, duration: 3, ease: 'sine.in' }); await wait(1.4); return 'solved'; }
    if (s.done === 'hush') { // he tiptoes past, very pleased with himself
      const n = R.narada; n.feel('harsha', 0.6);
      await n.walkTo(sh.x + 90, { speed: 55 }).catch(() => {});
      return 'solved';
    }
    return null;
  },
  async failBeat() { cue('crack'); await wait(0.4, 'wall'); },
  take(R) { return { x: R.state.shape.x }; },
  give(R, st) { const s = R.state; s.shape.x = Math.max(st ? st.x : G.W * 0.74, G.W * 0.62); s.shape.face(-1); s.done = null; },
};
