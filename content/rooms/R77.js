// The set piece (K8, frame BM7): send it into the hills. The duel is gold (the brothers' own fight can't be touched),
// but the fighter head keeps painting purple special moves into it. Lift each one out mid-strike and lend its force
// to the loose rocks up on the hill: a distant rockslide, and the fight goes on, true. Three waves, one per call from
// the announcer head. Moves and rocks are drawn placeholders; the brothers are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { skin } from '../../engine/skins.js';
import { placeholderTag } from '../../engine/boot.js';
import { specialMove, rockslide } from './kishkindha-props.js';

const NAMES = ['FLYING KNEE', 'MOUNTAIN THROW', 'COMBO x12'];
function wave(n) {
  return {
    id: 'K8', place: 'kishkindha-arena', time: 16, breath: 7,
    string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
    hint: { thing: 'move' },
    fragment: n === 3 ? 'force' : null,
    solve: [[['move', 'rocks']]],
    build(R) {
      const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
      s.su = cast('sugriva', X(0.46), { face: 1 }); s.va = cast('vali', X(0.66), { face: -1 });
      s.mx = X(0.56); s.my = gy(s.mx) - 160;
      s.mv = specialMove(s.mx, s.my, NAMES[n - 1]);
      s.M = R.thing({ id: 'move', name: 'the purple special move', x: s.mx, y: s.my, w: 90, h: 90, moments: [{ tag: 'force', purple: true }] });
      s.rx = X(0.9); s.ry = gy(s.rx) - 300;
      R.thing({ id: 'rocks', name: 'the loose rocks up on the hill', x: s.rx, y: s.ry, w: 120, h: 80, moments: [],
        on: { force: async () => { s.done = true; cue('thud'); rockslide(s.rx, s.ry); await wait(0.8); } } });
      s.k = 0;
      s.tags = [placeholderTag(G.screen.hud, 'Special moves and rocks: drawn placeholders; the brothers are stand-ins', 0.02, 0.86)];
      onClear(() => s.tags.forEach((t) => t.remove()));
    },
    async intro(R) {
      await line(['K8.1', 'K8.2', 'K8.3'][n - 1], null, { auto: true }); /* uses K8.1 K8.2 K8.3 */ // the announcer head
      R.state.going = true;
    },
    tick(R, dt) {
      const s = R.state; if (!s.going || s.done) return;
      s.k = Math.min(1, s.k + dt / (16 - n * 2)); gsap.set(s.mv.el, { scale: 0.6 + s.k * 0.8, svgOrigin: '0 0' }); // it charges up
      if (s.k >= 1) R.fail();
    },
    async thaw(R) {
      const s = R.state;
      if (!s.done && !s.M.moments.some((m) => m.purple)) s.done = true; // lifted out and set down elsewhere
      if (!s.done) return null;
      gsap.to(s.mv.el, { opacity: 0, duration: 0.3 });
      gsap.to(s.su, { x: s.su.x + 10, duration: 0.1, yoyo: true, repeat: 3 }); gsap.to(s.va, { x: s.va.x - 10, duration: 0.1, yoyo: true, repeat: 3 }); // the fight goes on, true
      await wait(1.2); return 'solved';
    },
    async failBeat(R) { cue('crack'); const sk = skin(); if (sk && sk.set) sk.set('a', 40); R.state.mv.fling(-G.W * 0.1, 0); await wait(0.5, 'wall'); },
    take(R) { return { k: R.state.k }; },
    give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; gsap.set(s.mv.el, { x: 0, y: 0, scale: 1, svgOrigin: '0 0', opacity: 1 }); const sk = skin(); if (sk && sk.set) sk.set('a', 100); },
  };
}
export const MOVE1 = wave(1), MOVE2 = wave(2), MOVE3 = wave(3);
