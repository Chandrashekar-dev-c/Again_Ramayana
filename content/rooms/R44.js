// Room R44, let the moon in (frames R44a to R44e). Everything in the courtyard has been slammed shut for drama: the
// gate, the shutters; the last lamp is burning down. Reverse and chain together: a reversed slam can be passed along.
//   way one: lift the gate's purple slam, flip it, lend it back to the gate (it opens); then pass that reversed slam
//            on to the shutters: they open, and moonlight falls across the floor
//   way two: the fallen garland's falling, reversed, to the arch: the garland climbs back onto it, and somehow that
//            is enough to calm the poet head down
// Gate, shutters, arch, garland and lamp are drawn placeholders.
import { G, gsap, wait, svgEl, onClear } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { door, shutters, moonlight, archGarland, INK } from './palace-props.js';

const READY = 26;
export default {
  id: 'R44', place: 'palace-chamber', time: 21.5, breath: 9,
  string: { x: 0.18 }, start: { x: 0.01, walk: 0.1 },
  flags: { chain: true, reverse: true },
  hint: { thing: 'gate', line: 'R44b.1' },
  tear: { line: 'TR44.1', map: 'flags' },
  fragment: 'slam',
  solve: [[['gate', 'gate', 'rev'], ['gate', 'shutters']], [['garland', 'arch', 'rev']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const ax = X(0.3); s.arch = archGarland(ax, gy(ax));
    R.thing({ id: 'garland', name: 'the fallen garland', x: ax, y: gy(ax) - 10, w: 150, h: 30, moments: [{ tag: 'falling' }] });
    R.thing({ id: 'arch', name: 'the arch', x: ax, y: gy(ax) - 200, w: 170, h: 80, moments: [],
      on: { floating: async () => { s.done = 'garland'; cue('chime'); s.arch.climb(); await wait(1.4); } } });
    const gx = X(0.52); s.gate = door(gx, gy(gx), { w: 110, h: 200, fill: '#5a3a22' }); gsap.set(s.gate.leaf, { stroke: '#7a4ab0' });
    s.gT = R.thing({ id: 'gate', name: 'the gate', x: gx, y: gy(gx) - 100, w: 120, h: 200, moments: [{ tag: 'slam', purple: true }],
      on: { slam: async ({ rev }) => { if (rev) { s.gateOpen = true; s.gate.open(0.9); } else s.gate.slam(); await wait(0.9); } } });
    const wx = X(0.78), wy = gy(wx) - 150; s.sh = shutters(wx, wy);
    R.thing({ id: 'shutters', name: 'the shutters', x: wx, y: wy - 80, w: 130, h: 160, moments: [],
      // a chained reverse slam passed through the gate on its way: the gate opens first, then the shutters
      on: { slam: async ({ rev }) => { if (!rev) return; if (!s.gateOpen && !s.gT.moments.some((m) => m.purple)) { s.gateOpen = true; s.gate.open(0.9); await wait(0.7); } s.shOpen = true; s.sh.open(0.9); await wait(0.8); moonlight(wx, wy, gy(wx), -380); } } });
    const lx = X(0.66); s.flame = svgEl('path', { d: `M${lx},${gy(lx) - 40} q-8,-16 0,-30 q8,14 0,30`, fill: '#ffd36a' }, G.over); onClear(() => s.flame.remove());
    const cup = svgEl('path', { d: `M${lx - 12},${gy(lx) - 40} q12,12 24,0 z`, fill: '#a8622e', ...INK, 'stroke-width': 1.5 }, G.over); onClear(() => cup.remove());
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Gate, shutters, arch, garland, lamp: drawn placeholders', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('R44a.1', null, { auto: true }); R.state.going = true; }, // the poet head, sulking already
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return;
    s.k = Math.min(1, s.k + dt / READY); gsap.set(s.flame, { scaleY: 1 - 0.85 * s.k, transformOrigin: '50% 100%' }); // the last lamp burns down
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (s.gateOpen && s.shOpen) s.done = 'moon';
    if (!s.done) return null;
    await wait(1.4);
    return 'solved';
  },
  async failBeat(R) { gsap.set(R.state.flame, { opacity: 0 }); await wait(0.6, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; gsap.set(s.flame, { opacity: 1 }); },
};
