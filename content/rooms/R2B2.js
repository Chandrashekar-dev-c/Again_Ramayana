// Room R2B2, voices in the dark (frames R2B2a to R2B2e). A voice calls from the wrong fork, in purple ink: the mimic
// head's minion is throwing Narada's own voice, and a villager is following it.
//   way one: the voice's purple sound to the mimic minion: he now calls out at himself, loudly, and runs
//   way two: the night mist's hush to the voice: its lips move; nothing arrives
// Props are drawn placeholders; the minion and the villager are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { mist, voice, soundWord } from './forest-props.js';

const FORK = 0.95, WALK = 22;
export default {
  id: 'R2B2', place: 'horror-forest', time: 21.5, breath: 6,
  string: { x: 0.3 }, start: { x: 0.01, walk: 0.18 },
  hint: { thing: 'voice', line: 'R2B2b.1' },
  tear: { line: 'TR2B2.1', map: 'fork' },
  fragment: 'hush',
  solve: [[['voice', 'minion']], [['mist', 'voice']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    mist(X(0.04), X(0.3), gy(X(0.17)));
    R.thing({ id: 'mist', name: 'the night mist', x: X(0.17), y: gy(X(0.17)) - 30, w: 220, h: 60, moments: [{ tag: 'hush' }] });
    const vx = X(0.72), vy = gy(vx) - 220;
    s.voice = voice(vx, vy, 'Narada... this way...');
    s.voiceT = R.thing({ id: 'voice', name: 'the voice', x: vx, y: vy - 8, w: 200, h: 50, moments: [{ tag: 'sound', purple: true }],
      on: { hush: async () => { s.done = 'hush'; gsap.killTweensOf(s.voice.el); gsap.to(s.voice.text, { opacity: 0.15, duration: 0.6 }); } } });
    const m = (s.minion = cast('minion', X(0.86), { face: -1, key: 'mimic' }));
    m.feel('hasya', 0.5);
    R.thing({ id: 'minion', name: 'the mimic minion', fig: m, w: 80, h: 150, moments: [],
      on: { sound: async () => {
        s.done = 'minion'; s.voice.el.remove();
        m.react('bhaya', 1); for (let i = 0; i < 3; i++) { soundWord(m.x, m.y - 190, '!!!', 'ph-voice'); await wait(0.4); }
        m.face(1); gsap.to(m, { x: G.W * 1.15, duration: 1.4, ease: 'power2.in' });
      } } });
    const v = (s.villager = cast('cowherd', X(0.48), { face: 1, key: 'villager' }));
    v.feel('autsukya', 0.6); v.motion.walk = 1;
    s.tags = [placeholderTag(G.screen.hud, 'Mist and the voice: drawn placeholders; minion and villager are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await wait(0.4); R.state.going = true; },
  tick(R, dt) {
    const s = R.state;
    if (!s.going || s.done) return;
    s.villager.x += WALK * dt; // following the voice down the wrong fork
    if (s.villager.x >= G.W * FORK) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.done) return null;
    const v = s.villager; v.motion.walk = 0; v.feel('shanka', 0.7); await wait(0.4); v.face(-1); // he stops, and turns back
    await wait(1.2);
    return 'solved';
  },
  async failBeat() { cue('crack'); await wait(0.4, 'wall'); },
  take(R) { return { x: R.state.villager.x }; },
  give(R, st) { const s = R.state; s.villager.x = Math.min(st ? st.x : G.W * 0.48, G.W * 0.66); s.villager.face(1); s.villager.motion.walk = 1; s.done = null; },
};
