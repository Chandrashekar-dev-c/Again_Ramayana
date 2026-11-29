// Room R74, up to the lookout (frames R74a to R74e). Narada needs to reach the lookout ledge on top of the cliff.
//   way one (chain): the falling coconut's force to the seesaw log, then on from the seesaw to Narada: it flings him
//            up onto the ledge
//   way two: the low monsoon cloud's floating to Narada: he rises with it until he is level with the ledge, and steps
//            off onto it, damp and dignified
// Coconut, seesaw and cloud are drawn placeholders.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { coconut, seesaw, lowCloud } from './kishkindha-props.js';
import { leap } from './kish-leap.js';

const READY = 24;
export default {
  id: 'R74', place: 'kishkindha-cliff', time: 15, breath: 9,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  flags: { chain: true },
  hint: { thing: 'seesaw', line: 'R74b.1' },
  tear: { line: 'TR74.1', map: 'flags' },
  fragment: 'force',
  solve: [[['coconut', 'seesaw'], ['seesaw', 'narada']], [['cloud', 'narada']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const cx = X(0.2); coconut(cx + 20, gy(cx) - 330, gy(cx));
    R.thing({ id: 'coconut', name: 'the falling coconut', x: cx + 20, y: gy(cx) - 160, w: 40, h: 300, moments: [{ tag: 'force' }] });
    const sx = X(0.4); s.saw = seesaw(sx, gy(sx));
    R.thing({ id: 'seesaw', name: 'the seesaw log', x: sx, y: gy(sx) - 30, w: 180, h: 40, moments: [] });
    const lx = X(0.56); lowCloud(lx, gy(lx) - 30);
    R.thing({ id: 'cloud', name: 'the low monsoon cloud', x: lx, y: gy(lx) - 50, w: 180, h: 60, moments: [{ tag: 'floating' }] });
    const top = gy(X(0.8)); // the ledge
    R.thing({ id: 'narada', name: 'Narada', fig: R.narada, w: 60, h: 170, moments: [],
      on: {
        force: async () => { s.done = true; s.saw.tip(); await leap(R, X(0.74), (gy(R.narada.x) - top) + 120, 1.2); },
        floating: async () => { // he rises with the cloud, level with the ledge, and steps off onto it
          s.done = true; const n = R.narada, L = R.naradaLift, need = gy(n.x) - top + 10;
          await new Promise((r) => gsap.to(L, { v: need, duration: 2.2, ease: 'sine.inOut', onComplete: r }));
          n.motion && (n.motion.walk = 1);
          await new Promise((r) => gsap.to(n, { x: X(0.7), duration: 1.4, ease: 'none', onUpdate: () => { L.v = n.x < X(0.635) ? need : 0; }, onComplete: r }));
          L.v = 0; n.motion && (n.motion.walk = 0); await wait(0.3);
        },
      } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Coconut, seesaw, cloud: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('R74a.1', null, { auto: true }); R.state.going = true; }, // the fighter head, sulking
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) { if (!R.state.done) return null; cue('chime'); await wait(1); return 'solved'; },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; },
};
