// Chapter 4, coronation eve: E1 the card unfolds on Ayodhya at dusk, E2 the city (hub H4, in its weather WE4: a hot
// still night, purple dry thunder with no rain), E3 the poet's pitch, E4 episode 4,512 (the poet's daily-soap skin
// lands), E5 Narada reads it, E6 the rooms R41 to R44 (reverse) and the set piece (the twists), E7 "even I will not
// score this one". Then the Ramayana restored (ER1 to ER8) and E8, the next card, last (as in 2A, 2B and 3). Ravana is
// a procedural stand-in throughout.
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
import { door, INK } from '../rooms/palace-props.js';
import R41 from '../rooms/R41.js';
import R42 from '../rooms/R42.js';
import R43 from '../rooms/R43.js';
import R44 from '../rooms/R44.js';
import { TWIST1, TWIST2, TWIST3 } from '../rooms/R46.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const POET = 5;
const soap = () => { if (!skin() || skin().name !== 'soap') setSkin('soap'); };
/** A small clay lamp on the ground (or a niche) at x, y, lit. */
const lamp = (x, y, parent = G.over) => { const l = svgEl('g', { transform: `translate(${x},${y})` }, parent); onClear(() => l.remove()); svgEl('path', { d: 'M-12,0 q12,12 24,0 z', fill: '#a8622e', ...INK, 'stroke-width': 1.5 }, l); const f = svgEl('path', { d: 'M0,-2 q-7,-14 0,-26 q7,12 0,26', fill: '#ffd36a' }, l); return { el: l, f }; };

const sE1 = {
  id: 'E1', title: 'Coronation eve', place: 'ayodhya-market', time: 18.3, weather: 'heat', kind: 'cinematic', enter: 'fade',
  async run() {
    const stop = loop('shouting'); onClear(stop);
    await effect('cardFold', { unfold: true }); // the card unfolds: Ayodhya at dusk
    const lamps = [0.1, 0.24, 0.38, 0.62, 0.76, 0.9].map((f) => lamp(X(f), gy(X(f)) - 230));
    gsap.set(lamps.map((l) => l.f), { opacity: 0 });
    for (const l of lamps) { gsap.to(l.f, { opacity: 1, duration: 0.2 }); await wait(0.35); } // lamps lit along every roof, one by one
    tagged('Roof lamps and the stall: drawn placeholders');
    const stall = svgEl('path', { d: `M${X(0.5) - 70},${gy(X(0.5))} v-60 h140 v60 M${X(0.5) - 80},${gy(X(0.5)) - 60} h160`, fill: '#c8875a', ...INK }, G.under); onClear(() => stall.remove());
    const n = cast('narada', X(0.5), { face: 1 }); carryVeena(n);
    n.y -= 400; cue('whoosh');
    await tween(n, { y: n.y + 400, duration: 0.5, ease: 'power2.in' }); // he drops into a lamp-seller's stall
    cue('thud');
    const l = lamp(X(0.5) + 30, gy(X(0.5)) - 64);
    await tween(l.el, { x: 60, duration: 0.5, ease: 'sine.out' }); // a lamp rolls
    n.pose('give', { duration: 0.3 }); n.react('harsha', 0.6); // he catches it
    await wait(1.2);
  },
};
/* uses E2.1 E2.2 E2.3 */ // E2's lines are the hub's own (H4b, H4d), said there
const sE2 = {
  id: 'E2', title: 'The city on coronation eve (hub H4)', place: 'ayodhya-market', time: 18.6, weather: 'heat', kind: 'gameplay', enter: 'wipe',
  async run() {
    camReset();
    const stop = loop('shouting'); onClear(stop);
    const dx = X(0.68), d = door(dx, gy(dx), { w: 70, h: 170 }); d.ajar(0.6);
    const bang = gsap.to({}, { duration: 2.4, repeat: -1, onRepeat: () => { d.ajar(0.6); d.slam(); } }); onClear(() => bang.kill()); // a door, mid-slam, all evening
    tagged('City cast: stand-ins; the door drawn');
    await hub({
      people: [
        { key: 'lamp', who: 'lampseller', x: 0.2, lines: ['H4b.1'] },
        { key: 'kid', who: 'child', x: 0.27, lines: ['H4b.2'] },
        { key: 'maid', who: 'maid', x: 0.46, lines: ['H4c.1', 'H4c.2', 'H4c.3'] },
        { key: 'flow', who: 'flowerseller', x: 0.86, lines: ['H4d.1'] },
      ],
      notice: { x: 0.68, line: 'H4e.1', moment: 'slam' },
    });
  },
};
const sE3 = {
  id: 'E3', title: "The poet's pitch", place: 'ayodhya-roof', time: 20.5, kind: 'dialogue',
  async run() {
    const { r, heads } = tower(); // Ravana on a far roof among the lamps
    [0.1, 0.34, 0.5].forEach((f) => lamp(X(f), gy(X(f)) - 4));
    await shot(r, { size: 1.1, aim: 'head', at: [0.66, 0.42] });
    heads.get(POET).react('hasya'); await line('E3.1', null, { at: WH(0) }); // the poet head's pitch
    r.feel('garva', 0.8); await line('E3.2', r); // the main face
    cue('mahati.pluck');
  },
};
/** The palace in the soap: courtiers about, and the soap skin on. Returns the courtiers. */
function court() {
  soap();
  return [['maid', 0.3, 1], ['lampseller', 0.58, -1], ['flowerseller', 0.72, -1]].map(([id, f, face], i) => cast(id, X(f), { face, key: 'c' + i }));
}
const sE4 = {
  id: 'E4', title: 'Episode 4,512', place: 'palace-corridor', time: 21, kind: 'cinematic', enter: 'torn',
  async run() {
    camReset();
    const tx = X(0.46), ty = gy(tx) - 90;
    const table = svgEl('g', {}, G.over); onClear(() => table.remove());
    svgEl('path', { d: `M${tx - 60},${ty} h120 M${tx - 50},${ty} v90 M${tx + 50},${ty} v90`, ...INK, 'stroke-width': 5 }, table);
    const cup = svgEl('path', { d: `M${tx - 12},${ty - 2} v-18 h24 v18 z M${tx + 12},${ty - 16} q10,0 8,8 q-2,6 -8,4`, fill: '#f6ead0', ...INK, 'stroke-width': 2 }, table);
    const cs = court();
    cs.forEach((c) => c.feel('harsha', 0.5));
    tagged('The courtiers: stand-ins; table and teacup drawn');
    await wait(1.2);
    await shot({ x: tx, y: ty - 10 }, { zoom: 2.4, at: [0.5, 0.5], over: 0.22, ease: 'power3.in' }); // the snap push onto a teacup
    cue('crack'); gsap.fromTo(skin().el.querySelector('.sk-thunder'), { opacity: 0.9 }, { opacity: 0, duration: 0.5 }); // thunder. Indoors (the skin's own beat kicks the camera wrapper, which would undo the push)
    gsap.to(cup, { y: -6, duration: 0.05, yoyo: true, repeat: 5 });
    await wait(0.8);
    await shot(null, { over: 0.3 });
    cs.forEach((c) => { c.react('vismaya', 1); c.motion.walk = 0; }); // every character in the palace freezes mid-gasp
    await wait(0.4);
    gsap.fromTo(skin().el.querySelector('.sk-banner'), { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out' }); // EPISODE 4,512
    await wait(1.8);
  },
};
const sE5 = {
  id: 'E5', title: '"Four thousand episodes."', place: 'palace-corridor', time: 21, kind: 'aside', keep: true,
  async run() {
    const cs = court(); cs.forEach((c) => c.react('vismaya', 1)); // the gasping, frozen courtiers
    const n = cast('narada', X(0.44), { face: 1 }); carryVeena(n);
    n.lookAt(cs[1].x, cs[1].headPos.y);
    await wait(1);
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    toPlayer(n); await wait(0.5); // to us
    await line('E5.1', n, { emotion: 'nirveda' });
    await line('E5.2', n, { emotion: 'hasya' });
    await wait(0.6);
  },
};
const episode = (def, title) => ({ ...roomShot(def, title), async setup() { soap(); } });
const sR1 = episode(R41, 'Room: the door that slams');
const sR2 = episode(R42, 'Room: thunder on cue');
const sR3 = episode(R43, 'Room: behind the curtain');
const sR4 = episode(R44, 'Room: let the moon in');
const sE6 = {
  id: 'E6', title: "Set piece: reverse the poet's twists", place: 'palace-corridor', time: 21, kind: 'gameplay', enter: 'fade',
  async setup() { soap(); },
  async run() {
    const close = effect('strings'); await wait(1); close(); // strings glow across the palace corridors
    await playRoom(TWIST1);
    await playRoom(TWIST2);
    await playRoom(TWIST3);
    nudge(0.05, 2); cue('chime');
  },
};
const sE7 = {
  id: 'E7', title: '"Even I will not score this one."', place: 'palace-chamber', time: 21, kind: 'cinematic', enter: 'whip-pan',
  async run() {
    soap();
    const dx = X(0.46); door(dx, gy(dx), { w: 110, h: 230, fill: '#5a2a1a' }); // the king's chamber door
    const n = cast('narada', X(0.2), { face: 1 }); carryVeena(n);
    tagged("The king's door: drawn placeholder");
    await shot({ x: dx, y: gy(dx) - 120 }, { zoom: 1.4, at: [0.55, 0.5], over: 2 });
    cue('horn'); // the soap music swells for a twist
    await wait(0.9);
    cue('drone.off'); // it stops mid-note
    await wait(1);
    await line('E7.1', null, { at: [0.06, 0.12, 0.4] }); // the poet head's whisper
    const sk = skin(); if (sk) await tween(sk.el, { opacity: 0, duration: 1.2 }); // every soap effect drains away
    setSkin(null); n.feel('karuna', 0.7);
    cue('drone.on'); // music only, quiet
    await wait(1.5);
  },
};

/* ---------- the Ramayana, restored (ER1 to ER8) ---------- */
const sER1 = {
  id: 'ER1', title: 'The leaf: one lamp', place: 'palace-chamber', time: 22, kind: 'restored', enter: 'palm',
  async run() {
    setSkin(null);
    tagged('Palm leaf and the window lamp: drawn placeholders');
    const l = leaf(), ink = l.querySelector('.ink');
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1.5);
    await tween(ink, { strokeDashoffset: 0, duration: 1.5 });
    lamp(X(0.76), gy(X(0.76)) - 150); // one lamp in Kaikeyi's window
    await tween(l, { opacity: 0, duration: 0.8 }); // ink becomes a palace at night
    await tell('ER1.1');
  },
};
const sER2 = {
  id: 'ER2', title: 'Manthara and Kaikeyi', place: 'palace-chamber', time: 22, kind: 'restored', keep: true,
  async run() {
    camReset();
    const k = cast('kaikeyi', X(0.5), { face: -1 }), m = cast('manthara', X(0.42), { face: 1 }); // at her shoulder
    await shot([m, k], { size: 0.9, aim: 'body', at: [0.5, 0.52] });
    m.feel('amarsha', 0.7); await line('ER2.1', m);
    k.face(1); await wait(1); k.face(-1); // she looks away, then back
    k.feel('amarsha', 0.5); await line('ER2.2', k);
    await wait(1);
  },
};
const sER3 = {
  id: 'ER3', title: 'The king keeps his word', place: 'palace-chamber', time: 23, kind: 'restored', enter: 'fade',
  async run() {
    const d = cast('dasharatha', X(0.56), { face: -1 }), k = cast('kaikeyi', X(0.4), { face: 1 });
    const n = cast('narada', X(0.9), { face: -1 }); carryVeena(n); // at the door
    await shot([k, d], { size: 0.8, aim: 'body', at: [0.5, 0.52] }); // the camera does not move or cut
    k.pose('point', { duration: 0.6 }); await wait(1.6); // the two boons
    d.feel('karuna', 1); await wait(1.5);
    d.pose('sit', { duration: 1.4 }); // he keeps his word; it breaks him
    n.feel('karuna', 0.8); // a tap does nothing here but make him lower his eyes
    await wait(3.5);
  },
};
const sER4 = {
  id: 'ER4', title: '"It is already done."', place: 'palace-chamber', time: 8, kind: 'restored', enter: 'fade',
  async run() {
    const k = cast('kaikeyi', X(0.6), { face: -1 }), rama = cast('rama', X(0.42), { face: 1 });
    rama.feel('shanta', 0.9); // morning; calm
    await shot([rama, k], { size: 0.85, aim: 'body', at: [0.5, 0.52] });
    await line('ER4.1', rama);
    await wait(2); // hold
    rama.pose('kneel', { duration: 0.8 }); await wait(1.2); rama.pose('stand', { duration: 0.6 }); // he bows to her
    await wait(0.8);
  },
};
const sER5 = {
  id: 'ER5', title: 'Bark cloth', place: 'palace-corridor', time: 9, kind: 'restored', enter: 'fade',
  async run() {
    const rama = cast('rama', X(0.52), { face: -1 }), sita = cast('sita', X(0.42), { face: 1 });
    rama.root.style.filter = 'sepia(.6) saturate(.7)'; // in bark cloth
    const l = cast('lakshmana', X(0.66), { face: -1 });
    const bows = svgEl('path', { d: `M${l.x + 18},${l.y - 200} q30,80 0,160 M${l.x + 30},${l.y - 196} q30,80 0,160`, fill: 'none', stroke: '#3a2a1a', 'stroke-width': 5 }, G.over); onClear(() => bows.remove());
    tagged("Bark cloth: a tint for now; Lakshmana's bows drawn");
    await shot([sita, rama], { size: 0.9, aim: 'body', at: [0.46, 0.52] });
    sita.feel('dhriti', 0.9); await line('ER5.1', sita); // refusing to stay
    await shot(null, { over: 1.2 }); // Lakshmana behind them, already holding two bows
    await tell('ER5.2');
  },
};
const sER6 = {
  id: 'ER6', title: 'The river at dawn', place: 'tamasa', time: 18.4, kind: 'restored', enter: 'ripple',
  async run() {
    const city = ['lampseller', 'maid', 'flowerseller', 'child'].map((id, i) => { const p = cast(id, X(0.08 + i * 0.07), { face: 1, key: 'f' + i, scale: 0.9 }); p.motion.walk = 1; gsap.to(p, { x: p.x + X(0.18), duration: 4, ease: 'sine.out', onComplete: () => (p.motion.walk = 0) }); return p; });
    const three = ['rama', 'sita', 'lakshmana'].map((id, i) => cast(id, X(0.44 + i * 0.05), { face: 1, key: 't' + i, scale: 0.9 }));
    tagged('The townsfolk: stand-ins; the footprints drawn');
    await wait(3); // the city follows the three to the river at dusk
    G.world.setTime(23, { over: 1.5 }); await wait(1.6);
    [...city, ...three].forEach((p) => p.pose('sit', { duration: 0.8 })); // night: the camp sleeps on the bank
    await wait(2);
    clearScene();
    G.world.setTime(6.2, { over: 0.01 });
    ['lampseller', 'maid', 'flowerseller', 'child'].forEach((id, i) => { const p = cast(id, X(0.08 + i * 0.07) + X(0.18), { face: 1, key: 'g' + i, scale: 0.9 }); p.pose('sit', { duration: 0.01 }); });
    const prints = svgEl('g', {}, G.under); onClear(() => prints.remove());
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) svgEl('ellipse', { cx: X(0.46) + i * 34 + j * 6, cy: gy(X(0.46) + i * 34) - 2 + j * 7, rx: 6, ry: 3, fill: '#7a5a34', opacity: 0.6 }, prints); // dawn: three sets of footprints leading away
    await wait(1.5);
    await tell('ER6.1');
  },
};
const sER7 = {
  id: 'ER7', title: 'The empty bed', place: 'palace-chamber', time: 22.5, kind: 'restored', enter: 'fade',
  async run() {
    const bx = X(0.5), by = gy(bx);
    const bed = svgEl('path', { d: `M${bx - 140},${by} v-60 h280 v60 M${bx - 140},${by - 60} v-40 M${bx - 130},${by - 70} h250`, fill: '#e8d6a0', ...INK }, G.under); onClear(() => bed.remove());
    const l = lamp(bx + 190, by - 4);
    tagged('The bed and the lamp: drawn placeholders');
    await shot({ x: bx + 40, y: by - 60 }, { zoom: 1.5, at: [0.5, 0.55], over: 4 }); // days later; the king's empty bed
    await tween(l.f, { opacity: 0, scaleY: 0.2, transformOrigin: '50% 100%', duration: 0.6 }); // the lamp goes out
    await wait(3); // hold
  },
};
const sER8 = {
  id: 'ER8', title: 'Back to the leaf', place: 'palace-chamber', time: 22.5, kind: 'restored', enter: 'fade',
  async run() {
    camReset();
    const close = await effect('cardFold', { title: 'The exile' }); // fold to the leaf
    await wait(2.6); // he holds it a moment longer than usual
    cue('chime');
    close && close();
  },
};
const sE8 = {
  id: 'E8', title: 'The next card: Panchavati', place: 'tamasa', kind: 'cinematic', bars: false,
  async run() {
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove());
    const card = div('next-card frost ui', G.screen.game, '<b>Panchavati</b><i class="heads"></i>'); onClear(() => card.remove());
    tagged('The deck and the card: drawn placeholders');
    gsap.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8 });
    await wait(1);
    gsap.to(card.querySelector('.heads'), { opacity: 1, duration: 1.2 });
    await line('E8.1', null, { at: [0.06, 0.12, 0.4] }); // the hungry head, inside it
    await wait(0.5);
  },
};

export default [sE1, sE2, sE3, sE4, sE5, sR1, sR2, sR3, sR4, sE6, sE7, sER1, sER2, sER3, sER4, sER5, sER6, sER7, sER8, sE8];
