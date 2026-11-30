// Chapter 2A, the Ramayana restored (2R1 to 2R7) and the cliffhanger (2.11 to 2.13). The restored episode is the
// story as Valmiki writes it: no skin, no effects, the telling strip carries it (kind 'restored', M9). Then night in
// the nursery: Ravana at the window, and Narada's two lines to us. 2.13 is the deck: the paywall itself is Stage 5,
// so the glowing card leads to a placeholder card for now.
// Cradles, the leaf, the vessel and the deck are drawn placeholders; the royal cast are stand-ins on the new bases.
import { G, gsap, wait, A_, div, svgEl, onClear, tapOrWait } from '../../engine/game.js';
import { cast, carryVeena, toPlayer } from '../../engine/scene.js';
import { shot, nudge, camReset } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { tell } from '../../engine/telling.js';
import { cue } from '../../engine/audio.js';
import { TEST } from '../../engine/clocks.js';
import { effect } from '../../engine/effects.js';
import { placeholderTag } from '../../engine/boot.js';
import { headsOn } from '../../cast/heads.js';
import { owned } from '../../engine/unlocks.js';
import { offer } from '../../engine/store.js';
import { explore } from '../../engine/explore.js';
import { ATLAS } from '../atlas.js';
import { INK } from '../rooms/ayodhya-props.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };

/** The palm leaf across the frame, with ink that spreads from the stylus. */
export function leaf() {
  const l = div('restored-leaf', G.screen.game, '<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path class="lf" d="M2,15 Q50,2 98,15 Q50,28 2,15z"/><path class="ink" d="M30,15 Q50,11 70,15"/><circle class="tip" cx="30" cy="15" r="1.2"/></svg>');
  onClear(() => l.remove());
  return l;
}
const s2R1 = {
  id: '2R1', title: 'The leaf', place: 'tamasa', time: 6.4, kind: 'restored', enter: 'palm',
  async run() {
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1.5); // the stylus touches the leaf
    gsap.to(l, { scale: 1.1, duration: 5 }); // push 10% as the ink spreads
    await tween(ink, { strokeDashoffset: 0, duration: 2, ease: 'sine.inOut' });
    await tell('2R1.1');
    await tween(l, { opacity: 0, duration: 0.8 }); // dissolve into the sacrifice ground
  },
};
/** The sacrifice ground: Dasharatha, Rishyashringa and the fire. */
function yagna({ king = 0.58, sage = 0.32 } = {}) {
  const d = cast('dasharatha', X(king), { face: -1 }), r = cast('rishyashringa', X(sage), { face: 1 });
  tagged('Royal cast: stand-ins awaiting approval on the cast sheet');
  return { d, r };
}
const s2R2 = {
  id: '2R2', title: 'The king who wanted a son', place: 'ayodhya-yagna', time: 18.8, kind: 'restored', enter: 'fade',
  async run() {
    const { d, r } = yagna();
    d.feel('autsukya', 0.8);
    nudge(0.1, 8); // a slow push over the whole shot
    await wait(1);
    await line('2R2.1', d);
    r.feel('hasya', 0.4); // a small smile
    await line('2R2.2', r);
    d.feel('vrida', 0.7);
    await A_(d.walkTo(d.x + 40, { speed: 60 })); // steps back, embarrassed
    await A_(d.walkTo(d.x - 30, { speed: 40 })); // then leans in again
  },
};
const s2R3 = {
  id: '2R3', title: 'From the fire', place: 'ayodhya-yagna', time: 19, kind: 'restored', keep: true,
  async run() {
    camReset();
    const d = cast('dasharatha', X(0.3), { face: 1 }); d.pose('clasp', { duration: 0.01 }); // hands folded before the fire
    const f = cast('fireborn', X(0.5), { face: -1, scale: 1.15 });
    f.root.style.opacity = 0; f.root.style.filter = 'drop-shadow(0 0 18px #ffd27a)';
    gsap.to(G.screen.cam, { scale: 1.2, duration: 10.5, ease: 'none', onComplete: () => gsap.set(G.screen.cam, { clearProps: 'scale' }) }); // a slow 1.2x push
    await wait(2); // the fire rises above the priests
    await tween(f.root.style, { opacity: 1, duration: 3 }).catch(() => {}); // a radiant figure forms in the flames
    const vessel = svgEl('g', { transform: `translate(${f.x - 30},${f.y - 120})` }, G.over);
    svgEl('path', { d: 'M-16,0 q-4,-22 16,-26 q20,4 16,26 z M-10,-26 h20', fill: '#f2c14e', ...INK, 'stroke-width': 2 }, vessel);
    onClear(() => vessel.remove());
    await wait(1);
    f.pose('give', { duration: 0.6 }); d.pose('kneel', { duration: 0.6 });
    await tween(vessel, { attr: { transform: `translate(${d.x + 34},${d.y - 90})` }, duration: 1.4, ease: 'sine.inOut' });
    d.feel('karuna', 0.6); // the king's hands shake
    gsap.to(vessel, { x: 1.5, duration: 0.08, yoyo: true, repeat: 15 });
    await wait(1.6);
    await wait(1.5); // hold: the player's finger has nothing to do
  },
};
const s2R4 = {
  id: '2R4', title: 'The queens', place: 'ayodhya-yagna', time: 9, kind: 'restored', enter: 'fade',
  async run() {
    const d = cast('dasharatha', X(0.5), { face: 1 });
    const qs = ['kausalya', 'kaikeyi', 'sumitra'].map((id, i) => { const q = cast(id, X([0.3, 0.66, 0.78][i]), { face: i ? -1 : 1 }); q.pose('kneel', { duration: 0.01 }); return q; });
    tagged('Royal cast: stand-ins awaiting approval on the cast sheet');
    await wait(2);
    d.pose('give', { duration: 0.5 }); // he shares the payasam
    nudge(0.06, 8);
    await tell('2R4.1');
    qs[2].react('hasya', 0.6); // two shares
    await wait(0.6);
  },
};
/** Four cradles in a row across the lower half; drawn bundles in them. */
function cradles() {
  const xs = [0.22, 0.38, 0.54, 0.7].map(X), out = [];
  for (const x of xs) {
    const g = svgEl('g', { transform: `translate(${x},${gy(x)})` }, G.under);
    svgEl('path', { d: 'M-50,-60 q50,52 100,0 z', fill: '#a8783a', ...INK }, g);
    svgEl('path', { d: 'M-44,-4 l-10,4 M44,-4 l10,4', ...INK }, g);
    const baby = svgEl('g', {}, g);
    svgEl('ellipse', { cx: 0, cy: -58, rx: 26, ry: 10, fill: '#f2e6c8', ...INK, 'stroke-width': 2 }, baby);
    svgEl('circle', { cx: -18, cy: -64, r: 8, fill: x === xs[0] ? '#5a7aa8' : '#c98d62', ...INK, 'stroke-width': 2 }, baby);
    out.push({ x, g, baby });
  }
  onClear(() => out.forEach((c) => c.g.remove()));
  tagged('Cradles and babies: drawn placeholders');
  return out;
}
const s2R5 = {
  id: '2R5', title: 'Four cradles', place: 'ayodhya-nursery', time: 15, weather: 'rain', kind: 'restored', enter: 'fade',
  async run() {
    await wait(1.5);
    G.world.setWeather('clear', { over: 1.5 }); // a season passes: rain, then sun on the palace
    await wait(1.5);
    cradles();
    await wait(3);
    // insert: a baby's hand closes around an adult finger
    const ins = div('restored-insert', G.screen.game, '<svg viewBox="0 0 100 56"><path class="fi" d="M100,24 h-46 q-8,0 -8,6 q0,6 8,6 h46z"/><path class="ha" d="M38,40 q-6,-14 8,-16 q6,4 6,10 q-2,8 -14,6z"/></svg>');
    onClear(() => ins.remove());
    gsap.from(ins.querySelector('.ha'), { rotation: -20, transformOrigin: '40% 80%', duration: 1.2, ease: 'sine.out' });
    await wait(5); // hold. Nothing cute yet
    ins.remove();
  },
};
const s2R6 = {
  id: '2R6', title: 'The flower', place: 'ayodhya-nursery', time: 15, kind: 'restored', keep: true,
  async run() {
    const cs = cradles();
    const n = cast('narada', cs[0].x - 70, { face: 1 });
    carryVeena(n);
    n.pose('kneel', { duration: 0.6 });
    await wait(1);
    // baby Rama grabs a flower from his topknot
    const fl = svgEl('circle', { cx: n.x + 6, cy: (n.headPos ? n.headPos.y : n.y - 180) - 30, r: 6, fill: '#f2a03a', ...INK, 'stroke-width': 1.5 }, G.over);
    onClear(() => fl.remove());
    await tween(fl, { attr: { cx: cs[0].x - 16, cy: gy(cs[0].x) - 72 }, duration: 0.6, ease: 'back.in' });
    n.react('vismaya', 0.8);
    await wait(1);
    n.feel('vitarka', 0.5); // he tries to take it back; the baby holds on
    await line('2R6.1', n);
    await line('2R6.2', n, { emotion: 'hasya' });
    // baby Lakshmana is crying; Narada carries him over and lays him beside Rama
    const cry = svgEl('text', { x: cs[1].x + 10, y: gy(cs[1].x) - 96, class: 'fx-shh' }, G.over); cry.textContent = 'waa';
    onClear(() => cry.remove());
    gsap.to(cry, { y: '-=8', duration: 0.3, yoyo: true, repeat: 5 });
    n.pose('stand', { duration: 0.4 });
    await A_(n.walkTo(cs[1].x - 60, { speed: 120 }));
    n.pose('carry', { duration: 0.4 });
    await tween(cs[1].baby, { attr: { transform: `translate(${cs[0].x - cs[1].x + 30},-4)` }, duration: 1.2, ease: 'sine.inOut' });
    cry.remove(); // the crying stops at once
    await wait(2);
    await shot(n, { size: 1.5, aim: 'head', at: [0.34, 0.38] }); // medium close-up, to us
    toPlayer(n);
    await line('2R6.3', n, { emotion: 'shanta' });
    await wait(0.6);
  },
};
const s2R7 = {
  id: '2R7', title: 'Back to the leaf', place: 'ayodhya-nursery', time: 15, kind: 'restored', keep: true,
  async run() {
    camReset();
    const close = await effect('cardFold', { title: 'The birth' }); // the nursery folds back into the leaf, then a card
    await wait(1.4);
    cue('chime'); // card added: the one sound allowed, it is the reward
    close && close();
    await wait(0.6);
  },
};

const s211 = {
  id: '2.11', title: 'Someone at the window', place: 'ayodhya-nursery', time: 23.5, kind: 'cinematic', enter: 'fade',
  async run() {
    cue('drone.off'); // no music
    cradles();
    const n = cast('narada', X(0.1), { face: 1 });
    n.pose('sit', { duration: 0.01 }); n.feel('sleepy', 1);
    const r = cast('ravana', X(0.78), { face: -1, scale: 0.9 });
    const hs = headsOn(r), v = carryVeena(r);
    for (const e of [r.root, hs.g, v && (v.g || v.el)]) if (e && e.style) e.style.filter = 'brightness(0) opacity(.85)'; // a silhouette at the window
    tagged('Ravana: procedural stand-in, silhouetted');
    gsap.to(G.screen.cam, { x: -12, duration: 7, ease: 'sine.inOut' }); // a slow 3% lateral drift so the layers part
    await wait(2);
    const flame = div('lamp-lean', G.screen.game); onClear(() => flame.remove());
    gsap.to(flame, { skewX: 18, duration: 2, ease: 'sine.inOut' }); // the lamp flame leans toward the window
    await wait(5);
    gsap.set(G.screen.cam, { clearProps: 'x' });
  },
};
const s212 = {
  id: '2.12', title: '"He is going after the boy."', place: 'ayodhya-nursery', time: 23.5, kind: 'aside', keep: true,
  async run() {
    const n = G.world.figs.narada || cast('narada', X(0.1), { face: 1 });
    if (G.world.figs.ravana) G.world.remove('ravana'); // gone
    const rip = div('purple-tear at-window', G.screen.game); onClear(() => rip.remove());
    gsap.fromTo(rip, { scaleY: 1 }, { scaleY: 0, duration: 0.8, ease: 'power2.in' }); // a purple tear closing where he stood
    n.feel('vismaya', 0.9); // his eyes open
    await shot(n, { size: 1.6, aim: 'head', at: [0.66, 0.36] });
    await wait(0.5);
    toPlayer(n);
    await line('2.12.1', n, { emotion: 'chinta' });
    await wait(0.6);
    await line('2.12.2', n, { emotion: 'veera' });
    G.blackout.classList.add('on'); // cut to black on the last word
    onClear(() => G.blackout.classList.remove('on'));
    await wait(0.4);
  },
};
const CARDS = ['Mithila', 'The exile', 'Panchavati', 'Lanka', 'The bridge'];
const s213 = {
  id: '2.13', title: 'The deck (the paywall)', bars: false,
  async run() {
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove()); // out of black: the deck on a dark cloth (opaque, so the fade under it never shows)
    G.blackout.classList.remove('on');
    const d = div('deck-fan ui', G.screen.game, CARDS.slice(0, 2).map((c) => `<i class="down" title="${c}"></i>`).join('') + '<i class="glow"><b>The Boyhood</b></i>' + CARDS.slice(2).map((c) => `<i class="down" title="${c}"></i>`).join(''));
    onClear(() => d.remove());
    gsap.from(d.children, { rotation: 0, x: 0, opacity: 0, duration: 1, stagger: 0.08, ease: 'power2.out' }); // the hands fan the deck
    tagged('Deck and cards: drawn placeholders');
    await wait(2);
    const t = div('deck-text', G.screen.game); onClear(() => t.remove());
    await line('2.13.1', null, { kind: 'card', at: [0.2, 0.78, 0.6], auto: true, hold: TEST ? 0.3 : 3 });
    t.innerHTML = '<span>Tap the glowing card to unlock</span><span>Tap anywhere else to keep exploring Ayodhya</span>';
    let unlock = false;
    const g = d.querySelector('.glow');
    g.onpointerdown = (e) => { e.stopPropagation(); unlock = true; };
    await tapOrWait(TEST ? 0.4 : 1e6, 0.6);
    if (owned('full')) return; // already unlocked (or a preview with everything open): on to The Boyhood
    if (unlock && await offer('full')) return;
    // declined, or a tap elsewhere: keep exploring Ayodhya; leaving it brings the deck back
    d.remove(); t.remove(); bg.remove();
    await explore({ city: ATLAS.ayodhya, cityId: 'ayodhya', age: 'treta', at: 'market' });
    G.director.jump(G.director.i);
  },
};

export default [s2R1, s2R2, s2R3, s2R4, s2R5, s2R6, s2R7, s211, s212, s213];
