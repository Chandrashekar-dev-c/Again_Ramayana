// Room R43, behind the curtain (frames R43a to R43e). The soap wants a villain: a curtain is coming down, carried by
// a purple fall, and something purple will step out when it lands. Reverse: things that fall can rise.
//   way one: lift the curtain's purple falling, flip it, lend it back: the curtain rises; behind it, a maid with a
//            broom; the thunder sting plays anyway, and she glares at it
//   way two: the lamp smoke's floating to the curtain: it floats up like a sail; same maid, same broom, same glare
// The curtain and smoke are drawn placeholders; the maid is a stand-in.
import { G, gsap, wait, svgEl, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { incense, INK } from './mithila-props.js';
import { hangingCurtain } from './palace-props.js';

const READY = 20;
export default {
  id: 'R43', place: 'palace-chamber', time: 21, breath: 7,
  string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
  flags: { reverse: true },
  hint: { thing: 'curtain', line: 'R43b.1' },
  tear: { line: 'TR43.1', map: 'flags' },
  fragment: 'falling',
  solve: [[['curtain', 'curtain', 'rev']], [['smoke', 'curtain']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const ix = X(0.36); incense(ix, gy(ix));
    R.thing({ id: 'smoke', name: 'the lamp smoke', x: ix, y: gy(ix) - 110, w: 50, h: 140, moments: [{ tag: 'floating' }] });
    const m = (s.maid = cast('maid', X(0.7), { face: -1 }));
    const broom = svgEl('path', { d: `M${m.x - 26},${m.y - 130} l-14,124 m-10,0 l10,-24 l10,24`, fill: 'none', ...INK, 'stroke-width': 4 }, G.over); onClear(() => broom.remove());
    const top = gy(X(0.7)) - 330;
    s.cur = hangingCurtain(X(0.56), X(0.84), top, gy(X(0.7)));
    s.cT = R.thing({ id: 'curtain', name: 'the falling curtain', x: X(0.7), y: top + 60, w: 260, h: 120, moments: [{ tag: 'falling', purple: true }],
      on: { floating: async () => { s.done = true; const o = { k: s.k }; gsap.to(o, { k: 0, duration: 1.4, ease: 'sine.inOut', onUpdate: () => s.cur.set(o.k) }); await wait(1.4); } } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Curtain, smoke, broom: drawn placeholders; the maid is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { R.state.going = true; },
  tick(R, dt) {
    const s = R.state; if (!s.going || s.done) return;
    s.k = Math.min(1, s.k + dt / READY); s.cur.set(s.k);
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.done && !s.cT.moments.some((m) => m.purple)) s.done = true; // lifted off: it stops where it is
    if (!s.done) return null;
    await wait(0.4);
    cue('slam'); // the thunder sting plays anyway
    s.maid.react('amarsha', 1); // and she glares at it
    await wait(1.4);
    return 'solved';
  },
  async failBeat() { cue('slam'); await wait(0.5, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.cur.set(s.k); s.done = null; },
};
