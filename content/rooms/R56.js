// The set piece (P6, frame BM5): two hands on the golden deer. The hungry head's cooking show has the deer on the
// counter, held still with purple stillness and cooked with purple heat. Lift both off in one breath (two hands) and
// set them down anywhere, so it runs as the story says. Three waves, one per instruction from the chef head.
// The deer, counter and pan are drawn placeholders.
import { G, wait, onClear } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { goldenDeer, stove, barrel } from './forest-kitchen-props.js';

function wave(n) {
  return {
    id: 'P6', place: 'panchavati-clearing', time: 12, breath: 8,
    string: { x: 0.16 }, start: { x: 0.01, walk: 0.1 },
    flags: { two: true },
    hint: { thing: 'deer' },
    fragment: n === 3 ? 'heat' : null,
    solve: [[['deer'], ['deer'], ['pan'], ['barrel']]],
    build(R) {
      const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
      const dx = X([0.6, 0.66, 0.54][n - 1]); s.deer = goldenDeer(dx, gy(dx));
      s.D = R.thing({ id: 'deer', name: 'the golden deer', x: dx, y: gy(dx) - 60, w: 120, h: 110, moments: [{ tag: 'heat', purple: true }, { tag: 'stillness', purple: true }] });
      const px = X(0.34); stove(px, gy(px));
      R.thing({ id: 'pan', name: 'the empty stove', x: px, y: gy(px) - 20, w: 80, h: 40, moments: [] });
      const bx = X(0.84); barrel(bx, gy(bx));
      R.thing({ id: 'barrel', name: 'the water barrel', x: bx, y: gy(bx) - 40, w: 60, h: 80, moments: [] });
      s.k = 0;
      s.tags = [placeholderTag(G.screen.hud, 'The deer, stove and barrel: drawn placeholders', 0.02, 0.86)];
      onClear(() => s.tags.forEach((t) => t.remove()));
    },
    async intro(R) {
      await line(['P6.1', 'P6.2', 'P6.3'][n - 1], null, { auto: true }); /* uses P6.1 P6.2 P6.3 */ // the chef head
      R.state.going = true;
    },
    tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k = Math.min(1, s.k + dt / (18 - n * 2)); if (s.k >= 1) R.fail(); },
    async thaw(R) {
      const s = R.state;
      if (s.D.moments.some((m) => m.purple)) return null;
      s.done = true; cue('whoosh'); s.deer.leap(); // free: it runs as the story says
      await wait(1.2); return 'solved';
    },
    async failBeat() { cue('heat'); await wait(0.5, 'wall'); },
    take(R) { return { k: R.state.k }; },
    give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; },
  };
}
export const DEER1 = wave(1), DEER2 = wave(2), DEER3 = wave(3);
