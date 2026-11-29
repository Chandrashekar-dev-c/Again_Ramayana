// Room R51, two pots (frames R51a to R51e). Two hands: one pot boils over, one will not cook.
//   way one: the winter mist's cool to the boiling pot, and the noon sun's heat to the cold pot, in one breath (lift
//            both, then lend both: with two hands free, a tap lifts; once both are full, a tap lends)
//   way two: the boiling pot's extra heat to the cold pot. Even.
// Pots, sun and mist are drawn placeholders.
import { G, wait, onClear } from '../../engine/game.js';
import { placeholderTag } from '../../engine/boot.js';
import { mist } from './forest-props.js';
import { pot, sun } from './forest-kitchen-props.js';

const READY = 22;
const heats = (t) => t.moments.filter((m) => m.tag === 'heat').length;
export default {
  id: 'R51', place: 'panchavati', time: 11.5, breath: 9,
  string: { x: 0.16 }, start: { x: 0.01, walk: 0.1 },
  flags: { two: true },
  hint: { thing: 'potA', line: 'R51b.1' },
  tear: { line: 'TR51.1', map: 'flags' },
  fragment: 'cool',
  solve: [[['sun'], ['mist'], ['potA'], ['potB']], [['potA', 'potB']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    mist(X(0.74), X(0.98), gy(X(0.86)) - 10);
    R.thing({ id: 'mist', name: 'the winter mist off the stream', x: X(0.86), y: gy(X(0.86)) - 40, w: 200, h: 60, moments: [{ tag: 'cool' }] });
    const sx = X(0.56), sy = 90; sun(sx, sy);
    R.thing({ id: 'sun', name: 'the noon sun', x: sx, y: sy, w: 80, h: 80, moments: [{ tag: 'heat' }] });
    const ax = X(0.3); s.a = pot(ax, gy(ax)); s.a.boil();
    s.A = R.thing({ id: 'potA', name: 'the boiling pot', x: ax, y: gy(ax) - 40, w: 80, h: 80, moments: [{ tag: 'heat' }, { tag: 'heat' }],
      on: { cool: async () => { s.aOk = true; s.a.simmer(); await wait(0.4); } } });
    const bx = X(0.46); s.b = pot(bx, gy(bx)); s.b.raw();
    R.thing({ id: 'potB', name: 'the cold pot', x: bx, y: gy(bx) - 40, w: 80, h: 80, moments: [],
      on: { heat: async () => { s.bOk = true; s.b.simmer(); await wait(0.4); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Pots, sun, mist: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state;
    if (heats(s.A) < 2 && !s.aOk) { s.aOk = true; s.a.simmer(); } // the extra heat lifted off: it settles
    if (!(s.aOk && s.bOk)) return null;
    s.done = true; await wait(1.4); return 'solved';
  },
  async failBeat() { await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; },
};
