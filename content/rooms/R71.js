// Room R71, jump like you owe someone money (frames R71a to R71e). Narada cannot make the jump over the river.
//   way one: the falling coconut's force to Narada: he sails across, much further than needed, and lands in a tree
//   way two: the leaping child's force to Narada: the child stops mid-air, offended, then lands anyway
// The coconut is a drawn placeholder; the child is a stand-in.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { setLift } from '../../engine/height.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { coconut } from './kishkindha-props.js';
import { leap } from './kish-leap.js';

const READY = 22;
export default {
  id: 'R71', place: 'kishkindha-river', time: 11, breath: 7,
  string: { x: 0.16 }, start: { x: 0.01, walk: 0.12 },
  hint: { thing: 'coconut', line: 'R71b.1' },
  tear: { line: 'TR71.1', map: 'flags' },
  fragment: 'force',
  solve: [[['coconut', 'narada']], [['child', 'narada']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const cx = X(0.3); coconut(cx + 20, gy(cx) - 330, gy(cx));
    R.thing({ id: 'coconut', name: 'the falling coconut', x: cx + 20, y: gy(cx) - 160, w: 40, h: 300, moments: [{ tag: 'force' }] });
    const c = (s.child = cast('vanarachild', X(0.78), { face: -1 }));
    s.hop = gsap.to({ v: 0 }, { v: 1, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.out', onUpdate() { if (!clocks.frozen && !s.offended) setLift(c, 90 * this.targets()[0].v); } }); onClear(() => s.hop.kill());
    R.thing({ id: 'child', name: 'the child, mid-leap', fig: c, w: 50, h: 110, moments: [{ tag: 'force' }] });
    R.thing({ id: 'narada', name: 'Narada', fig: R.narada, w: 60, h: 170, moments: [],
      on: { force: async ({ from }) => { s.done = true; void from; const far = s.way === 2 ? X(0.72) : X(0.9); await leap(R, far, s.way === 2 ? 200 : 300, 1.2); if (s.way !== 2) { R.narada.pose('carry', { duration: 0.2 }); R.naradaLift.v = 140; await wait(0.6); R.naradaLift.v = 0; R.narada.pose('stand', { duration: 0.2 }); } } } }); // way one overshoots into a tree, and climbs down
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'The coconut: drawn placeholder; the child is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('R71a.1', R.state.child, { auto: true }); R.state.going = true; }, // the child, unimpressed
  onTouch(R, r) { if (r && r.lifted && r.from && r.from.id === 'child') { const s = R.state; s.way = 2; s.offended = true; s.child.react('amarsha', 1); } },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state; if (!s.done) return null;
    if (s.offended) { s.offended = false; const o = { v: 90 }; gsap.to(o, { v: 0, duration: 0.4, ease: 'power2.in', onUpdate: () => setLift(s.child, o.v) }); } // lands anyway
    await wait(1); return 'solved';
  },
  async failBeat() { cue('splash'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; s.way = 0; s.offended = false; },
};
