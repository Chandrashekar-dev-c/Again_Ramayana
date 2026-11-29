// Room R2B3, big mouth (frames R2B3a to R2B3e). A minion holds up a cardboard monster by the ferry; its roar (purple,
// the mimic's) is building and will spook the ferry off its rope. The river runs quiet; a frog sits on the bank.
//   way one: the river's hush to the cardboard monster: it roars with its whole body; nothing comes out; the
//            ferryman yawns
//   way two: the monster's purple sound to the frog: the frog roars like a tiger; everyone looks; the frog is proud
// Props are drawn placeholders; the minion and the ferryman are stand-ins.
import { G, gsap, wait, each, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { cardboardMonster, frog, ferry, soundWord } from './forest-props.js';

const BUILD = 16;
export default {
  id: 'R2B3', place: 'sarayu-ferry', time: 22, breath: 6,
  string: { x: 0.26 }, start: { x: 0.01, walk: 0.16 },
  hint: { thing: 'river', line: 'R2B3b.1' },
  tear: { line: 'TR2B3.1', map: 'ferry' },
  fragment: 'hush',
  solve: [[['river', 'monster']], [['monster', 'frog']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    R.thing({ id: 'river', name: 'the river', x: X(0.86), y: gy(X(0.86)) + 4, w: 200, h: 40, moments: [{ tag: 'hush' }] });
    const fx = X(0.53); frog(fx, gy(fx) - 2);
    s.frog = { x: fx, y: gy(fx) };
    R.thing({ id: 'frog', name: 'the frog', x: fx, y: gy(fx) - 14, w: 60, h: 40, moments: [],
      on: { sound: async () => { s.done = 'frog'; s.k = 0; for (let i = 0; i < 2; i++) { cue('crack'); soundWord(fx, gy(fx) - 40, 'ROAR', 'ph-sound big'); await wait(0.5); } s.mn.react('vismaya', 1); s.fm.react('vismaya', 0.8); s.fm.lookAt(fx, gy(fx)); } } });
    s.fy = ferry(X(0.76), gy(X(0.76)) + 6, X(0.6));
    const fm = (s.fm = cast('boatman', X(0.76), { face: -1, key: 'ferryman' }));
    fm.feel('sleepy', 0.6);
    const mn = (s.mn = cast('minion', X(0.36), { face: 1, key: 'holder' }));
    const M = (s.M = cardboardMonster());
    const stop = each(() => { M.el.setAttribute('transform', `translate(${mn.x + 30},${mn.y - 60})`); if (!clocks.frozen && !s.done) M.open(s.k); });
    onClear(stop);
    s.mT = R.thing({ id: 'monster', name: 'the cardboard monster', fig: { get x() { return mn.x + 30; }, get y() { return mn.y - 60; } }, w: 130, h: 120, moments: [{ tag: 'sound', purple: true }],
      on: { hush: async () => { s.done = 'hush'; M.open(1); gsap.to(M.head, { x: 3, duration: 0.06, yoyo: true, repeat: 15 }); await wait(1); s.fm.react('sleepy', 1); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Monster, ferry, frog: drawn placeholders; minion and ferryman are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await wait(0.4); R.state.going = true; },
  tick(R, dt) {
    const s = R.state;
    if (!s.going || s.done) return;
    s.k = Math.min(1, s.k + dt / BUILD);
    if (s.k >= 1) R.fail(); // the roar: the ferry spooks off its rope
  },
  async thaw(R) {
    const s = R.state;
    if (!s.done && !s.mT.moments.some((m) => m.purple)) s.done = 'lifted'; // the roar lifted out and set down elsewhere
    if (!s.done) return null;
    s.mn.feel('vrida', 0.7);
    await wait(1.4);
    return 'solved';
  },
  async failBeat(R) { cue('crack'); soundWord(R.state.mn.x + 30, R.state.mn.y - 280, 'ROAR', 'ph-sound big'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; },
};
