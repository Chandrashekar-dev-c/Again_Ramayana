// The set piece (E6, frame E6): reverse the poet's purple twists out of the palace before they air. Three waves, three
// rooms in a row: each time the poet head announces a twist, and a purple scroll with it unrolls down from the
// ceiling on a purple fall. Lift the fall, flip it, lend it back, and the twist rolls back up and out before it lands.
// The scrolls are drawn placeholders.
import { G, wait, onClear } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { soundWord } from './forest-props.js';
import { twistScroll } from './palace-props.js';

const AT = [0.5, 0.66, 0.4];
function wave(n) {
  return {
    id: 'E6', place: 'palace-corridor', time: 21, breath: 7,
    string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
    flags: { reverse: true },
    hint: { thing: 'twist' },
    fragment: n === 3 ? 'falling' : null,
    solve: [[['twist', 'twist', 'rev']]],
    build(R) {
      const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
      const x = X(AT[n - 1]), top = 40, floor = gy(x);
      s.sc = twistScroll(x, top, floor, 'TWIST!');
      s.H = floor - top - 60;
      const fig = { get x() { return x; }, get y() { return top + s.H * s.k + 35; } };
      s.tT = R.thing({ id: 'twist', name: 'the purple twist', fig, w: 150, h: 70, moments: [{ tag: 'falling', purple: true }],
        on: { floating: async () => { s.done = true; cue('whoosh'); s.sc.up(1); await wait(1); } } });
      s.k = 0; s.sc.down(0);
      s.tags = [placeholderTag(G.screen.hud, 'The twist scrolls: drawn placeholders', 0.02, 0.86)];
      onClear(() => s.tags.forEach((t) => t.remove()));
    },
    async intro(R) {
      await line(['E6.1', 'E6.2', 'E6.3'][n - 1], null, { auto: true }); /* uses E6.1 E6.2 E6.3 */ // the poet head, pitching
      R.state.going = true;
    },
    tick(R, dt) {
      const s = R.state; if (!s.going || s.done) return;
      s.k = Math.min(1, s.k + dt / (16 - n * 2)); s.sc.down(s.k); // each twist comes down a little faster
      if (s.k >= 1) R.fail();
    },
    async thaw(R) {
      const s = R.state;
      if (!s.done && !s.tT.moments.some((m) => m.purple)) { s.done = true; s.sc.up(1); } // lifted out and set down elsewhere
      if (!s.done) return null;
      await wait(1);
      return 'solved';
    },
    async failBeat(R) { cue('slam'); soundWord(R.state.tT.cx, G.H * 0.3, 'ON AIR', 'ph-sound big'); await wait(0.5, 'wall'); },
    take(R) { return { k: R.state.k }; },
    give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.sc.down(s.k); s.done = false; },
  };
}
export const TWIST1 = wave(1), TWIST2 = wave(2), TWIST3 = wave(3);
