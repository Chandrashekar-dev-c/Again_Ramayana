// Chapter 10, Lanka, the last day: Z1 the stair (the cold open's own shot), Z2 Lanka on the last morning (hub, in its
// weather WE10: smoke and red dust), Z3 "still flat", Z4 Mahati comes home, Z5 "I wrote myself", Z6 the tenth head,
// the stair (R10: leave it), Z7 he climbs, Z8 "this time he knew". Then the Ramayana restored (ZR1 to ZR7): the last
// leaf, the battle, Ravana falls, Sita and Rama, the Tamasa at dawn, the last break, the deck. No skins and no jokes
// in the restored half. Ravana is a procedural stand-in.
import { G, gsap, wait, A_, div, svgEl, onClear, tapOrWait } from '../../engine/game.js';
import { cast, carryVeena, toPlayer, fromPlayer } from '../../engine/scene.js';
import { shot, camReset, nudge } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { tell } from '../../engine/telling.js';
import { hub } from '../../engine/hub.js';
import { cue } from '../../engine/audio.js';
import { effect } from '../../engine/effects.js';
import { placeholderTag } from '../../engine/boot.js';
import { prompt } from '../stage.js';
import { headsOn } from '../../cast/heads.js';
import { playRoom } from './ch2a.js';
import { leaf } from './ch2a-restored.js';
import R10 from '../rooms/R10.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const QUIET = 1; // the tenth head
/** Ravana at the foot of the stair, sitting on the bottom step, Mahati across his knees (or not). */
function seated(veena = true) {
  const r = cast('ravana', X(0.44), { face: -1, scale: 1.05 }); const heads = headsOn(r);
  r.pose('sit', { duration: 0.01 }); r.feel('vishada', 0.7); heads.all('vishada', 0.6);
  const v = veena ? carryVeena(r) : null;
  tagged('Ravana: procedural stand-in');
  return { r, heads, v };
}
/** Embers drifting up through the smoke. */
function embers() {
  for (let i = 0; i < 10; i++) {
    const e = svgEl('circle', { cx: X(0.1 + i * 0.09), cy: gy(X(0.5)), r: 3, fill: '#ffb03a', opacity: 0.8 }, G.over); onClear(() => e.remove());
    gsap.to(e, { attr: { cy: 60 }, opacity: 0, duration: 4 + (i % 3), repeat: -1, delay: i * 0.4, ease: 'none' });
  }
}

const sZ1 = {
  id: 'Z1', title: 'Lanka, the last day', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'cinematic', enter: 'fade',
  async run() {
    await effect('cardFold', { unfold: true }); // the last card unfolds to full frame: the same shot as the cold open
    embers();
    const r = cast('ravana', X(0.4), { face: 1, scale: 1.05 }); headsOn(r); r.feel('vishada', 0.8);
    tagged('Ravana: procedural stand-in');
    await wait(1.6); // at the foot of the stair. He does not climb
    r.face(-1); r.pose('sit', { duration: 1.2 }); // he sits down on the bottom step
    await wait(2);
  },
};
const sZ2 = {
  id: 'Z2', title: 'Lanka is yours', place: 'lanka-street', time: 18, weather: 'fog', kind: 'gameplay', enter: 'wipe',
  async run() {
    camReset(); embers();
    tagged('Lanka cast: stand-ins');
    await hub({ // the streets from Chapter 8, emptier
      people: [
        { key: 'guard', who: 'nightguard', x: 0.2, lines: ['Z2.1'] },
        { key: 'cook', who: 'palacecook', x: 0.5, lines: ['Z2.2'] },
        { key: 'kid', who: 'child', x: 0.8, lines: ['Z2.3'] },
      ],
    });
  },
};
const sZ3 = {
  id: 'Z3', title: '"Still flat."', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'dialogue', enter: 'whip-pan',
  async run() {
    const { r } = seated(true); // Mahati across his knees
    const n = cast('narada', X(0.16), { face: 1 }); n.motion.walk = 1;
    await tween(n, { x: X(0.32), duration: 1.6, ease: 'sine.out' }); n.motion.walk = 0; // Narada walks up
    await shot([n, r], { size: 0.85, aim: 'body', at: [0.46, 0.54] });
    await line('Z3.1', r, { emotion: 'nirveda' });
    await line('Z3.2', n, { emotion: 'karuna' });
    r.pose('give', { duration: 0.8 }); // he holds Mahati out
    await wait(1);
  },
};
const sZ4 = {
  id: 'Z4', title: 'Mahati comes home', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'gameplay',
  async run() {
    const { r, v: rv } = seated(true); r.pose('give', { duration: 0.01 });
    const n = cast('narada', X(0.32), { face: 1 });
    await shot([n, r], { size: 0.85, aim: 'body', at: [0.46, 0.54] });
    prompt('Tap to take her back', 'pulse');
    await tapOrWait(1e6, 0.4);
    prompt('');
    rv.remove(); r.pose('sit', { duration: 0.3 });
    carryVeena(n); cue('mahati.pluck');
    const close = effect('strings'); // her four strings light, one by one
    for (let i = 0; i < 4; i++) { cue('mahati.pluck2'); await wait(0.5); }
    await wait(0.6); close && close();
    n.feel('shanta', 0.8); // he holds her. He does not play
    await wait(1.4);
  },
};
const sZ5 = {
  id: 'Z5', title: '"I wrote myself."', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'dialogue',
  async run() {
    const { r } = seated(false);
    const n = cast('narada', X(0.32), { face: 1 }); carryVeena(n);
    await shot([n, r], { size: 0.85, aim: 'body', at: [0.46, 0.54] });
    await line('Z5.1', r, { emotion: 'nirveda' });
    await line('Z5.2', n, { emotion: 'karuna' });
    await line('Z5.3', r, { emotion: 'dhriti' });
    await wait(2.4); // hold. Nobody moves
  },
};
const sZ6 = {
  id: 'Z6', title: 'The tenth head', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'dialogue',
  async run() {
    const { r, heads } = seated(false);
    for (let i = 0; i < 9; i++) if (i !== QUIET) { heads.get(i).react('vismaya'); await wait(0.18); } // the nine heads turn, one by one, to the tenth
    await shot(r, { size: 1.3, aim: 'head', at: [0.6, 0.42] }); // push in
    heads.get(QUIET).react('karuna');
    await line('Z6.1', null, { at: [0.06, 0.16, 0.4] }); // it speaks, once
    heads.get(QUIET).react('shanta'); // it closes its eyes
    await wait(1.6);
  },
};
const sR10 = {
  id: 'R10', title: 'The stair: leave it', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'gameplay', enter: 'fade',
  async run() { await playRoom(R10); },
};
const sZ7 = {
  id: 'Z7', title: 'He climbs', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'cinematic',
  async run() {
    const r = cast('ravana', X(0.44), { face: 1, scale: 1.05 }); headsOn(r); r.feel('vishada', 0.8);
    tagged('Ravana: procedural stand-in');
    shot(r, { zoom: 1.25, aim: 'body', at: [0.42, 0.6], over: 1.5, track: true, lag: 1.6 });
    await A_(r.walkTo(X(0.86), { speed: 60 })); // alone, never looking back, as in 7A
    r.turnTo(180);
    await wait(0.6);
    await A_(G.world.fadeFigure(r, 1, 0, 1.4)); // into the door
    r.heads && r.heads.heads.forEach((h) => gsap.to(h.wrap, { opacity: 0, duration: 1 }));
    await wait(1);
  },
};
const sZ8 = {
  id: 'Z8', title: '"This time he knew."', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne', kind: 'dialogue',
  async run() {
    const n = cast('narada', X(0.3), { face: 1, scale: 0.9 }); carryVeena(n); n.feel('karuna', 0.7);
    shot(n, { size: 1.4, aim: 'head', at: [0.68, 0.36] });
    n.lookAt(X(0.86), G.GY - 200); // the empty door, as in 7B
    await wait(1.5);
    nudge(0.05, 7); // a slow push in under the lines
    toPlayer(n);
    await line('Z8.1', n, { emotion: 'karuna' });
    await line('Z8.2', n, { emotion: 'shanta' });
    fromPlayer(n);
    n.lookAt(n.x + 40, n.y); // he looks down at Mahati
    n.pose('slump', { duration: 1.4 });
    await wait(2);
  },
};

/* ---------- the Ramayana, restored (ZR1 to ZR7) ---------- */
const sZR1 = {
  id: 'ZR1', title: 'The last leaf', place: 'tamasa', time: 9, kind: 'restored', enter: 'palm',
  async run() {
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    ink.setAttribute('d', 'M20,16 h12 M40,14 h6 M54,17 h10 M70,15 h8'); // a battlefield from very far away
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1);
    await tween(ink, { strokeDashoffset: 0, duration: 1.6, ease: 'none' });
    await tween(l, { opacity: 0, duration: 0.8 });
    await tell('ZR1.1');
  },
};
function light(x0, y0, x1, y1) { // an arrow like light
  const a = svgEl('path', { d: `M${x0},${y0} L${x0},${y0}`, stroke: '#fff2c8', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.9 }, G.over); onClear(() => a.remove());
  return tween(a, { attr: { d: `M${x0},${y0} L${x1},${y1}` }, opacity: 0, duration: 0.6, ease: 'power2.out' });
}
const sZR2 = {
  id: 'ZR2', title: 'The battle', place: 'battlefield', time: 15, kind: 'restored', enter: 'fade',
  async run() {
    const rama = cast('rama', X(0.3), { face: 1, scale: 0.55 }), r = cast('ravana', X(0.72), { face: -1, scale: 0.6 }); headsOn(r); // far away, no cuts
    tagged('Ravana: procedural stand-in');
    for (let i = 0; i < 4; i++) { await light(rama.x + 20, rama.headPos.y + 30, r.x, r.headPos.y + 30 + i * 6); await light(r.x - 20, r.headPos.y + 40, rama.x, rama.headPos.y + 40); } // played straight
    await wait(0.6);
  },
};
const sZR3 = {
  id: 'ZR3', title: 'Ravana falls', place: 'battlefield', time: 15.5, kind: 'restored', enter: 'fade',
  async run() {
    const r = cast('ravana', X(0.6), { face: -1, scale: 0.8 }); headsOn(r); r.pose('sit', { duration: 1.4 }); // the camera stays back
    tagged('Ravana and Vibhishana: stand-ins');
    await wait(1.6);
    const v = cast('vibhishana', X(0.7), { face: -1 }); v.pose('kneel', { duration: 0.8 }); v.feel('vishada', 1); // by his brother
    const rama = cast('rama', X(0.36), { face: 1 });
    await shot([rama, v], { size: 0.8, aim: 'body', at: [0.52, 0.52] });
    await line('ZR3.1', rama);
    await wait(1);
  },
};
const sZR4 = {
  id: 'ZR4', title: 'Sita and Rama', place: 'battlefield', time: 16, kind: 'restored', enter: 'fade',
  async run() {
    const rama = cast('rama', X(0.42), { face: 1 }), sita = cast('sita', X(0.58), { face: -1 }); // a wide two-shot
    await wait(1);
    await line('ZR4.1', sita, { emotion: 'dhriti' });
    await tell('ZR4.2');
    await wait(2); // hold
    void rama;
  },
};
const sZR5 = {
  id: 'ZR5', title: 'The Tamasa, dawn', place: 'tamasa', time: 6.2, kind: 'restored', enter: 'ripple',
  async run() {
    const v = cast('valmiki', X(0.36), { face: 1 }); v.pose('sit', { duration: 0.01 }); // he sets down the stylus
    const n = cast('narada', X(0.54), { face: -1 }); carryVeena(n);
    await shot([v, n], { size: 0.85, aim: 'body', at: [0.46, 0.54] });
    await line('ZR5.1', v, { emotion: 'shanta' });
    await line('ZR5.2', n, { emotion: 'hasya' });
    cue('mahati.strum'); // he plays Mahati, in tune
    await wait(1.6);
  },
};
const sZR6 = {
  id: 'ZR6', title: 'The last break', place: 'tamasa', time: 6.4, kind: 'restored', keep: true,
  async run() {
    const n = cast('narada', X(0.5), { face: 1 }); carryVeena(n);
    await shot(n, { size: 1.5, aim: 'head', at: [0.6, 0.4] });
    toPlayer(n); await wait(0.6); // to the lens
    await line('ZR6.1', n, { emotion: 'shanta' });
    await line('ZR6.2', n, { emotion: 'hasya' });
    await line('ZR6.3', n, { emotion: 'shanta' });
    await wait(0.6);
  },
};
const sZR7 = {
  id: 'ZR7', title: 'The deck', place: 'tamasa', kind: 'cinematic', bars: false,
  async run() {
    camReset();
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove());
    const names = ['Ayodhya', 'The forest', 'Mithila', 'Ayodhya', 'Panchavati', 'The empty hut', 'Kishkindha', 'Lanka', 'The bridge', 'The last day'];
    const cards = names.map((t, i) => { const c = div('next-card ui', G.screen.game, `<b>${t}</b>`); onClear(() => c.remove()); gsap.set(c, { rotation: (i - 4.5) * 7, xPercent: (i - 4.5) * 22, transformOrigin: '50% 160%' }); return c; }); // his hands fan out the whole deck
    gsap.from(cards, { opacity: 0, rotation: 0, xPercent: 0, duration: 1, stagger: 0.08 });
    tagged('The deck and the credits: drawn placeholders');
    await wait(1.6);
    const credits = div('next-card ui', G.screen.game, '<b>Again Ramayana</b><i>after Valmiki</i>'); onClear(() => credits.remove()); // credits roll over the cards (placeholder)
    gsap.fromTo(credits, { yPercent: 160, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.4 });
    await wait(2);
    const extra = div('next-card golden ui', G.screen.game, '<b>Lanka, around 900 CE</b>'); onClear(() => extra.remove()); // one new card slides in: explore mode's last city
    gsap.fromTo(extra, { xPercent: 200, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.8 });
    cue('chime');
    await wait(1.6);
  },
};

export default [sZ1, sZ2, sZ3, sZ4, sZ5, sZ6, sR10, sZ7, sZ8, sZR1, sZR2, sZR3, sZR4, sZR5, sZR6, sZR7];
