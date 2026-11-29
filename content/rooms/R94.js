// Room R94, high tide (frames R94a to R94e). The last stone, the tide and the thunder, all at once. Two hands, and
// reverse.
//   way one: the still lagoon's hush to the purple thunder, and the stone's purple weight into the lagoon: the last
//            stone, clean, floats into place. The bridge is whole
//   way two: the stone's purple weight, reversed into floating, back to the stone: the rules head's own ink carries
//            the last stone home
// Stone, lagoon and thunder are drawn placeholders.
import { gsap, wait, onClear, G } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { thunderCloud } from './palace-props.js';
import { stone, lagoon } from './shore-props.js';
import { X, gy, wy } from './shore-room.js';

const READY = 24;
export default {
  id: 'R94', place: 'southern-shore', time: 15, breath: 10,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  flags: { two: true, reverse: true },
  hint: { thing: 'stone', line: 'R94b.1' },
  tear: { line: 'TR94.1', map: 'flags' },
  fragment: 'hush',
  solve: [[['lagoon'], ['stone'], ['lagoon'], ['thunder']], [['stone'], ['flip'], ['stone']]],
  build(R) {
    const s = R.state;
    [0.66, 0.74].forEach((f) => stone(X(f), wy(X(f)))); // the bridge so far
    const sx = X(0.84); s.st = stone(sx, wy(sx), { purple: true }); // the last stone
    R.thing({ id: 'stone', name: 'the last stone', x: sx, y: wy(sx) - 20, w: 80, h: 50, moments: [{ tag: 'weight', purple: true }],
      on: { floating: async () => { s.done = 'rev'; s.st.clean(); s.st.float(); gsap.to(s.st.el, { x: `-=${X(0.02)}`, duration: 1 }); await wait(1); } } });
    const lx = X(0.36); lagoon(lx - 70, lx + 70, gy(lx) - 4);
    R.thing({ id: 'lagoon', name: 'the still lagoon', x: lx, y: gy(lx) - 10, w: 140, h: 30, moments: [{ tag: 'hush' }],
      on: { weight: async () => { s.done = s.done || 'two'; cue('splash'); await wait(0.4); } } });
    s.th = thunderCloud(X(0.62), 150);
    R.thing({ id: 'thunder', name: 'the purple thunder', x: X(0.62), y: 130, w: 200, h: 90, sky: true, moments: [],
      on: { hush: async () => { s.hushed = true; gsap.to(s.th.el, { opacity: 0.3, duration: 0.8 }); await wait(0.4); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Stone, lagoon, thunder: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; gsap.set(s.st.s, { y: s.k * 40 });
    s.tf = (s.tf || 0) + dt; if (!s.hushed && s.tf > 2.5) { s.tf = 0; s.th.flash(); cue('crack'); } // the thunder, every few seconds
    if (s.k >= 1) R.fail();
  },
  async thaw(R) { const s = R.state; if (!s.done) return null; if (s.done === 'two') { s.st.clean(); s.st.float(); } cue('chime'); await wait(1); return 'solved'; },
  async failBeat(R) { cue('splash'); R.state.st.sink(0.6); await wait(0.6, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; gsap.set(s.st.s, { y: s.k * 40, opacity: 1 }); },
};
