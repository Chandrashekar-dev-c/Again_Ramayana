// Room R2A2, the torch and the awning (frames R2A2a to R2A2e; the weather room, WE2A). A raider painted in by the
// strategist lifts his torch toward a cloth awning at the right; a woman's pot waits on a balcony above the middle;
// a water trough stands by the raider; a hot spring gust kicks dust along the street.
//   way one: lift falling off the pot on the balcony, lend it to the raider: the torch drops into the trough (R2A2c, d)
//   way two: lift force off the hot gust, lend it to the raider: it shoves him back into the trough (R2A2e)
// Props are drawn placeholders; the raider is a stand-in figure.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { wind } from '../../engine/weather.js';
import { setLift } from '../../engine/height.js';
import { balcony, pot, awning, trough, torch, dropTorch, dust } from './ayodhya-props.js';

const RAISE = 16; // seconds for the torch to reach the awning

export default {
  id: 'R2A2', place: 'ayodhya-street', time: 12.5, breath: 8,
  string: { x: 0.24 }, start: { x: 0.01, walk: 0.16 },
  ground: () => ({ surfaces: [{ x0: G.W * 0.4, x1: G.W * 0.56, y: G.world.groundAt(G.W * 0.48) - 200 }] }),
  hint: { thing: 'pot', line: 'R2A2b.1' },
  tear: { line: 'TR2A2.1', map: 'awning' },
  fragment: 'falling',
  solve: [[['pot', 'raider']], [['wind', 'raider']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const bal = balcony(X(0.4), X(0.56), gy(X(0.48)) - 200);
    // the woman on the balcony, about to drop a pot: she stands on the second level
    s.woman = cast('gheeseller', X(0.44), { face: 1 }); setLift(s.woman, gy(X(0.44)) - bal.y); // her sister, by the look of her (H2Ab)
    const pt = pot();
    s.pot = R.thing({ id: 'pot', name: 'the pot', x: X(0.51), y: bal.y - 20, w: 50, h: 40, el: pt, moments: [{ tag: 'falling' }] });
    s.aw = awning(X(0.86), gy(X(0.86)));
    s.tr = trough(X(0.73), gy(X(0.73)));
    const r = (s.raider = cast('raider', X(0.79), { face: 1 }));
    r.feel('raudra', 0.5);
    s.torch = torch(r, { purple: true });
    s.gust = wind(R, { x: X(0.62), y: gy(X(0.62)) - 60, dir: 1 });
    s.gust.name = 'the hot gust';
    dust(X(0.3), X(0.95), gy(X(0.6)) - 6);
    const fallsBack = async () => { // both ways end in the trough
      const tr = s.tr;
      r.react('bhaya', 1);
      await dropTorch(s.torch, tr.y);
      cue('splash');
    };
    s.raiderT = R.thing({ id: 'raider', name: 'the raider', fig: r, w: 80, h: 160, moments: [{ tag: 'heat', purple: true }],
      on: {
        falling: async () => { s.how = 'falling'; await fallsBack(); }, // his hand just lets go
        force: async () => { s.how = 'force'; gsap.to(r, { x: s.tr.x, duration: 0.5, ease: 'power2.out' }); await wait(0.3); await fallsBack(); r.feel('vrida', 0.9); },
        heat: async () => {},
      } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Balcony, pot, awning, trough, torch: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) {
    await wait(0.5);
    R.state.raising = true; // he lifts his torch toward the awning
  },
  tick(R, dt) {
    const s = R.state;
    if (!s.raising || s.how) return;
    s.k = Math.min(1, s.k + dt / RAISE);
    s.torch.k = s.k;
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.how && !s.raiderT.moments.some((m) => m.purple)) { s.how = 'lifted'; s.torch.out(); s.raider.feel('vismaya', 0.9); } // the lie lifted off him
    if (!s.how) return null;
    s.raising = false;
    await wait(1.2);
    if (s.how === 'force') { s.raider.face(1); await wait(0.6); } // he walks home wet and coughing dust
    return 'solved';
  },
  async failBeat(R) { cue('heat'); gsap.fromTo(R.state.aw.cloth, { attr: { fill: '#d8742f' } }, { attr: { fill: '#f2a03a' }, duration: 0.3 }); await wait(0.4, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) {
    const s = R.state;
    s.k = Math.min(st ? st.k : 0, 0.5); s.torch.k = s.k; s.how = null; s.torch.held = true; s.torch.relight();
    gsap.set(s.aw.cloth, { attr: { fill: '#d8742f' } });
  },
};
