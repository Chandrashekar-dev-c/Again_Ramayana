// Room R93, move the counter (frames R93a to R93e). A permits counter sits exactly where the bridge starts.
//   way one: the breaking wave's force to the counter: it shoves the counter up the beach, clerk and all, still stamping
//   way two: the leaves' floating to the counter: it floats away on the tide. BACK IN FIVE MINUTES
// Counter, wave and leaves are drawn placeholders; the clerk is a stand-in.
import { gsap, wait, onClear, G } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { counter, wave, leaves } from './shore-props.js';
import { X, gy, wy } from './shore-room.js';

const READY = 22;
export default {
  id: 'R93', place: 'southern-shore', time: 12, breath: 8,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'wave', line: 'R93b.1' },
  tear: { line: 'TR93.1', map: 'flags' },
  fragment: 'force',
  solve: [[['wave', 'counter']], [['leaves', 'counter']]],
  build(R) {
    const s = R.state;
    const cx = (s.cx = X(0.56)); s.c = counter(cx, gy(cx), 'PERMITS');
    s.clerk = cast('minion', cx + 30, { face: -1, key: 'clerk', scale: 0.8 });
    gsap.to(s.clerk, { y: '-=8', duration: 0.25, yoyo: true, repeat: -1 }); // stamping
    const on = {
      force: async () => { s.done = 'force'; cue('splash'); gsap.to([s.c.inner], { x: X(0.3) - cx, duration: 1.1, ease: 'power2.out' }); gsap.to(s.clerk, { x: X(0.3) + 30, duration: 1.1, ease: 'power2.out' }); await wait(1.1); await line('R93d.1', null, { at: [0.06, 0.12, 0.4], auto: true }); },
      floating: async () => { s.done = 'float'; s.c.sign.textContent = 'BACK IN FIVE MINUTES'; gsap.to(s.c.inner, { x: X(0.98) - cx, y: wy(X(0.98)) - gy(cx) - 20, duration: 2.4, ease: 'sine.inOut' }); gsap.killTweensOf(s.clerk); gsap.to(s.clerk, { x: X(0.98), y: s.clerk.y - 20, duration: 2.4, ease: 'sine.inOut' }); await wait(1.4); },
    };
    R.thing({ id: 'counter', name: 'the permits counter', x: cx, y: gy(cx) - 60, w: 150, h: 130, moments: [], on });
    const wx = X(0.74); wave(wx, wy(wx));
    R.thing({ id: 'wave', name: 'the breaking wave', x: wx, y: wy(wx) - 30, w: 120, h: 60, moments: [{ tag: 'force' }] });
    const lx = X(0.88); leaves(lx, wy(lx));
    R.thing({ id: 'leaves', name: 'the leaves', x: lx, y: wy(lx) - 10, w: 100, h: 30, moments: [{ tag: 'floating' }] });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Counter, wave, leaves: drawn placeholders; the clerk is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) { if (!R.state.done) return null; await wait(0.6); return 'solved'; },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; },
};
