// Room R33, laughter goes where you send it (frames R33a to R33e). The minions laugh an old king off the stage, in
// purple: the self-narrator's laughter. The host's screen hangs above; a winter breeze lifts the tent flap.
//   way one: the minions' purple laughter to the old king, then on to the host's screen: the host laughs at himself,
//            live, and cannot stop
//   way two: the purple laughter to the breeze at the tent flap: it carries it out over the river
// Props are drawn placeholders; the minions and the old king are stand-ins.
import { G, gsap, wait, each, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { clocks } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { soundWord } from './forest-props.js';
import { audience, hostScreen, tentFlap } from './mithila-props.js';

const SHAME = 18;
export default {
  id: 'R33', place: 'mithila-studio', time: 20, breath: 7,
  string: { x: 0.22 }, start: { x: 0.01, walk: 0.12 },
  flags: { chain: true },
  hint: { thing: 'minions', line: 'R33b.1' },
  tear: { line: 'TR33.1', map: 'guests' },
  fragment: 'sound',
  solve: [[['minions', 'oldking'], ['oldking', 'screen']], [['minions', 'breeze']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    s.aud = audience(X(0.3), X(0.5), gy(X(0.4)) - 4, 5);
    s.minT = R.thing({ id: 'minions', name: 'the minions laughing', x: X(0.4), y: gy(X(0.4)) - 40, w: 220, h: 60, moments: [{ tag: 'sound', purple: true }] });
    const stop = each(() => { if (!clocks.frozen && s.minT.moments.some((m) => m.purple) && Math.random() < 0.02) soundWord(X(0.3 + Math.random() * 0.2), gy(X(0.4)) - 70, 'ha', 'ph-voice'); });
    onClear(stop);
    const o = (s.old = cast('oldking', X(0.64), { face: -1 }));
    o.feel('vrida', 0.7);
    R.thing({ id: 'oldking', name: 'the old king', fig: o, w: 90, h: 170, moments: [] });
    s.screen = hostScreen(X(0.62), gy(X(0.62)) - 360);
    R.thing({ id: 'screen', name: "the host's screen", x: X(0.62), y: gy(X(0.62)) - 370, w: 220, h: 140, moments: [],
      on: { sound: async () => { s.done = 'screen'; cue('crack'); s.screen.laugh(); for (let i = 0; i < 4; i++) { soundWord(X(0.62), gy(X(0.62)) - 460, 'HA HA', 'ph-voice'); await wait(0.35); } } } });
    const fx = X(0.96); tentFlap(fx, gy(fx));
    R.thing({ id: 'breeze', name: 'the winter breeze at the tent flap', x: X(0.93), y: gy(fx) - 160, w: 90, h: 260, moments: [{ tag: 'force' }],
      on: { sound: async () => { s.done = 'breeze'; const t = soundWord(fx - 60, gy(fx) - 200, 'ha ha ha', 'ph-voice'); gsap.to(t, { x: 300, duration: 1.4 }); await wait(1); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Screen, tent, benches: drawn placeholders; minions and old king are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('M7.2', null, { auto: true }); R.state.going = true; }, // the host: louder
  tick(R, dt) {
    const s = R.state;
    if (!s.going || s.done) return;
    if (!s.minT.moments.some((m) => m.purple)) return; // no laughter, no shame
    s.k = Math.min(1, s.k + dt / SHAME);
    s.old.x = G.W * (0.64 + s.k * 0.3); // he shuffles off under it
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.done) return null;
    s.old.feel('hasya', 0.4); s.old.face(-1);
    await wait(1.2);
    return 'solved';
  },
  async failBeat() { cue('crack'); await wait(0.4, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.old.x = G.W * (0.64 + s.k * 0.3); s.done = null; },
};
