// Room R2A4, two in one breath (frames R2A4a to R2A4e). A ghee cart rolls from the top of a lane that falls toward
// the gate; a raider raises a torch at the right; the cow and a balcony pot are between. One freeze point and a short
// breath: both problems in one freeze.
//   way one: the cow's stillness to the cart, then the pot's falling to the raider: the cart stops, the torch drops
//   way two: the pot's falling to the cart, the cow's stillness to the raider: the cart tips its load harmlessly, and
//            the raider stands still as a post
// The strategist's whisper opens the room (R2A4a.1). Props are drawn placeholders.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { line } from '../../engine/lines.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { drawCow, drawCart } from './R2A1.js';
import { balcony, pot, awning, torch, dropTorch } from './ayodhya-props.js';

const RAISE = 18, GATE = 0.84;

export default {
  id: 'R2A4', place: 'ayodhya-gate', time: 15.5, breath: 6,
  string: { x: 0.3 }, start: { x: 0.01, walk: 0.22 },
  ground: () => ({ surfaces: [{ x0: G.W * 0.46, x1: G.W * 0.58, y: G.world.groundAt(G.W * 0.52) - 210 }] }),
  hint: { thing: 'cow', line: 'R2A4b.1' },
  tear: { line: 'TR2A4.1', map: 'flags' },
  fragment: 'force',
  solve: [[['cow', 'cart'], ['pot', 'raider']], [['pot', 'cart'], ['cow', 'raider']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const cx = X(0.4);
    s.cowEl = drawCow(cx, gy(cx) - 20);
    R.thing({ id: 'cow', name: 'the cow', x: cx, y: gy(cx) - 60, w: 150, h: 70, moments: [{ tag: 'stillness' }] });
    const bal = balcony(X(0.46), X(0.58), gy(X(0.52)) - 210);
    s.pot = R.thing({ id: 'pot', name: 'the pot', x: X(0.53), y: bal.y - 20, w: 50, h: 40, el: pot(), moments: [{ tag: 'falling' }] });
    s.aw = awning(X(0.86), gy(X(0.86)));
    const r = (s.raider = cast('raider', X(0.78), { face: 1 }));
    r.feel('raudra', 0.5);
    s.torch = torch(r, { purple: true });
    s.raiderT = R.thing({ id: 'raider', name: 'the raider', fig: r, w: 80, h: 160, moments: [{ tag: 'heat', purple: true }],
      on: {
        falling: async () => { s.raiderDone = 'falling'; r.react('bhaya', 1); await dropTorch(s.torch, gy(r.x) - 6, { wet: false }); s.torch.out(); },
        stillness: async () => { s.raiderDone = 'stillness'; s.torch.out(); r.feel('vismaya', 0.4); }, // still as a post: the torch gutters
        heat: async () => {},
      } });
    const cart = (s.cart = { x: X(0.16), v: 0, el: drawCart(), get y() { return gy(this.x); } });
    s.cartT = R.thing({ id: 'cart', name: 'the ghee cart', fig: cart, w: 130, h: 90, moments: [{ tag: 'force' }],
      on: {
        stillness: async () => { s.cartDone = 'stillness'; cart.v = 0; cue('step'); },
        falling: async () => { s.cartDone = 'falling'; cart.v = 0; cue('thud'); gsap.to(cart.el.body, { rotation: 24, duration: 0.35, svgOrigin: '0 0', ease: 'power2.in' }); }, // tips its load, harmlessly
      } });
    s.place = () => { const x = cart.x, a = Math.atan2(gy(x + 30) - gy(x - 30), 60) * 57.3; cart.el.g.setAttribute('transform', `translate(${x},${gy(x)}) rotate(${a})`); };
    s.place();
    s.k = 0; s.roll = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Cow, cart, balcony, pot, awning, torch: drawn placeholders', 0.02, 0.86)];
    onClear(() => { cart.el.g.remove(); s.cowEl.remove(); s.tags.forEach((t) => t.remove()); });
  },
  async intro(R) {
    await line('R2A4a.1', null, { auto: true }); // the strategist, close to the ear
    cue('crack');
    R.state.going = true;
  },
  tick(R, dt) {
    const s = R.state, c = s.cart;
    if (!s.going) return;
    if (!s.cartDone) {
      const slope = (G.world.groundAt(c.x + 20) - G.world.groundAt(c.x - 20)) / 40;
      c.v = Math.min(80, Math.max(0, c.v + (slope * 90 - 4) * dt));
      c.x += c.v * dt; s.roll += (c.v * dt) / 22;
      for (const w of c.el.wheels) w.el.setAttribute('transform', `translate(${w.wx},-24) rotate(${(s.roll * 57.3) % 360})`);
      s.place();
      if (c.x >= G.W * GATE) R.fail();
    }
    if (!s.raiderDone) { s.k = Math.min(1, s.k + dt / RAISE); s.torch.k = s.k; if (s.k >= 1) R.fail(); }
  },
  async thaw(R) {
    const s = R.state;
    if (!s.raiderDone && !s.raiderT.moments.some((m) => m.purple)) { s.raiderDone = 'lifted'; s.torch.out(); }
    if (!(s.cartDone && s.raiderDone)) return null; // one problem left: the world runs on and the other one wins
    await wait(2);
    return 'solved';
  },
  async failBeat() { cue('crack'); await wait(0.5, 'wall'); },
  take(R) { const s = R.state; return { x: s.cart.x, k: s.k }; },
  give(R, st) {
    const s = R.state, X = (f) => f * G.W;
    s.cart.x = Math.min(st ? st.x : X(0.16), X(0.4)); s.cart.v = 0; s.place();
    gsap.set(s.cart.el.body, { rotation: 0 });
    s.k = Math.min(st ? st.k : 0, 0.5); s.torch.k = s.k; s.torch.held = true; s.torch.relight();
    s.cartDone = null; s.raiderDone = null;
  },
};
