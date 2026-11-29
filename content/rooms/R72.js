// Room R72, the boulder and the queue (frames R72a to R72e). A boulder, with the fighter head's purple push in it, is
// rolling down the slope at the queue for the recruitment desk.
//   way one: the boulder's force to the empty cart: the boulder stops; the cart rattles off into the bushes; the
//            queue does not notice
//   way two: the log's stillness to the boulder: it stops dead on the slope, as if it had never been a boulder
// Boulder, cart and log are drawn placeholders; the queue are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { rollingBoulder, cart, log } from './kishkindha-props.js';

const READY = 20;
export default {
  id: 'R72', place: 'kishkindha-slope', time: 11.5, breath: 7,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'boulder', line: 'R72b.1' },
  tear: { line: 'TR72.1', map: 'flags' },
  fragment: 'force',
  solve: [[['boulder', 'cart']], [['log', 'boulder']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const lx = X(0.18); log(lx, gy(lx));
    R.thing({ id: 'log', name: 'the log', x: lx, y: gy(lx) - 14, w: 120, h: 30, moments: [{ tag: 'stillness' }] });
    s.x0 = X(0.34); s.x1 = X(0.7); s.bx = s.x0;
    s.b = rollingBoulder(s.x0, gy(s.x0));
    const fig = { get x() { return s.bx; }, get y() { return gy(s.bx); } };
    s.B = R.thing({ id: 'boulder', name: 'the rolling boulder', fig, w: 96, h: 96, moments: [{ tag: 'force', purple: true }],
      on: { stillness: async () => { s.done = 'still'; cue('thud'); await wait(0.4); } } });
    const cx = X(0.56); s.cartEl = cart(cx, gy(cx));
    R.thing({ id: 'cart', name: 'the empty cart', x: cx, y: gy(cx) - 40, w: 100, h: 60, moments: [],
      on: { force: async () => { s.done = 'cart'; cue('whoosh'); await new Promise((r) => gsap.to(s.cartEl, { x: `+=${G.W * 0.3}`, rotation: 8, duration: 1, ease: 'power2.in', onComplete: r })); gsap.set(s.cartEl, { opacity: 0 }); } } });
    s.queue = [0.8, 0.86, 0.92].map((f, i) => cast(i === 1 ? 'youngvanara' : 'vanaraclerk', X(f), { face: 1, key: 'q' + i, scale: 0.85 }));
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Boulder, cart, log: drawn placeholders; the queue are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return;
    if (!s.B.moments.some((m) => m.tag === 'force')) return; // its push lifted out: it stays where it is
    s.k = Math.min(1, s.k + dt / READY); s.bx = s.x0 + (s.x1 - s.x0) * s.k;
    s.b.set(s.bx, G.world.groundAt(s.bx), s.k * 900);
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.done && !s.B.moments.some((m) => m.tag === 'force')) s.done = 'lifted';
    if (!s.done) return null;
    await wait(1.2); return 'solved';
  },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.bx = s.x0 + (s.x1 - s.x0) * s.k; s.b.set(s.bx, G.world.groundAt(s.bx), s.k * 900); s.done = null; },
};
