// The set piece (S6, frame BM9): float. The bridge, every rule at once. Each wave the rules head paints purple weight
// onto the next stone of the line as it goes in; lift it off and give it to the sea, and the line holds. Three waves,
// one per announcement from the rules head; the last one is the tide. Stones are drawn placeholders.
import { gsap, wait, onClear, G } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { stone } from './shore-props.js';
import { X, wy } from './shore-room.js';

function wave(n) {
  return {
    id: 'S6', place: 'southern-shore', time: 12 + n, breath: 6,
    string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
    flags: { chain: true },
    hint: { thing: 'stone' },
    fragment: n === 3 ? 'floating' : null,
    solve: [[['stone', 'sea']]],
    build(R) {
      const s = R.state;
      for (let i = 0; i < n + 1; i++) stone(X(0.64 + i * 0.07), wy(X(0.64 + i * 0.07))); // the line so far
      const sx = X(0.64 + (n + 1) * 0.07); s.st = stone(sx, wy(sx), { purple: true, stamp: n === 2 ? 'PENDING' : '' });
      R.thing({ id: 'stone', name: 'the next stone', x: sx, y: wy(sx) - 20, w: 80, h: 50, moments: [{ tag: 'weight', purple: true }] });
      const ex = X(0.5);
      R.thing({ id: 'sea', name: 'the sea', x: ex, y: wy(X(0.62)) + 30, w: 120, h: 50, moments: [],
        on: { weight: async () => { s.done = true; cue('splash'); await wait(0.5); } } });
      s.k = 0;
      s.tags = [placeholderTag(G.screen.hud, 'Stones: drawn placeholders', 0.02, 0.86)];
      onClear(() => s.tags.forEach((t) => t.remove()));
    },
    async intro(R) {
      await line(['S6.1', 'S6.2', 'S6.3'][n - 1], null, { at: [0.06, 0.12, 0.4], auto: true }); /* uses S6.1 S6.2 S6.3 */ // the rules head
      R.state.going = true;
    },
    tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / (16 - n * 2); gsap.set(s.st.s, { y: s.k * 40 }); if (s.k >= 1) R.fail(); },
    async thaw(R) { const s = R.state; if (!s.done) return null; s.st.clean(); s.st.float(); await wait(0.9); return 'solved'; },
    async failBeat(R) { cue('splash'); R.state.st.sink(0.6); await wait(0.6, 'wall'); },
    take(R) { return { k: R.state.k }; },
    give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; gsap.set(s.st.s, { y: s.k * 40, opacity: 1 }); },
  };
}
export const STONE1 = wave(1), STONE2 = wave(2), STONE3 = wave(3);
