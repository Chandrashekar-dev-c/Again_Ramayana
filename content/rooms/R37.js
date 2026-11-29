// The set piece (M7, frame BM3): chain the weight back. The great bow has been rigged with purple floating, so
// Ravana's hooded entry will lift it like a feather. Lift the purple floating off the bow (set it down on the host's
// screen, or anywhere), then chain the bow's true weight back from its stand before he gets there.
// The bow and stand are drawn placeholders; Ravana is a hooded stand-in.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { soundWord } from './forest-props.js';
import { greatBow, hostScreen, audience } from './mithila-props.js';

const WALK = 16;
export default {
  id: 'M7', place: 'mithila-studio', time: 20.5, breath: 9,
  string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
  flags: { chain: true },
  hint: { thing: 'bow' },
  fragment: 'weight',
  solve: [[['bow', 'screen'], ['stand', 'bow']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    s.aud = audience(X(0.04), X(0.18), gy(X(0.1)) - 4, 4);
    s.screen = hostScreen(X(0.4), gy(X(0.4)) - 360);
    R.thing({ id: 'screen', name: "the host's screen", x: X(0.4), y: gy(X(0.4)) - 370, w: 220, h: 140, moments: [], on: { floating: async () => { gsap.to(s.screen.el, { y: '-=40', duration: 1.4, ease: 'sine.inOut' }); } } });
    const bx = X(0.62); s.gb = greatBow(bx, gy(bx));
    s.bowT = R.thing({ id: 'bow', name: 'the great bow', x: bx, y: gy(bx) - 80, w: 320, h: 80, gold: false, moments: [{ tag: 'floating', purple: true }], on: { weight: async () => { s.heavy = true; cue('slam'); } } });
    R.thing({ id: 'stand', name: "the bow's stand", x: bx, y: gy(bx) - 20, w: 240, h: 40, moments: [{ tag: 'weight' }] });
    const r = (s.r = cast('ravana', X(0.98), { face: -1, scale: 0.75 }));
    r.root.style.filter = 'brightness(.55)'; r.motion.walk = 1; // hooded, heads tucked away badly
    s.tags = [placeholderTag(G.screen.hud, 'The bow and stand: drawn placeholders; Ravana is a hooded stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('BM3.1', null, { auto: true }); R.state.going = true; }, // the host, live
  tick(R, dt) {
    const s = R.state;
    if (!s.going || s.ended) return;
    s.r.x -= WALK * dt;
    if (s.r.x <= G.W * 0.7) { // he reaches the bow
      s.ended = true; s.r.motion.walk = 0;
      if (!s.heavy || s.bowT.moments.some((m) => m.purple)) R.fail();
    }
  },
  async thaw(R) {
    const s = R.state;
    if (!(s.heavy && !s.bowT.moments.some((m) => m.purple))) return null;
    // he gets there, heaves, and cannot move it; the audience laughs, for real this time
    if (!s.ended) { s.ended = true; await new Promise((r) => gsap.to(s.r, { x: G.W * 0.7, duration: Math.max(0.3, (s.r.x - G.W * 0.7) / 80), ease: 'none', onComplete: r })); s.r.motion.walk = 0; }
    s.r.react('vrida', 1); gsap.to(s.r, { x: s.r.x + 5, duration: 0.08, yoyo: true, repeat: 11 });
    await wait(1); cue('crack'); s.aud.clap(); soundWord(G.W * 0.12, G.world.groundAt(G.W * 0.12) - 120, 'ha ha ha');
    await wait(1.2);
    return 'solved';
  },
  async failBeat() { cue('crack'); await wait(0.5, 'wall'); },
  take(R) { return { x: R.state.r.x }; },
  give(R, st) { const s = R.state; s.r.x = Math.max(st ? st.x : G.W * 0.98, G.W * 0.86); s.r.motion.walk = 1; s.ended = false; s.heavy = false; },
};
