// Chapter 7, Kishkindha: K1 the boulders, K2 Kishkindha (hub H7, in its weather WE7: heavy rain), K3 Hanuman, K4 the
// anklets, K5 the fighter head's pitch, K6 versus (the fighting-game skin lands), K7 Narada reads it, K8 the rooms R71
// to R74 (force) and the set piece (send it into the hills), K9 the arrow. Then the Ramayana restored (KR1 to KR6)
// and K10, the next card, last. Ravana is a procedural stand-in; the vanaras are stand-ins on the vanara base.
import { G, gsap, wait, A_, div, svgEl, onClear } from '../../engine/game.js';
import { cast, carryVeena, toPlayer, clearScene } from '../../engine/scene.js';
import { setLift } from '../../engine/height.js';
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
import { coconut, INK } from '../rooms/kishkindha-props.js';
import R71 from '../rooms/R71.js';
import R72 from '../rooms/R72.js';
import R73 from '../rooms/R73.js';
import R74 from '../rooms/R74.js';
import { MOVE1, MOVE2, MOVE3 } from '../rooms/R77.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const FIGHTER = 8, SPEED = 3;
const arena = () => { if (!skin() || skin().name !== 'fighter') setSkin('fighter'); };
/** A straight arrow streaking from (x0, y0) to (x1, y1). */
function arrow(x0, y0, x1, y1, dur = 0.35) {
  const a = svgEl('path', { d: 'M-40,0 h80 m0,0 l-12,-6 m12,6 l-12,6 M-40,0 l-8,-5 m8,5 l-8,5', fill: 'none', ...INK, 'stroke-width': 3, transform: `translate(${x0},${y0}) rotate(${Math.atan2(y1 - y0, x1 - x0) * 57.3})` }, G.over); onClear(() => a.remove());
  const o = { k: 0 }, ang = Math.atan2(y1 - y0, x1 - x0) * 57.3;
  return A_(new Promise((r) => gsap.to(o, { k: 1, duration: dur, ease: 'none', onUpdate: () => a.setAttribute('transform', `translate(${x0 + (x1 - x0) * o.k},${y0 + (y1 - y0) * o.k}) rotate(${ang})`), onComplete: r })));
}

const sK1 = {
  id: 'K1', title: 'The boulders', place: 'kishkindha', time: 10, weather: 'rain', kind: 'cinematic', enter: 'fade',
  async run() {
    await effect('cardFold', { unfold: true }); // boulders above the Tungabhadra
    [0.08, 0.3, 0.62, 0.84].forEach((f, i) => { const m = cast(i % 2 ? 'youngvanara' : 'vanarachild', X(f), { face: i % 2 ? -1 : 1, key: 'm' + i, scale: 0.8 }); m.pose('sit', { duration: 0.01 }); }); // monkeys on every rock
    tagged('The vanaras: stand-ins on the vanara base');
    await wait(1.5);
    const rock = cast('youngvanara', X(0.46), { face: 1, key: 'rock', scale: 1.1 }); rock.pose('sit', { duration: 0.01 }); rock.feel('sleepy', 1);
    const n = cast('narada', X(0.46), { face: 1 }); carryVeena(n);
    const o = { v: 500 }; setLift(n, 500); cue('whoosh');
    await tween(o, { v: 70, duration: 0.5, ease: 'power2.in', onUpdate: () => setLift(n, o.v) }); // Narada lands on a boulder
    cue('thud');
    await wait(1);
    rock.feel('vismaya', 0.5); // the boulder opens one eye: it is a sleeping monkey
    n.react('vismaya', 0.8);
    await wait(1.4);
  },
};
/* uses K2.1 K2.2 K2.3 K2.4 */ // K2's lines are the hub's own (H7b, H7c), said there
const sK2 = {
  id: 'K2', title: 'Kishkindha (hub H7)', place: 'kishkindha', time: 10.5, weather: 'rain', kind: 'gameplay', enter: 'wipe',
  async run() {
    camReset();
    coconut(X(0.3) + 20, gy(X(0.3)) - 330, gy(X(0.3)));
    tagged('Kishkindha cast: stand-ins; the coconut drawn');
    await hub({
      open: 'WE7.1', // four months of rain
      people: [
        { key: 'clerk', who: 'vanaraclerk', x: 0.18, lines: ['H7b.1', 'H7b.2', 'H7b.3'] },
        { key: 'young', who: 'youngvanara', x: 0.48, lines: ['H7c.1'] },
        { key: 'kid', who: 'vanarachild', x: 0.7, lines: ['H7d.1', 'H7d.2', 'H7d.3'] },
      ],
      notice: { x: 0.3, line: 'H7e.1', moment: 'force' },
    });
  },
};
const sK3 = {
  id: 'K3', title: 'Hanuman', place: 'kishkindha', time: 11, kind: 'dialogue', enter: 'fade',
  async run() {
    const rama = cast('rama', X(0.34), { face: 1 }), lak = cast('lakshmana', X(0.26), { face: 1 });
    const b = cast('priest', X(0.9), { face: -1, key: 'brahmin' }); // a brahmin walks down the hill: Hanuman in disguise
    b.motion.walk = 1; await tween(b, { x: X(0.5), duration: 2.4, ease: 'sine.out' }); b.motion.walk = 0;
    await shot([rama, b], { size: 0.85, aim: 'body', at: [0.46, 0.52] });
    await line('K3.1', b);
    rama.lookAt(lak.x, lak.headPos.y); await line('K3.2', rama); // to Lakshmana
    b.root.style.opacity = 0; // he drops the disguise
    const h = cast('hanuman', X(0.5), { face: -1 }); void h;
    h.pose('kneel', { duration: 0.6 }); // and bows
    await wait(2);
    tagged('The disguise: a swap for now');
  },
};
const sK4 = {
  id: 'K4', title: 'The anklets', place: 'kishkindha', time: 15, kind: 'dialogue', enter: 'fade',
  async run() {
    const su = cast('sugriva', X(0.6), { face: -1 }), rama = cast('rama', X(0.44), { face: 1 }), lak = cast('lakshmana', X(0.34), { face: 1 });
    su.pose('give', { duration: 0.6 }); // he unwraps a bundle of jewels and a scrap of yellow cloth
    const cloth = svgEl('g', {}, G.over); onClear(() => cloth.remove());
    svgEl('path', { d: `M${X(0.52) - 30},${gy(X(0.52)) - 120} q30,-16 60,0 q-10,20 -60,0`, fill: '#f2c14e', ...INK, 'stroke-width': 2 }, cloth);
    for (let i = 0; i < 4; i++) svgEl('circle', { cx: X(0.52) - 18 + i * 12, cy: gy(X(0.52)) - 128, r: 4, fill: '#e8b23a', ...INK, 'stroke-width': 1 }, cloth);
    tagged('The jewels and the cloth: drawn placeholders');
    await shot([rama, su], { size: 0.85, aim: 'body', at: [0.5, 0.52] });
    rama.feel('vishada', 1); await wait(2); // he knows them. He cannot speak
    await line('K4.1', lak, { emotion: 'karuna' });
    await wait(3); // hold. Nothing else
  },
};
const sK5 = {
  id: 'K5', title: '"Finally, something honest."', place: 'kishkindha-arena', time: 16, kind: 'dialogue',
  async run() {
    const { r, heads } = tower(); // on a far crag, watching the brothers' cave
    await shot(r, { size: 1.1, aim: 'head', at: [0.66, 0.42] });
    heads.get(FIGHTER).react('veera'); await line('K5.1', null, { at: WH(0) });
    r.feel('raudra', 0.8); await line('K5.2', r);
    cue('mahati.pluck');
  },
};
const sK6 = {
  id: 'K6', title: 'Versus', place: 'kishkindha-arena', time: 16, kind: 'cinematic',
  async run() {
    camReset();
    const vs = div('versus', G.screen.game, 'SUGRIVA <em>vs</em> VALI'); onClear(() => vs.remove()); // hard cut to a versus screen
    cue('crack');
    await wait(1.6);
    vs.remove();
    cast('sugriva', X(0.4), { face: 1 }); cast('vali', X(0.62), { face: -1 });
    arena(); const hp = skin().el.querySelectorAll('.sk-hp');
    gsap.from(hp, { y: -80, duration: 0.3, stagger: 0.15, ease: 'back.out' }); cue('slam'); // health bars slam in
    await wait(0.8);
    const scr = hostScreen(X(0.5), gy(X(0.5)) - 380); gsap.from(scr.el, { opacity: 0, duration: 0.5 }); // the announcer head on a screen
    tagged("The announcer head's screen and the bars: drawn placeholders; the brothers are stand-ins");
    await wait(1);
    gsap.fromTo(skin().el.querySelector('.sk-round'), { scale: 2.4 }, { scale: 1, duration: 0.4, ease: 'back.out' }); // ROUND 1
    await wait(1.2);
  },
};
const sK7 = {
  id: 'K7', title: '"That will matter."', place: 'kishkindha-arena', time: 16, kind: 'aside', keep: true,
  async run() {
    arena();
    const su = cast('sugriva', X(0.4), { face: 1 }), va = cast('vali', X(0.62), { face: -1 });
    const n = cast('narada', X(0.24), { face: 1 }); carryVeena(n);
    n.lookAt(su.x, su.headPos.y); await wait(0.6); n.lookAt(va.x, va.headPos.y); await wait(0.6); // from one brother to the other
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    toPlayer(n); await wait(0.6);
    await line('K7.1', n, { emotion: 'nirveda' });
    await line('K7.2', n, { emotion: 'chinta' });
    await wait(0.6);
  },
};
const round = (def, title) => ({ ...roomShot(def, title), async setup() { arena(); } });
const sR1 = round(R71, 'Room: jump like you owe someone money');
const sR2 = round(R72, 'Room: the boulder and the queue');
const sR3 = round(R73, 'Room: borrow a punch');
const sR4 = round(R74, 'Room: up to the lookout');
const sK8 = {
  id: 'K8', title: 'Set piece: send it into the hills', place: 'kishkindha-arena', time: 16, kind: 'gameplay', enter: 'torn',
  async setup() { arena(); },
  async run() {
    const close = effect('strings'); await wait(1); close(); // strings glow across the arena floor
    await playRoom(MOVE1);
    await playRoom(MOVE2);
    await playRoom(MOVE3);
    nudge(0.05, 2); cue('chime');
  },
};
const sK9 = {
  id: 'K9', title: 'The arrow', place: 'kishkindha-arena', time: 16, kind: 'cinematic', enter: 'wipe',
  async run() {
    arena();
    const su = cast('sugriva', X(0.44), { face: 1 }), va = cast('vali', X(0.58), { face: -1 });
    gsap.to([su, va], { x: (i) => (i ? X(0.56) : X(0.46)), duration: 0.15, yoyo: true, repeat: 7 }); // mid-combo
    await wait(1);
    await arrow(-40, gy(X(0.5)) - 200, va.x, va.headPos.y + 40); // a real arrow, from the trees. No joke here
    cue('crack'); gsap.killTweensOf([su, va]);
    va.react('bhaya', 1);
    await wait(1); // every head falls silent
    const hp = skin().el.querySelectorAll('.sk-hp, .sk-round');
    await tween(hp, { y: 400, rotation: 20, opacity: 0, duration: 1.2, stagger: 0.2, ease: 'power2.in' }); // the bars fall off the screen
    setSkin(null); cue('drone.on'); // music only
    await wait(1.2);
  },
};

/* ---------- the Ramayana, restored (KR1 to KR6) ---------- */
const sKR1 = {
  id: 'KR1', title: 'The leaf: two brothers', place: 'kishkindha', time: 9, kind: 'restored', enter: 'palm',
  async run() {
    setSkin(null);
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1.5);
    await tween(ink, { strokeDashoffset: 0, duration: 1.5 });
    const a = cast('sugriva', X(0.44), { face: 1, scale: 0.8 }), b = cast('vali', X(0.54), { face: -1, scale: 0.8 }); // young, laughing on a rock
    a.feel('hasya', 0.9); b.feel('hasya', 0.9);
    await tween(l, { opacity: 0, duration: 0.8 });
    await tell('KR1.1');
  },
};
const sKR2 = {
  id: 'KR2', title: 'The real duel', place: 'kishkindha-arena', time: 16, kind: 'restored', enter: 'fade',
  async run() {
    const su = cast('sugriva', X(0.46), { face: 1 }), va = cast('vali', X(0.58), { face: -1 });
    const gar = svgEl('ellipse', { cx: 0, cy: 0, rx: 20, ry: 8, fill: 'none', stroke: '#e8742f', 'stroke-width': 6, 'stroke-dasharray': '3 3' }, G.over); onClear(() => gar.remove());
    const g0 = gsap.ticker.add(() => gar.setAttribute('transform', `translate(${su.x},${su.headPos.y + 50})`)); onClear(() => gsap.ticker.remove(g0)); // one wearing a garland
    gsap.to([su, va], { x: (i) => (i ? X(0.55) : X(0.49)), duration: 0.3, yoyo: true, repeat: 9 }); // two brothers in the dust
    tagged("Sugriva's garland: drawn placeholder");
    await wait(2);
    const rama = cast('rama', X(0.06), { face: 1 }); rama.pose('point', { duration: 0.6 }); // in the trees, bow drawn
    await wait(1.4);
    await arrow(rama.x + 40, rama.headPos.y + 50, va.x, va.headPos.y + 50, 0.3); // the arrow
    gsap.killTweensOf([su, va]); cue('crack');
    va.pose('sit', { duration: 0.6 }); // Vali falls. Music only
    await wait(2.4);
  },
};
const sKR3 = {
  id: 'KR3', title: "Vali's last words", place: 'kishkindha-arena', time: 16.5, kind: 'restored', enter: 'fade',
  async run() {
    const va = cast('vali', X(0.5), { face: -1 }); va.pose('sit', { duration: 0.01 }); va.feel('karuna', 0.7);
    const rama = cast('rama', X(0.38), { face: 1 });
    await shot([rama, va], { size: 0.85, aim: 'body', at: [0.46, 0.54] });
    await line('KR3.1', va);
    await line('KR3.2', rama);
    va.feel('shanta', 0.9); await line('KR3.3', va);
    const t = cast('tara', X(0.9), { face: -1 }); t.motion.walk = 1;
    await tween(t, { x: X(0.6), duration: 1.2, ease: 'sine.out' }); t.motion.walk = 0;
    t.pose('kneel', { duration: 0.5 }); t.feel('vishada', 1); // she runs in and kneels
    await wait(2);
  },
};
const sKR4 = {
  id: 'KR4', title: 'Is it autumn already?', place: 'sugriva-palace', time: 21, weather: 'rain', kind: 'restored', enter: 'fade',
  async run() {
    const party = [0.3, 0.4, 0.66].map((f, i) => { const p = cast(i === 1 ? 'vanarachild' : 'youngvanara', X(f), { face: i ? -1 : 1, key: 'p' + i, scale: 0.9 }); gsap.to(p, { y: '-=6', duration: 0.3, yoyo: true, repeat: -1 }); return p; }); // a party
    const su = cast('sugriva', X(0.52), { face: 1 }); su.feel('harsha', 1);
    tagged('The party: stand-ins');
    await wait(1.2); // four months of rain in one dissolve
    const lak = cast('lakshmana', X(0.86), { face: -1 }); lak.feel('raudra', 1); // at the door, dripping, furious
    party.forEach((p) => gsap.killTweensOf(p));
    await shot([su, lak], { size: 0.85, aim: 'body', at: [0.5, 0.52] });
    await line('KR4.1', su);
    await line('KR4.2', lak);
    const t = cast('tara', X(0.74), { face: -1 }); void t; // Tara steps between them
    su.feel('vrida', 1); // he sobers up very fast
    await wait(1.4);
  },
};
const sKR5 = {
  id: 'KR5', title: 'The ring', place: 'kishkindha', time: 8, kind: 'restored', enter: 'fade',
  async run() {
    const arm = svgEl('g', {}, G.under); onClear(() => arm.remove());
    [[-1, 0], [1, 0], [0, -1], [0.5, -0.6]].forEach(([dx, dy], i) => { const e = svgEl('ellipse', { cx: X(0.5), cy: gy(X(0.5)) - 200, rx: 40, ry: 12, fill: '#8a6a4a', opacity: 0.7 }, arm); gsap.to(e, { attr: { cx: X(0.5) + dx * X(0.6), cy: gy(X(0.5)) - 200 + dy * 140 }, opacity: 0, duration: 3, delay: i * 0.2 }); }); // four armies leave in four directions
    tagged('The four armies: drawn placeholders');
    await wait(2);
    const rama = cast('rama', X(0.42), { face: 1 }), h = cast('hanuman', X(0.54), { face: -1 });
    await shot([rama, h], { size: 0.85, aim: 'body', at: [0.48, 0.52] });
    rama.pose('give', { duration: 0.6 }); await wait(1.2); // he presses his ring into Hanuman's hand
    await tell('KR5.1');
    h.face(1); // Hanuman looks south
    await wait(1.5);
  },
};
const sKR6 = {
  id: 'KR6', title: 'Back to the leaf', place: 'kishkindha', time: 8, kind: 'restored', enter: 'fade',
  async run() {
    camReset();
    const close = await effect('cardFold', { title: 'Kishkindha' }); // fold to the leaf; the card (Hanuman on a rock facing the sea: still to draw)
    await wait(1.4); cue('chime');
    close && close();
  },
};
const sK10 = {
  id: 'K10', title: 'The next card: golden Lanka', place: 'kishkindha', kind: 'cinematic', bars: false,
  async run() {
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove());
    const card = div('next-card golden ui', G.screen.game, '<b>Lanka</b><i class="heads"></i>'); onClear(() => card.remove());
    tagged('The deck and the card: drawn placeholders');
    gsap.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8 });
    await wait(1);
    gsap.to(card.querySelector('.heads'), { opacity: 1, duration: 1.2 });
    await line('K10.1', null, { at: [0.06, 0.12, 0.4] }); // the speed head, inside it
    await wait(0.5);
  },
};
void clearScene; void SPEED;

export default [sK1, sK2, sK3, sK4, sK5, sK6, sK7, sR1, sR2, sR3, sR4, sK8, sK9, sKR1, sKR2, sKR3, sKR4, sKR5, sKR6, sK10];
