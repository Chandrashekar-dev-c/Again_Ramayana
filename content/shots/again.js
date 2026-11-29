// "Again", shots A1 to A5: the fall through time, the rooftop in Ayodhya, the city, and the title.
import * as Bhava from 'bhava-js';
import { G, gsap, wait, A_, tween, div, onClear } from '../../engine/game.js';
import { cast, cinema, toPlayer, fromPlayer } from '../../engine/scene.js';
import { shot } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { cue, loop } from '../../engine/audio.js';

const ROOF = { place: 'ayodhya-roof', time: 6.1 };
function roofNarada(ctx) {
  if (!ctx.state.roofN || ctx.state.roofN._gone) {
    const n = (ctx.state.roofN = cast('narada', 0.11, { face: 1 }));
    onClear(() => { n._gone = true; });
  }
  return ctx.state.roofN;
}

const A1 = {
  id: 'A1', title: 'The fall through time', bars: false,
  async run() {
    cinema(false);
    cue('drone.off');
    const ages = ['Lanka', 'the bridge', 'the forest', 'a wedding', 'a palace', 'a river'];
    const d = div('tunnel', G.screen.cam, `<div class="rings">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"><b>${ages[i % ages.length]}</b></i>`).join('')}</div><div class="speck"></div>`);
    onClear(() => d.remove());
    const f = new Bhava.Figure(G.front, 'narada', { x: G.W * 0.42, scale: 0.35 * G.SC });
    f.y = G.H * 0.62; f.feel('avega', 1); f.pose('point', { duration: 0.01 });
    f.lookAt(G.W * 0.5, G.H * 0.45);
    f.motion.rot = 0; gsap.to(f.motion, { rot: -30, duration: 7, ease: 'none' }); // tumbling
    onClear(() => { try { f.destroy(); } catch (e) { /* gone */ } });
    cue('whoosh');
    const stopWind = loop('wind'); onClear(stopWind);
    gsap.delayedCall(0.05, () => d.classList.add('go'));
    // 1s tumbling in, 3s ages rush past, 2s Ravana a speck ahead, 1s white out
    await tween(f, { scale: 2.6 * G.SC, y: G.H * 1.55, x: G.W * 0.34, duration: 6, ease: 'power1.in' });
    d.classList.add('white');
    await wait(1);
  },
};
const A2 = {
  id: 'A2', title: 'Narada wakes on an Ayodhya rooftop', ...ROOF, enter: 'flash',
  async run(ctx) {
    const n = roofNarada(ctx);
    n.pose('stand', { duration: 0.01 });
    n.motion.rot = -88; // lying on his back on the roof tiles
    n.feel('sleepy', 1);
    shot(n, { zoom: 2.3, aim: 'body', at: [0.5, 0.5] });
    await wait(1);
    cue('bird'); // silence, a crow
    await wait(1);
    n.feel('glani', 0.8); // his eyes open
    n.lookAt(n.x + 20, n.y - 400);
    await wait(2);
    await line('A2.1', n);
    shot(n, { size: 0.5, aim: 'body', at: [0.4, 0.55], over: 1.2 });
    n.pose('sit', { duration: 0.6 }); gsap.to(n.motion, { rot: 0, duration: 0.8, ease: 'power2.out' }); // he sits up
    await wait(1.5);
  },
};
const A3 = {
  id: 'A3', title: 'He walks to the parapet', ...ROOF, keep: true,
  async run(ctx) {
    const n = roofNarada(ctx);
    n.pose('stand', { duration: 0.5 });
    n.feel('vismaya', 0.5);
    await wait(1); // a little dizzy
    const stopBirds = loop('birdsong'); onClear(stopBirds);
    shot(n, { size: 0.6, aim: 'body', at: [0.42, 0.55], track: true, lag: 2 });
    await A_(n.walkTo(G.world.X(0.28), { speed: 70 }));
    await A_(shot(n, { size: 0.3, aim: 'body', at: [0.2, 0.8], over: 2 })); // crane up over his shoulder
  },
};
const A4 = {
  id: 'A4', title: 'Ayodhya: the whole city', ...ROOF, keep: true,
  async run(ctx) {
    const n = roofNarada(ctx), w = G.world;
    if (Math.abs(n.x - w.X(0.28)) > 4) n.x = w.X(0.28);
    n.lookAt(w.X(0.85), G.GY - 260);
    n.feel('adbhuta', 0.9);
    cue('drone.on');
    shot(null);
    await A_(w.camera(0.72, { over: 3 })); // the city opens up below him
    await wait(4); // hold: river, roofs, people
    await A_(w.camera(0.85, { over: 3 })); // a slow push to the palace
    n.feel('shanta', 0.7);
    await wait(2); // he breathes in
  },
};
const A5 = {
  id: 'A5', title: '"Again... Ramayana."', ...ROOF, keep: true,
  async run(ctx) {
    const n = roofNarada(ctx), w = G.world;
    await A_(w.camera(0.3, { over: 1 }));
    toPlayer(n); // he turns to us
    shot(n, { size: 1.3, aim: 'head', at: [0.62, 0.36], over: 1.4 });
    await wait(1.5);
    n.feel('hasya', 0.4); // a small, tired smile
    await wait(0.5);
    await line('A5.1', n, { emotion: 'nirveda' });
    await line('A5.2', n, { emotion: 'hasya' });
    fromPlayer(n);
    const t = div('ending on', G.screen.hud, '<h1>Again Ramayana</h1>');
    t.id = 'title';
    onClear(() => t.remove());
    cue('title.sting'); // the title slams in
    await wait(4);
    G.blackout.classList.add('on'); // cut to black
    await wait(1);
    t.remove();
    G.blackout.classList.remove('on');
  },
};

export default [A1, A2, A3, A4, A5];
