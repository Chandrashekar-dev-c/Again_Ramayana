// The set piece (B8): the cardboard monster chase. The mimic's minion runs his cardboard monster down the forest path
// after the boys, who walk on ahead, unbothered. Two waves, two rooms in a row:
//   wave 1: the monster charges, carried by the mimic's purple force: lift it and lend it to the minion; it shoves
//           him back up the path and he drops the stick
//   wave 2: the monster's purple roar builds behind the boys: the mist's hush to the monster, and it roars nothing
// The monster is a drawn placeholder; the minion is a stand-in.
import { G, gsap, wait, each, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { cardboardMonster, mist, soundWord } from './forest-props.js';

const BOYS = 0.9;
function wave(n) {
  return {
    id: 'B8', place: 'horror-forest', time: 22.8, breath: 7,
    string: { x: 0.22 }, start: { x: 0.01, walk: 0.14 },
    hint: { thing: 'monster' },
    fragment: n === 2 ? 'hush' : null,
    solve: [[n === 1 ? ['monster', 'minion'] : ['mist', 'monster']]],
    build(R) {
      const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
      const mn = (s.mn = cast('minion', X(n === 1 ? 0.4 : 0.5), { face: 1, key: 'chaser' }));
      mn.motion.walk = 1; mn.feel('raudra', 0.4);
      const M = (s.M = cardboardMonster());
      s.k = 0;
      const stop = each(() => { M.el.setAttribute('transform', `translate(${mn.x + 30},${mn.y - 60})`); if (n === 2 && !clocks.frozen && !s.done) M.open(s.k); });
      onClear(stop);
      const fig = { get x() { return mn.x + 30; }, get y() { return mn.y - 60; } };
      s.mT = R.thing({ id: 'monster', name: 'the cardboard monster', fig, w: 130, h: 120, moments: [{ tag: n === 1 ? 'force' : 'sound', purple: true }],
        on: { hush: async () => { s.done = true; M.open(1); gsap.to(M.head, { x: 3, duration: 0.06, yoyo: true, repeat: 15 }); await wait(1); } } });
      R.thing({ id: 'minion', name: 'the minion', fig: mn, w: 80, h: 150, moments: [],
        on: { force: async () => {
          s.done = true; cue('whoosh'); mn.motion.walk = 0; mn.react('bhaya', 1);
          gsap.to(mn, { x: X(0.12), duration: 1, ease: 'power2.out' });
          gsap.to(M.el, { opacity: 0, duration: 0.3, delay: 0.5 }); // he drops the stick
          await wait(1);
        } } });
      if (n === 2) { mist(X(0.04), X(0.3), gy(X(0.17))); R.thing({ id: 'mist', name: 'the night mist', x: X(0.17), y: gy(X(0.17)) - 30, w: 220, h: 60, moments: [{ tag: 'hush' }] }); }
      // the boys, ahead on the path, walking on
      s.boys = ['rama', 'lakshmana'].map((id, i) => { const b = cast(id, X(BOYS + i * 0.05), { face: 1, key: 'boy' + i, scale: 0.85 }); b.feel('shanta', 0.6); return b; });
      s.tags = [placeholderTag(G.screen.hud, 'Cardboard monster: drawn placeholder; minion is a stand-in', 0.02, 0.86)];
      onClear(() => s.tags.forEach((t) => t.remove()));
    },
    async intro(R) {
      await line(['B8.1', 'B8.2'][n - 1], null, { auto: true }); /* uses B8.1 B8.2 */ // the mimic, directing
      R.state.going = true;
    },
    tick(R, dt) {
      const s = R.state;
      if (!s.going || s.done) return;
      if (n === 1) {
        const charging = s.mT.moments.some((m) => m.tag === 'force');
        s.mn.x += (charging ? 46 : 14) * dt;
        if (s.mn.x >= G.W * (BOYS - 0.08)) R.fail();
      } else {
        s.k = Math.min(1, s.k + dt / 12);
        if (s.k >= 1) R.fail();
      }
    },
    async thaw(R) {
      const s = R.state;
      if (!s.done && !s.mT.moments.some((m) => m.purple)) s.done = true; // lifted out and set down elsewhere
      if (!s.done) return null;
      if (n === 2) await line('B8.3', null, { auto: true }); // the mimic, baffled
      s.boys.forEach((b) => gsap.to(b, { x: b.x + 160, duration: 3, ease: 'none' })); // they walk on, unbothered
      await wait(1.2);
      return 'solved';
    },
    async failBeat(R) { cue('crack'); if (n === 2) soundWord(R.state.mn.x + 30, R.state.mn.y - 280, 'ROAR', 'ph-sound big'); await wait(0.5, 'wall'); },
    take(R) { const s = R.state; return { x: s.mn.x, k: s.k }; },
    give(R, st) {
      const s = R.state, X = (f) => f * G.W;
      s.mn.x = Math.min(st ? st.x : X(n === 1 ? 0.4 : 0.5), X(0.6)); s.mn.motion.walk = 1;
      s.k = Math.min(st ? st.k : 0, 0.5); gsap.set(s.M.el, { opacity: 1 });
      s.done = false;
    },
  };
}
export const CHASE1 = wave(1), CHASE2 = wave(2);
