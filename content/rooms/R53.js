// Room R53, thief, fire, sage (frames R53a to R53e). Three things at once, two hands: a monkey is creeping to the
// fruit basket, the hut's thatch has caught (purple heat), and a sage walks back from his bath, who is not a problem.
//   way one: the woodpile's weight to the monkey (he sits down, too heavy to run) and the rain barrel's cool to the
//            thatch fire; the sage notices nothing: "Adequate."
//   way two: the hanging basket's falling to the monkey (it drops over him), and the barrel's cool to the fire; the
//            sage asks why the basket is chattering
// Props and the monkey are drawn placeholders; the sage is a stand-in.
import { G, gsap, wait, each, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { line } from '../../engine/lines.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { barrel, woodpile, thatchFire, hookBasket, monkey, fruit } from './forest-kitchen-props.js';

const READY = 22;
export default {
  id: 'R53', place: 'panchavati', time: 12.5, breath: 9,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  flags: { two: true },
  hint: { thing: 'fire', line: 'R53b.1' },
  tear: { line: 'TR53.1', map: 'flags' },
  fragment: 'weight',
  solve: [[['woodpile'], ['barrel'], ['fire'], ['thief']], [['basket'], ['barrel'], ['fire'], ['thief']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const wx = X(0.2); woodpile(wx, gy(wx));
    R.thing({ id: 'woodpile', name: 'the woodpile', x: wx, y: gy(wx) - 30, w: 80, h: 60, moments: [{ tag: 'weight' }] });
    const bx = X(0.28); barrel(bx, gy(bx));
    R.thing({ id: 'barrel', name: 'the rain barrel', x: bx, y: gy(bx) - 40, w: 60, h: 80, moments: [{ tag: 'cool' }] });
    const fx = X(0.4); s.fire = thatchFire(fx, gy(fx) - 150);
    s.F = R.thing({ id: 'fire', name: 'the thatch fire', x: fx, y: gy(fx) - 190, w: 140, h: 80, moments: [{ tag: 'heat', purple: true }],
      on: { cool: async () => { s.out = true; s.fire.out(); await wait(0.5); } } });
    const kx = X(0.56); s.bk = hookBasket(kx, gy(kx) - 200);
    R.thing({ id: 'basket', name: 'the basket on a hook', x: kx, y: gy(kx) - 220, w: 60, h: 50, moments: [{ tag: 'falling' }] });
    fruit(X(0.74), gy(X(0.74)));
    const m = (s.m = monkey(X(0.5), gy(X(0.5))));
    const fig = { get x() { return m.x; }, get y() { return m.y; } };
    R.thing({ id: 'thief', name: 'the monkey thief', fig, w: 50, h: 70, moments: [],
      on: {
        weight: async () => { s.caught = 'heavy'; m.sit(); await wait(0.5); },
        falling: async () => { s.caught = 'basket'; gsap.set(s.bk.bk, { x: m.x - X(0.56), y: 0 }); s.bk.drop(gy(m.x) - gy(X(0.56)) + 200 - 40); await wait(0.6); },
      } });
    const stop = each((dt) => { m.y = gy(m.x); m.set(); if (!clocks.frozen && s.going && !s.caught && !s.done) m.x += 12 * dt; }); onClear(stop);
    s.sage = cast('forestsage', X(0.96), { face: -1 });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Props and the monkey: drawn placeholders; the sage is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; R.state.sage.motion.walk = 1; },
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return;
    s.k = Math.min(1, s.k + dt / READY); s.sage.x = G.W * (0.96 - 0.14 * s.k); if (!s.out) s.fire.grow(s.k);
    if (s.k >= 1 || s.m.x >= G.W * 0.72) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.out && !s.F.moments.some((m) => m.purple)) { s.out = true; s.fire.out(); }
    if (!(s.out && s.caught)) return null;
    s.done = true; s.sage.motion.walk = 0;
    await wait(0.8);
    await line('R53d.1', s.sage, { auto: true }); // the sage, noticing nothing
    return 'solved';
  },
  async failBeat() { await wait(0.5, 'wall'); },
  take(R) { const s = R.state; return { k: s.k, x: s.m.x }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.m.x = Math.min(st ? st.x : G.W * 0.5, G.W * 0.6); s.done = false; s.fire.reset(); },
};
