// Room R42, thunder on cue (frames R42a to R42e). The poet head has hung purple dry thunder over the street, and it
// will shake the lamp-lighters off their ladders. Reverse: play the sound backwards, and it becomes a hush.
//   way one: lift the thunder's purple sound, flip it, lend it back to the thunder: it rolls backwards up into the
//            sky, like a cough being swallowed; the roofs light up
//   way two: the library door's hush to the thunder: it flashes and says nothing; the poet head sulks
// The cloud, ladders and doors are drawn placeholders; the lamp-lighters are stand-ins.
import { G, gsap, wait, svgEl, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { setLift } from '../../engine/height.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { ladder } from './mithila-props.js';
import { door, thunderCloud } from './palace-props.js';

const READY = 20;
export default {
  id: 'R42', place: 'ayodhya-street', time: 20, breath: 7,
  string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
  flags: { reverse: true },
  hint: { thing: 'thunder', line: 'R42b.1' },
  tear: { line: 'TR42.1', map: 'flags' },
  fragment: 'sound',
  solve: [[['thunder', 'thunder', 'rev']], [['library', 'thunder']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const lx = X(0.32); s.lib = door(lx, gy(lx), { w: 80, h: 180, fill: '#4a3a2a', label: 'LIBRARY' });
    R.thing({ id: 'library', name: 'the library door', x: lx, y: gy(lx) - 90, w: 90, h: 180, moments: [{ tag: 'hush' }] });
    s.men = [0.56, 0.78].map((f, i) => {
      const x = X(f), H = 240; ladder(x, gy(x), H);
      const m = cast('lampseller', x, { face: i ? -1 : 1, key: 'lighter' + i, scale: 0.8 }); setLift(m, H - 50); // up on the ladder, lighting the roof lamps
      return m;
    });
    s.flames = s.men.map((m) => { const fy = gy(m.x) - 240 - 70; const f = svgEl('path', { d: `M${m.x + 30},${fy} q-6,-12 0,-22 q6,10 0,22`, fill: '#ffd36a', opacity: 0 }, G.over); onClear(() => f.remove()); return f; });
    const tx = X(0.67), ty = gy(tx) - 390; s.cloud = thunderCloud(tx, ty);
    s.tT = R.thing({ id: 'thunder', name: 'the purple thunder', x: tx, y: ty, w: 260, h: 110, moments: [{ tag: 'sound', purple: true }],
      on: { hush: async () => {
        if (s.tT.moments.some((m) => m.tag === 'sound')) { s.done = 'mute'; s.cloud.flash(); await wait(0.6); return; } // it flashes and says nothing
        s.done = 'back'; cue('whoosh'); s.cloud.roll(); await wait(1.4); // backwards up into the sky
        gsap.to(s.flames, { opacity: 1, duration: 0.3, stagger: 0.3 }); // the roofs light up
      } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Cloud, ladders, doors: drawn placeholders; lamp-lighters are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return;
    const k0 = s.k; s.k += dt / READY;
    if (Math.floor(k0 * 4) !== Math.floor(s.k * 4)) { s.cloud.flash(); s.men.forEach((m) => gsap.to(m, { x: m.x + 3, duration: 0.06, yoyo: true, repeat: 5 })); } // it grumbles, building
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.done && !s.tT.moments.some((m) => m.purple)) { s.done = 'back'; s.cloud.roll(); } // lifted out and set down elsewhere
    if (!s.done) return null;
    await wait(1.2);
    return 'solved';
  },
  async failBeat(R) { R.state.cloud.flash(); cue('crack'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; },
};
