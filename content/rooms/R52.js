// Room R52, the sizzle (frames R52a to R52e). The hungry head's purple heat is burning both dishes.
//   way one: lift the purple heat off both dishes (two hands) and lend both to the cold stove: it roars into life,
//            and the hungry head's sizzle cooks dinner
//   way two: the rain barrel's cool, twice: one cool to the first dish; then the second dish's purple heat comes off
//            into the barrel. Lunch is lukewarm, and the sages say it is adequate.
// Dishes, stove and barrel are drawn placeholders.
import { G, wait, onClear } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { dish, stove, barrel } from './forest-kitchen-props.js';

const READY = 20;
export default {
  id: 'R52', place: 'panchavati', time: 12, breath: 9,
  string: { x: 0.16 }, start: { x: 0.01, walk: 0.1 },
  flags: { two: true },
  hint: { thing: 'dish1', line: 'R52b.1' },
  tear: { line: 'TR52.1', map: 'flags' },
  fragment: 'heat',
  solve: [[['dish1'], ['dish2'], ['stove'], ['stove']], [['barrel'], ['barrel'], ['dish1'], ['dish2'], ['barrel']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const bx = X(0.24); barrel(bx, gy(bx));
    R.thing({ id: 'barrel', name: 'the rain barrel', x: bx, y: gy(bx) - 40, w: 60, h: 80, moments: [{ tag: 'cool' }, { tag: 'cool' }] });
    s.d = [0.36, 0.5].map((f, i) => {
      const x = X(f), d = dish(x, gy(x) - 6);
      const T = R.thing({ id: 'dish' + (i + 1), name: i ? 'the second dish' : 'the first dish', x, y: gy(x) - 16, w: 70, h: 30, moments: [{ tag: 'heat', purple: true }],
        on: { cool: async () => { T.cooled = true; d.save(); await wait(0.3); } } });
      return { d, T };
    });
    const sx = X(0.66); s.st = stove(sx, gy(sx));
    R.thing({ id: 'stove', name: 'the cold stove', x: sx, y: gy(sx) - 20, w: 80, h: 40, moments: [],
      on: { heat: async () => { if (s.lit) return; s.lit = true; cue('heat'); s.st.light(); await wait(0.6); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Dishes, stove, barrel: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k = Math.min(1, s.k + dt / READY); s.d.forEach(({ d, T }) => { if (!T.cooled && T.moments.some((m) => m.purple)) d.burn(s.k); }); if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state;
    const ok = s.d.every(({ T }) => T.cooled || !T.moments.some((m) => m.purple));
    if (!ok) return null;
    s.done = true; s.d.forEach(({ d }) => d.save());
    await wait(1.4); return 'solved';
  },
  async failBeat() { cue('crack'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; },
};
