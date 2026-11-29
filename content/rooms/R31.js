// Room R31, too far to reach (frames R31a to R31e). The curtain on the stage will only open when the gong sounds, and
// the gong is far past the audience. Chains: pass a moment along.
//   way one: the audience's sound to the drum, then on from the drum to the gong: applause booms from the drum, then
//            the gong; the curtain opens
//   way two: the juggler's falling to the lamp chain, then on to the gong: the chain drops its mallet on the gong
// Props are drawn placeholders; the juggler and the audience are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { balls } from './ayodhya-props.js';
import { soundWord } from './forest-props.js';
import { audience, drum, gong, lampChain } from './mithila-props.js';

const WAIT = 22;
export default {
  id: 'R31', place: 'mithila-studio', time: 20, breath: 7,
  string: { x: 0.24 }, start: { x: 0.01, walk: 0.14 },
  flags: { chain: true },
  hint: { thing: 'drum', line: 'R31b.1' },
  tear: { line: 'TR31.1', map: 'flags' },
  fragment: 'sound',
  solve: [[['audience', 'drum'], ['drum', 'gong']], [['juggler', 'chain'], ['chain', 'gong']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    s.aud = audience(X(0.04), X(0.22), gy(X(0.1)) - 4);
    R.thing({ id: 'audience', name: 'the audience', x: X(0.13), y: gy(X(0.1)) - 40, w: 200, h: 60, moments: [{ tag: 'sound' }] });
    const dx = X(0.44); drum(dx, gy(dx));
    R.thing({ id: 'drum', name: 'the drum', x: dx, y: gy(dx) - 60, w: 80, h: 70, moments: [] });
    const j = cast('juggler', X(0.32), { face: 1 }); balls(j);
    R.thing({ id: 'juggler', name: 'the juggler', fig: j, w: 80, h: 170, moments: [{ tag: 'falling' }] });
    const gx = X(0.86);
    s.gong = gong(gx, gy(gx), X(0.6), X(0.78));
    s.chain = lampChain(X(0.58), gx, gy(gx) - 250);
    R.thing({ id: 'chain', name: 'the lamp chain', x: X(0.72), y: gy(gx) - 230, w: 200, h: 50, moments: [] });
    const ring = async (how) => { s.done = how; if (how === 'falling') await new Promise((r) => gsap.to(s.chain.mallet, { y: 60, duration: 0.4, ease: 'power2.in', onComplete: r })); cue('crack'); s.gong.ring(); soundWord(gx, gy(gx) - 200, how === 'sound' ? 'BOOM' : 'BONG', 'ph-sound big'); await wait(0.5); s.gong.open(); };
    R.thing({ id: 'gong', name: 'the gong', x: gx, y: gy(gx) - 100, w: 90, h: 90, moments: [], on: { sound: () => ring('sound'), falling: () => ring('falling') } });
    s.tags = [placeholderTag(G.screen.hud, 'Studio props: drawn placeholders; juggler and audience are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('M7.1', null, { auto: true }); R.state.k = 0; R.state.going = true; }, // the host, rigging the quiz
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / WAIT; if (s.k >= 1) R.fail(); },
  async thaw(R) { if (!R.state.done) return null; await wait(1.4); return 'solved'; },
  async failBeat() { cue('crack'); await wait(0.4, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; },
};
