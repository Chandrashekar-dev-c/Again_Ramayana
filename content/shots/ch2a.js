// Chapter 2A, the birth (free): 2.1 the stair down, 2.2 Ayodhya awake, 2.3 the market (hub H2A, in its weather WE2A),
// 2.4 the heads argue, 2.5 the rewrite (the strategist's tower-defence skin lands), 2.6 Narada reads it, 2.7 and the
// four rooms R2A1 to R2A4, 2.8 the set piece on the long street, 2.9 the strategist breaks, 2.10 the genre falls away.
// The restored episode and the cliffhanger are in ch2a-restored.js. Ravana is a procedural stand-in throughout.
import { G, gsap, wait, A_, div, tapOrWait, onClear } from '../../engine/game.js';
import { cast, carryVeena, clearScene, toPlayer } from '../../engine/scene.js';
import { shot, nudge, camReset } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { hub } from '../../engine/hub.js';
import { setSkin, skin } from '../../engine/skins.js';
import { headsOn } from '../../cast/heads.js';
import { cue, loop } from '../../engine/audio.js';
import { TEST } from '../../engine/clocks.js';
import { Room } from '../../engine/room.js';
import { placeholderTag } from '../../engine/boot.js';
import R2A1, { drawCow } from '../rooms/R2A1.js';
import R2A2 from '../rooms/R2A2.js';
import R2A3 from '../rooms/R2A3.js';
import R2A4 from '../rooms/R2A4.js';
import { WAVE1, WAVE2 } from '../rooms/R2A8.js';
import restored from './ch2a-restored.js';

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
/* uses 2.3.1 2.3.2 2.3.3 2.3.4 2.3.5 */ // 2.3's lines are the hub's own (H2Ab, H2Ac, H2Ad), said there
const s23 = {
  id: '2.3', title: 'The market is yours (hub H2A)', place: 'ayodhya-market', time: 9, weather: 'heat', kind: 'gameplay', keep: true,
  async run() {
    const stopCity = loop('shouting'); onClear(stopCity);
    // a cow asleep across the lane; the people who will talk glow
    const cx = G.world.X(0.15);
    const cow = drawCow(cx, G.world.groundAt(cx)); onClear(() => cow.remove());
    const tag = placeholderTag(G.screen.hud, 'Market cast: stand-ins on the new body bases; cow drawn', 0.02, 0.86); onClear(() => tag.remove());
    await hub({
      open: 'WE2A.1', // the Chaitra wind, as the chapter opens
      people: [
        { key: 'ghee', who: 'gheeseller', x: 0.3, lines: ['H2Ab.1', 'H2Ab.2'] },
        { key: 'milk', who: 'milkman', x: 0.52, lines: ['H2Ac.1', 'H2Ac.2', 'H2Ac.3', 'H2Ac.4'] },
        { key: 'old', who: 'oldwoman', x: 0.74, lines: ['H2Ad.1'] },
      ],
      notice: { x: 0.15, line: 'H2Ae.1', moment: 'stillness' },
    });
  },
};
/** Ravana on a far tower, Mahati in his arms, the heads awake. Returns { r, heads }. */
function tower() {
  const r = cast('ravana', G.world.X(0.2), { face: 1, scale: 0.6 });
  const heads = headsOn(r);
  carryVeena(r); // Mahati, in the wrong hands
  const tag = placeholderTag(G.screen.hud, 'Ravana: procedural stand-in', 0.02, 0.86); onClear(() => tag.remove());
  return { r, heads };
}
const WH = (k) => [0.04, 0.16 + k * 0.17, 0.4]; // whispers stack down the empty left side
const s24 = {
  id: '2.4', title: 'The argument', place: 'ayodhya-roof', time: 9.5, kind: 'dialogue', // a hard cut from the market
  async run() {
    const { r, heads } = tower();
    heads.all('vitarka', 0.6);
    await shot(r, { size: 1.1, aim: 'head', at: [0.66, 0.42] });
    await wait(1);
    heads.get(5).react('hasya'); await line('2.4.1', null, { at: WH(0) }); // the poet leans in
    heads.get(6).react('autsukya'); await line('2.4.2', null, { at: WH(1) }); // the hungry one, eyes on the smoke
    await shot(r, { size: 1.3, aim: 'head', at: [0.64, 0.4] }); // one cut in to the strategist
    heads.get(2).react('garva'); await line('2.4.3', null, { at: WH(2) });
    heads.settle(); r.feel('garva', 0.8);
    await line('2.4.4', r); // the main face decides
    for (const k of [5, 6, 2, 3]) { heads.get(k).feel('shanta'); await wait(0.15); } // they go quiet one by one
    await wait(0.6);
  },
};
const s25 = {
  id: '2.5', title: 'The rewrite', place: 'ayodhya-longstreet', time: 9.6, kind: 'cinematic',
  async run() {
    camReset();
    cue('mahati.pluck'); cue('crack'); // the hard sound edge
    // the chapter's one fast move: a 0.8 s crash zoom out along the street
    await A_(new Promise((r) => gsap.fromTo(G.screen.cam, { scale: 2.4, transformOrigin: '30% 60%' }, { scale: 1, duration: 0.8, ease: 'power3.out', onComplete: () => { gsap.set(G.screen.cam, { clearProps: 'scale,transformOrigin' }); r(); } })));
    const ink = div('purple-ink', G.screen.game); onClear(() => ink.remove());
    await A_(new Promise((r) => gsap.fromTo(ink, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'sine.in', onComplete: r })));
    setSkin('strategy'); // the strategist's skin lands: decoration only
    await wait(1);
    gsap.to(ink, { opacity: 0.25, duration: 0.6 });
  },
};
const s26 = {
  id: '2.6', title: 'Narada reads it', place: 'ayodhya-longstreet', keep: true, kind: 'aside',
  async run() {
    const n = cast('narada', G.world.X(0.36), { face: -1 });
    carryVeena(n);
    n.lookAt(G.world.X(0.2), n.headPos.y); // at the grid
    await shot(n, { size: 1.5, aim: 'head', at: [0.68, 0.36] });
    await wait(0.4);
    toPlayer(n); await wait(0.6); // then at us
    await line('2.6.1', n, { emotion: 'nirveda' });
    await line('2.6.2', n, { emotion: 'vitarka' });
    await wait(0.6);
  },
};
const s27 = {
  id: '2.7', title: 'The rooms: lift and lend', place: 'ayodhya-lane', time: 8.2, kind: 'gameplay', enter: 'wipe',
  async run() { camReset(); await line('2.7.1', null, { auto: true }); }, // the strategist, already advising
};
/** Test runs: each room plays one of its ways by itself (?way=2 the second, ?way=none never solves). */
async function autoSolve(room) {
  const q = new URLSearchParams(location.search).get('way');
  if (q === 'none') return;
  const way = room.def.solve[(q === '2' && room.def.solve[1]) ? 1 : 0];
  while (!room.stringX || !room.rewinder) await wait(0.2, 'wall');
  await wait(1.5, 'wall');
  room.freeze();
  while (!room.frozen) await wait(0.1, 'wall');
  const get = (id) => room.things.find((t) => t.id === id);
  for (const [from, to, how] of way) { // how 'rev': flip the held card before lending it (U8)
    if (from === 'flip') { room.moments.flip(); await wait(0.3, 'wall'); continue; } // ['flip']: flip the last card held
    room.moments.touch(get(from)); await wait(0.4, 'wall');
    if (to === undefined) continue; // [id]: one touch (two hands: lift, lift, then lend, lend)
    if (how === 'rev') { room.moments.flip(); await wait(0.3, 'wall'); }
    room.moments.touch(get(to)); await wait(0.4, 'wall');
  }
  room.frozen && room.frozen.thaw('player');
}
async function playRoom(def) {
  const room = new Room(def);
  if (TEST) { G.room = room; autoSolve(room).catch((e) => { if (!e.abort) throw e; }); } // test runs play themselves
  await room.play();
  room.narada.face(1); // the exit opens; Narada walks out right
  await A_(room.narada.walkTo(G.W * 1.04, { speed: 150 }).catch(() => {}));
  return room;
}
const roomShot = (def, title, o = {}) => ({ id: def.id, title, place: def.place, time: def.time, kind: 'gameplay', enter: 'wipe', ...o,
  async run(ctx) { ctx.state.room = await playRoom(def); } });
const sRoom = roomShot(R2A1, 'Room: the runaway cart', { enter: 'wipe' });
const sRoom2 = roomShot(R2A2, 'Room: the torch and the awning', { weather: 'heat' });
const sRoom3 = roomShot(R2A3, 'Room: who brings a torch to a fire?');
const sRoom4 = roomShot(R2A4, 'Room: two in one breath');
const s28 = {
  id: '2.8', title: 'Set piece: the long street', place: 'ayodhya-longstreet', time: 18.4, kind: 'gameplay', enter: 'torn',
  async run(ctx) {
    if (!skin()) setSkin('strategy');
    await playRoom(WAVE1);
    clearScene();
    await playRoom(WAVE2);
  },
};
const s29 = {
  id: '2.9', title: 'The strategist breaks', place: 'ayodhya-roof', time: 18.6, kind: 'dialogue',
  async run() {
    const { r, heads } = tower();
    // the war table and its map across the lower third
    const t = div('war-table', G.screen.game, '<i class="l"></i><i class="r"></i>'); onClear(() => t.remove());
    await shot(r, { size: 1.2, aim: 'head', at: [0.6, 0.36] }); // low on the strategist
    heads.get(2).feel('amarsha', 1);
    await wait(1);
    cue('tear');
    gsap.to(t.querySelector('.l'), { rotation: -9, x: -14, duration: 0.6, ease: 'power2.out' }); // the map tears down the middle
    gsap.to(t.querySelector('.r'), { rotation: 8, x: 14, duration: 0.6, ease: 'power2.out' });
    await wait(1.9);
    await line('2.9.1', null, { at: WH(1) });
    r.feel('shanta', 0.4); // he closes his eyes
    const rip = div('purple-tear', G.screen.game); onClear(() => rip.remove());
    gsap.fromTo(rip, { scaleY: 0 }, { scaleY: 1, duration: 0.4 });
    await A_(new Promise((res) => gsap.to(r, { scale: r.scale * 0.6, duration: 1.2, ease: 'power2.in', onComplete: res })));
    r.root && (r.root.style.opacity = 0); heads.all && heads.all('shanta', 0);
    await A_(new Promise((res) => gsap.to(rip, { scaleY: 0, duration: 0.3, onComplete: res })));
  },
};
const s210 = {
  id: '2.10', title: 'The genre falls away', place: 'ayodhya-yagna', time: 18.6, kind: 'cinematic',
  async run() {
    const sk = skin();
    if (sk) await A_(new Promise((r) => gsap.to(sk.el, { opacity: 0, duration: 2, onComplete: r }))); // the grid, the HUD, every effect, over 2 s
    setSkin(null);
    cue('drone.on'); // music only from here
    ['priest', 'folk1', 'folk3'].forEach((id, i) => cast(id, G.world.X([0.36, 0.64, 0.72][i]), { face: i ? -1 : 1, key: 'p' + i }));
    await nudge(0.05, 6); // the fire climbing; a slow push
  },
};

const sEnd = {
  id: 'end', title: 'End of the slice', bars: false,
  async run() {
    const e = div('end ui', G.screen.game, '<small>End of the preview</small><h2>Again Ramayana</h2><p>The whole story, start to finish, with placeholder art and no voices yet.</p><p class="sub">Tap to play again</p>');
    gsap.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.8 });
    placeholderTag(e, 'end card for the slice preview', 0.02, 0.92);
    onClear(() => e.remove());
    await tapOrWait(TEST ? 0.5 : 1e6, 0.6);
  },
};

export { tower, WH, playRoom, roomShot, sEnd };
export default [s21, s22, s23, s24, s25, s26, s27, sRoom, sRoom2, sRoom3, sRoom4, s28, s29, s210, ...restored];
