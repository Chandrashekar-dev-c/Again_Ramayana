// Chapter 3, the bow at Mithila: M1 into Mithila, M2 the festival city (hub H3, in its weather WE3), M3 the garden,
// M4 Ravana in the crowd, M5 the studio (the self-narrator's game-show skin lands), M6 Narada reads it, M7 the rooms
// R31 to R34 and the set piece (chain the bow's weight back), M8 "we will be right back". Then the Ramayana restored
// (MR1 to MR8) and M9, the next card, last (as in 2A and 2B). Ravana is a procedural stand-in throughout.
import { G, gsap, wait, A_, div, svgEl, onClear } from '../../engine/game.js';
import { cast, carryVeena, toPlayer } from '../../engine/scene.js';
import { shot, nudge, camReset } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { tell } from '../../engine/telling.js';
import { hub } from '../../engine/hub.js';
import { setSkin, skin } from '../../engine/skins.js';
import { cue, loop } from '../../engine/audio.js';
import { effect } from '../../engine/effects.js';
import { placeholderTag } from '../../engine/boot.js';
import { tower, WH, playRoom, roomShot } from './ch2a.js';
import { leaf } from './ch2a-restored.js';
import { sandbag, greatBow, hostScreen, cueCards, audience, INK } from '../rooms/mithila-props.js';
import R31 from '../rooms/R31.js';
import R32 from '../rooms/R32.js';
import R33 from '../rooms/R33.js';
import R34 from '../rooms/R34.js';
import R37 from '../rooms/R37.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const SELF = 7, POET = 5;

const sM1 = {
  id: 'M1', title: 'Into Mithila', place: 'mithila-street', time: 9, weather: 'clear', kind: 'cinematic', enter: 'fade',
  async run() {
    const stop = loop('shouting'); onClear(stop);
    await effect('cardFold', { unfold: true }); // the Mithila card unfolds
    G.world.camera(0.5);
    gsap.fromTo(G.screen.cam, { y: 160, scale: 1.3 }, { y: 0, scale: 1, duration: 3, ease: 'sine.inOut', onComplete: () => gsap.set(G.screen.cam, { clearProps: 'y,scale' }) }); // the crane down through the banners
    await wait(3);
    const bags = svgEl('g', {}, G.under); onClear(() => bags.remove());
    for (let i = 0; i < 4; i++) svgEl('rect', { x: X(0.5) - 50 + i * 24, y: gy(X(0.5)) - 30 - (i % 2) * 18, width: 34, height: 26, rx: 4, fill: ['#7a1f22', '#3f6f8a', '#e8b23a', '#4a8a5a'][i], ...INK, 'stroke-width': 2 }, bags);
    const n = cast('narada', X(0.5), { face: 1 }); carryVeena(n);
    n.y -= 400; cue('whoosh');
    await tween(n, { y: n.y + 400, duration: 0.5, ease: 'power2.in' }); // he drops into a pile of a suitor king's luggage
    cue('thud'); n.react('vismaya', 0.8);
    gsap.to(bags.children, { y: (i) => (i % 2 ? -10 : 8), rotation: (i) => (i % 2 ? 12 : -9), transformOrigin: 'center', duration: 0.3 });
    await wait(1.2);
  },
};
/* uses M2.1 M2.2 M2.3 M2.5 */ // M2's lines are the hub's own (H3b, H3d), said there; M2.4 is the minion's
const sM2 = {
  id: 'M2', title: 'The festival city (hub H3)', place: 'mithila-street', time: 9.5, weather: 'clear', kind: 'gameplay', enter: 'wipe',
  async run() {
    const stop = loop('wind'); onClear(stop); // the breeze at every tent flap
    sandbag(G.world.X(0.68), gy(G.world.X(0.68)) - 180);
    tagged('Festival cast: stand-ins; the sandbag drawn');
    await hub({
      open: 'WE3.1', // cold enough to see your breath
      people: [
        { key: 'king', who: 'suitorking', x: 0.22, lines: ['H3b.1', 'H3b.2', 'H3b.3'] },
        { key: 'jug', who: 'juggler', x: 0.42, lines: ['H3c.1', 'H3c.2'] },
        { key: 'min', who: 'minion', x: 0.56, lines: ['M2.4'] },
        { key: 'gard', who: 'gardener', x: 0.84, lines: ['H3d.1'] },
      ],
      notice: { x: 0.68, line: 'H3e.1', moment: 'weight' },
    });
  },
};
const sM3 = {
  id: 'M3', title: 'The garden', place: 'mithila-garden', time: 8, kind: 'cinematic', enter: 'fade',
  async run() {
    camReset();
    const sita = cast('sita', X(0.3), { face: 1 });
    const friends = [0.18, 0.24].map((f, i) => cast('villagegirl', X(f), { face: 1, key: 'friend' + i, scale: 0.95 }));
    void friends;
    const rama = cast('rama', X(0.74), { face: -1 });
    tagged("Sita's friends: stand-ins");
    await wait(2.5); // Sita picking flowers; Rama on the path beyond the hedge
    sita.lookAt(rama.x, rama.headPos.y); rama.lookAt(sita.x, sita.headPos.y);
    await wait(2.5); // they see each other. Nobody moves
    const n = cast('narada', X(0.52), { face: 1 }); carryVeena(n);
    await shot(n, { size: 1.5, aim: 'head', at: [0.5, 0.38] }); // cut to Narada, who turns his back on them
    toPlayer(n);
    await line('M3.1', n, { emotion: 'vrida' });
    await line('M3.2', n, { emotion: 'shanta' });
  },
};
const sM4 = {
  id: 'M4', title: 'Ravana in the crowd', place: 'mithila-studio', time: 19.5, kind: 'dialogue', enter: 'torn',
  async run() {
    const { r, heads } = tower();
    r.root.style.filter = 'brightness(.7)'; // hooded, heads tucked away badly
    await shot(r, { size: 1.3, aim: 'head', at: [0.62, 0.4] });
    heads.get(SELF).react('garva'); await line('M4.1', null, { at: WH(0) });
    r.feel('garva', 0.8); await line('M4.2', r);
    cue('mahati.pluck'); cue('crack'); // a hard edge
  },
};
/** The studio: spotlights, the applause sign, the host's screen over the bow, the scoreboard. */
function studio() {
  if (!skin() || skin().name !== 'studio') setSkin('studio');
  const scr = hostScreen(X(0.5), gy(X(0.5)) - 380);
  const sign = div('applause-sign', G.screen.game, 'APPLAUSE'); onClear(() => sign.remove());
  return { scr, sign };
}
const sM5 = {
  id: 'M5', title: 'The studio', place: 'mithila-studio', time: 20, kind: 'cinematic', keep: true,
  async run() {
    camReset();
    const lights = div('spots', G.screen.game, '<i></i><i></i><i></i><i></i>'); onClear(() => lights.remove());
    for (const l of lights.children) { cue('slam'); gsap.fromTo(l, { opacity: 0 }, { opacity: 1, duration: 0.15 }); await wait(0.35); } // spotlights slam on, left to right
    const { sign } = studio();
    const aud = audience(X(0.04), X(0.3), gy(X(0.2)) - 4, 7);
    gsap.fromTo(sign, { opacity: 0.2 }, { opacity: 1, duration: 0.2, repeat: 3, yoyo: true });
    aud.clap(); // a minion audience claps on cue
    tagged('Studio, screen, audience: drawn placeholders');
    await wait(2.5);
    const round = div('round-card', G.screen.game, 'ROUND 1'); onClear(() => round.remove());
    gsap.from(round, { scale: 2.2, opacity: 0, duration: 0.4, ease: 'back.out' });
    await wait(1.5);
  },
};
const sM6 = {
  id: 'M6', title: '"Now he wants an audience."', place: 'mithila-studio', time: 20, kind: 'aside', keep: true,
  async run() {
    studio();
    const n = cast('narada', X(0.42), { face: 1 }); carryVeena(n);
    n.feel('chinta', 0.5); // he squints into a spotlight
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    await wait(0.4); toPlayer(n); await wait(0.6);
    await line('M6.1', n, { emotion: 'nirveda' });
    await line('M6.2', n, { emotion: 'hasya' });
    await wait(0.6);
  },
};
const show = (def, title) => ({ ...roomShot(def, title), async setup() { if (!skin() || skin().name !== 'studio') setSkin('studio'); } });
const sR1 = show(R31, 'Room: too far to reach');
const sR2 = show(R32, 'Room: everybody falls on television');
const sR3 = show(R33, 'Room: laughter goes where you send it');
const sR4 = show(R34, 'Room: stage weights');
const sM7 = {
  id: 'M7', title: 'Set piece: chain the weight back', place: 'mithila-studio', time: 20.5, kind: 'gameplay', enter: 'fade',
  async setup() { if (!skin() || skin().name !== 'studio') setSkin('studio'); },
  async run() {
    const close = effect('strings'); await wait(1); close(); // Mahati's strings glow across the buzzer podiums
    await playRoom(R37);
    nudge(0.05, 2); cue('chime');
  },
};
const sM8 = {
  id: 'M8', title: '"We will be right back."', place: 'mithila-studio', time: 20.5, kind: 'cinematic', enter: 'whip-pan',
  async run() {
    const { scr } = studio();
    const lights = div('spots', G.screen.game, '<i></i><i></i><i></i><i></i>'); onClear(() => lights.remove());
    const cards = cueCards(X(0.5), gy(X(0.5)) - 300);
    await wait(0.8);
    cards.scatter(gy(X(0.5))); // the cue cards fly out of the host's hand
    await wait(1);
    await line('M8.1', null, { at: [0.3, 0.08, 0.4] }); // the host
    scr.test(); // the screen goes to a test pattern
    for (const l of [...lights.children].reverse()) { gsap.to(l, { opacity: 0, duration: 0.2 }); await wait(0.4); } // the spotlights die one by one
    const sk = skin(); if (sk) await tween(sk.el, { opacity: 0, duration: 0.8 });
    setSkin(null); cue('drone.on'); // music only
  },
};

/* ---------- the Ramayana, restored (MR1 to MR8) ---------- */
const sMR1 = {
  id: 'MR1', title: 'The leaf: the court', place: 'mithila-court', time: 11, kind: 'restored', enter: 'palm',
  async run() {
    setSkin(null);
    tagged('Palm leaf and the bow on its cart: drawn placeholders');
    const l = leaf(), ink = l.querySelector('.ink');
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1.5);
    await tween(ink, { strokeDashoffset: 0, duration: 1.5 });
    greatBow(X(0.5), gy(X(0.5)), { cart: true });
    await tween(l, { opacity: 0, duration: 0.8 }); // ink becomes a great court and a bow on an eight-wheeled cart
    await tell('MR1.1');
  },
};
const sMR2 = {
  id: 'MR2', title: 'The kings fail', place: 'mithila-court', time: 11, kind: 'restored', keep: true,
  async run() {
    camReset();
    greatBow(X(0.5), gy(X(0.5)), { cart: true });
    const kings = [0.38, 0.62].map((f, i) => cast(i ? 'oldking' : 'suitorking', X(f), { face: i ? -1 : 1, key: 'k' + i }));
    for (const k of kings) { k.feel('dhriti', 0.9); gsap.to(k, { x: k.x + (k.facing > 0 ? 8 : -8), duration: 0.1, yoyo: true, repeat: 13 }); await wait(2); } // they strain; it does not move
    kings[0].react('vrida', 0.8);
    await line('MR2.1', kings[0]); // rubbing his back
    kings[0].face(-1); kings[0].motion.walk = 1;
    gsap.to(kings[0], { x: X(0.05), duration: 3, ease: 'none' }); // he walks off, limping with dignity
    await wait(2);
  },
};
const sMR3 = {
  id: 'MR3', title: 'Janaka', place: 'mithila-court', time: 11, kind: 'restored', keep: true,
  async run() {
    greatBow(X(0.5), gy(X(0.5)), { cart: true });
    const j = cast('janaka', X(0.3), { face: 1 }), vm = cast('vishwamitra', X(0.2), { face: 1 });
    void vm;
    await shot(j, { size: 0.9, aim: 'body', at: [0.4, 0.52] });
    await line('MR3.1', j);
    await wait(1.5);
  },
};
const sMR4 = {
  id: 'MR4', title: 'The bow', place: 'mithila-court', time: 11, kind: 'restored', keep: true,
  async run() {
    camReset();
    const gb = greatBow(X(0.5), gy(X(0.5)), { cart: true });
    const rama = cast('rama', X(0.2), { face: 1 });
    const n = cast('narada', X(0.08), { face: 1 }); carryVeena(n);
    rama.motion.walk = 1;
    await tween(rama, { x: X(0.42), duration: 2.4, ease: 'sine.inOut' }); // he walks to the cart; the court goes still
    rama.motion.walk = 0; rama.pose('carry', { duration: 0.6 });
    await tween(gb.bow, { y: -90, duration: 1.2, ease: 'sine.out' }); // he lifts it as if it were light
    await tween(gb.bow, { scaleX: 0.9, transformOrigin: 'center', duration: 1, ease: 'sine.in' }); // he bends it to string it
    cue('crack'); // it breaks: the only sound
    gsap.set(gb.bow, { opacity: 0 });
    const halves = [-1, 1].map((k) => svgEl('path', { d: `M0,0 q${k * 80},-40 ${k * 160},10`, fill: 'none', stroke: '#3a2a1a', 'stroke-width': 12, 'stroke-linecap': 'round', transform: `translate(${X(0.5)},${gy(X(0.5)) - 140})` }, G.over));
    halves.forEach((h, i) => { onClear(() => h.remove()); gsap.to(h, { rotation: i ? 14 : -14, svgOrigin: '0 0', duration: 0.3 }); });
    n.react('bhaya', 0.4); // a tap does nothing here but make him flinch
    await wait(2.5); // silence
  },
};
const sMR5 = {
  id: 'MR5', title: 'The garland', place: 'mithila-court', time: 11, kind: 'restored', keep: true,
  async run() {
    camReset();
    const rama = cast('rama', X(0.56), { face: -1 }), sita = cast('sita', X(0.2), { face: 1 });
    sita.motion.walk = 1;
    await tween(sita, { x: X(0.46), duration: 3, ease: 'sine.inOut' }); // she walks to him with a garland
    sita.motion.walk = 0;
    const gar = svgEl('ellipse', { cx: sita.x + 20, cy: sita.y - 120, rx: 26, ry: 12, fill: 'none', stroke: '#e8742f', 'stroke-width': 7, 'stroke-dasharray': '3 3' }, G.over); onClear(() => gar.remove());
    sita.pose('give', { duration: 0.6 });
    await tween(gar, { attr: { cx: rama.x, cy: rama.y - 168 }, duration: 1.2, ease: 'sine.inOut' }); // she places it on him
    await wait(3); // hold. Nothing cute, nothing said
  },
};
const sMR6 = {
  id: 'MR6', title: 'Four weddings', place: 'mithila-court', time: 17, kind: 'restored', enter: 'fade',
  async run() {
    const d = cast('dasharatha', X(0.3), { face: 1 });
    d.feel('harsha', 0.9);
    await line('MR6.1', d); // delighted
    const canopy = svgEl('g', {}, G.under); onClear(() => canopy.remove());
    svgEl('path', { d: `M${X(0.42)},${gy(X(0.5))} v-300 M${X(0.86)},${gy(X(0.5))} v-300 M${X(0.4)},${gy(X(0.5)) - 300} q${X(0.24)},-60 ${X(0.48)},0`, fill: 'none', ...INK, 'stroke-width': 5 }, canopy);
    ['rama', 'sita', 'lakshmana'].forEach((id, i) => cast(id, X(0.5 + i * 0.08), { face: i % 2 ? -1 : 1, key: 'w' + i }));
    tagged('The wedding canopy: drawn placeholder');
    await tell('MR6.2'); // four weddings under one canopy
  },
};
const sMR7 = {
  id: 'MR7', title: 'Parashurama', place: 'mithila-road', time: 15, kind: 'restored', enter: 'fade',
  async run() {
    const rama = cast('rama', X(0.36), { face: 1 });
    await wait(1);
    G.world.setTime(19.3, { over: 0.5 }); // the sky goes dark in a moment (dusk-dark, so the faces still read)
    const p = cast('parashurama', X(0.66), { face: -1 });
    const axe = svgEl('path', { d: `M${p.x + 18},${p.y - 210} v-50 m0,0 q22,-6 26,18 q-14,4 -26,-2`, fill: '#c8c0b0', ...INK, 'stroke-width': 2 }, G.over); onClear(() => axe.remove());
    tagged('Parashurama and his axe: stand-in, drawn placeholder');
    await shot([rama, p], { size: 0.8, aim: 'body', at: [0.5, 0.52] });
    await line('MR7.1', p);
    p.pose('give', { duration: 0.6 }); await wait(1); // he hands Rama a second bow, Vishnu's
    const vb = svgEl('path', { d: `M${rama.x + 20},${rama.y - 220} q40,90 0,180`, fill: 'none', stroke: '#3f6f8a', 'stroke-width': 7 }, G.over); onClear(() => vb.remove());
    await wait(1);
    await tween(vb, { attr: { d: `M${rama.x + 20},${rama.y - 220} q60,90 0,180` }, duration: 0.8 }); // he strings it without a word
    await wait(1.5);
    p.pose('kneel', { duration: 0.8 }); await wait(1.2); p.pose('stand', { duration: 0.6 }); // a long look, a bow
    gsap.to(p, { x: X(0.86), duration: 1.6 }); // he steps aside
    G.world.setTime(15, { over: 2 }); // the sky clears
    await wait(2);
  },
};
const sMR8 = {
  id: 'MR8', title: 'Back to the leaf', place: 'mithila-road', time: 15, kind: 'restored', keep: true,
  async run() {
    camReset();
    const close = await effect('cardFold', { title: 'The bow' }); // fold to the leaf, the leaf to a card
    await wait(1.2); cue('chime');
    close && close();
  },
};
const sM9 = {
  id: 'M9', title: 'The next card: a dark Ayodhya', place: 'mithila-road', kind: 'cinematic', bars: false,
  async run() {
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove());
    const card = div('next-card dark ui', G.screen.game, '<b>Ayodhya</b><i class="heads"></i>'); onClear(() => card.remove());
    tagged('The deck and the card: drawn placeholders');
    gsap.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8 });
    await wait(1);
    gsap.to(card.querySelector('.heads'), { opacity: 1, duration: 1.2 });
    await line('M9.1', null, { at: [0.06, 0.12, 0.4] }); // the poet head, inside it
    await wait(0.5);
  },
};
void POET;

export default [sM1, sM2, sM3, sM4, sM5, sM6, sR1, sR2, sR3, sR4, sM7, sM8, sMR1, sMR2, sMR3, sMR4, sMR5, sMR6, sMR7, sMR8, sM9];
