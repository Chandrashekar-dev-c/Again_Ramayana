// Room R54, one backwards, one forwards (frames R54a to R54e). Two hands and reverse: the stew pot is tipping (a
// purple fall) and the gate is slamming (a purple slam) on a guest, a sage at the fence.
//   way one: the pot's falling, flipped, back to the pot (it rights itself), and the sleeping dog's stillness to the
//            gate (it stops): one backwards, one forwards
//   way two: the gate's slam, flipped, back to the gate (it swings open for the sage), and the dog's stillness to the
//            pot (it freezes at an angle and stays there all evening)
// Pot, gate and dog are drawn placeholders; the guest is a stand-in.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { dog, tippingPot } from './forest-kitchen-props.js';
import { door } from './palace-props.js';

const READY = 22;
export default {
  id: 'R54', place: 'panchavati', time: 17, breath: 10,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  flags: { two: true, reverse: true },
  hint: { thing: 'pot', line: 'R54b.1' },
  tear: { line: 'TR54.1', map: 'flags' },
  fragment: 'stillness',
  solve: [[['pot'], ['flip'], ['dog'], ['gate'], ['pot']], [['gate'], ['flip'], ['dog'], ['pot'], ['gate']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const dx = X(0.24); dog(dx, gy(dx));
    R.thing({ id: 'dog', name: 'the sleeping dog', x: dx, y: gy(dx) - 20, w: 70, h: 40, moments: [{ tag: 'stillness' }] });
    const px = X(0.4); s.p = tippingPot(px, gy(px)); s.p.tip(0);
    R.thing({ id: 'pot', name: 'the tipping stew pot', x: px, y: gy(px) - 40, w: 90, h: 70, moments: [{ tag: 'falling', purple: true }],
      on: { floating: async () => { s.potOk = 'right'; s.p.right(); await wait(0.8); }, stillness: async () => { s.potOk = 'held'; await wait(0.3); } } });
    const gx = X(0.66); s.g = door(gx, gy(gx), { w: 100, h: 170, fill: '#6b4a33' });
    s.sway = gsap.to({}, { duration: 1.3, repeat: -1, onRepeat: () => { if (!clocks.frozen && !s.gateOk) { s.g.ajar(0.6); s.g.slam(); } } }); onClear(() => s.sway.kill());
    R.thing({ id: 'gate', name: 'the gate', x: gx, y: gy(gx) - 85, w: 110, h: 170, moments: [{ tag: 'slam', purple: true }],
      on: { slam: async ({ rev }) => { if (!rev) return; s.gateOk = 'open'; s.g.open(0.9); await wait(0.9); }, stillness: async () => { s.gateOk = 'still'; s.g.stop(0.5); await wait(0.3); } } });
    s.guest = cast('forestsage', X(0.82), { face: -1, key: 'guest' });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Pot, gate, dog: drawn placeholders; the guest is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k = Math.min(1, s.k + dt / READY); if (!s.potOk) s.p.tip(s.k); if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state;
    if (!(s.potOk && s.gateOk)) return null;
    s.done = true;
    if (s.gateOk === 'open') { s.guest.motion.walk = 1; gsap.to(s.guest, { x: G.W * 0.56, duration: 2, ease: 'none', onComplete: () => (s.guest.motion.walk = 0) }); }
    await wait(1.6); return 'solved';
  },
  async failBeat() { cue('slam'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; },
};
