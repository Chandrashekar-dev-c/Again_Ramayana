// The slip, shots 8A to 14: Narada visits Ravana and, showing off, lets slip that Mahati can travel through time.
import { G, gsap, wait, A_ } from '../../engine/game.js';
import { cast, carryVeena, free, toPlayer, fromPlayer } from '../../engine/scene.js';
import { shot } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { cue, synth as S } from '../../engine/audio.js';
import { freezeWorld, thawWorld } from '../../engine/clocks.js';
import { setupThrone, asleep } from '../stage.js';

const PLACE = { place: 'lanka-throne', time: 22.5 };
/** Every slip shot can be landed on by a jump: the throne room, with Narada standing in it if he has come in. */
async function throne(ctx, { narada = true } = {}) {
  const T = await setupThrone();
  if (narada && !T.n) {
    T.n = cast('narada', 0.62, { face: -1 });
    T.v = carryVeena(T.n);
    T.rh.set(true);
  }
  return T;
}
const bowing = (T) => {
  let on = true;
  const go = () => { if (on) gsap.to(T.rh, { bowX: T.rh.bowX > 0 ? -30 : 30, duration: 0.9, ease: 'sine.inOut', onComplete: go }); };
  go();
  return () => { on = false; };
};

const s8A = {
  id: '8A', title: 'The throne room, the lament', ...PLACE, enter: 'fade',
  async run(ctx) {
    cue('drone.off');
    const T = await throne(ctx, { narada: false });
    const { r, heads } = T;
    r.feel('vishada', 0.9); heads.all('vishada', 0.6);
    r.lookAt(r.x + 200, r.y);
    shot(null);
    shot(r, { size: 0.58, aim: 'body', at: [0.3, 0.55], over: 9, ease: 'none' });
    ctx.state.bowStop = bowing(T);
    S.lament([4, 3, 2, 1, 2, 0, 1, 0], { dur: 0.95 });
    await wait(8);
    shot(null); // linger on the empty thrones
    await wait(2);
  },
};
const s8B = {
  id: '8B', title: 'Narada enters', ...PLACE, keep: true,
  async run(ctx) {
    const T = await throne(ctx, { narada: false });
    if (!ctx.state.bowStop) ctx.state.bowStop = bowing(T);
    shot(null);
    const n = (T.n = cast('narada', 1.04, { face: -1 }));
    n.feel('karuna', 0.8);
    T.v = carryVeena(n);
    await A_(n.walkTo(G.world.X(0.62), { speed: 60 }));
    await wait(2); // he stops; Ravana keeps playing
    ctx.state.bowStop(); ctx.state.bowStop = null;
    await wait(1.5);
  },
};
const s9 = {
  id: '9', title: 'The apology', ...PLACE, keep: true,
  async run(ctx) {
    const { r, n } = await throne(ctx);
    shot(r, { size: 0.9, aim: 'body', at: [0.42, 0.5] }); // Ravana a touch low: power
    await line('9.1', r, { emotion: 'vishada' });
    await wait(0.6);
    shot(n, { size: 1.25, aim: 'head', at: [0.58, 0.3] });
    await line('9.2', n, { emotion: 'karuna' });
  },
};
const s9B = {
  id: '9B', title: 'The silence, the bow set down', ...PLACE, keep: true,
  async run(ctx) {
    const T = await throne(ctx), { r, n } = T;
    shot([r, n], { size: 0.62, aim: 'body', at: [0.5, 0.5] });
    await wait(3.5); // nobody moves
    shot(r, { zoom: 2.6, aim: 'body', at: [0.5, 0.45] });
    gsap.to(T.rh.bow, { opacity: 0, duration: 0.8 });
    await wait(2);
  },
};
const s10 = {
  id: '10', title: 'The flat note: three heads wince', ...PLACE, keep: true,
  async run(ctx) {
    const T = await throne(ctx), { r, n, heads } = T;
    T.rh.bow.style.opacity = 0;
    shot([r, n], { size: 0.62, aim: 'body', at: [0.5, 0.5] });
    r.react('garva', 0.9); heads.ripple('garva', { intensity: 0.8 });
    cue('drone.on');
    r.lookAt(n.x, n.headPos.y);
    await line('10.1', r, { emotion: 'garva' });
    T.v && T.v.remove();
    n.pose('sit', { duration: 0.5 });
    T.v = carryVeena(n, { angle: -18, dx: 14, dy: -6 });
    await wait(0.6);
    n.feel('harsha', 0.6);
    [0, 2, 4, 7, 4, 2].forEach((d, i) => S.pluck(S.note(d, 1) * (i === 2 ? 0.965 : 1), { vol: 0.45, when: i * 0.3 })); // the third note flat
    await wait(0.9);
    [1, 4, 6].forEach((i) => heads.get(i).react('bibhatsa', 1));
    r.react('bibhatsa', 0.6);
    shot(r, { size: 1.0, aim: 'head', at: [0.45, 0.42], over: 0.25, ease: 'power3.out' }); // the comic push
    await wait(1);
    await line('10.2', r, { emotion: 'shanka' });
    await line('10.3', n, { emotion: 'amarsha', react: 'amarsha' });
    await line('10.4', r, { emotion: 'garva' });
    heads.get(4).react('hasya', 0.8);
  },
};
const s11 = {
  id: '11', title: 'The boast', ...PLACE, keep: true,
  async run(ctx) {
    const T = await throne(ctx), { n } = T;
    n.pose('stand', { duration: 0.4 });
    T.v && T.v.remove();
    T.v = carryVeena(n);
    shot(n, { size: 0.66, aim: 'body', at: [0.64, 0.56] }); // low angle, showing off
    shot(n, { size: 0.76, aim: 'body', at: [0.62, 0.56], over: 8, ease: 'none' });
    await wait(0.4);
    await line('11.1', n, { emotion: 'garva' });
    await line('11.2', n, { react: 'harsha' });
    await line('11.3', n, { emotion: 'garva' });
    n.feel('avega', 0.9); // he stops mid-word
    await wait(1);
  },
};
const s12 = {
  id: '12', title: 'Ten heads turn, one by one', ...PLACE, keep: true,
  async run(ctx) {
    const { r, n, heads } = await throne(ctx);
    await wait(0.5);
    shot(r, { size: 1.1, aim: 'head', at: [0.5, 0.48] });
    heads.settle();
    for (const i of [4, 5, 3, 6, 2, 7, 1, 8, 0]) {
      const h = heads.get(i);
      h.lookAt(n.x, n.headPos.y); h.feel('shanka');
      S.pop(300 + i * 40, 0.04);
      await wait(0.22);
    }
    r.lookAt(n.x, n.headPos.y);
    r.feel('shanka', 1);
    await A_(shot(r, { size: 2, aim: 'head', at: [0.5, 0.42], over: 0.6 })); // the main face last
    await line('12.1', r, { emotion: 'vitarka', beat: 0.8 }); // the heads' turn lands before he speaks
    shot(n, { size: 1.3, aim: 'head', at: [0.55, 0.32] });
    await line('12.2', n, { emotion: 'vrida' });
  },
};
const s13 = {
  id: '13', title: 'Freeze: "That was the mistake."', ...PLACE, keep: true,
  async run(ctx) {
    const T = await throne(ctx), { r } = T;
    // everything greys and freezes; Narada steps out of himself onto his own stage and walks to the lens
    freezeWorld(); G.screen.game.classList.add('frozen'); cue('freeze.in');
    shot([r, T.n], { size: 0.6, aim: 'body', at: [0.5, 0.52] });
    T.n.root && (T.n.root.style.opacity = 0);
    const f = free('narada', T.n.x, T.n.y, { front: true, scale: T.n.scale / G.SC, face: -1 });
    const fv = carryVeena(f);
    await wait(0.5);
    await A_(f.walkTo(G.W * 0.55, { speed: 90 }).catch(() => {}));
    toPlayer(f);
    gsap.to(f, { scale: f.scale * 2.2, y: G.H * 1.25, duration: 2, ease: 'sine.inOut' });
    await wait(1.5);
    await line('13.1', f, { emotion: 'nirveda' });
    await wait(0.5);
    await line('13.2', f, { emotion: 'chinta' });
    await line('13.3', f, { emotion: 'dhriti' });
    await line('13.4', f, { emotion: 'shanta' });
    fromPlayer(f);
    fv.remove(); f.destroy();
    T.n.root && (T.n.root.style.opacity = 1);
    thawWorld(); G.screen.game.classList.remove('frozen'); cue('freeze.out'); // colour snaps back
    shot(null);
  },
};
const s14 = {
  id: '14', title: 'The fake sleep', ...PLACE, keep: true,
  async run(ctx) {
    const T = await throne(ctx), { r, n, heads } = T;
    shot(null);
    n.react('sleepy', 1);
    S.pluck(S.note(4, 0), { vol: 0.4, slide: -5 }); // a big theatrical yawn on the veena
    await line('14.1', n);
    r.react('shanka', 0.7);
    n.face(1);
    await A_(n.walkTo(G.world.X(0.85), { speed: 60 }));
    n.face(-1);
    T.v && T.v.remove(); T.v = null;
    asleep(T);
    heads.settle(); heads.lookAt(n.x, n.y);
    r.lookAt(n.x, n.headPos.y);
    r.feel('vitarka', 0.8);
    await wait(2); // he stares at the veena
    await A_(shot(n, { zoom: 2, aim: 'body', at: [0.6, 0.55], over: 2.5 }));
    await wait(0.5);
  },
};

export default [s8A, s8B, s9, s9B, s10, s11, s12, s13, s14];
