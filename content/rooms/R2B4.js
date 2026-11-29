// Room R2B4, what falls makes noise (frames R2B4a to R2B4e). Two minions are searching along the path toward the
// boys' camp past the right edge. A leaf drifts down at the left; a temple bell hangs from a branch over the ravine.
//   way one: the leaf's falling to the bell: it drops off the ledge and clangs all the way down; the minions run
//            down after it
//   way two: the bell's sound to the minions: it rings right behind their ears; they scatter
// Props are drawn placeholders; the minions are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { bell, leafFalling, soundWord } from './forest-props.js';

const CAMP = 0.96, WALK = 20;
export default {
  id: 'R2B4', place: 'forest-ravine', time: 22.5, breath: 6,
  string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
  hint: { thing: 'bell', line: 'R2B4b.1' },
  tear: { line: 'TR2B4.1', map: 'camp' },
  fragment: 'falling',
  solve: [[['leaf', 'bell']], [['bell', 'minions']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const lx = X(0.12);
    s.leaf = leafFalling(lx, gy(lx) - 300, gy(lx) - 10);
    s.leafT = R.thing({ id: 'leaf', name: 'the falling leaf', fig: s.leaf, w: 50, h: 50, moments: [{ tag: 'falling' }] });
    const bx = X(0.3), by = gy(X(0.26)) - 190;
    s.bell = bell(bx, by);
    R.thing({ id: 'bell', name: 'the bell on a branch', x: bx, y: by + 34, w: 60, h: 60, moments: [{ tag: 'sound' }],
      on: { falling: async () => {
        s.done = 'falling'; gsap.killTweensOf(s.bell.hang);
        const bottom = gy(X(0.42)) + 10;
        gsap.to(s.bell.hang, { x: X(0.4) - bx, y: bottom - by - 40, rotation: 200, svgOrigin: '0 30', duration: 1.4, ease: 'power2.in' });
        for (let i = 0; i < 4; i++) { cue('thud'); soundWord(bx + i * 30, by + 60 + i * 70, 'CLANG'); await wait(0.35); }
      } } });
    s.ms = [0.6, 0.68].map((f, i) => { const m = cast('minion', X(f), { face: 1, key: 'm' + i }); m.feel('autsukya', 0.5); m.motion.walk = 1; return m; });
    R.thing({ id: 'minions', name: 'the minions', fig: s.ms[0], w: 160, h: 150, moments: [],
      on: { sound: async () => { s.done = 'sound'; for (let i = 0; i < 2; i++) { cue('thud'); soundWord(s.ms[0].x + 40, s.ms[0].y - 200, 'DONG', 'ph-sound big'); await wait(0.4); } } } });
    s.tags = [placeholderTag(G.screen.hud, 'Leaf and bell: drawn placeholders; minions are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await wait(0.4); R.state.going = true; },
  tick(R, dt) {
    const s = R.state;
    if (!s.going || s.done) return;
    for (const m of s.ms) m.x += WALK * dt; // searching toward the camp
    if (s.ms[1].x >= G.W * CAMP) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.leafT.moments.length && s.leaf.tl.isActive()) s.leaf.tl.pause(); // the leaf has no falling left: it hangs
    if (!s.done) return null;
    const X = (f) => f * G.W;
    s.ms.forEach((m, i) => { m.react('bhaya', 1); m.motion.walk = 1; if (s.done === 'falling') { m.face(-1); gsap.to(m, { x: X(0.4) + i * 30, duration: 1.6, ease: 'sine.in' }); } else { m.face(i ? 1 : -1); gsap.to(m, { x: m.x + (i ? 260 : -220), duration: 1.2, ease: 'power2.in' }); } });
    await wait(1.6);
    return 'solved';
  },
  async failBeat() { cue('crack'); await wait(0.4, 'wall'); },
  take(R) { return { x: R.state.ms.map((m) => m.x) }; },
  give(R, st) { const s = R.state; s.ms.forEach((m, i) => { m.x = Math.min(st ? st.x[i] : G.W * (0.6 + i * 0.08), G.W * (0.74 + i * 0.08)); m.face(1); m.motion.walk = 1; }); s.done = null; },
};
