// The set piece (2.8): the long street at dusk. The strategist's purple waves come down it toward the sacred fire:
// first a stampede, then a gust, each driving raiders with torches. Lift his own purple force off the wave and lend
// it to his raiders: it shoves them back up the street and their torches go out. Two waves, two rooms in a row.
// The stampede and the torches are drawn placeholders; the raiders are stand-in figures.
import { G, gsap, wait, svgEl, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { placeholderTag } from '../../engine/boot.js';
import { wind } from '../../engine/weather.js';
import { skin } from '../../engine/skins.js';
import { torch, dust, INK } from './ayodhya-props.js';

const FIRE = 0.88;
/** A purple stampede: a few drawn bulls running as one, painted on by the head. */
function stampede() {
  const g = svgEl('g', { class: 'ph-stampede' }, G.under);
  for (const [dx, dy, s] of [[95, 0, 1], [25, -10, 0.85], [-40, 4, 0.9], [165, -16, 0.75]]) { // spread along the lane, clear of Narada's feet
    const b = svgEl('g', { transform: `translate(${dx},${dy}) scale(${s})` }, g);
    svgEl('ellipse', { cx: 0, cy: -40, rx: 46, ry: 24, fill: '#7a5a9a', ...INK }, b);
    svgEl('path', { d: 'M40,-50 q22,-4 26,10 q-10,10 -26,4 z M50,-60 q4,-14 14,-14', fill: '#7a5a9a', ...INK }, b);
    svgEl('path', { d: 'M-30,-20 v20 M-12,-20 v20 M14,-20 v20 M30,-20 v20', ...INK }, b);
  }
  return g;
}

function wave(n) {
  return {
    id: '2.8', place: 'ayodhya-longstreet', time: 18.4, breath: 8,
    string: { x: 0.22 }, start: { x: 0.01, walk: 0.16 },
    hint: { thing: n === 1 ? 'stampede' : 'gust' },
    fragment: n === 2 ? 'force' : null,
    solve: [[[n === 1 ? 'stampede' : 'gust', 'raiders']]],
    build(R) {
      const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
      skin() && skin().set && skin().set('w', n);
      s.raiders = [0.48, 0.62].map((f, i) => { const r = cast('raider', X(f), { face: 1, key: 'raider' + i, scale: i ? 0.94 : 1 }); r.motion.walk = 1; r.motion.step = i * 0.7; r.feel('raudra', 0.5); return r; }); // out of step and not quite the same size, so they read as two
      s.torches = s.raiders.map((r) => torch(r, { purple: true }));
      s.torches.forEach((t) => (t.k = 0.4));
      s.raidersT = R.thing({ id: 'raiders', name: 'the raiders', fig: s.raiders[0], w: 160, h: 170, moments: [{ tag: 'heat', purple: true }],
        on: { force: async () => {
          s.pushed = true; cue('whoosh');
          s.raiders.forEach((r, i) => { r.motion.walk = 0; r.react('bhaya', 1); gsap.to(r, { x: X(0.36 + i * 0.05), duration: 0.9, ease: 'power2.out' }); });
          s.torches.forEach((t) => t.out());
          await wait(0.9);
        }, heat: async () => {} } });
      if (n === 1) {
        const el = stampede();
        s.st = R.thing({ id: 'stampede', name: 'the stampede', x: X(0.3), y: gy(X(0.3)) - 40, w: 220, h: 90, el, moments: [{ tag: 'force', purple: true }] });
      } else {
        s.st = wind(R, { x: X(0.34), y: gy(X(0.34)) - 70, dir: 1 });
        s.st.id = 'gust'; s.st.name = 'the gust'; s.st.moments = [{ tag: 'force', purple: true }];
        dust(X(0.2), X(0.95), gy(X(0.5)) - 6);
      }
      s.tags = [placeholderTag(G.screen.hud, n === 1 ? 'Stampede and torches: drawn placeholders' : 'Gust and torches: drawn placeholders', 0.02, 0.86)];
      onClear(() => s.tags.forEach((t) => t.remove()));
    },
    async intro(R) {
      if (n === 1) await line('2.8.1', null, { auto: true }); // the hungry head, puzzled
      else await wait(0.4);
      R.state.going = true;
    },
    tick(R, dt) {
      const s = R.state;
      if (!s.going || s.pushed) return;
      const pushing = s.st.moments.some((m) => m.tag === 'force'); // the wave drives them while it carries his force
      if (n === 1 && pushing) { s.st.x += 60 * dt; s.st.draw(); }
      for (const r of s.raiders) r.x += (pushing ? (n === 1 ? 30 : 36) : 12) * dt;
      if (s.raiders[1].x >= G.W * FIRE) R.fail();
    },
    async thaw(R) { if (!R.state.pushed) return null; await wait(1.2); return 'solved'; },
    async failBeat() { cue('crack'); await wait(0.5, 'wall'); },
    take(R) { const s = R.state; return { xs: s.raiders.map((r) => r.x), sx: s.st.x }; },
    give(R, st) {
      const s = R.state, X = (f) => f * G.W;
      s.raiders.forEach((r, i) => { r.x = Math.min(st ? st.xs[i] : X(0.48 + i * 0.14), X(0.6 + i * 0.12)); r.motion.walk = 1; });
      if (n === 1) { s.st.x = Math.min(st ? st.sx : X(0.3), X(0.4)); s.st.draw(); }
      s.torches.forEach((t) => t.relight());
      s.pushed = false;
    },
  };
}
export const WAVE1 = wave(1), WAVE2 = wave(2);
