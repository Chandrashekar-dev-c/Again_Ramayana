// Room R83, the gap with a lamp (frames R83a to R83e). The gap between two roofs is too wide at a run.
//   way one: the falling tile's force to Narada: he flies the gap, still running
//   way two: the kitchen steam's floating to Narada: he floats up on it and his run carries him over, smelling of rice
// Gap, tile and steam are drawn placeholders.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { coconut } from './kishkindha-props.js';
import { roofGap, steam } from './lanka-props.js';
import { leap } from './kish-leap.js';

const READY = 20;
export default {
  id: 'R83', place: 'lanka-roofs', time: 22, breath: 7,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'tile', line: 'R83b.1' },
  tear: { line: 'TR83.1', map: 'flags' },
  fragment: 'force',
  solve: [[['tile', 'narada']], [['steam', 'narada']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const tx = X(0.24); const c = coconut(tx, gy(tx) - 300, gy(tx)); c.el.setAttribute('fill', '#c8742f'); // a tile, not a coconut, in Lanka
    R.thing({ id: 'tile', name: 'the falling tile', x: tx, y: gy(tx) - 150, w: 40, h: 300, moments: [{ tag: 'force' }] });
    const sx = X(0.36); steam(sx, gy(sx));
    R.thing({ id: 'steam', name: 'the kitchen steam', x: sx, y: gy(sx) - 80, w: 40, h: 160, moments: [{ tag: 'floating' }] });
    const gx = X(0.56); roofGap(gx, gy(gx), X(0.14));
    R.thing({ id: 'narada', name: 'Narada', fig: R.narada, w: 60, h: 170, moments: [],
      on: {
        force: async () => { s.done = true; await leap(R, X(0.76), 160, 1); },
        floating: async () => { s.done = true; await leap(R, X(0.74), 260, 2.2); },
      } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'The gap, tile and steam: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) { if (!R.state.done) return null; await wait(0.8); return 'solved'; },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; void gsap; },
};
