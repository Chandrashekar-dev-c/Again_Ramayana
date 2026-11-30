// Chapter 9, the bridge: S1 the shore, S2 the camp (hub H9, in its weather WE9: a storm sea, then a calm), S3 the
// rules head's "in writing", S4 the permits office lands, S5 Narada reads it, S6 the rooms R91 to R94 (build) and the
// set piece (float), S7 the applicant escalates, then the Ramayana restored (SR1 to SR8) and S8, the last card, last.
// Ravana is a procedural stand-in; the army are stand-ins on the vanara and sage bases.
import { G, gsap, wait, A_, div, svgEl, onClear } from '../../engine/game.js';
import { cast, carryVeena, toPlayer } from '../../engine/scene.js';
import { setLift } from '../../engine/height.js';
import { shot, nudge, camReset } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { tell } from '../../engine/telling.js';
import { hub } from '../../engine/hub.js';
import { cue } from '../../engine/audio.js';
import { effect } from '../../engine/effects.js';
import { placeholderTag } from '../../engine/boot.js';
import { tower, WH, playRoom, roomShot } from './ch2a.js';
import { leaf } from './ch2a-restored.js';
import { stone, counter, tokenMachine, seaSign, leaves, squirrel, INK } from '../rooms/shore-props.js';
import { wy } from '../rooms/shore-room.js';
import R91 from '../rooms/R91.js';
import R92 from '../rooms/R92.js';
import R93 from '../rooms/R93.js';
import R94 from '../rooms/R94.js';
import { STONE1, STONE2, STONE3 } from '../rooms/R97.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const RULES = 0, QUIET = 1, WHISPER = [0.06, 0.12, 0.4];
/** The permits office on the beach: counters out of the sand, the token machine, the sign over the sea. */
function office() {
  const c = counter(X(0.4), gy(X(0.4)), 'PERMITS'); const m = tokenMachine(X(0.5), gy(X(0.5)), '0001'); const s = seaSign(X(0.78), wy(X(0.78)) - 40, 'OCEAN CLOSED FOR LUNCH');
  return [c.el, m, s];
}
/** The army on the sand: monkeys and bears as far as the eye goes. */
function army(fs, scale = 0.7) {
  return fs.map((f, i) => { const a = cast(i % 3 === 2 ? 'bear' : 'youngvanara', X(f), { face: 1, key: 'a' + i, scale }); return a; });
}

const sS1 = {
  id: 'S1', title: 'The shore', place: 'southern-shore', time: 10, weather: 'rain', kind: 'cinematic', enter: 'fade',
  async run() {
    await effect('cardFold', { unfold: true }); // the southern shore, the army at the waterline
    const q = army([0.06, 0.14, 0.22, 0.3, 0.44, 0.52]);
    tagged('The army: stand-ins (the bears on the sage base)');
    await wait(1.2);
    const n = cast('narada', X(0.38), { face: 1 }); carryVeena(n);
    const o = { v: 400 }; setLift(n, 400); cue('whoosh');
    await tween(o, { v: 0, duration: 0.5, ease: 'power2.in', onUpdate: () => setLift(n, o.v) }); cue('thud'); // he lands in a queue
    const m = q[4]; m.face(-1); m.feel('amarsha', 0.8); // the monkey in front turns round, annoyed
    await shot([n, m], { size: 0.85, aim: 'body', at: [0.5, 0.52] });
    await line('S1.1', m);
  },
};
/* uses S2.1 S2.2 */ // S2's lines are the hub's own (H9b, H9c), said there
const sS2 = {
  id: 'S2', title: 'The camp (hub H9)', place: 'shore-camp', time: 10.5, weather: 'rain', kind: 'gameplay', enter: 'wipe',
  async run() {
    camReset();
    leaves(X(0.9), wy(X(0.9)));
    tagged('The camp: stand-ins; the leaves drawn');
    await hub({
      people: [
        { key: 'nala', who: 'nala', x: 0.16, lines: ['H9b.1'] },
        { key: 'jam', who: 'jambavan', x: 0.4, lines: ['H9c.1', 'H9c.2'] },
        { key: 'boy', who: 'leafboy', x: 0.72, lines: ['H9d.1'] },
      ],
      notice: { x: 0.88, line: 'H9e.1', moment: 'floating' },
    });
  },
};
const sS3 = {
  id: 'S3', title: '"In writing."', place: 'lanka-roofs', time: 11, kind: 'dialogue',
  async run() {
    const { r, heads } = tower(); // on Lanka's shore across the water
    await shot(r, { size: 1.1, aim: 'head', at: [0.66, 0.42] });
    heads.get(RULES).react('vitarka'); await line('S3.1', null, { at: WH(0) });
    r.feel('garva', 0.8); await line('S3.2', r);
    cue('mahati.pluck');
  },
};
const sS4 = {
  id: 'S4', title: 'Ocean closed for lunch', place: 'southern-shore', time: 12, kind: 'cinematic', enter: 'torn',
  async run() {
    camReset();
    const parts = office(); gsap.from(parts.slice(0, 2), { y: '+=140', duration: 0.6, stagger: 0.3, ease: 'back.out' }); cue('slam'); // counters rise out of the sand
    gsap.from(parts[2], { opacity: 0, duration: 0.8, delay: 0.8 });
    const clerk = cast('minion', X(0.43), { face: -1, key: 'clerk', scale: 0.8 }); void clerk; // the rules head behind a counter, stamp raised (a stand-in clerk for now)
    tagged('The office: drawn placeholders; the clerk a stand-in for the rules head');
    await wait(2.4);
  },
};
const sS5 = {
  id: 'S5', title: '"Fill in forms."', place: 'southern-shore', time: 12, kind: 'aside', keep: true,
  async run() {
    office();
    const n = cast('narada', X(0.24), { face: 1 }); carryVeena(n);
    const tok = svgEl('text', { x: 0, y: 0, class: 'ph-voice', 'text-anchor': 'middle' }, G.over); tok.textContent = '14,000,201'; onClear(() => tok.remove()); // the token in his hand
    tok.setAttribute('transform', `translate(${n.x + 90},${n.headPos.y + 150})`);
    n.lookAt(n.x + 90, n.headPos.y + 150);
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    toPlayer(n); await wait(0.6);
    await line('S5.1', n, { emotion: 'vismaya' });
    await line('S5.2', n, { emotion: 'nirveda' });
    await wait(0.6);
  },
};
const sR1 = roomShot(R91, 'Room: sinking stones');
const sR2 = roomShot(R92, 'Room: the rejected pile');
const sR3 = roomShot(R93, 'Room: move the counter');
const sR4 = roomShot(R94, 'Room: high tide');
const sS6 = {
  id: 'S6', title: 'Set piece: float', place: 'southern-shore', time: 13, kind: 'gameplay', enter: 'fade',
  async run() {
    const close = effect('strings'); await wait(1); close(); // strings glow along the line of the bridge
    await playRoom(STONE1);
    await playRoom(STONE2);
    await playRoom(STONE3);
    nudge(0.05, 2); cue('chime');
  },
};
const sS7 = {
  id: 'S7', title: '"The applicant has escalated."', place: 'southern-shore', time: 15, kind: 'cinematic', enter: 'whip-pan',
  async run() {
    const parts = office();
    const rama = cast('rama', X(0.5), { face: 1 }); rama.pose('point', { duration: 0.8 }); // he raises his bow at the water's edge
    await wait(1);
    const sea = svgEl('rect', { x: X(0.6), y: wy(X(0.7)), width: X(0.4), height: 40, fill: '#3a6a8a', opacity: 0.8 }, G.over); onClear(() => sea.remove());
    gsap.to(sea, { y: -60, duration: 2, ease: 'sine.in' }); cue('whoosh'); // the sea itself begins to rise
    await wait(1);
    await line('S7.1', null, { at: WHISPER }); // the rules head
    await tween(parts, { y: '+=160', opacity: 0, duration: 1.2, stagger: 0.2, ease: 'power2.in' }); // the counters sink into the sand
    cue('drone.on'); // music only
    await wait(1.2);
  },
};

/* ---------- the Ramayana, restored (SR1 to SR8) ---------- */
const sSR1 = {
  id: 'SR1', title: 'The leaf: a coastline', place: 'tamasa', time: 9, kind: 'restored', enter: 'palm',
  async run() {
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    ink.setAttribute('d', 'M8,18 q10,-6 18,-1 q8,4 16,-3 q10,-6 18,2 q10,5 18,-2 q8,-4 14,0'); // ink becomes a coastline
    gsap.set(ink, { strokeDasharray: 110, strokeDashoffset: 110 });
    await wait(1);
    await tween(ink, { strokeDashoffset: 0, duration: 1.6, ease: 'none' });
    await tween(l, { opacity: 0, duration: 0.8 });
    await tell('SR1.1');
  },
};
const sSR2 = {
  id: 'SR2', title: 'Vibhishana leaves', place: 'lanka-throne', time: 20, kind: 'restored', enter: 'fade',
  async run() {
    const r = cast('ravana', X(0.66), { face: -1 }); r.pose('sit', { duration: 0.01 });
    const v = cast('vibhishana', X(0.4), { face: 1 });
    tagged('Ravana and Vibhishana: stand-ins');
    await shot([v, r], { size: 0.85, aim: 'body', at: [0.5, 0.52] });
    await line('SR2.1', v, { emotion: 'karuna' });
    r.feel('amarsha', 0.7); await line('SR2.2', r);
    v.face(-1); v.motion.walk = 1; gsap.to(v, { x: X(-0.1), duration: 3, ease: 'none' }); // he walks out
    r.lookAt(X(0.9), r.headPos.y); r.feel('vishada', 0.5); // Ravana does not watch him go. No jokes: it is Ravana's grief
    await wait(3.2);
  },
};
const sSR3 = {
  id: 'SR3', title: '"I would give it."', place: 'southern-shore', time: 10, kind: 'restored', enter: 'fade',
  async run() {
    const v = cast('vibhishana', X(0.66), { face: -1 }); v.pose('kneel', { duration: 0.01 }); // he lands on Rama's shore
    const q = army([0.74, 0.82], 0.8); q.forEach((a) => { a.face(-1); a.feel('raudra', 0.7); }); // the vanaras want him seized
    const rama = cast('rama', X(0.42), { face: 1 });
    await shot([rama, v], { size: 0.85, aim: 'body', at: [0.5, 0.52] });
    await line('SR3.1', rama);
    await wait(2); // hold
  },
};
const sSR4 = {
  id: 'SR4', title: 'The ocean answers', place: 'southern-shore', time: 6, kind: 'restored', enter: 'ripple',
  async run() {
    const rama = cast('rama', X(0.5), { face: 1 }); rama.feel('dhriti', 0.6);
    await wait(1.4); // three days in a dissolve
    rama.pose('point', { duration: 0.8 }); await wait(0.8); // he raises his bow
    const o = cast('ocean', X(0.8), { face: -1, scale: 1.3 }); setLift(o, -200);
    const up = { v: -200 }; await tween(up, { v: 0, duration: 1.6, ease: 'sine.out', onUpdate: () => setLift(o, up.v) }); // the ocean rises out of the water
    tagged('The ocean: a stand-in');
    await shot([rama, o], { size: 0.85, aim: 'body', at: [0.56, 0.5] });
    await line('SR4.1', o);
  },
};
const sSR5 = {
  id: 'SR5', title: 'Building', place: 'southern-shore', time: 10, kind: 'restored', enter: 'fade',
  async run() {
    const nala = cast('nala', X(0.3), { face: 1 }); nala.pose('point', { duration: 0.6 }); // Nala directs
    const v = cast('youngvanara', X(0.5), { face: 1, key: 'v' }), b = cast('bear', X(0.6), { face: -1, key: 'b' });
    [0.66, 0.73].forEach((f) => stone(X(f), wy(X(f))));
    tagged('Stones and squirrel: drawn placeholders; the builders are stand-ins');
    await line('SR5.1', v);
    await line('SR5.2', b, { emotion: 'nirveda' });
    const sq = squirrel(X(0.42), gy(X(0.42))); gsap.to(sq.b, { rotation: 360, svgOrigin: '0 -10', duration: 0.8, repeat: 2 }); // it rolls in the sand
    await tell('SR5.3');
  },
};
const sSR6 = {
  id: 'SR6', title: 'The first stone floats', place: 'southern-shore', time: 10, kind: 'restored', enter: 'fade',
  async run() {
    const s = stone(X(0.72), wy(X(0.72)));
    gsap.from(s.s, { y: -120, duration: 0.8, ease: 'power2.in' });
    await wait(0.4);
    camReset();
    await wait(2.6); // it floats. Hold
  },
};
const sSR7 = {
  id: 'SR7', title: 'The bridge', place: 'southern-shore', time: 10, kind: 'restored', enter: 'fade',
  async run() {
    const br = svgEl('path', { d: `M${X(0.6)},${wy(X(0.62))} L${X(1)},${wy(X(1)) - 30}`, stroke: '#9a9488', 'stroke-width': 14, ...{ 'stroke-linecap': 'round' } }, G.over); onClear(() => br.remove()); // it reaches Lanka
    gsap.from(br, { attr: { d: `M${X(0.6)},${wy(X(0.62))} L${X(0.6)},${wy(X(0.62))}` }, duration: 2, ease: 'none' });
    tagged('The bridge: drawn placeholder');
    await wait(2);
    const q = army([0.1, 0.2, 0.3, 0.4], 0.6); q.forEach((a, i) => { a.motion.walk = 1; gsap.to(a, { x: X(0.9), duration: 4 + i * 0.4, ease: 'none' }); }); // the army crosses
    await wait(3);
    void INK;
  },
};
const sSR8 = {
  id: 'SR8', title: 'Back to the leaf', place: 'southern-shore', time: 10, kind: 'restored', enter: 'fade',
  async run() {
    camReset();
    const close = await effect('cardFold', { title: 'The bridge' }); // fold to the leaf; the card
    await wait(1.4); cue('chime');
    close && close();
  },
};
const sS8 = {
  id: 'S8', title: 'The last card', place: 'southern-shore', kind: 'cinematic', bars: false,
  async run() {
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove());
    const card = div('next-card soot ui', G.screen.game, '<b>Lanka, the last day</b><i class="heads"></i>'); onClear(() => card.remove()); // only one card left
    tagged('The deck and the card: drawn placeholders');
    gsap.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8 });
    await wait(1);
    await tween(card.querySelector('.heads'), { opacity: 1, duration: 1.2 }); // the ten heads look at each other. Nobody speaks
    await wait(2); // one head, the quiet one, looks out at us
    void QUIET;
  },
};

export default [sS1, sS2, sS3, sS4, sS5, sR1, sR2, sR3, sR4, sS6, sS7, sSR1, sSR2, sSR3, sSR4, sSR5, sSR6, sSR7, sSR8, sS8];
