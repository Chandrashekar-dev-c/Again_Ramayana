// Chapter 2A, the slice's last stretch: 2.1 the stair down, 2.2 Ayodhya awake, 2.3 the market (a placeholder
// until the hub is built in Stage 4), the first room R2A1 (the runaway cart), and the end of the slice.
import { G, gsap, wait, A_, div, tapOrWait, onClear } from '../../engine/game.js';
import { cast, carryVeena } from '../../engine/scene.js';
import { shot } from '../../engine/camera.js';
import { cue, loop } from '../../engine/audio.js';
import { TEST } from '../../engine/clocks.js';
import { Room } from '../../engine/room.js';
import { laterCard } from '../stage.js';
import { placeholderTag } from '../../engine/boot.js';
import R2A1 from '../rooms/R2A1.js';

const s21 = {
  id: '2.1', title: 'The stair down', place: 'ayodhya-roof', time: 6.4,
  async run() {
    const w = G.world;
    const n = cast('narada', 0.3, { face: -1 });
    carryVeena(n);
    shot(n, { size: 0.6, aim: 'body', at: [0.5, 0.55], track: true, lag: 2 }); // tracking, from behind
    const stopCity = loop('shouting'); onClear(stopCity);
    await A_(n.walkTo(w.X(0.18), { speed: 60 }));
    // a pigeon lifts off the rail in front of him; he flinches, then pretends he didn't
    cue('bird');
    n.react('bhaya', 0.7);
    await wait(0.7);
    n.feel('garva', 0.5);
    await A_(n.walkTo(w.X(0.04), { speed: 60 }));
    await wait(1);
  },
};
const s22 = {
  id: '2.2', title: 'Ayodhya awake', place: 'ayodhya-market', time: 8, enter: 'wipe',
  async run() {
    const w = G.world;
    const stopCity = loop('shouting'); onClear(stopCity);
    w.camera(0);
    shot(null);
    // a cow lying across the lane, priests with ghee, a cart steadied, then the smoke over the palace
    await A_(w.camera(1, { over: 6 }));
  },
};
const s23 = {
  id: '2.3', title: 'The market is yours (placeholder)', place: 'ayodhya-market', time: 8, keep: true,
  async run() {
    if (TEST) return;
    await laterCard('The market (hub H2A)', 'Walking and talking in the market comes in Stage 4. Tap to go on to the first room.');
  },
};
/** Test runs: freeze at the string, lift stillness (off the cow, or the watchman with ?way=2), lend it to the cart, thaw. */
async function autoSolve(room) {
  const q = new URLSearchParams(location.search).get('way');
  if (q === 'none') return; // the fail test: nobody stops the cart
  const way = q === '2' ? 'watchman' : 'cow';
  while (!room.stringX || !room.rewinder) await wait(0.2, 'wall');
  await wait(1.5, 'wall');
  room.freeze();
  while (!room.frozen) await wait(0.1, 'wall');
  const get = (id) => room.things.find((t) => t.id === id);
  room.moments.touch(get(way));
  await wait(0.4, 'wall');
  room.moments.touch(get('cart'));
  await wait(0.4, 'wall');
  room.frozen && room.frozen.thaw('player');
}
const sRoom = {
  id: 'R2A1', title: 'Room: the runaway cart', place: 'ayodhya-lane', time: 8.2, enter: 'wipe',
  async run(ctx) {
    const room = (ctx.state.room = new Room(R2A1));
    if (TEST) { G.room = room; autoSolve(room).catch((e) => { if (!e.abort) throw e; }); } // test runs play themselves
    await room.play();
    // the exit opens; Narada walks out right
    room.narada.face(1);
    await A_(room.narada.walkTo(G.W * 1.04, { speed: 150 }).catch(() => {}));
  },
};
const sEnd = {
  id: 'end', title: 'End of the slice', bars: false,
  async run() {
    const e = div('end ui', G.screen.game, '<small>End of the first slice</small><h2>Again Ramayana</h2><p>The cold open, the slip, Level 1 and the first room in Ayodhya.</p><p class="sub">Tap to play again</p>');
    gsap.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.8 });
    placeholderTag(e, 'end card for the slice preview', 0.02, 0.92);
    onClear(() => e.remove());
    await tapOrWait(TEST ? 0.5 : 1e6, 0.6);
  },
};

export default [s21, s22, s23, sRoom, sEnd];
