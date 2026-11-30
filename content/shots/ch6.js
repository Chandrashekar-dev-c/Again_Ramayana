// Chapter 6, the silent one: X1 two Ravanas at the hut, X2 "I am what it costs.", X3 hold him back (surges 1 and 2:
// her voice, then the older Ravana's offer), X4 the curse, X4b the empty lap, X5 the chariot, X6 Jatayu (surge 3:
// hold until the chariot is gone), X7 Narada with Jatayu, X8 Mahati is silent. Then the Ramayana restored (XR1 to
// XR6). Mahati is in the older Ravana's arms, so nothing here can be frozen or lifted: no rooms, no freeze sounds, no
// weather, no skin. The only move is to hold Narada back (BM6, R6a to R6d); let go and he runs, the page goes blank
// around him without a word, and it rewinds slowly to "Again."
// Both Ravanas are procedural stand-ins; the chariot, Jatayu and the jewels are drawn placeholders.
import { G, gsap, wait, A_, div, each, svgEl, onClear } from '../../engine/game.js';
import { cast, carryVeena, toPlayer, clearScene } from '../../engine/scene.js';
import { shot, camReset, onScreen } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { tell } from '../../engine/telling.js';
import { setSkin } from '../../engine/skins.js';
import { cue, loop } from '../../engine/audio.js';
import { effect } from '../../engine/effects.js';
import { input } from '../../engine/input.js';
import { TEST } from '../../engine/clocks.js';
import { placeholderTag } from '../../engine/boot.js';
import { leaf } from './ch2a-restored.js';
import { INK } from '../rooms/ayodhya-props.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
const keep = (el) => (onClear(() => el.remove()), el);

/** The two Ravanas: the younger in a mendicant's saffron with a staff, the older worn, Mahati in his arms. */
function ravanas({ young = 0.2, old = 0.7 } = {}) {
  const y = cast('ravana', X(young), { face: 1, key: 'young', scale: 0.9 });
  y.root.style.filter = 'sepia(.7) saturate(1.6) hue-rotate(-12deg)'; // the disguise
  const staff = keep(svgEl('path', { d: '', ...INK, 'stroke-width': 4 }, G.under)); // behind him, in the far hand: it never cuts across an arm
  const stop = each(() => staff.setAttribute('d', `M${y.x + 34},${y.y} v-220`)); onClear(stop);
  const o = cast('ravana', X(old), { face: -1, key: 'old', scale: 0.9 });
  o.root.style.filter = 'grayscale(.55) brightness(.85)'; carryVeena(o); // worn, Mahati in his arms
  tagged('Both Ravanas: procedural stand-ins (the disguise and the age are tints for now)');
  return { y, o };
}
/** The flying chariot (a drawn placeholder) at x, y. */
function chariot(x, y) {
  const c = keep(svgEl('g', { transform: `translate(${x},${y})` }, G.over));
  svgEl('path', { d: 'M-90,0 h180 l-20,40 h-140 z', fill: '#3a2448', ...INK }, c);
  svgEl('path', { d: 'M-70,0 v-50 q70,-40 140,0 v50', fill: 'none', stroke: '#7a4ab0', 'stroke-width': 5 }, c);
  svgEl('circle', { cx: -50, cy: 44, r: 16, fill: '#e8b23a', ...INK }, c); svgEl('circle', { cx: 50, cy: 44, r: 16, fill: '#e8b23a', ...INK }, c);
  return c;
}
/** Jatayu, a great old vulture (a drawn placeholder). wings(k) flaps. */
function jatayu(x, y) {
  const j = keep(svgEl('g', { transform: `translate(${x},${y})` }, G.over));
  const L = svgEl('path', { d: 'M0,0 q-60,-50 -130,-20 q60,10 130,30', fill: '#5a4a3a', ...INK }, j);
  const R = svgEl('path', { d: 'M0,0 q60,-50 130,-20 q-60,10 -130,30', fill: '#5a4a3a', ...INK }, j);
  svgEl('ellipse', { cx: 0, cy: 6, rx: 22, ry: 34, fill: '#6b5a48', ...INK }, j);
  svgEl('path', { d: 'M0,-26 q10,-14 20,-4 l10,6 l-12,2 q-6,8 -18,-4', fill: '#e8dcc8', ...INK, 'stroke-width': 2 }, j);
  const flap = gsap.to([L, R], { scaleY: -0.4, transformOrigin: '0 0', duration: 0.35, yoyo: true, repeat: -1 }); onClear(() => flap.kill());
  return { el: j, flap };
}
/**
 * One surge (BM6, R6a to R6c): keep a finger (or the space bar) on Narada while he strains toward her. Let go and he
 * runs: the page goes blank around him, with no line, then a slow rewind, "Again.", and the surge starts over.
 * secs: how long to hold; strain: how hard he pulls (1 to 3). Resolves when the surge is held through.
 */
async function surge(n, { secs = 60, strain = 1 } = {}) {
  const x0 = n.x;
  const ring = keep(svgEl('ellipse', { cx: 0, cy: 0, rx: 46, ry: 12, fill: 'none', stroke: '#f2c14e', 'stroke-width': 3, opacity: 0.5 }, G.under));
  const place = each(() => { ring.setAttribute('cx', n.x); ring.setAttribute('cy', n.y + 2); }); onClear(place);
  const held = () => TEST || !!input.down;
  for (;;) {
    // wait for the finger to come down: the ring pulses (wordless: the hold is taught in Level 1)
    const pulse = gsap.to(ring, { attr: { rx: 60 }, opacity: 1, duration: 0.6, yoyo: true, repeat: -1 });
    while (!held()) await wait(0.05, 'wall');
    pulse.kill(); gsap.set(ring, { attr: { rx: 46 }, opacity: 1 });
    let t = 0, lost = false;
    const period = 4.2 - strain * 0.7;
    await new Promise((res) => {
      const stop = each((dt) => {
        t += dt;
        const ph = (t % period) / period, pull = ph > 0.6 ? Math.sin((ph - 0.6) / 0.4 * Math.PI) : 0; // he strains forward, then settles
        n.x = x0 + pull * 14 * strain;
        if (pull > 0.3) n.feel('avega', 0.6 + 0.2 * strain); else n.feel('chinta', 0.7);
        if (!held()) { lost = true; stop(); res(); return; }
        if (t >= (TEST ? 6 : secs)) { stop(); res(); }
      });
      onClear(stop);
    });
    if (!lost) { n.x = x0; n.feel('shanta', 0.6); place(); ring.remove(); return; } // he settles
    // he runs. The page goes blank around him, without a word (TR6), and rewinds slowly
    n.motion.walk = 1;
    gsap.to(n, { x: x0 + G.W * 0.18, duration: 1.2, ease: 'power1.in' });
    const blank = keep(div('blank-page', G.screen.game)), at = onScreen(n, 'body');
    blank.style.background = `radial-gradient(circle at ${(at.x * 100).toFixed(1)}% ${(at.y * 100).toFixed(1)}%, transparent 0 7%, #f1e8d4 16%)`;
    await tween(blank, { opacity: 1, duration: 1.2 });
    await wait(0.8, 'wall');
    gsap.to(n, { x: x0, duration: 2.4, ease: 'sine.inOut' });
    await tween(blank, { opacity: 0, duration: 2.4 });
    blank.remove(); n.motion.walk = 0;
    await line('R6d.1', n, { emotion: 'nirveda' }); // "Again."
  }
}

const sX1 = {
  id: 'X1', title: 'Two Ravanas', place: 'panchavati', time: 15, kind: 'cinematic', enter: 'fade',
  async run() {
    setSkin(null);
    const stop = loop('wind'); onClear(stop); // no music; wind through the trees
    const sita = cast('sita', X(0.42), { face: 1 }); void sita; // alone at the hut door
    await wait(1.5);
    const { y, o } = ravanas({ young: -0.05, old: 1.05 });
    y.motion.walk = 1; o.motion.walk = 1;
    gsap.to(y, { x: X(0.18), duration: 3, ease: 'sine.out' }); // from the left edge: a mendicant in saffron
    await wait(1.5);
    await tween(o, { x: X(0.3), duration: 3.5, ease: 'sine.out' }); // from the right edge: the older Ravana
    y.motion.walk = 0; o.motion.walk = 0; o.face(-1);
    await wait(1);
  },
};
const sX2 = {
  id: 'X2', title: '"I am what it costs."', place: 'panchavati', time: 15, kind: 'dialogue', keep: true,
  async run() {
    const stop = loop('wind'); onClear(stop);
    const sita = cast('sita', X(0.42), { face: 1 });
    const { y, o } = ravanas({ young: 0.18, old: 0.3 });
    await shot([y, o], { size: 0.7, aim: 'body', at: [0.46, 0.6] }); // room above the crowns for the speech
    o.pose('give', { duration: 0.6 }); // a hand on the younger one's chest
    o.feel('karuna', 0.8); await line('X2.1', o);
    y.feel('amarsha', 0.8); await line('X2.2', y);
    o.feel('nirveda', 0.9); await line('X2.3', o);
    y.feel('raudra', 0.8); sita.pose('recoil', { duration: 0.35 }); await line('X2.4', y); // she steps back from the fury
    o.pose('stand', { duration: 0.4 });
    y.motion.walk = 1; await tween(y, { x: X(0.36), duration: 1.4, ease: 'none' }); y.motion.walk = 0; // he moves past
  },
};
const sX3 = {
  id: 'X3', title: 'Hold him back (surges 1 and 2)', place: 'panchavati', time: 15, kind: 'gameplay', enter: 'wipe',
  async run() {
    camReset();
    const stop = loop('wind'); onClear(stop);
    const sita = cast('sita', X(0.46), { face: -1 });
    const { y, o } = ravanas({ young: 0.38, old: 0.24 });
    y.face(1);
    const n = cast('narada', X(0.88), { face: -1 }); // at the tree line, close enough to run. No veena: Mahati is not his
    tagged('The hold: a finger anywhere (or the space bar); the ring is a placeholder');
    sita.feel('bhaya', 0.9); sita.react('bhaya', 1); // R6a: she calls out
    await surge(n, { secs: 60, strain: 1 });
    await line('R6b.1', o); // R6b: the offer
    await surge(n, { secs: 60, strain: 2 });
    void y; await wait(0.6); // he lowers his head
  },
};
const sX4 = {
  id: 'X4', title: 'The curse', place: 'panchavati', time: 15, kind: 'dialogue', enter: 'fade',
  async run() {
    const n = cast('narada', X(0.6), { face: -1 });
    n.feel('shanta', 0.4);
    await shot(n, { size: 1.6, aim: 'head', at: [0.5, 0.38] }); // close-up, eyes closed
    await wait(1.2);
    G.screen.cam.style.filter = 'grayscale(1) contrast(1.1)'; // flashback, drained of colour
    onClear(() => { G.screen.cam.style.filter = ''; });
    n.feel('raudra', 1); n.react('raudra', 1); // a younger, prouder Narada shouting at the sky
    await line('X4.1', n); // the curse, whispered
    await wait(0.6);
    G.screen.cam.style.filter = ''; n.feel('nirveda', 0.9); // back to now
    await wait(0.8);
    await line('X4.2', n);
  },
};
const sX4b = {
  id: 'X4b', title: 'The empty lap', place: 'panchavati', time: 15, kind: 'dialogue', keep: true,
  async run() {
    const n = cast('narada', X(0.6), { face: -1 });
    n.pose('sit', { duration: 0.01 });
    await shot(n, { size: 1.2, aim: 'body', at: [0.5, 0.5] });
    n.lookAt(n.x, n.y); // he looks down at his lap, where Mahati sat in the cold open
    await wait(1.2);
    await line('X4b.1', n, { emotion: 'vishada' });
    await wait(2.5); // hold on the empty lap
  },
};
const sX5 = {
  id: 'X5', title: 'The chariot', place: 'panchavati', time: 15, kind: 'cinematic', enter: 'fade',
  async run() {
    camReset(); // the camera stays wide, no cuts
    const stop = loop('wind'); onClear(stop);
    const { y, o } = ravanas({ young: 0.44, old: 0.2 });
    const sita = cast('sita', X(0.5), { face: -1 });
    const c = chariot(X(0.47), gy(X(0.47)) - 40);
    await wait(1.2);
    y.root.style.filter = ''; // the disguise drops
    await line('X5.1', sita, { emotion: 'raudra' });
    const ride = { y: 0 };
    const follow = each(() => { c.setAttribute('transform', `translate(${X(0.47)},${gy(X(0.47)) - 40 + ride.y})`); y.y = gy(y.x) + ride.y - 30; sita.y = gy(sita.x) + ride.y - 30; }); onClear(follow);
    G.world.wind && G.world.wind(0); // the wind stops, as in Valmiki: the grass goes still
    stop();
    gsap.to(ride, { y: -380, duration: 6, ease: 'sine.in' }); // it lifts over the trees
    await wait(2.5);
    for (let i = 0; i < 5; i++) { // she ties her jewels into her cloth and drops them toward the far hills, a trail
      const j = keep(svgEl('circle', { cx: sita.x, cy: sita.y - 100, r: 5, fill: '#f2c14e', ...INK, 'stroke-width': 1 }, G.over));
      gsap.to(j, { attr: { cx: X(0.96), cy: gy(X(0.96)) - 30 }, duration: 2.4, ease: 'power1.in', delay: i * 0.25 });
    }
    await wait(2);
    o.face(1); // the older Ravana turns his back
    await wait(2);
    tagged('The chariot and the jewels: drawn placeholders');
  },
};
const sX6 = {
  id: 'X6', title: 'Jatayu (surge 3)', place: 'panchavati', time: 15, kind: 'gameplay', enter: 'fade',
  async run() {
    camReset(); // seen from far below
    const c = chariot(X(0.6), 140);
    const j = jatayu(X(0.1), 300);
    tagged('Jatayu and the chariot: drawn placeholders');
    const n = cast('narada', X(0.24), { face: 1 });
    await tween(j.el, { x: X(0.46), y: 190, duration: 2, ease: 'sine.out' }); // he rises to meet it
    for (let i = 0; i < 4; i++) { gsap.to(c, { x: i % 2 ? '+=6' : '-=6', duration: 0.1, yoyo: true, repeat: 3 }); await tween(j.el, { x: X(0.46) + (i % 2 ? 40 : -20), duration: 0.5 }); } // he fights
    j.flap.kill();
    gsap.to(j.el, { x: X(0.5), y: gy(X(0.5)) - 30, rotation: 80, duration: 1.6, ease: 'power2.in' }); // he falls
    await wait(1.6); cue('thud');
    await wait(1.5); // hold. Music only
    gsap.to(c, { x: X(0.5), y: -120, duration: TEST ? 6 : 50, ease: 'none' }); // the chariot draws away south
    await surge(n, { secs: 50, strain: 3 }); // hold until the chariot is gone
    n.motion.walk = 1; await tween(n, { x: X(0.44), duration: 2.4, ease: 'none' }); n.motion.walk = 0; // release: he walks to him
  },
};
const sX7 = {
  id: 'X7', title: 'Narada with Jatayu', place: 'panchavati', time: 15, kind: 'cinematic', enter: 'fade',
  async run() {
    const j = jatayu(X(0.52), gy(X(0.52)) - 20); j.flap.kill(); gsap.set(j.el, { rotation: 80, transformOrigin: '50% 50%' });
    const n = cast('narada', X(0.44), { face: 1 });
    n.pose('kneel', { duration: 0.01 }); // he kneels beside Jatayu in the grass
    await shot([n], { size: 0.9, aim: 'body', at: [0.42, 0.55] });
    await wait(1); n.pose('give', { duration: 0.8 }); // a hand on the old bird's wing
    n.feel('karuna', 0.9);
    await wait(4); // he does not look at us. Hold
    tagged('Jatayu: drawn placeholder');
  },
};
const sX8 = {
  id: 'X8', title: 'Mahati is silent', place: 'panchavati', time: 16, kind: 'cinematic', enter: 'fade',
  async run() {
    const o = cast('ravana', X(0.46), { face: 1, key: 'old', scale: 0.9 });
    o.root.style.filter = 'grayscale(.55) brightness(.85)'; carryVeena(o);
    tagged('The older Ravana: stand-in');
    await shot(o, { size: 1, aim: 'head', at: [0.5, 0.42] });
    o.lookAt(o.x, o.y - 80); await wait(2.5); // he looks down at Mahati. Her strings are still
    const tear = keep(svgEl('path', { d: `M${o.x + 60},${o.y - 320} l-10,80 l14,60 l-12,90 l8,90`, fill: 'none', stroke: '#7a4ab0', 'stroke-width': 0 }, G.over));
    await tween(tear, { attr: { 'stroke-width': 14 }, duration: 0.6 });
    await tween(o, { x: o.x + 60, duration: 1, ease: 'sine.in' }); // he steps into a tear
    o.root.style.opacity = 0; await tween(tear, { attr: { 'stroke-width': 0 }, duration: 0.5 }); // gone
    await wait(1);
  },
};

/* ---------- the Ramayana, restored (XR1 to XR6) ---------- */
const sXR1 = {
  id: 'XR1', title: 'The leaf: "Even this."', place: 'panchavati', time: 16, kind: 'restored', enter: 'fade',
  async run() {
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    gsap.to(l, { x: 2, duration: 0.07, yoyo: true, repeat: 40 }); // Valmiki's hand is shaking
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1.5);
    await tween(ink, { strokeDashoffset: 0, duration: 2 });
    await tween(l, { opacity: 0, duration: 0.8 }); // ink becomes the empty hut
    await tell('XR1.1');
  },
};
const sXR2 = {
  id: 'XR2', title: 'The empty hut', place: 'panchavati', time: 16.5, kind: 'restored', enter: 'fade',
  async run() {
    const rama = cast('rama', X(0.9), { face: -1 }), lak = cast('lakshmana', X(0.98), { face: -1 });
    rama.motion.walk = 1; lak.motion.walk = 1;
    gsap.to(lak, { x: X(0.58), duration: 2, ease: 'sine.out' });
    await tween(rama, { x: X(0.5), duration: 2, ease: 'sine.out' }); // they run into the clearing
    rama.motion.walk = 0; lak.motion.walk = 0;
    await wait(1.5); // the door open, the hut empty
    rama.feel('vishada', 1); cue('horn'); // he calls her name. No box: just his voice (a placeholder sound)
    tagged("Rama's call: a placeholder sound until the voices are recorded");
    await wait(1.2);
    rama.pose('slump', { duration: 1.2 }); lak.pose('guard', { duration: 0.5 }); // the shoulders go; his brother's hand finds the bow
    await wait(1.3);
  },
};
const sXR3 = {
  id: 'XR3', title: "Jatayu's last words", place: 'panchavati', time: 17, kind: 'restored', enter: 'fade',
  async run() {
    const j = jatayu(X(0.5), gy(X(0.5)) - 20); j.flap.kill(); gsap.set(j.el, { rotation: 80, transformOrigin: '50% 50%' });
    const rama = cast('rama', X(0.42), { face: 1 }), lak = cast('lakshmana', X(0.32), { face: 1 }); void lak;
    rama.pose('kneel', { duration: 0.6 });
    await shot(rama, { size: 0.9, aim: 'body', at: [0.42, 0.55] });
    await line('XR3.1', null, { at: [0.5, 0.3, 0.3] }); // Jatayu
    rama.feel('karuna', 1);
    await wait(3); // he dies in Rama's arms. Hold
    tagged('Jatayu: drawn placeholder');
  },
};
const sXR4 = {
  id: 'XR4', title: "Rama's grief", place: 'panchavati', time: 17.5, kind: 'restored', enter: 'fade',
  async run() {
    camReset(); // extreme wide; the camera does not move
    const rama = cast('rama', X(0.46), { face: 1, scale: 0.7 }); rama.pose('kneel', { duration: 0.01 }); rama.feel('vishada', 1);
    const n = cast('narada', X(0.06), { face: 1, scale: 0.7 }); // far off
    await wait(2);
    n.feel('karuna', 0.9); n.lookAt(n.x, n.y); // a tap does nothing here but make him lower his head
    await wait(3);
  },
};
const sXR5 = {
  id: 'XR5', title: 'Shabari', place: 'shabari-hermitage', time: 9, kind: 'restored', enter: 'fade',
  async run() {
    const s = cast('shabari', X(0.6), { face: -1 });
    const broom = keep(svgEl('path', { d: '', fill: 'none', ...INK, 'stroke-width': 4 }, G.over));
    const sweep = each(() => broom.setAttribute('d', `M${s.x - 20},${s.y - 110} l-24,106`)); onClear(sweep);
    gsap.to(s, { x: s.x - 6, duration: 0.6, yoyo: true, repeat: 3 }); // sweeping a path that is already clean
    tagged('Shabari: stand-in; broom and berries drawn');
    await wait(2.4);
    const rama = cast('rama', X(0.28), { face: 1 }), lak = cast('lakshmana', X(0.2), { face: 1 }); void lak;
    s.react('vismaya', 1); broom.remove(); sweep(); // she sees them. She drops the broom
    await shot([rama, s], { size: 0.85, aim: 'body', at: [0.46, 0.52] });
    s.feel('harsha', 1); await line('XR5.1', s);
    s.pose('give', { duration: 0.6 }); // she offers berries
    const ber = keep(svgEl('g', {}, G.over)); for (let i = 0; i < 4; i++) svgEl('circle', { cx: s.x - 40 + i * 6, cy: s.y - 120, r: 4, fill: '#7a1f40' }, ber);
    await wait(1); rama.pose('give', { duration: 0.6 }); // Rama eats them
    await tell('XR5.2');
    s.pose('point', { duration: 0.6 }); await line('XR5.3', s); // pointing
    await wait(0.8);
  },
};
const sXR6 = {
  id: 'XR6', title: 'A card that will not fold', place: 'shabari-hermitage', time: 9, kind: 'restored', enter: 'fade',
  async run() {
    camReset();
    const close = await effect('cardFold', { title: 'Panchavati' }); // fold to the leaf
    const card = G.screen.game.querySelector('.fx-fold');
    if (card) { gsap.to(card, { rotation: 3, skewX: 4, duration: 0.4 }); await wait(1.4); gsap.to(card, { rotation: 0, skewX: 0, duration: 1.2, ease: 'sine.inOut' }); } // it does not fold cleanly; Narada smooths it
    await wait(2.4); // and keeps it
    close && close();
  },
};
void clearScene; void toPlayer;

export default [sX1, sX2, sX3, sX4, sX4b, sX5, sX6, sX7, sX8, sXR1, sXR2, sXR3, sXR4, sXR5, sXR6];
