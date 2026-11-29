// Room R82, turn the patrol (frames R82a to R82e). A patrol is coming along the roofs toward Narada.
//   way one: the loose roof tile's falling to the pot behind them: it smashes; they turn and run the wrong way
//   way two: the sea wind's sound in the alley to the chimney: it moans like a ghost; the patrol decides to patrol
//            somewhere else
// Tile, pot and chimney are drawn placeholders; the patrol are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { soundWord } from './forest-props.js';
import { tile, ledgePot, chimney } from './lanka-props.js';

export default {
  id: 'R82', place: 'lanka-roofs', time: 22, breath: 7,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'tile', line: 'R82b.1' },
  tear: { line: 'TR82.1', map: 'flags' },
  fragment: 'falling',
  solve: [[['tile', 'pot']], [['wind', 'chimney']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const tx = X(0.3); tile(tx, gy(tx) - 150);
    R.thing({ id: 'tile', name: 'the loose roof tile', x: tx, y: gy(tx) - 156, w: 40, h: 20, moments: [{ tag: 'falling' }] });
    R.thing({ id: 'wind', name: 'the sea wind in the alley', x: X(0.42), y: gy(X(0.42)) - 60, w: 100, h: 80, moments: [{ tag: 'sound' }] });
    const cx = X(0.52); s.ch = chimney(cx, gy(cx));
    R.thing({ id: 'chimney', name: 'the chimney', x: cx, y: gy(cx) - 60, w: 50, h: 110, moments: [],
      on: { sound: async () => { s.done = 'ghost'; soundWord(cx, gy(cx) - 150, 'oooOOOooo'); await wait(0.8); } } });
    const px = X(0.94); s.pot = ledgePot(px, gy(px));
    R.thing({ id: 'pot', name: 'the pot behind them', x: px, y: gy(px) - 20, w: 40, h: 40, moments: [],
      on: { falling: async () => { s.done = 'smash'; s.pot.smash(); cue('crack'); await wait(0.4); } } });
    s.p = [0.78, 0.84].map((f, i) => { const q = cast('nightguard', X(f), { face: -1, key: 'pat' + i, scale: 0.85 }); q.motion.walk = 1; return q; });
    s.tags = [placeholderTag(G.screen.hud, 'Tile, pot, chimney: drawn placeholders; the patrol are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return;
    s.p.forEach((q) => { q.x -= 14 * dt; });
    if (s.p[0].x <= R.narada.x + 90) R.fail();
  },
  async thaw(R) {
    const s = R.state; if (!s.done) return null;
    s.p.forEach((q) => { q.react('bhaya', 1); if (s.done === 'smash') q.face(1); else q.face(1); q.motion.walk = 1; gsap.to(q, { x: G.W * 1.1, duration: 2.4, ease: 'power1.in' }); }); // the wrong way, or somewhere else
    await wait(1.6); return 'solved';
  },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { x: R.state.p.map((q) => q.x) }; },
  give(R, st) { const s = R.state; if (st) s.p.forEach((q, i) => { q.x = Math.max(st.x[i], R.narada.x + 260); q.face(-1); q.motion.walk = 1; }); s.done = null; },
};
