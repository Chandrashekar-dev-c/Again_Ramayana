// Room R2A1, the runaway cart (frames R2A1a to R2A1e). The lane runs downhill left to right. A cow lies across the
// top of the lane; a watchman sleeps on his step; a ghee cart breaks loose and rolls toward the crowd at the bottom.
//   way one: lift stillness off the cow, lend it to the cart (R2A1c, R2A1d)
//   way two: lift stillness off the sleeping watchman, lend it to the cart; he wakes, startled (R2A1e)
// The cow and the cart are drawn placeholders, marked as such; the watchman and the crowd are procedural stand-ins.
import { G, gsap, wait, svgEl, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { line } from '../../engine/lines.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';

const INK = { stroke: '#2a1d17', 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
export function drawCow(x, y) {
  const g = svgEl('g', { class: 'ph-cow', transform: `translate(${x},${y}) scale(-1,1)` }, G.under); // faces down the lane
  svgEl('ellipse', { cx: 0, cy: -26, rx: 70, ry: 28, fill: '#f4ecdc', ...INK }, g); // lying down, legs tucked
  svgEl('ellipse', { cx: -18, cy: -30, rx: 16, ry: 10, fill: '#c8a07a', stroke: 'none' }, g);
  svgEl('path', { d: 'M-66,-34 q-30,-6 -34,14 q8,12 28,6 z', fill: '#f4ecdc', ...INK }, g); // the head, resting
  svgEl('path', { d: 'M-84,-38 q-6,-16 4,-20 M-70,-40 q2,-16 12,-16', fill: 'none', ...INK }, g); // horns
  svgEl('path', { d: 'M68,-30 q20,10 10,26', fill: 'none', ...INK }, g); // tail
  svgEl('circle', { cx: -88, cy: -24, r: 2.4, fill: '#2a1d17' }, g);
  return g;
}
export function drawCart() {
  const g = svgEl('g', { class: 'ph-cart' }, G.under);
  const body = svgEl('g', {}, g);
  svgEl('path', { d: 'M-62,-58 h124 l-8,30 h-108 z', fill: '#a8783a', ...INK }, body);
  for (const px of [-36, 0, 36]) svgEl('ellipse', { cx: px, cy: -66, rx: 16, ry: 12, fill: '#e8b23a', ...INK }, body); // pots of ghee
  svgEl('path', { d: 'M-62,-44 l-40,-14', fill: 'none', ...INK }, body); // the shaft
  const wheels = [-38, 38].map((wx) => { const w = svgEl('g', { transform: `translate(${wx},-24)` }, body); svgEl('circle', { r: 22, fill: 'none', ...INK, 'stroke-width': 4 }, w); svgEl('path', { d: 'M-22,0 h44 M0,-22 v44', ...INK }, w); return { el: w, wx }; });
  return { g, body, wheels };
}

export default {
  id: 'R2A1', place: 'ayodhya-lane', time: 8.2, breath: 8,
  string: { x: 0.25 }, start: { x: 0.01, walk: 0.18 },
  ground: {},
  hint: { thing: 'cow', line: 'R2A1b.1' },
  tear: { line: 'TR2A1.1', map: 'cart' },
  fragment: 'stillness',
  solve: [[['cow', 'cart']], [['watchman', 'cart']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x);
    const s = R.state;
    // the cow across the top of the lane
    const cx = X(0.07);
    s.cowEl = drawCow(cx, gy(cx));
    R.thing({ id: 'cow', name: 'the cow', x: cx, y: gy(cx) - 40, w: 150, h: 70, stand: 125, moments: [{ tag: 'stillness' }] });
    // the watchman asleep on his step
    const wx = X(0.42);
    const w = (s.watchman = cast('watchman', wx, { face: 1 }));
    w.pose('sit', { duration: 0.01 }); w.feel('sleepy', 1);
    R.thing({ id: 'watchman', name: 'the watchman', fig: w, w: 70, h: 120, moments: [{ tag: 'stillness' }] });
    // the crowd at the bottom of the hill
    s.crowd = [0.86, 0.9, 0.94, 0.97].map((f, i) => { const c = cast('folk' + i, X(f), { face: -1 }); c.feel('hasya', 0.4); return c; });
    // the ghee cart, near the top, held by a stone
    const cart = (s.cart = { x: X(0.33), v: 0, el: drawCart(), stopped: false, get y() { return gy(this.x); } });
    s.cartThing = R.thing({ id: 'cart', name: 'the ghee cart', fig: cart, w: 130, h: 90, moments: [{ tag: 'force' }] });
    s.crowdX = X(0.84);
    const place = () => {
      const x = cart.x, y = gy(x), a = Math.atan2(gy(x + 30) - gy(x - 30), 60) * 57.3;
      cart.el.g.setAttribute('transform', `translate(${x},${y}) rotate(${a})`);
    };
    place();
    s.place = place;
    s.roll = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Cow and cart: drawn placeholders', 0.02, 0.86)];
    onClear(() => { cart.el.g.remove(); s.cowEl.remove(); s.tags.forEach((t) => t.remove()); });
  },
  async intro(R) {
    // the cart breaks loose and rolls toward the crowd
    await wait(0.5);
    cue('crack');
    R.state.loose = true;
    for (const c of R.state.crowd) c.react('bhaya', 0.6);
  },
  tick(R, dt) {
    const s = R.state, c = s.cart;
    if (!s.loose || c.stopped) return;
    const slope = (G.world.groundAt(c.x + 20) - G.world.groundAt(c.x - 20)) / 40; // downhill to the right is positive
    c.v = Math.min(70, Math.max(0, c.v + (slope * 90 - 4) * dt));
    c.x += c.v * dt;
    s.roll += (c.v * dt) / 22;
    for (const w of c.el.wheels) w.el.setAttribute('transform', `translate(${w.wx},-24) rotate(${(s.roll * 57.3) % 360})`);
    s.place();
    if (c.x >= s.crowdX) R.fail();
  },
  async thaw(R) {
    const s = R.state, cart = s.cartThing;
    if (!cart.lent.includes('stillness')) return null; // nothing that stops it: the world just runs on
    s.cart.stopped = true; s.cart.v = 0;
    const from = R.moments.log.filter((e) => e.lend === 'stillness' && e.to === 'cart').pop()?.from;
    cue('step');
    gsap.fromTo(s.cart.el.body, { rotation: 0 }, { rotation: -4, duration: 0.12, yoyo: true, repeat: 1, svgOrigin: '0 0' }); // stops dead
    for (const c of s.crowd) c.react('vismaya', 0.8);
    await wait(2);
    if (from === 'watchman') {
      const w = s.watchman;
      w.react('bhaya', 1); w.feel('vrida', 0.7);
      w.pose('stand', { duration: 0.25 });
      await wait(1.2); // and pretends he was never asleep
      w.feel('garva', 0.6);
      await wait(0.8);
    } else {
      await line('R2A1d.1', R.narada, { beat: 0.8 }); /* uses BM2A.1 */ // the same line, on the chapter's directed frame
    }
    return 'solved';
  },
  async failBeat(R) {
    cue('crack');
    for (const c of R.state.crowd) c.react('bhaya', 1);
    await wait(0.6, 'wall');
  },
  take(R) { const c = R.state.cart; return { x: c.x, v: c.v }; },
  give(R, s) {
    const c = R.state.cart;
    const st = s || { x: G.W * 0.33, v: 0 };
    c.x = Math.min(st.x, G.W * 0.45); c.v = 0; c.stopped = false; // never closer than halfway down: time to think
    R.state.place();
  },
};
