// Room R34, stage weights (frames R34a to R34e). A stooge is about to lift a rigged prop boulder and look strong. A
// heavy sandbag hangs on the rigging (noticed in the hub); incense smoke curls up by the stage.
//   way one: the sandbag's weight to the prop boulder: the stooge heaves; it does not move; the audience laughs, for
//            real this time
//   way two: the smoke's floating to the sandbag: it floats up and the curtain flies open on the stooge rehearsing
//            with wires
// Props are drawn placeholders; the stooge is a stand-in.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { soundWord } from './forest-props.js';
import { sandbag, boulder, incense } from './mithila-props.js';

const READY = 18;
export default {
  id: 'R34', place: 'mithila-studio', time: 20, breath: 7,
  string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
  hint: { thing: 'sandbag', line: 'R34b.1' },
  tear: { line: 'TR34.1', map: 'flags' },
  fragment: 'weight',
  solve: [[['sandbag', 'boulder']], [['smoke', 'sandbag']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const ix = X(0.34); s.inc = incense(ix, gy(ix));
    R.thing({ id: 'smoke', name: 'the incense smoke', x: ix, y: gy(ix) - 110, w: 50, h: 140, moments: [{ tag: 'floating' }] });
    const sx = X(0.5); s.bag = sandbag(sx, gy(sx) - 200);
    R.thing({ id: 'sandbag', name: 'the sandbag', x: sx, y: gy(sx) - 190, w: 60, h: 60, moments: [{ tag: 'weight' }],
      on: { floating: async () => { s.done = 'floating'; gsap.to(s.bag.el, { y: '-=260', duration: 1.4, ease: 'sine.in' }); await wait(0.8); s.curtain && gsap.to(s.curtain, { attr: { height: 0 }, duration: 0.6 }); s.wires && gsap.to(s.wires, { opacity: 1, duration: 0.4 }); } } });
    const bx = X(0.74); boulder(bx, gy(bx));
    R.thing({ id: 'boulder', name: 'the prop boulder', x: bx, y: gy(bx) - 40, w: 130, h: 80, moments: [{ tag: 'floating', purple: true }],
      on: { weight: async () => { s.done = 'weight'; s.st.react('vrida', 1); gsap.to(s.st, { x: s.st.x + 4, duration: 0.08, yoyo: true, repeat: 9 }); await wait(0.8); cue('crack'); soundWord(X(0.4), gy(X(0.4)) - 120, 'ha ha ha'); } } });
    const st = (s.st = cast('minion', X(0.66), { face: 1, key: 'stooge' }));
    st.feel('garva', 0.6);
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Sandbag, boulder, incense: drawn placeholders; stooge is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('R34a.1', null, { auto: true }); R.state.going = true; }, // the host
  tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / READY; if (s.k >= 1) R.fail(); },
  async thaw(R) { if (!R.state.done) return null; await wait(1.4); return 'solved'; },
  async failBeat() { cue('crack'); await wait(0.4, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = null; },
};
