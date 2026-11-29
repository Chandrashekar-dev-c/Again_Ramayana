// Room R91, sinking stones (frames R91a to R91e). The rules head painted purple weight onto the approved stones.
//   way one: the stone's purple weight to the permits counter: the stone bobs up; the counter, suddenly heavy, slides
//            down the beach into the shallows and sinks to its sign
//   way two: the stone's purple weight to the sea, which does not mind: the stone, clean again, floats
// Stones, counter and sea are drawn placeholders.
import { gsap, wait, onClear, G } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { stone, counter } from './shore-props.js';
import { X, gy, wy } from './shore-room.js';

const READY = 20;
export default {
  id: 'R91', place: 'southern-shore', time: 10, breath: 8,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'stone', line: 'R91b.1' },
  tear: { line: 'TR91.1', map: 'flags' },
  fragment: 'weight',
  solve: [[['stone', 'counter']], [['stone', 'sea']]],
  build(R) {
    const s = R.state;
    const sx = X(0.7); s.st = stone(sx, wy(sx), { purple: true });
    R.thing({ id: 'stone', name: 'the sinking stone', x: sx, y: wy(sx) - 20, w: 80, h: 50, moments: [{ tag: 'weight', purple: true }] });
    const cx = X(0.4); s.c = counter(cx, gy(cx));
    R.thing({ id: 'counter', name: 'the permits counter', x: cx, y: gy(cx) - 60, w: 150, h: 130, moments: [],
      on: { weight: async () => { s.done = 'counter'; cue('thud'); gsap.to(s.c.inner, { x: X(0.62) - cx, duration: 1.2, ease: 'power1.in' }); await wait(1.2); gsap.to(s.c.inner, { y: 110, duration: 1, ease: 'power2.in' }); await wait(0.6); } } });
    const ex = X(0.9);
    R.thing({ id: 'sea', name: 'the sea', x: ex, y: wy(ex) + 20, w: 160, h: 60, moments: [],
      on: { weight: async () => { s.done = 'sea'; cue('splash'); await wait(0.6); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Stones, counter, sea: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; gsap.set(s.st.s, { y: s.k * 40 }); if (s.k >= 1) R.fail(); },
  async thaw(R) { const s = R.state; if (!s.done) return null; s.st.clean(); s.st.float(); await wait(1); return 'solved'; },
  async failBeat(R) { cue('splash'); R.state.st.sink(0.6); await wait(0.6, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; gsap.set(s.st.s, { y: s.k * 40, opacity: 1 }); gsap.set(s.c.inner, { x: 0, y: 0 }); },
};
