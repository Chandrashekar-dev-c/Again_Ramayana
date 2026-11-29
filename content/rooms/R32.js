// Room R32, everybody falls on television (frames R32a to R32e). The host is climbing his ladder to read the rigged
// cue cards. A suitor king stumbles about; a floor manager; a statue prop.
//   way one: the king's stumble (falling) to the floor manager, then on to the host's ladder: the manager trips, the
//            cards scatter, the ladder sways, and the host climbs down with nothing to read
//   way two: the statue's stillness to the ladder: it locks; the host is stuck at the top, and the show goes on
// Props are drawn placeholders; the host, king and manager are stand-ins.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { ladder, statue, cueCards } from './mithila-props.js';

const CLIMB = 20;
export default {
  id: 'R32', place: 'mithila-studio', time: 20, breath: 7,
  string: { x: 0.2 }, start: { x: 0.01, walk: 0.12 },
  flags: { chain: true },
  hint: { thing: 'king', line: 'R32b.1' },
  tear: { line: 'TR32.1', map: 'flags' },
  fragment: 'falling',
  solve: [[['king', 'manager'], ['manager', 'ladder']], [['statue', 'ladder']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const k = (s.king = cast('suitorking', X(0.32), { face: 1 }));
    gsap.to(k, { x: X(0.36), duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }); // he keeps stumbling
    R.thing({ id: 'king', name: 'the stumbling king', fig: k, w: 90, h: 170, moments: [{ tag: 'falling' }] });
    const sx = X(0.5); statue(sx, gy(sx));
    R.thing({ id: 'statue', name: 'the statue prop', x: sx, y: gy(sx) - 70, w: 80, h: 130, moments: [{ tag: 'stillness' }] });
    const m = (s.mgr = cast('minion', X(0.62), { face: 1, key: 'manager' }));
    R.thing({ id: 'manager', name: 'the floor manager', fig: m, w: 80, h: 150, moments: [], on: { falling: async () => { m.react('bhaya', 1); gsap.to(m, { x: m.x + 30, duration: 0.25, ease: 'power2.out' }); } } });
    const lx = X(0.8); s.ladder = ladder(lx, gy(lx));
    const h = (s.host = cast('minion', lx, { face: -1, key: 'host' }));
    h.root.style.filter = 'hue-rotate(160deg)';
    s.cards = cueCards(lx - 20, gy(lx) - 120);
    s.baseY = h.y;
    R.thing({ id: 'ladder', name: "the host's ladder", x: lx, y: gy(lx) - 150, w: 60, h: 260, moments: [],
      on: {
        falling: async () => { s.done = 'falling'; gsap.fromTo(s.ladder, { rotation: -6 }, { rotation: 6, svgOrigin: `${lx} ${gy(lx)}`, duration: 0.3, yoyo: true, repeat: 3 }); s.cards.scatter(gy(lx)); await wait(1); gsap.to(h, { y: s.baseY, duration: 1.2 }); },
        stillness: async () => { s.done = 'stillness'; cue('slam'); h.react('vrida', 1); },
      } });
    s.k = 0;
    s.tags = [placeholderTag(G.screen.hud, 'Ladder, statue, cue cards: drawn placeholders; host, king, manager are stand-ins', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await line('M7.3', null, { auto: true }); R.state.going = true; }, // the host, reading... reading...
  tick(R, dt) {
    const s = R.state;
    if (!s.going || s.done) return;
    s.k = Math.min(1, s.k + dt / CLIMB);
    s.host.y = s.baseY - s.k * 200; // up the ladder, toward the cards
    s.cards.el.setAttribute('transform', `translate(0,${-s.k * 200})`);
    if (s.k >= 1) R.fail();
  },
  async thaw(R) {
    if (!R.state.done) return null;
    await line('R32d.1', R.state.king); // it is heavier on television
    return 'solved';
  },
  async failBeat() { cue('crack'); await wait(0.4, 'wall'); },
  take(R) { return { k: R.state.k }; },
  give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.host.y = s.baseY - s.k * 200; s.done = null; },
};
