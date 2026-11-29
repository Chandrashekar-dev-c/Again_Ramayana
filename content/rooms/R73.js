// Room R73, borrow a punch (frames R73a to R73e). A stone door blocks the path; two vanaras spar beside it.
//   way one: the force of the mid-punch to the stuck door: it bursts open; the sparring partner, braced for a punch
//            that never came, falls over
//   way two: the waterfall's force to the door: it shoves the door open, and the path gets a little wet
// Door and waterfall are drawn placeholders; the sparring pair are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { stoneDoor, waterfall } from './kishkindha-props.js';

const READY = 22;
export default {
  id: 'R73', place: 'kishkindha', time: 12, breath: 7,
  string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
  hint: { thing: 'punch', line: 'R73b.1' },
  tear: { line: 'TR73.1', map: 'flags' },
  fragment: 'force',
  solve: [[['punch', 'door']], [['falls', 'door']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const a = (s.a = cast('youngvanara', X(0.3), { face: 1, key: 'spar0' })), b = (s.b = cast('vanaraclerk', X(0.38), { face: -1, key: 'spar1' }));
    s.jab = gsap.to({}, { duration: 1.1, repeat: -1, onRepeat: () => { if (!clocks.frozen && !s.done) { a.pose('point', { duration: 0.12 }); wait(0.26).then(() => a.pose('stand', { duration: 0.2 })).catch(() => {}); } } }); onClear(() => s.jab.kill());
    b.feel('dhriti', 0.6); // braced
    R.thing({ id: 'punch', name: 'the punch, mid-throw', fig: a, w: 60, h: 120, moments: [{ tag: 'force' }] });
    const wx = X(0.5); waterfall(wx, gy(wx) - 380, gy(wx));
    R.thing({ id: 'falls', name: 'the waterfall', x: wx, y: gy(wx) - 200, w: 60, h: 360, moments: [{ tag: 'force' }] });
    const dx = X(0.72); s.door = stoneDoor(dx, gy(dx));
    R.thing({ id: 'door', name: 'the stuck stone door', x: dx, y: gy(dx) - 100, w: 120, h: 200, moments: [],
      on: { force: async () => { s.done = true; cue('crack'); s.door.burst(); await wait(0.6); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Door and waterfall: drawn placeholders; the sparring pair are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  onTouch(R, r) { if (r && r.lifted && r.from && r.from.id === 'punch') R.state.punchLifted = true; },
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) {
    const s = R.state; if (!s.done) return null;
    if (s.punchLifted) { s.b.react('vismaya', 1); s.b.pose('sit', { duration: 0.4 }); } // braced for a punch that never came
    await wait(1.2); return 'solved';
  },
  async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; s.punchLifted = false; },
};
