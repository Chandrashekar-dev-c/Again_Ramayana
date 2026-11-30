// Chapter 8, Lanka: H1 the leap, H2 the rewrite (the endless-runner skin lands), H3 Narada at the start line, H4 the
// rooms R81 to R84 (speed) around H5 Lanka by night (hub H8, in its weather WE8: clear sky, full moon) and the set
// piece (the rooftop chase), H6 the track ends. Then the Ramayana restored (HR1 to HR8) and H7, the next card, last.
// Ravana is a procedural stand-in; the Lankans are stand-ins.
import { G, gsap, wait, A_, div, svgEl, onClear } from '../../engine/game.js';
import { cast, carryVeena, toPlayer } from '../../engine/scene.js';
import { setLift } from '../../engine/height.js';
import { shot, nudge, camReset } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { tell } from '../../engine/telling.js';
import { hub } from '../../engine/hub.js';
import { setSkin, skin } from '../../engine/skins.js';
import { cue } from '../../engine/audio.js';
import { effect } from '../../engine/effects.js';
import { placeholderTag } from '../../engine/boot.js';
import { playRoom, roomShot } from './ch2a.js';
import { leaf } from './ch2a-restored.js';
import { cat, INK } from '../rooms/lanka-props.js';
import R81 from '../rooms/R81.js';
import R82 from '../rooms/R82.js';
import R83 from '../rooms/R83.js';
import R84 from '../rooms/R84.js';
import { JUMP1, JUMP2, JUMP3 } from '../rooms/R87.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const WHISPER = [0.06, 0.12, 0.4];
const runner = () => { if (!skin() || skin().name !== 'runner') setSkin('runner'); };
/** Hanuman far ahead: a dot of fire on the horizon. */
function fireDot(x, y) {
  const d = svgEl('circle', { cx: x, cy: y, r: 7, fill: '#ffb03a', stroke: '#e8742f', 'stroke-width': 3 }, G.under); onClear(() => d.remove());
  gsap.to(d, { attr: { r: 10 }, duration: 0.3, yoyo: true, repeat: -1 });
  return d;
}

const sH1 = {
  id: 'H1', title: 'The leap', place: 'mahendra', time: 6, weather: 'clear', kind: 'cinematic', enter: 'fade',
  async run() {
    await effect('cardFold', { unfold: true }); // Mount Mahendra at dawn; the army below, small
    const h = cast('hanuman', X(0.5), { face: 1 });
    cue('crack');
    await tween(h, { scale: G.SC * 2.6, duration: 1.6, ease: 'power2.in' }); // he grows on the summit
    nudge(0.04, 0.4); cue('thud'); // the mountain cracks under his feet
    await wait(0.6);
    cue('whoosh');
    await tween(h, { y: -G.H, x: X(1.1), duration: 0.8, ease: 'power3.in' }); // he leaps; the camera stays below
    const n = cast('narada', X(0.46), { face: 1 }); carryVeena(n);
    n.lookAt(X(0.9), 0);
    await wait(1);
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    await line('H1.1', n, { emotion: 'vismaya' });
    toPlayer(n); await wait(0.4);
    await line('H1.2', n, { emotion: 'nirveda' });
  },
};
const sH2 = {
  id: 'H2', title: 'The rewrite: a runner', place: 'lanka-roofs', time: 22, weather: 'clear', kind: 'cinematic',
  async run() {
    camReset();
    cue('mahati.pluck'); // a hard edge
    runner(); gsap.from(skin().el.children, { y: -60, opacity: 0, duration: 0.3, stagger: 0.15 }); // the counter, the embers
    fireDot(X(0.96), gy(X(0.96)) - 240);
    tagged("Hanuman's fire and the counter: drawn placeholders");
    await wait(2);
  },
};
const sH3 = {
  id: 'H3', title: '"Nobody keeps up with Hanuman."', place: 'lanka-roofs', time: 22, kind: 'aside', keep: true,
  async run() {
    runner();
    const n = cast('narada', X(0.2), { face: 1 }); carryVeena(n); n.feel('glani', 0.6); // already tired
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    toPlayer(n); await wait(0.4);
    await line('H3.1', n, { emotion: 'nirveda' });
    await line('H3.2', n, { emotion: 'glani' });
    await wait(0.6);
  },
};
const run = (def, title) => ({ ...roomShot(def, title), async setup() { runner(); } });
const sR1 = run(R81, 'Room: cat-sized');
const sR2 = run(R82, 'Room: turn the patrol');
/* uses H5.1 H5.2 */ // H5's lines are the hub's own (H8b, H8c), said there
const sH5 = {
  id: 'H5', title: 'Lanka by night (hub H8)', place: 'lanka-street', time: 22.5, weather: 'clear', kind: 'gameplay', enter: 'wipe',
  async run() {
    setSkin(null); camReset();
    cat(X(0.62), gy(X(0.62)));
    tagged('Lanka cast: stand-ins; the cat drawn');
    await hub({
      open: 'WE8.1', // full moon
      people: [
        { key: 'guard', who: 'nightguard', x: 0.2, lines: ['H8b.1'] },
        { key: 'cook', who: 'palacecook', x: 0.42, lines: ['H8c.1', 'H8c.2'] },
        { key: 'cats', who: 'catkeeper', x: 0.78, lines: ['H8d.1'] },
      ],
      notice: { x: 0.62, line: 'H8e.1', moment: 'smallness' },
    });
  },
};
const sR3 = run(R83, 'Room: the gap with a lamp');
const sR4 = run(R84, 'Room: one second');
const sH4 = {
  id: 'H4', title: 'Set piece: the rooftop chase', place: 'lanka-roofs', time: 22, kind: 'gameplay', enter: 'torn',
  async setup() { runner(); },
  async run() {
    const close = effect('strings'); await wait(1); close(); // strings glow along the roof edges
    fireDot(X(0.96), gy(X(0.96)) - 240); // never catching him
    await playRoom(JUMP1);
    await playRoom(JUMP2);
    await playRoom(JUMP3);
    nudge(0.05, 2); cue('chime');
  },
};
const sH6 = {
  id: 'H6', title: '"Why does the track end?"', place: 'lanka-roofs', time: 23, kind: 'cinematic', enter: 'whip-pan',
  async run() {
    runner();
    const n = cast('narada', X(0.3), { face: 1 }); carryVeena(n);
    const wall = svgEl('rect', { x: X(0.8), y: gy(X(0.8)) - 260, width: X(0.3), height: 260, fill: '#2a3a2a', ...INK }, G.over); onClear(() => wall.remove()); // the grove wall
    tagged('The grove wall: drawn placeholder');
    n.motion.walk = 1; await tween(n, { x: X(0.72), duration: 2, ease: 'sine.out' }); n.motion.walk = 0; // the final run; the track simply ends
    await wait(0.6);
    await line('H6.1', null, { at: WHISPER }); // the speed head's whisper
    await tween(skin().el, { opacity: 0, duration: 1.2 }); // the counter, tiles and track fade
    setSkin(null); cue('drone.on'); // music only
    await wait(1.2);
  },
};

/* ---------- the Ramayana, restored (HR1 to HR8) ---------- */
const sHR1 = {
  id: 'HR1', title: 'The leaf: one line', place: 'mahendra', time: 7, kind: 'restored', enter: 'palm',
  async run() {
    setSkin(null);
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    ink.setAttribute('d', 'M6,15 H94'); // one line of ink, straight across the leaf
    gsap.set(ink, { strokeDasharray: 90, strokeDashoffset: 90 });
    await wait(1);
    await tween(ink, { strokeDashoffset: 0, duration: 1.2, ease: 'none' });
    await tween(l, { opacity: 0, duration: 0.8 }); // it becomes the sea
    await tell('HR1.1');
  },
};
const sHR2 = {
  id: 'HR2', title: 'Surasa', place: 'mid-ocean', time: 12, kind: 'restored', enter: 'ripple',
  async run() {
    const s = cast('surasa', X(0.6), { face: -1, scale: 1.6 }); // she rises with her mouth open
    const h = cast('hanuman', X(0.36), { face: 1 }); setLift(h, 160);
    tagged('Surasa: a stand-in');
    await Promise.all([tween(h, { scale: G.SC * 1.8, duration: 1 }), tween(s, { scale: G.SC * 2.4, duration: 1 })]); // he grows; she grows
    cue('shrink');
    await tween(h, { scale: G.SC * 0.15, duration: 0.5, ease: 'power2.in' }); // the size of a thumb
    await tween(h, { x: X(0.58), duration: 0.3, yoyo: true, repeat: 1 }); // in and out
    s.feel('hasya', 1);
    await shot(s, { size: 1.1, aim: 'head', at: [0.6, 0.4] });
    await line('HR2.1', s);
  },
};
const sHR3 = {
  id: 'HR3', title: 'The size of a cat', place: 'lanka-roofs', time: 23, kind: 'restored', enter: 'fade',
  async run() {
    const h = cast('hanuman', X(0.2), { face: 1, scale: 0.3 }); // the size of a cat on a golden wall
    h.motion.walk = 1; gsap.to(h, { x: X(0.8), duration: 6, ease: 'none' }); // room after room
    await tell('HR3.1');
    h.motion.walk = 0;
  },
};
const sHR4 = {
  id: 'HR4', title: 'A blade of grass', place: 'ashoka-grove', time: 23.5, kind: 'restored', enter: 'fade',
  async run() {
    const sita = cast('sita', X(0.36), { face: 1 }); sita.pose('sit', { duration: 0.01 }); sita.feel('vishada', 0.6); // under a tree, guarded
    const r = cast('ravana', X(0.78), { face: -1 });
    r.motion.walk = 1; await tween(r, { x: X(0.6), duration: 1.6, ease: 'sine.out' }); r.motion.walk = 0; // he arrives with lamps
    await shot([sita, r], { size: 0.85, aim: 'body', at: [0.48, 0.52] });
    await line('HR4.1', r);
    const gx = X(0.48), gr = svgEl('path', { d: `M${gx},${gy(gx)} q4,-30 -2,-60`, fill: 'none', stroke: '#6a9a3a', 'stroke-width': 3 }, G.over); onClear(() => gr.remove()); // a blade of grass between them
    gsap.from(gr, { opacity: 0, duration: 0.8 });
    tagged('The grass: drawn placeholder; Ravana a stand-in');
    await wait(1);
    sita.lookAt(gx, gy(gx) - 30);
    await line('HR4.2', sita, { emotion: 'dhriti' }); // to the grass
  },
};
const sHR5 = {
  id: 'HR5', title: 'The ring', place: 'ashoka-grove', time: 2, kind: 'restored', enter: 'fade',
  async run() {
    const sita = cast('sita', X(0.42), { face: 1 }); sita.pose('sit', { duration: 0.01 });
    const ring = svgEl('circle', { cx: X(0.44), cy: 0, r: 6, fill: 'none', stroke: '#e8b23a', 'stroke-width': 3 }, G.over); onClear(() => ring.remove());
    await tween(ring, { attr: { cy: gy(X(0.44)) - 70 }, duration: 0.9, ease: 'bounce.out' }); // a ring drops into her lap
    sita.feel('vismaya', 1); await wait(1.2); // she knows it
    const h = cast('hanuman', X(0.7), { face: -1, scale: 0.5 }); setLift(h, 220); // from the branch
    tagged('The ring: drawn placeholder');
    await shot([sita, h], { size: 0.85, aim: 'body', at: [0.5, 0.5] });
    await line('HR5.1', h);
    sita.pose('give', { duration: 0.6 }); // her hair jewel
    await wait(3);
  },
};
const sHR6 = {
  id: 'HR6', title: 'The tail', place: 'lanka-street', time: 12, kind: 'restored', enter: 'fade',
  async run() {
    const h = cast('hanuman', X(0.4), { face: 1 }); h.feel('shanta', 1); // bound, perfectly calm
    const r = cast('ravana', X(0.66), { face: -1 });
    await shot([h, r], { size: 0.85, aim: 'body', at: [0.52, 0.52] });
    await line('HR6.1', r);
    const fire = svgEl('path', { d: `M${X(0.36)},${gy(X(0.36)) - 60} q-20,-20 -4,-50 q6,20 16,10 q4,20 -12,40`, fill: '#ffb03a', stroke: '#e8742f', 'stroke-width': 3 }, G.over); onClear(() => fire.remove()); // they light his tail
    gsap.to(fire, { scaleY: 1.3, transformOrigin: '50% 100%', duration: 0.2, yoyo: true, repeat: -1 });
    tagged('The fire: drawn placeholder');
    await tell('HR6.2');
  },
};
const sHR7 = {
  id: 'HR7', title: 'Lanka burns', place: 'lanka-roofs', time: 23, kind: 'restored', enter: 'fade',
  async run() {
    const glow = div('', G.screen.game); onClear(() => glow.remove());
    Object.assign(glow.style, { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(232,116,47,.7), transparent 60%)', pointerEvents: 'none' }); // fire across the roofs, roof to roof
    gsap.from(glow, { opacity: 0, duration: 2.4 });
    const r = cast('ravana', X(0.24), { face: 1 }); r.feel('vishada', 0.6); // from his balcony: his city burning. Played straight
    await wait(3);
    fireDot(X(0.96), gy(X(0.96)) - 120); // Hanuman, far off, at the sea
    await wait(1.6);
  },
};
const sHR8 = {
  id: 'HR8', title: 'Back to the leaf', place: 'lanka-roofs', time: 23, kind: 'restored', enter: 'fade',
  async run() {
    camReset();
    const close = await effect('cardFold', { title: 'Lanka' }); // fold to the leaf; the card, soot on its edge
    await wait(1.4); cue('chime');
    close && close();
  },
};
const sH7 = {
  id: 'H7', title: 'The next card: the shore', place: 'lanka-roofs', kind: 'cinematic', bars: false,
  async run() {
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove());
    const card = div('next-card shore ui', G.screen.game, '<b>The southern shore</b><i class="heads"></i>'); onClear(() => card.remove());
    tagged('The deck and the card: drawn placeholders');
    gsap.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8 });
    await wait(1);
    gsap.to(card.querySelector('.heads'), { opacity: 1, duration: 1.2 });
    await line('H7.1', null, { at: WHISPER }); // the rules head, inside it
    await wait(0.5);
  },
};

export default [sH1, sH2, sH3, sR1, sR2, sH5, sR3, sR4, sH4, sH6, sHR1, sHR2, sHR3, sHR4, sHR5, sHR6, sHR7, sHR8, sH7];
