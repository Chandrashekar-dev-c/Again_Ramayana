// Chapter 2B, the boyhood: B1 to B3 the court (Vishvamitra asks for Rama), B4 the road along the Sarayu (hub H2B, in
// its weather WE2B, on its ground GR2B), B5 the mantras, B6 the mimic's pitch (the found-footage skin lands), B7
// Narada reads it, B8 the horror forest (rooms R2B1 to R2B4, then the cardboard monster chase), B9 the genre falls
// away. Then the Ramayana restored (BR1 to BR7) and B10, the next card. Ravana is a procedural stand-in throughout.
// B10 plays last, after the restored episode, the way 2A's card closes it (the board lists it before BR).
import { G, gsap, wait, A_, div, svgEl, onClear } from '../../engine/game.js';
import { cast, carryVeena, clearScene, toPlayer } from '../../engine/scene.js';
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
import { owl, cardboardMonster, INK } from '../rooms/forest-props.js';
import R2B1 from '../rooms/R2B1.js';
import R2B2 from '../rooms/R2B2.js';
import R2B3 from '../rooms/R2B3.js';
import R2B4 from '../rooms/R2B4.js';
import { CHASE1, CHASE2 } from '../rooms/R2B8.js';

const X = (f) => G.world.X(f), gy = (x) => G.world.groundAt(x);
const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const tagged = (text) => { const t = placeholderTag(G.screen.hud, text, 0.02, 0.86); onClear(() => t.remove()); };
// the mimic and the self-narrator among the nine heads (positions on the head sheet)
const MIMIC = 4, HUNGRY = 6, SELF = 7;

/** The court, years later: the king on the throne, Vasishtha beside him, the four princes in a row. */
function court() {
  const d = cast('dasharatha', X(0.3), { face: 1 });
  d.pose('sit', { duration: 0.01 });
  const v = cast('vasishtha', X(0.2), { face: 1 });
  const ps = ['rama', 'lakshmana', 'bharata', 'shatrughna'].map((id, i) => cast(id, X(0.4 + i * 0.06), { face: 1, scale: 0.9 }));
  tagged('Court cast: stand-ins (Rama, Lakshmana and Vishwamitra are Bhava\'s own)');
  return { d, v, ps };
}
/** The whole court as B1 leaves it: every shot in the court sets it up again (a new shot starts from a clean stage). */
function courtScene(ctx) {
  const c = court();
  const vm = cast('vishwamitra', X(0.88), { face: -1 });
  [c.d, c.v, ...c.ps].forEach((f) => f.lookAt(vm.x, vm.headPos.y));
  const n = cast('narada', X(0.7), { face: 1 }); carryVeena(n); // behind the lamp, apart from the princes
  return Object.assign(ctx.state, { court: c, vm, n });
}
const sB1 = {
  id: 'B1', title: 'The court, years later', place: 'kosala-court', time: 11, kind: 'cinematic', enter: 'fade',
  async run(ctx) {
    const { court: c, vm, n } = courtScene(ctx);
    vm.root.style.opacity = 0; n.root.style.opacity = 0;
    await effect('cardFold', { unfold: true }); // the glowing card unfolds to full size
    await wait(2);
    cue('crack');
    await tween(vm.root.style, { opacity: 1, duration: 0.8 }).catch(() => {}); // the doors open; he stands in them
    [c.d, c.v, ...c.ps].forEach((f) => f.lookAt(vm.x, vm.headPos.y)); // the court goes quiet
    gsap.to(n.root.style, { opacity: 1, duration: 0.5 }); // he slips in behind a pillar
    await wait(1);
  },
};
const sB2 = {
  id: 'B2', title: '"Then he will turn sixteen in the forest."', place: 'kosala-court', time: 11, kind: 'dialogue', keep: true,
  async setup(ctx) { courtScene(ctx); },
  async run(ctx) {
    const { court: c, vm, n } = ctx.state;
    await shot(vm, { size: 0.75, aim: 'body', at: [0.66, 0.52] }); // over the king's shoulder, on the sage
    vm.feel('dhriti', 0.7);
    await line('B2.1', vm);
    await shot(c.d, { size: 0.75, aim: 'body', at: [0.36, 0.52] }); // and back, on the king
    c.d.feel('bhaya', 0.6);
    await line('B2.2', c.d, { speed: 1.3 }); // too fast
    await shot(vm, { size: 0.75, aim: 'body', at: [0.66, 0.52] });
    vm.feel('raudra', 0.4);
    const flick = div('lamp-lean', G.screen.game); onClear(() => flick.remove());
    gsap.to(flick, { opacity: 0.2, duration: 0.12, yoyo: true, repeat: 7 }); // the lamps flicker
    await line('B2.3', vm);
    await wait(0.6);
    await shot(n, { size: 1.5, aim: 'head', at: [0.36, 0.38] }); // cut to Narada behind the pillar
    toPlayer(n);
    await line('B2.4', n, { emotion: 'vitarka' });
    await line('B2.5', n, { emotion: 'chinta' });
  },
};
const sB3 = {
  id: 'B3', title: 'The boys step forward', place: 'kosala-court', time: 11, kind: 'cinematic', keep: true,
  async setup(ctx) { courtScene(ctx); },
  async run(ctx) {
    const { court: c } = ctx.state;
    camReset();
    c.d.lookAt(c.v.x, c.v.headPos.y); await wait(1); c.v.react('dhriti', 0.6); await wait(1); // Vasishtha nods once
    for (const p of c.ps.slice(0, 2)) gsap.to(p, { x: p.x + 70, duration: 1.4, ease: 'sine.inOut' }); // together, unasked
    await wait(3);
    c.d.feel('karuna', 0.8);
    await shot(c.d, { size: 1.6, aim: 'body', at: [0.5, 0.6] }); // hold on the king's hands
    await wait(2);
  },
};
/* uses B4.1 B4.2 B4.3 */ // B4's lines are the hub's own (H2Bb, H2Bc), said there
const sB4 = {
  id: 'B4', title: 'The road along the Sarayu (hub H2B)', place: 'sarayu-road', time: 9.5, weather: 'fog', kind: 'gameplay', enter: 'wipe',
  async run() {
    camReset();
    const stopAir = loop('wind'); onClear(stopAir); // the river and wet leaves
    // the sage and the boys walk on ahead, slowly, the whole way
    const party = [['vishwamitra', 0.22], ['rama', 0.18], ['lakshmana', 0.15]].map(([id, f]) => { const p = cast(id, X(f), { face: 1, scale: id === 'vishwamitra' ? 1 : 0.88 }); p.motion.walk = 1; gsap.to(p, { x: X(0.8), duration: 300, ease: 'none' }); return p; });
    void party;
    const ox = X(0.7); owl(ox, gy(ox) - 260);
    tagged('Road cast: stand-ins; owl drawn');
    await hub({
      people: [
        { key: 'girl', who: 'villagegirl', x: 0.32, lines: ['H2Bc.1'] },
        { key: 'cow', who: 'cowherd', x: 0.54, lines: ['H2Bd.1', 'H2Bd.2'] },
        { key: 'boat', who: 'boatman', x: 0.86, lines: ['H2Bb.1', 'H2Bb.2', 'H2Bb.3'] },
      ],
      notice: { x: 0.7, line: 'H2Be.1', moment: 'sound' },
    });
  },
};
const sB5 = {
  id: 'B5', title: 'The mantras', place: 'sarayu-road', time: 18.4, kind: 'cinematic', enter: 'fade',
  async run() {
    camReset();
    const vm = cast('vishwamitra', X(0.62), { face: -1 });
    const boys = ['rama', 'lakshmana'].map((id, i) => { const b = cast(id, X(0.52 - i * 0.06), { face: 1, scale: 0.88 }); b.pose('sit', { duration: 0.01 }); return b; });
    vm.pose('sit', { duration: 0.01 }); vm.feel('shanta', 0.7);
    nudge(0.05, 6);
    await wait(2); // evening by the river; two mantras
    boys.forEach((b) => b.feel('shanta', 0.9)); // their faces settle: no hunger, no tiredness
    await wait(3);
    clearScene(); camReset();
    const { r, heads } = tower(); // cut to the far bank: Ravana among the trees
    r.root.style.filter = 'brightness(.7)';
    await shot(r, { size: 1.2, aim: 'head', at: [0.62, 0.4] });
    heads.get(HUNGRY).react('bhaya'); await line('B5.1', null, { at: WH(1) });
    await wait(0.5);
  },
};
const sB6 = {
  id: 'B6', title: "The mimic's pitch", place: 'horror-forest', time: 21, kind: 'dialogue', enter: 'torn',
  async run() {
    const { r, heads } = tower();
    await shot(r, { size: 1.3, aim: 'head', at: [0.62, 0.4] });
    await wait(0.6); heads.get(MIMIC).react('hasya'); // the mimic clears its throat
    await line('B6.1', null, { at: WH(0) });
    r.feel('garva', 0.8); await wait(0.6); // the main face nods
    await line('B6.2', r);
    cue('mahati.pluck'); cue('crack'); // a hard edge
    camReset(); r.root.style.opacity = 0; heads.all && heads.all('shanta', 0);
    G.worldEl.classList.add('found-footage'); onClear(() => {}); // the forest drains to green-grey
    setSkin('footage'); // film grain and a REC dot in the corner: decoration only
    await wait(1.5);
  },
};
const sB7 = {
  id: 'B7', title: '"He has never met Vishvamitra."', place: 'horror-forest', time: 21, kind: 'aside', keep: true,
  async run() {
    if (!skin()) { setSkin('footage'); G.worldEl.classList.add('found-footage'); }
    const n = cast('narada', X(0.4), { face: 1 }); carryVeena(n);
    n.lookAt(G.W * 0.9, G.H * 0.1); // at the grain, the dot
    await shot(n, { size: 1.5, aim: 'head', at: [0.66, 0.38] });
    await wait(0.4);
    toPlayer(n); await wait(0.6);
    await line('B7.1', n, { emotion: 'nirveda' });
    await line('B7.2', n, { emotion: 'hasya' });
    await wait(0.6);
  },
};
/** The genre stays on through the rooms. */
const horror = (def, title) => ({ ...roomShot(def, title), async setup() { if (!skin()) setSkin('footage'); G.worldEl.classList.add('found-footage'); } });
const sR1 = horror(R2B1, 'Room: the owl and the stone');
const sR2 = horror(R2B2, 'Room: voices in the dark');
const sR3 = horror(R2B3, 'Room: big mouth');
const sR4 = horror(R2B4, 'Room: what falls makes noise');
const sB8 = {
  id: 'B8', title: 'Set piece: the cardboard monster chase', place: 'horror-forest', time: 22.8, kind: 'gameplay', enter: 'fade',
  async setup() { if (!skin()) setSkin('footage'); G.worldEl.classList.add('found-footage'); },
  async run() {
    const close = effect('strings'); // Mahati's strings glow across the forest path
    await wait(1); close();
    await playRoom(CHASE1);
    clearScene(); G.worldEl.classList.add('found-footage');
    await playRoom(CHASE2);
    nudge(0.05, 2); cue('chime'); // each stretch ends with the boys walking on, unbothered
  },
};
const sB9 = {
  id: 'B9', title: '"That one is not ours."', place: 'horror-forest', time: 23, kind: 'cinematic', enter: 'whip-pan',
  async run() {
    G.worldEl.classList.add('found-footage'); if (!skin()) setSkin('footage');
    const mn = cast('minion', X(0.5), { face: 1 });
    const M = cardboardMonster(), m = { tip: 0 };
    const place = () => M.el.setAttribute('transform', `translate(${mn.x + 30},${mn.y - 60}) rotate(${m.tip})`);
    place();
    tagged('Cardboard monster: drawn placeholder; minion is a stand-in');
    await shot(mn, { size: 0.9, aim: 'body', at: [0.45, 0.52] });
    gsap.to(m, { tip: 6, duration: 0.25, yoyo: true, repeat: 5, onUpdate: place }); // it wobbles in the path
    await wait(1.5);
    await tween(m, { tip: 80, duration: 0.6, ease: 'power2.in', onUpdate: place }); // it tips over
    await wait(0.9);
    cue('crack'); cue('thud'); // a real roar from beyond the trees
    mn.react('bhaya', 1); gsap.to(M.el, { opacity: 0, duration: 0.2 }); // he drops the stick
    await wait(2);
    await line('B9.1', null, { at: WH(1) }); // the mimic
    const sk = skin(); // the grain, the dot and the stings fade; music only
    if (sk) await tween(sk.el, { opacity: 0, duration: 1 });
    setSkin(null); G.worldEl.classList.remove('found-footage');
    cue('drone.on');
  },
};

/* ---------- the Ramayana, restored (BR1 to BR7): no skin, no effects; the telling strip carries it ---------- */
const grey = (on, over = 0) => gsap.to(G.worldEl, { filter: on ? 'grayscale(1) brightness(.92)' : 'grayscale(0) brightness(1)', duration: over });
const sBR1 = {
  id: 'BR1', title: 'The leaf: a dead forest', place: 'tataka-forest', time: 15, kind: 'restored', enter: 'palm',
  async run() {
    setSkin(null); grey(true);
    tagged('Palm leaf: drawn placeholder');
    const l = leaf(), ink = l.querySelector('.ink');
    gsap.set(ink, { strokeDasharray: 60, strokeDashoffset: 60 });
    await wait(1.5); // the stylus on the leaf
    await tween(ink, { strokeDashoffset: 0, duration: 1.5 });
    await tween(l, { opacity: 0, duration: 0.8 }); // ink becomes a dead forest: grey trunks, no birds
    await tell('BR1.1');
  },
};
const sBR2 = {
  id: 'BR2', title: "Rama's question", place: 'tataka-forest', time: 15, kind: 'restored', keep: true,
  async run() {
    grey(true);
    const rama = cast('rama', X(0.46), { face: 1 }), vm = cast('vishwamitra', X(0.34), { face: 1 });
    await shot([vm, rama], { size: 0.8, aim: 'body', at: [0.5, 0.52] });
    await wait(1);
    rama.feel('chinta', 0.6); await line('BR2.1', rama);
    vm.feel('dhriti', 0.7); await line('BR2.2', vm);
    await wait(1.5); rama.react('dhriti', 0.6); // Rama nods
  },
};
const sBR3 = {
  id: 'BR3', title: 'Tataka', place: 'tataka-forest', time: 15.5, kind: 'restored', keep: true,
  async run() {
    camReset(); grey(true); // extreme wide, no cuts
    const rama = cast('rama', X(0.3), { face: 1 });
    const n = cast('narada', X(0.12), { face: 1 }); carryVeena(n);
    const dust = div('br-dust', G.screen.game); onClear(() => dust.remove());
    gsap.fromTo(dust, { opacity: 0 }, { opacity: 0.8, duration: 2 }); // dust rises between the trees
    await wait(2);
    const t = cast('tataka', X(1.05), { face: -1 });
    cue('thud'); gsap.to(t, { x: X(0.74), duration: 1.4, ease: 'power2.out' }); // she bursts out, stones flying
    for (let i = 0; i < 5; i++) { const s = svgEl('circle', { cx: X(0.8), cy: gy(X(0.8)) - 40, r: 5 + (i % 3) * 2, fill: '#8a8a80', ...INK, 'stroke-width': 1.5 }, G.over); onClear(() => s.remove()); gsap.to(s, { attr: { cx: X(0.6 - i * 0.04), cy: gy(X(0.6)) - 10 }, duration: 1 + i * 0.1, ease: 'power1.in' }); }
    await wait(3);
    rama.pose('point', { duration: 0.5 }); await wait(1.5); // he draws; the camera stays wide
    const arrow = svgEl('path', { d: 'M0,0 h40 M32,-5 l8,5 l-8,5', fill: 'none', ...INK, 'stroke-width': 2.5 }, G.over); onClear(() => arrow.remove());
    cue('whoosh');
    await tween(arrow, { attr: { transform: `translate(${t.x - 40},${rama.y - 150})` }, startAt: { attr: { transform: `translate(${rama.x + 30},${rama.y - 150})` } }, duration: 0.35, ease: 'none' });
    arrow.remove();
    await tween(t.root.style, { opacity: 0, duration: 1.2 }).catch(() => {});
    gsap.to(dust, { opacity: 0, duration: 2 }); // silence; dust settling
    n.react('bhaya', 0.4); // a tap does nothing here but make him flinch
    await wait(2);
  },
};
const sBR4 = {
  id: 'BR4', title: 'The birds come back', place: 'tataka-forest', time: 7, kind: 'restored', enter: 'fade',
  async run() {
    grey(true); grey(false, 3); // morning: the forest has colour again
    await wait(3);
    for (let i = 0; i < 5; i++) { // birds land one by one on the branches
      const b = svgEl('path', { d: 'M-8,0 q8,-8 16,0 q-8,-3 -16,0z', fill: '#3a2a1a' }, G.over); onClear(() => b.remove());
      gsap.fromTo(b, { attr: { transform: `translate(${G.W + 40},${80 + i * 20})` } }, { attr: { transform: `translate(${X([0.1, 0.28, 0.33, 0.72, 0.9][i])},${gy(X(0.3)) - [330, 300, 290, 350, 320][i]})` }, duration: 1.2, delay: i * 0.5, ease: 'sine.out' });
    }
    await wait(3);
    await tell('BR4.1');
  },
};
const sBR5 = {
  id: 'BR5', title: 'The weapons', place: 'tataka-forest', time: 9, kind: 'restored', keep: true,
  async run() {
    G.worldEl.style.filter = '';
    const rama = cast('rama', X(0.5), { face: -1 }), vm = cast('vishwamitra', X(0.38), { face: 1 });
    rama.pose('kneel', { duration: 0.01 }); vm.pose('kneel', { duration: 0.01 });
    await shot([vm, rama], { size: 0.9, aim: 'body', at: [0.5, 0.56] });
    await wait(2);
    const lights = [];
    for (let i = 0; i < 7; i++) { // the divine weapons appear as lights around him, one by one
      const a = (i / 7) * Math.PI * 2, l = svgEl('circle', { cx: rama.x + Math.cos(a) * 90, cy: rama.y - 120 + Math.sin(a) * 70, r: 7, class: 'br-light' }, G.over);
      onClear(() => l.remove()); lights.push(l);
      gsap.from(l, { opacity: 0, scale: 0, transformOrigin: 'center', duration: 0.4 }); await wait(0.5);
    }
    await tell('BR5.1');
    await tween(lights, { attr: { cx: rama.x - 14, cy: rama.y - 140 }, opacity: 0, duration: 1.2, stagger: 0.05 }); // into his quiver
  },
};
const sBR6 = {
  id: 'BR6', title: 'Ahalya', place: 'ahalya-hermitage', time: 10, kind: 'restored', enter: 'fade',
  async run() {
    camReset(); // wide, no cuts
    const a = cast('ahalya', X(0.6), { face: -1 });
    a.pose('kneel', { duration: 0.01 }); a.root.style.filter = 'grayscale(1) brightness(1.1) contrast(.7)'; // still, like stone
    tagged('Ahalya: stand-in on the new bases');
    const rama = cast('rama', X(0.2), { face: 1 });
    rama.motion.walk = 1;
    await wait(2);
    await tween(rama, { x: X(0.5), duration: 3, ease: 'sine.inOut' }); // his foot touches the dust near her
    rama.motion.walk = 0;
    await tween(a.root.style, { filter: 'grayscale(0) brightness(1) contrast(1)', duration: 2 }).catch(() => { a.root.style.filter = ''; }); // colour runs back
    a.pose('stand', { duration: 1 }); await wait(1); // Ahalya rises
    a.pose('kneel', { duration: 0.8 }); a.feel('karuna', 0.6); // she bows
    await wait(3);
  },
};
const sBR7 = {
  id: 'BR7', title: 'The road north', place: 'north-road', time: 10, kind: 'restored', enter: 'fade',
  async run() {
    const walkers = [['vishwamitra', 0.34], ['rama', 0.28], ['lakshmana', 0.22], ['narada', 0.1]].map(([id, f]) => { const p = cast(id, X(f), { face: 1, scale: id === 'rama' || id === 'lakshmana' ? 0.88 : 1 }); p.motion.walk = 1; gsap.to(p, { x: p.x + 260, duration: 11, ease: 'none' }); return p; });
    carryVeena(walkers[3]);
    await shot(walkers.slice(0, 3), { size: 0.7, aim: 'body', at: [0.5, 0.52], track: true });
    await wait(1);
    await line('BR7.1', walkers[0]);
    await line('BR7.2', walkers[2]);
    walkers[2].react('vitarka', 0.7); await wait(2.5); // he checks his own stomach, puzzled
    const close = await effect('cardFold', { title: 'The boyhood' }); // fold to the leaf, the leaf to a card
    await wait(1.2); cue('chime');
    close && close();
  },
};
const sB10 = {
  id: 'B10', title: 'The next card: Mithila', place: 'tataka-forest', kind: 'cinematic', bars: false,
  async run() {
    const bg = div('deck-bg', G.screen.game); onClear(() => bg.remove());
    const card = div('next-card ui', G.screen.game, '<b>Mithila</b><i class="heads"></i>'); onClear(() => card.remove());
    tagged('The deck and the card: drawn placeholders');
    gsap.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.8 });
    cue('chime');
    await wait(1); // the next card glows
    gsap.to(card.querySelector('.heads'), { opacity: 1, y: -6, duration: 1.4 }); // Ravana's heads in the card, one leaning forward
    await wait(2.5);
    await line('B10.1', null, { at: [0.06, 0.12, 0.4] }); // the self-narrator
    await wait(0.5);
  },
};
void SELF;

export default [sB1, sB2, sB3, sB4, sB5, sB6, sB7, sR1, sR2, sR3, sR4, sB8, sB9, sBR1, sBR2, sBR3, sBR4, sBR5, sBR6, sBR7, sB10];
