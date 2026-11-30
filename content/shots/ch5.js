// Chapter 5, Panchavati: P1 the card unfolds on a winter morning, P2 the forest (hub H5, in its weather WE5), P3 the
// hungry head's pitch, P4 today's special (the cooking-show skin lands), P5 Narada reads it, P6 the rooms R51 to R54
// (two hands) and the set piece (the golden deer), P7 "everything always gets away". Then the Ramayana restored (PR1
// to PR7). There is no next card: the board says the card does not fold, and the next chapter begins without a cut.
// Ravana is a procedural stand-in throughout.
import { G, gsap, wait, A_, div, svgEl, onClear } from '../../engine/game.js';
import { cast, carryVeena, toPlayer, clearScene } from '../../engine/scene.js';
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
import { hostScreen } from '../rooms/mithila-props.js';
import { goldenDeer, INK } from '../rooms/forest-kitchen-props.js';
import R51 from '../rooms/R51.js';
import R52 from '../rooms/R52.js';
import R53 from '../rooms/R53.js';
import R54 from '../rooms/R54.js';
import { DEER1, DEER2, DEER3 } from '../rooms/R56.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const HUNGRY = 6;
const kitchen = () => { if (!skin() || skin().name !== 'kitchen') setSkin('kitchen'); };

const sP1 = {
  id: 'P1', title: 'Winter morning', place: 'panchavati', time: 7.4, weather: 'fog', kind: 'cinematic', enter: 'fade',
  async run() {
    const stop = loop('birdsong'); onClear(stop);
    await effect('cardFold', { unfold: true }); // mist on the Godavari
    await wait(2); // the hut, the river, birds
    const n = cast('narada', X(0.84), { face: -1 }); carryVeena(n);
    n.y -= 400; cue('whoosh');
    await tween(n, { y: n.y + 400, duration: 0.5, ease: 'power2.in' }); // he drops into a cold stream
    cue('splash'); n.react('bhaya', 1);
    await wait(0.8);
    n.motion.walk = 1;
    await tween(n, { x: X(0.66), duration: 1.4, ease: 'sine.out' }); // he climbs out, shivering
    n.motion.walk = 0; gsap.to(n, { x: n.x + 2, duration: 0.05, yoyo: true, repeat: 11 });
    n.feel('garva', 0.6); // pretending he meant to
    await wait(1.4);
  },
};
/* uses P2.1 P2.2 P2.3 P2.4 */ // P2's lines are the hub's own (H5b, H5d), said there
const sP2 = {
  id: 'P2', title: 'The forest (hub H5)', place: 'panchavati', time: 9, weather: 'fog', kind: 'gameplay', enter: 'wipe',
  async run() {
    camReset();
    const stop = loop('birdsong'); onClear(stop);
    tagged('Forest cast: stand-ins');
    await hub({
      open: 'WE5.1', // the sun comes late and leaves early
      people: [
        { key: 'sage', who: 'forestsage', x: 0.24, lines: ['H5b.1'] },
        { key: 'lak', who: 'lakshmana', x: 0.46, lines: ['H5c.1', 'H5c.2', 'H5c.3'] },
        { key: 'mar', who: 'maricha', x: 0.9, lines: ['H5d.1', 'H5d.2', 'H5d.3'] },
      ],
      notice: { x: 0.8, line: 'H5e.1', moment: 'cool' },
    });
  },
};
const sP3 = {
  id: 'P3', title: '"Bait. Lunch. Why not both?"', place: 'panchavati-clearing', time: 12, kind: 'dialogue',
  async run() {
    const { r, heads } = tower(); // Ravana in a clearing, a cooking fire lit by minions
    await shot(r, { size: 1.1, aim: 'head', at: [0.66, 0.42] });
    heads.get(HUNGRY).react('hasya'); await line('P3.1', null, { at: WH(0) });
    r.feel('garva', 0.8); await line('P3.2', r);
    heads.get(HUNGRY).react('harsha'); await line('P3.3', null, { at: WH(1) });
    cue('mahati.pluck');
  },
};
/** The cooking show: the skin's counter and clock, the banner, the chef head on a screen. */
function show() {
  kitchen();
  const ban = div('special-banner', G.screen.game, "TODAY'S SPECIAL<small>GOLDEN DEER</small>"); onClear(() => ban.remove());
  const scr = hostScreen(X(0.72), gy(X(0.72)) - 360);
  const hat = svgEl('path', { d: 'M-34,-46 q-14,-30 10,-34 q24,-26 48,0 q24,4 10,34 z', fill: '#fff', ...INK, 'stroke-width': 2 }, scr.face); void hat; // a chef's hat
  return { ban, scr };
}
const sP4 = {
  id: 'P4', title: "Today's special", place: 'panchavati-clearing', time: 12, kind: 'cinematic', enter: 'torn',
  async run() {
    camReset();
    kitchen();
    const counter = skin().el.querySelector('.sk-counter'), clock = skin().el.querySelector('.sk-clock');
    gsap.from(counter, { yPercent: 100, duration: 0.6, ease: 'back.out' }); // a kitchen counter grows out of the forest floor
    await wait(0.6);
    gsap.from(clock, { y: -200, duration: 0.5, ease: 'bounce.out' }); // a countdown clock drops in
    await wait(1);
    const { ban, scr } = show();
    gsap.from(ban, { scale: 2, opacity: 0, duration: 0.4, ease: 'back.out' });
    await wait(1.4);
    gsap.from(scr.el, { opacity: 0, duration: 0.6 }); // the hungry head on a screen in a chef's hat
    tagged("Counter, banner, the chef head's screen: drawn placeholders");
    await wait(1.2);
  },
};
const sP5 = {
  id: 'P5', title: '"Now the bait is also the lunch."', place: 'panchavati-clearing', time: 12, kind: 'aside', keep: true,
  async run() {
    show();
    const n = cast('narada', X(0.42), { face: 1 }); carryVeena(n);
    n.lookAt(X(0.5), G.H * 0.1); // he looks at the banner
    await wait(0.4);
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    toPlayer(n); await wait(0.6);
    await line('P5.1', n, { emotion: 'nirveda' });
    await line('P5.2', n, { emotion: 'hasya' });
    await wait(0.6);
  },
};
const cooking = (def, title) => ({ ...roomShot(def, title), async setup() { kitchen(); } });
const sR1 = cooking(R51, 'Room: two pots');
const sR2 = cooking(R52, 'Room: the sizzle');
const sR3 = cooking(R53, 'Room: thief, fire, sage');
const sR4 = cooking(R54, 'Room: one backwards, one forwards');
const sP6 = {
  id: 'P6', title: 'Set piece: two hands on the golden deer', place: 'panchavati-clearing', time: 12, kind: 'gameplay', enter: 'fade',
  async setup() { kitchen(); },
  async run() {
    const close = effect('strings'); await wait(1); close(); // strings glow along the forest path
    await playRoom(DEER1);
    await playRoom(DEER2);
    await playRoom(DEER3);
    nudge(0.05, 2); cue('chime');
  },
};
const sP7 = {
  id: 'P7', title: '"Everything always gets away."', place: 'panchavati-clearing', time: 12, kind: 'cinematic', enter: 'whip-pan',
  async run() {
    const { scr } = show();
    const d = goldenDeer(X(0.6), gy(X(0.6)));
    tagged('The deer: drawn placeholder');
    await wait(0.8);
    cue('chime'); gsap.fromTo(skin().el.querySelector('.sk-clock'), { scale: 1.3 }, { scale: 1, duration: 0.3, repeat: 2 }); // the timer rings
    cue('whoosh'); d.leap(); // the deer leaps clear and runs into the trees
    await wait(1.4);
    scr.face.style.opacity = 0.6;
    await line('P7.1', null, { at: [0.06, 0.12, 0.4] }); // the hungry head's whisper
    const sk = skin(); if (sk) await tween(sk.el, { yPercent: 30, opacity: 0, duration: 1 }); // the kitchen sinks back into the forest floor
    setSkin(null); cue('drone.on'); // music only
    await wait(0.8);
  },
};

/* ---------- the Ramayana, restored (PR1 to PR7) ---------- */
const sPR1 = {
  id: 'PR1', title: 'The leaf: winter sun', place: 'panchavati', time: 10, kind: 'restored', enter: 'palm',
  async run() {
    setSkin(null);
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1.5);
    await tween(ink, { strokeDashoffset: 0, duration: 1.5 });
    await tween(l, { opacity: 0, duration: 0.8 }); // ink becomes the hut in winter sun
    await tell('PR1.1');
  },
};
const sPR2 = {
  id: 'PR2', title: 'Even the sun looks cold', place: 'panchavati', time: 7.8, weather: 'fog', kind: 'restored', enter: 'fade',
  async run() {
    const sita = cast('sita', X(0.46), { face: 1 }), rama = cast('rama', X(0.54), { face: -1 }), lak = cast('lakshmana', X(0.36), { face: 1 });
    await shot([lak, sita, rama], { size: 0.8, aim: 'body', at: [0.5, 0.52] }); // steam on their breath
    await wait(1.5);
    lak.feel('hasya', 0.4); await line('PR2.1', lak);
    rama.feel('harsha', 0.6); await wait(0.6); sita.react('hasya', 0.9); // Rama smiles; Sita laughs
    await wait(2);
  },
};
const sPR3 = {
  id: 'PR3', title: 'Shurpanakha', place: 'panchavati', time: 11, kind: 'restored', enter: 'fade',
  async run() {
    const rama = cast('rama', X(0.44), { face: 1 }), sita = cast('sita', X(0.36), { face: 1 }), lak = cast('lakshmana', X(0.26), { face: 1 });
    const sh = cast('shurpanakha', X(0.66), { face: -1 }); // at the edge of the clearing
    tagged('Shurpanakha: stand-in');
    await shot([rama, sh], { size: 0.85, aim: 'body', at: [0.5, 0.52] });
    await line('PR3.1', sh); // to Rama
    rama.feel('shanta', 0.8); await line('PR3.2', rama);
    sh.feel('raudra', 1);
    await shot(null, { over: 0.3 });
    gsap.to(sh, { x: X(0.42), duration: 0.5, ease: 'power2.in' }); // she lunges at Sita
    lak.motion.walk = 1; await tween(lak, { x: X(0.4), duration: 0.4 }); lak.motion.walk = 0; // Lakshmana steps between them
    await wait(0.3);
    clearScene(); camReset(); // cut away: birds burst from the trees. No joke
    cue('whoosh');
    const birds = svgEl('g', {}, G.over); onClear(() => birds.remove());
    for (let i = 0; i < 9; i++) { const b = svgEl('path', { d: 'M-8,0 q8,-8 16,0', fill: 'none', ...INK, 'stroke-width': 2, transform: `translate(${X(0.3 + i * 0.05)},${G.H * 0.42})` }, birds); gsap.to(b, { y: -300 - i * 20, x: (i - 4) * 40, duration: 1.6, ease: 'power1.out' }); }
    await wait(2);
  },
};
const sPR4 = {
  id: 'PR4', title: 'Fourteen thousand', place: 'panchavati', time: 16, kind: 'restored', enter: 'fade',
  async run() {
    const dust = svgEl('ellipse', { cx: X(0.86), cy: gy(X(0.86)) - 40, rx: X(0.2), ry: 50, fill: '#c8a878', opacity: 0.85 }, G.over); onClear(() => dust.remove()); // dust on the horizon: an army
    tagged('The dust of the army: drawn placeholder');
    await wait(1.5);
    await tell('PR4.1');
    const rama = cast('rama', X(0.4), { face: 1 }); rama.pose('point', { duration: 0.6 }); // alone in front of the hut, bow drawn
    await shot(rama, { size: 0.6, aim: 'body', at: [0.4, 0.56] });
    await wait(2);
    await shot(null, { over: 1.5 }); // the arrows, seen from very far
    for (let i = 0; i < 6; i++) { const a = svgEl('path', { d: `M${X(0.42)},${G.H * 0.5} q${X(0.2)},-120 ${X(0.42)},-10`, fill: 'none', stroke: '#2a1d17', 'stroke-width': 1.5, 'stroke-dasharray': '6 600', opacity: 0.8 }, G.over); onClear(() => a.remove()); gsap.fromTo(a, { strokeDashoffset: 0 }, { strokeDashoffset: -600, duration: 1.2, delay: i * 0.15 }); }
    await wait(2);
    await tween(dust, { opacity: 0, ry: 6, duration: 2 }); // silence. The dust settles on an empty plain
    await wait(1);
  },
};
const sPR5 = {
  id: 'PR5', title: "Maricha's warning", place: 'maricha-hermitage', time: 15, kind: 'restored', enter: 'fade',
  async run() {
    const m = cast('maricha', X(0.38), { face: 1 }), r = cast('ravana', X(0.6), { face: -1, scale: 0.85 });
    tagged('Maricha and Ravana: stand-ins');
    await shot([m, r], { size: 0.8, aim: 'body', at: [0.5, 0.52] });
    m.feel('bhaya', 0.5); await line('PR5.1', m);
    r.feel('raudra', 0.8); await line('PR5.2', r);
    m.feel('shanta', 0.9); // he closes his eyes. He will go
    await wait(1.5);
  },
};
const sPR6 = {
  id: 'PR6', title: 'The golden deer', place: 'panchavati', time: 11, kind: 'restored', enter: 'fade',
  async run() {
    const sita = cast('sita', X(0.36), { face: 1 }), rama = cast('rama', X(0.28), { face: 1 });
    const n = cast('narada', X(0.12), { face: 1 }); carryVeena(n);
    const d = goldenDeer(X(0.96), gy(X(0.66)));
    tagged('The deer: drawn placeholder');
    await tween(d.el, { x: `-=${X(0.3)}`, duration: 2, ease: 'sine.out' }); // it steps out of the trees
    sita.lookAt(X(0.66), G.H * 0.6); sita.feel('adbhuta', 0.8);
    sita.pose('point', { duration: 0.6 }); await wait(2.4); // she asks for it
    sita.pose('stand', { duration: 0.4 });
    rama.motion.walk = 1; gsap.to(rama, { x: X(1.05), duration: 4, ease: 'sine.in' }); // he takes his bow and follows it in
    gsap.to(d.el, { x: `+=${X(0.6)}`, duration: 2.5, delay: 0.6, ease: 'sine.in' });
    await wait(1.4);
    n.motion.walk = 1; await tween(n, { x: X(0.2), duration: 0.6 }); n.motion.walk = 0; // he steps forward and stops
    await wait(2);
  },
};
const sPR7 = {
  id: 'PR7', title: 'The voice', place: 'panchavati', time: 15, kind: 'restored', enter: 'fade',
  async run() {
    const sita = cast('sita', X(0.42), { face: 1 }), lak = cast('lakshmana', X(0.52), { face: -1 });
    cue('horn'); // a cry from the forest, in Rama's voice (placeholder sound)
    tagged("Rama's cry: a placeholder sound until the voices are recorded; the line on the ground drawn");
    await wait(1);
    sita.feel('bhaya', 0.9); await line('PR7.1', sita);
    lak.feel('chinta', 1); await wait(1); // torn
    const hx = X(0.4), mark = svgEl('ellipse', { cx: hx, cy: gy(hx) - 2, rx: 160, ry: 14, fill: 'none', stroke: '#f2c14e', 'stroke-width': 3, 'stroke-dasharray': 1200, 'stroke-dashoffset': 1200 }, G.under); onClear(() => mark.remove());
    lak.pose('kneel', { duration: 0.4 });
    await tween(mark, { strokeDashoffset: 0, duration: 2 }); // he marks the ground around the hut
    lak.pose('stand', { duration: 0.4 });
    await tell('PR7.2');
    lak.face(1); lak.motion.walk = 1; gsap.to(lak, { x: X(1.05), duration: 3, ease: 'sine.in' }); // he goes
    await wait(3); // Sita alone. The card does not fold
  },
};

export default [sP1, sP2, sP3, sP4, sP5, sR1, sR2, sR3, sR4, sP6, sP7, sPR1, sPR2, sPR3, sPR4, sPR5, sPR6, sPR7];
