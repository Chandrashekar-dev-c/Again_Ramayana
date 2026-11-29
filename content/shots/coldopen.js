// The cold open, shots 1A to 7B, from the storyboard (section "Cold open" and "Cold open: the first lift").
// Lines come from content/lines/en.json by frame id. Timings follow each frame's beats.
import * as Bhava from 'bhava-js';
import { G, gsap, wait, A_, tween, svgEl, svgHTML, onClear, tapOrWait, each } from '../../engine/game.js';
import { setPlace, cast, free, carryVeena, toPlayer, fromPlayer, cinema, prebake, toPct } from '../../engine/scene.js';
import { shot, nudge, camReset } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { cue, loop, synth as S } from '../../engine/audio.js';
import { freezeWorld, thawWorld, TEST } from '../../engine/clocks.js';
import { Moments, Thing } from '../../engine/moments.js';
import { Ground } from '../../engine/ground.js';
import { on as onInput } from '../../engine/input.js';
import { veenaSVG } from '../../cast/cast.js';
import { vignette, whip, frameEl, naradaPops, pluckBeat, setupTamasa, PICS, holdString, cardHTML, div, prompt } from '../stage.js';
import { placeholderTag } from '../../engine/boot.js';

/** Walk on the spot while growing and coming down the screen: walking toward the camera. */
async function walkToCamera(f, { scale, y, dur = 2.2 }) {
  f.turnTo(0);
  f.motion.walk = 1;
  const off = f.stage.on('tick', ({ dt }) => { f.motion.step += (dt || 0.016) * 1.8; });
  await tween(f, { scale, y, duration: dur, ease: 'sine.inOut' });
  off();
  gsap.to(f.motion, { walk: 0, duration: 0.2 });
}

/* ---------- 1A to 1D: Mahati in the void, Narada leaps out, the wall-break ---------- */
async function mahatiVoid(ctx) {
  const st = ctx.state;
  if (st.void) return st.void;
  const { W } = G;
  const big = svgEl('g', { class: 'big-veena' }, G.under);
  const len = W * 0.86, k = len / 1000, by = G.H * 0.66;
  const body = svgHTML(veenaSVG(len, { id: 'big', glow: 1 }), big);
  body.setAttribute('transform', `translate(${W * 0.07},${by}) rotate(-4)`);
  st.void = { big, body, k, by };
  onClear(() => { st.void = null; st.n = null; });
  return st.void;
}
const shot1A = {
  id: '1A', title: 'The void around Mahati', place: 'mahati-void', time: 19.6, enter: 'fade',
  async run(ctx) {
    const V = await mahatiVoid(ctx);
    cue('mahati.hum');
    shot({ x: G.W / 2, y: G.H * 0.55 }, { zoom: 1 });
    shot({ x: G.W / 2, y: G.H * 0.58 }, { zoom: 1.15, over: 8, ease: 'none' });
    gsap.fromTo(V.big, { opacity: 0 }, { opacity: 1, duration: 3, delay: 2 });
    await wait(5);
    cue('mahati.strum');
    gsap.fromTo(V.body.querySelectorAll('.big-str'), { opacity: 1, strokeWidth: 9 }, { opacity: 0.85, strokeWidth: 4 * V.k, duration: 1.2, stagger: 0.05 });
    await wait(3);
  },
};
const shot1B = {
  id: '1B', title: 'Narada leaps out of the strings', place: 'mahati-void', keep: true,
  async run(ctx) {
    const V = await mahatiVoid(ctx);
    const { W, GY } = G;
    const sx = W * 0.07 + 560 * V.k, sy = V.by, lx = W * 0.66;
    gsap.fromTo(V.body.querySelectorAll('.big-str'), { opacity: 1 }, { opacity: 0.85, duration: 0.5 }); // strings flare
    await wait(0.5);
    const n = (ctx.state.n = free('narada', sx, sy, { scale: 0.2 }));
    n.feel('hasya', 0.6);
    n.pose('leap', { duration: 0.2 });
    shot({ x: sx, y: sy - 40 }, { zoom: 1.5, at: [0.45, 0.78] });
    cue('whoosh');
    shot({ x: lx, y: GY - 200 }, { zoom: 1.5, at: [0.64, 0.5], over: 0.9, ease: 'sine.out' });
    const arc = { k: 0 };
    await tween(arc, { k: 1, duration: 1.5, ease: 'none', onUpdate() { const q = arc.k; n.x = sx + (lx - sx) * q; n.y = sy + (GY - sy) * q - Math.sin(q * Math.PI) * 260; n.scale = G.SC * (0.2 + 0.7 * q); } });
    n.pose('stand', { duration: 0.2 });
    n.dust && n.dust({ count: 10, power: 1.2 });
    cue('step');
    await wait(1);
    toPlayer(n); // lands, snaps his eyes to us
    await wait(0.5);
  },
};
const shot1C = {
  id: '1C', title: 'Wall-break: "Thumb, creator, reels"', place: 'mahati-void', keep: true,
  async setup(ctx) {
    await mahatiVoid(ctx);
    if (!ctx.state.n) { const n = (ctx.state.n = free('narada', G.W * 0.66, G.GY, { scale: 0.9 })); toPlayer(n); }
  },
  async run(ctx) {
    const n = ctx.state.n;
    await line('1C.1', n, { emotion: 'hasya' });
    await line('1C.2', n, { emotion: 'shanka' });
    // medium close-up, chest up, head on the upper third; a tiny push on each joke
    await shot(n, { size: 1.55, aim: 'head', at: [0.5, 0.3], over: 1.2 });
    await line('1C.3', n, { emotion: 'garva' });
    await line('1C.4', n, { emotion: 'hasya' });
    nudge(0.04);
    await line('1C.5', n, { emotion: 'harsha' });
    await line('1C.6', n, { emotion: 'garva' });
    nudge(0.04);
    await line('1C.7', n, { emotion: 'shanka' });
    await line('1C.8', n, { emotion: 'nirveda' });
    await line('1C.9', n, { emotion: 'garva' });
    nudge(0.04);
    // "Protector." The screen cracks from his pointing finger outward
    const said = line('1C.10', n, { emotion: 'hasya' });
    await wait(1.2);
    n.pose('point', { duration: 0.2 });
    cue('crack');
    const crack = div('', G.screen.game); crack.id = 'crack-screen'; crack.classList.add('on');
    onClear(() => crack.remove());
    nudge(0.06, 0.25);
    await said;
    n.pose('stand', { duration: 0.3 });
    n.react('hasya', 0.7); // he grins at the crack
    await wait(1.5);
    await line('1C.11', n, { emotion: 'vrida' });
    gsap.to(crack, { opacity: 0, duration: 1.2, onComplete: () => crack.remove() });
    await line('1C.12', n, { emotion: 'smriti' });
    await line('1C.13', n, { emotion: 'chinta' });
  },
};
const shot1D = {
  id: '1D', title: 'Mahati shrinks into his hand', place: 'mahati-void', keep: true, prebake: 'mahati-void',
  async setup(ctx) { await shot1C.setup(ctx); },
  async run(ctx) {
    const n = ctx.state.n, V = ctx.state.void;
    shot(n, { size: 0.55, aim: 'body', at: [0.33, 0.52], over: 1.2 });
    fromPlayer(n);
    n.turnTo(180); // he holds his hand out to the giant veena behind him
    await wait(1);
    n.pose('point', { duration: 0.3 });
    // the veena he will carry is already in his hand, unseen; the giant one flies down an arc and becomes it
    const cv = carryVeena(n);
    cv.g.style.visibility = 'hidden';
    await wait(0.35);
    const toLocal = (r) => { const m = V.big.parentNode.getScreenCTM().inverse(), q = new DOMPoint(r.x + r.width / 2, r.y + r.height / 2).matrixTransform(m); return { x: q.x, y: q.y, s: r.width * m.a }; };
    const a = toLocal(V.big.getBoundingClientRect()), b = toLocal(cv.g.getBoundingClientRect());
    const k = Math.max(0.04, b.s / a.s), dx = b.x - a.x, dy = b.y - a.y;
    const wrap = svgEl('g', {}, V.big.parentNode); wrap.appendChild(V.big); // a clean group to fly, in the parent's units
    cue('whoosh.down');
    await tween(wrap, { keyframes: [
      { x: dx * 0.5, y: dy * 0.5 - 60, scale: (1 + k) / 3, rotation: 20, duration: 0.8, ease: 'sine.out' }, // up and over
      { x: dx, y: dy, scale: k, rotation: 40, duration: 0.9, ease: 'power2.inOut' }, // down into the palm
    ], svgOrigin: `${a.x} ${a.y}` });
    cv.g.style.visibility = '';
    wrap.remove();
    n.react('harsha', 0.6); // the catch
    shot(n, { size: 0.5, aim: 'body', at: [0.4, 0.52], over: 1 });
    n.pose('stand', { duration: 0.4 });
    cue('mahati.pluck');
    await wait(0.3);
    toPlayer(n);
    n.shrug && n.shrug(); // shrug to us
    await line('1D.1', n, { emotion: 'veera' });
    S.phrase([0, 4, 7, 9, 12], { gap: 0.06, vol: 0.4 });
    await yugaDial(n); // wordless: he aims for Valmiki's age and the strings overshoot to ours. Then the smash cut.
  },
};
/** Mahati's four strings as a dial of the ages (the same dial explore mode uses): a bead slides from the first age to
 *  the second, Valmiki's, and settles there; one pluck too hard and it shoots past the third to the last, ours. */
const AGES = [
  'M0,6 C-8,-2 -8,-10 0,-14 C8,-10 8,-2 0,6Z M0,6 C-12,4 -16,-4 -14,-8 M0,6 C12,4 16,-4 14,-8', // a lotus
  'M-6,-14 C10,-8 10,8 -6,14 M-6,-14 L-6,14 M-12,0 L12,0 M8,-3 L12,0 L8,3', // a bow and arrow
  'M0,-13 A13,13 0 1,0 0.1,-13Z M0,-13 L0,13 M-13,0 L13,0 M-9,-9 L9,9 M9,-9 L-9,9', // a chariot wheel
  'M-13,-6 h26 v18 h-26z M-6,-6 L-10,-16 M6,-6 L10,-16 M-9,-1 h18 v9 h-18z', // a television
];
async function yugaDial(n) {
  const W = 600, xs = [60, 220, 380, 540];
  const d = div('yuga-dial', G.screen.game, `<svg viewBox="0 0 ${W} 120">
    ${[0, 1, 2, 3].map((i) => `<path class="str" d="M20,${36 + i * 16} H${W - 20}"/>`).join('')}
    ${xs.map((x, i) => `<g class="age" transform="translate(${x},4) scale(1.7)"><path d="${AGES[i]}"/></g>`).join('')}
    <circle class="bead" r="9" cx="${xs[0]}" cy="60"/></svg>`);
  onClear(() => d.remove());
  const bead = d.querySelector('.bead'), ages = d.querySelectorAll('.age'), strs = d.querySelectorAll('.str');
  const lit = (i) => ages.forEach((a, k) => a.classList.toggle('lit', k === i));
  lit(0);
  await tween(d, { opacity: 1, duration: 0.25 });
  cue('mahati.pluck');
  await tween(bead, { attr: { cx: xs[1] }, duration: 0.9, ease: 'power2.out', onUpdate: () => { if (+bead.getAttribute('cx') > xs[1] - 30) lit(1); } });
  await wait(0.35); // right there: Valmiki's age
  S.pluck(S.note(7, 1), { vol: 0.7 }); // one pluck too many
  gsap.fromTo(strs, { attr: { 'stroke-width': 5 } }, { attr: { 'stroke-width': 2 }, duration: 0.5, stagger: 0.04 });
  cue('whoosh');
  await tween(bead, { attr: { cx: xs[3] }, duration: 0.3, ease: 'power3.in', onUpdate: () => { const x = +bead.getAttribute('cx'); lit(x > xs[3] - 30 ? 3 : x > xs[2] - 30 ? 2 : -1); } });
  ages[3].classList.add('flick');
  n.react('vismaya', 0.9); // that was not the plan
  await wait(0.3);
  // the strings take him anyway: two tugs toward the TV side, then he is pulled up and in, to a point of light
  const x0 = n.x;
  await tween(n, { x: x0 + 18, duration: 0.12, ease: 'power2.out' }); await tween(n, { x: x0 + 4, duration: 0.15 });
  await tween(n, { x: x0 + 34, duration: 0.12, ease: 'power2.out' });
  cue('whoosh');
  gsap.to(d, { opacity: 0, duration: 0.25 });
  const s0 = n.scale, y0 = n.y;
  await tween(n, { scale: s0 * 0.06, y: y0 - 260 * s0, x: n.x + 120 * s0, duration: 0.45, ease: 'power3.in' });
  n.root && (n.root.style.opacity = 0);
  const p = toPct(n.x, n.y);
  const star = div('jump-star', G.screen.game); star.style.left = p.x + '%'; star.style.top = p.y + '%'; onClear(() => star.remove());
  S.pluck(S.note(12, 1), { vol: 0.5 });
  await tween(star, { scale: 2.4, opacity: 0, duration: 0.35, ease: 'power2.out' });
}


/* ---------- 2, 3, 4: three wrong landings ---------- */
const NAMES = ['MR. LOUD', 'DR. LOUDER', 'PROF. CAPS LOCK', 'ADV. INTERRUPT', 'SRI DECIBEL', 'MS. "LET ME FINISH"', 'GEN. (RETD.) VOLUME', 'BABA OUTRAGE'];
const shot2 = {
  /* uses 2.1 */ id: '2', title: 'Wrong landing 1: the TV debate', place: 'mahati-void', bars: false,
  async run() {
    const { W, H } = G;
    const V = vignette('#14121c');
    const whipped = whip(V.d, 'in'); whipped.catch(() => {}); // a jump away mid-whip must not leave it unhandled
    const bw = W / 4, bh = (H - 70) / 2;
    const boxes = svgEl('g', {}, V.st.layers.bg), tint = ['#3a2a5a', '#5a2a2a', '#2a4a5a', '#5a4a1a', '#2a5a3a', '#4a2a4a', '#5a3a2a', '#2a3a5a'];
    const anchors = [];
    for (let i = 0; i < 8; i++) {
      const c = i % 4, r = (i / 4) | 0, x0 = c * bw, y0 = r * bh;
      svgEl('rect', { x: x0 + 4, y: y0 + 4, width: bw - 8, height: bh - 8, fill: tint[i], stroke: '#e8b23a', 'stroke-width': 3, rx: 4 }, boxes);
      const f = new Bhava.Figure(V.st, 'anchor' + i, { x: x0 + bw / 2, scale: 0.78 });
      f.y = y0 + bh - 14; f.angleMode = 'front'; f.feel('raudra', 0.7);
      anchors.push(f);
    }
    const over = svgEl('g', {}, V.st.layers.fx);
    for (let i = 0; i < 8; i++) {
      const c = i % 4, r = (i / 4) | 0, x0 = c * bw, y0 = r * bh;
      svgEl('rect', { x: x0 + 4, y: y0 + bh - 52, width: bw - 8, height: 48, fill: '#1b1626' }, over);
      const t = svgEl('text', { x: x0 + bw / 2, y: y0 + bh - 22, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-size': 17, fill: '#f2d06a', 'font-weight': 700 }, over);
      t.textContent = NAMES[i];
    }
    svgEl('rect', { x: 0, y: H - 70, width: W, height: 70, fill: '#b81d24' }, over);
    // all eight anchors shout at once (unreadable on purpose: line 2.1 is a stage note, not text)
    const stopShout = loop('shouting'); onClear(stopShout);
    let acc = 0;
    const jab = each((dt) => { acc += dt; if (acc > 0.33) { acc = 0; anchors[(Math.random() * 8) | 0].react(Math.random() < 0.5 ? 'raudra' : 'amarsha', 0.9); } });
    const { n } = await naradaPops(V.st, W / 2, { scale: 1.1 });
    n.y = -60; n.feel('adbhuta', 0.7); // he drops in from above, into the middle of the wall
    await whipped;
    await tween(n, { y: H - 40, duration: 0.42, ease: 'power2.in' });
    cue('thud');
    await tween(n, { y: H - 58, duration: 0.12, ease: 'power1.out' }); await tween(n, { y: H - 40, duration: 0.14, ease: 'power1.in' }); // one small bounce
    n.react('vismaya', 0.8);
    n.lookAt(W * 0.2, H * 0.3); await wait(1); n.lookAt(W * 0.8, H * 0.3); await wait(1); // he looks left, right
    toPlayer(n);
    jab(); stopShout();
    await line('2.2', n, { emotion: 'nirveda' });
    await pluckBeat(n);
    await whip(V.d, 'out');
    V.destroy();
  },
};
const TITLES = ['Valmiki Ramayana', 'Kamba Ramayanam', 'Ramcharitmanas', 'Adhyatma Ramayana', 'Ranganatha Ramayanamu', 'Krittivasi Ramayan', 'Ramakien', 'Hikayat Seri Rama', 'Molla Ramayanam', 'Ramavataram', 'Yama Zatdaw', 'Phra Lak Phra Lam', 'Ramayana retold', 'Ramayana, abridged', 'Ramayana for children'];
const shot3 = {
  id: '3', title: 'Wrong landing 2: the bookshop', place: 'mahati-void',
  async run() {
    const { W } = G;
    const V = vignette('#e8dcc4');
    const shelf = svgEl('g', {}, V.st.layers.bg), cols = ['#8a1f22', '#2f4f8a', '#3f6f5a', '#c8742f', '#5a3a7a', '#a8803a', '#2a5a6a', '#7a2350'];
    for (let row = 0; row < 3; row++) {
      const y = 40 + row * 190;
      svgEl('rect', { x: 0, y: y + 160, width: W, height: 22, fill: '#6b4a33', stroke: '#2a1d17', 'stroke-width': 2 }, shelf);
      let x = 10;
      for (let i = 0; x < W - 30; i++) {
        const w = 34 + ((i * 37 + row * 11) % 30), h = 120 + ((i * 53 + row * 7) % 38), k = row * 7 + i;
        svgEl('rect', { x, y: y + 160 - h, width: w, height: h, fill: cols[k % cols.length], stroke: '#2a1d17', 'stroke-width': 2, rx: 2 }, shelf);
        const t = svgEl('text', { x: x + w / 2 + 5, y: y + 152, transform: `rotate(-90 ${x + w / 2 + 5} ${y + 152})`, 'font-family': 'Kalam', 'font-size': 13, fill: '#f8f0dc' }, shelf);
        t.textContent = TITLES[k % TITLES.length].slice(0, Math.floor(h / 7.5));
        x += w + 2;
      }
    }
    // the price tag is the punchline, framed in the upper-left quadrant
    const tag = svgEl('g', {}, V.st.layers.fx), tx = W * 0.2;
    svgEl('rect', { x: tx, y: 120, width: 240, height: 54, rx: 6, fill: '#f8f0dc', stroke: '#2a1d17', 'stroke-width': 2 }, tag);
    const tg = svgEl('text', { x: tx + 120, y: 156, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 30, fill: '#8a1f22' }, tag);
    tg.textContent = '₹ 3,000';
    const b = await naradaPops(V.st, W * 0.66);
    await wait(1);
    b.n.glance && b.n.glance({ x: tx + 120, y: 147 }, 2); // he picks up a retelling and looks at the tag
    await frameEl(V.d, { fx: (tx + 120) / W, fy: 147 / G.H, zoom: 1.6, at: [0.4, 0.32], over: 1.5 });
    await wait(0.5);
    frameEl(V.d, { fx: b.n.x / W, fy: b.n.headPos.y / G.H, zoom: 1.4, at: [0.62, 0.32] });
    toPlayer(b.n);
    await line('3.1', b.n, { emotion: 'nirveda' });
    await line('3.2', b.n, { emotion: 'dhriti' });
    await pluckBeat(b.n);
    await whip(V.d, 'out');
    V.destroy();
  },
};
const shot4 = {
  id: '4', title: 'Wrong landing 3: Silk Board jam', place: 'mahati-void', prebake: 'tamasa',
  async run() {
    const { W, H } = G;
    const V = vignette('#a8b0b8');
    const road = svgEl('g', {}, V.st.layers.bg);
    svgEl('rect', { x: 0, y: 0, width: W, height: H * 0.45, fill: '#c8b8a8' }, road);
    for (let i = 0; i < 9; i++) svgEl('rect', { x: i * 140 - 20, y: 60 + (i % 3) * 30, width: 110, height: H * 0.45 - 60 - (i % 3) * 30, fill: ['#9a8a7a', '#8a7a6a', '#a89888'][i % 3], stroke: '#5a4a3a' }, road);
    svgEl('rect', { x: 0, y: H * 0.45, width: W, height: H * 0.55, fill: '#5a5a5e' }, road);
    // the flyover runs away diagonally over the jam
    svgEl('path', { d: `M${W * 0.55},${H * 0.45} L${W},${H * 0.2} L${W},${H * 0.28} L${W * 0.6},${H * 0.5} Z`, fill: '#8a8a8e', stroke: '#4a4a4e', 'stroke-width': 3 }, road);
    const sign = svgEl('g', {}, road);
    svgEl('rect', { x: W * 0.62, y: 40, width: 330, height: 86, rx: 6, fill: '#1f6a3a', stroke: '#f8f0dc', 'stroke-width': 4 }, sign);
    const s1 = svgEl('text', { x: W * 0.62 + 165, y: 94, 'text-anchor': 'middle', 'font-family': 'Kalam', 'font-weight': 700, 'font-size': 32, fill: '#fff' }, sign); s1.textContent = 'SILK BOARD JN.';
    const traffic = svgEl('g', {}, V.st.layers.fx);
    const veh = (x, y, kind, col) => {
      const g = svgEl('g', { transform: `translate(${x},${y})` }, traffic);
      if (kind === 'bus') { svgEl('rect', { x: -170, y: -150, width: 340, height: 150, rx: 12, fill: col, stroke: '#111', 'stroke-width': 3 }, g); for (let i = 0; i < 5; i++) svgEl('rect', { x: -155 + i * 64, y: -130, width: 52, height: 46, fill: '#bcd8e0', stroke: '#111', 'stroke-width': 2 }, g); }
      else if (kind === 'auto') { svgEl('path', { d: 'M-60,0 L-60,-70 Q-40,-110 20,-110 L50,-110 L60,-40 L60,0 Z', fill: '#2a2a2a', stroke: '#111', 'stroke-width': 3 }, g); svgEl('path', { d: 'M-56,-4 L-56,-60 L56,-60 L56,-4 Z', fill: '#f2c14e', stroke: '#111', 'stroke-width': 3 }, g); }
      else { svgEl('path', { d: 'M-90,0 L-90,-40 L-60,-44 L-40,-80 L50,-80 L75,-44 L90,-40 L90,0 Z', fill: col, stroke: '#111', 'stroke-width': 3 }, g); }
      [-0.6, 0.6].forEach((k) => svgEl('circle', { cx: (kind === 'bus' ? 120 : 55) * k, cy: 0, r: kind === 'bus' ? 22 : 16, fill: '#1a1a1a', stroke: '#555', 'stroke-width': 3 }, g));
      gsap.to(g, { x: '+=' + (Math.random() * 6 - 3), duration: 0.12, repeat: -1, yoyo: true });
    };
    veh(W * 0.12, H * 0.62, 'bus', '#c8402a'); veh(W * 0.5, H * 0.62, 'car', '#3f6fb5'); veh(W * 0.86, H * 0.62, 'bus', '#2f8a6e');
    veh(W * 0.08, H * 0.98, 'auto'); veh(W * 0.3, H * 0.98, 'car', '#e8e0d0'); veh(W * 0.72, H * 0.98, 'auto'); veh(W * 0.95, H * 0.98, 'car', '#8a2a3a');
    const stopTraffic = loop('traffic'); onClear(stopTraffic);
    cue('honks');
    // extreme wide from the smog, crane down to him, tiny on a car roof
    frameEl(V.d, { fx: 0.5, fy: 0.12, zoom: 1.3, at: [0.5, 0.3] });
    const c = await naradaPops(V.st, W * 0.5, { scale: 0.42 });
    c.n.y = H * 0.62 - 80;
    V.st.layers.fx.appendChild(c.v.g);
    await frameEl(V.d, { fx: 0.5, fy: (H * 0.62 - 60) / H, zoom: 1.3, at: [0.5, 0.55], over: 1.5 });
    c.n.feel('chinta', 0.7);
    await wait(0.5);
    toPlayer(c.n); // he looks up at us, beaten
    frameEl(V.d, { fx: 0.5, fy: c.n.headPos.y / H, zoom: 2.2, at: [0.5, 0.4], over: 0.5 });
    await line('4.1', c.n, { emotion: 'nirveda' });
    c.n.react('veera', 0.9);
    S.phrase([0, 4, 7, 12], { gap: 0.05, vol: 0.5 });
    cue('honks');
    await wait(0.4);
    stopTraffic();
    // pluck: ripple wipe to Tamasa (the vignette fades away over the hermitage)
    await tween(V.d, { opacity: 0, filter: 'blur(8px)', duration: 0.8 });
    V.destroy();
  },
};

/* ---------- 5A to 5C: Tamasa at dawn, the question, the pictures ---------- */
const shot5A = {
  id: '5A', title: 'Tamasa at dawn', place: 'tamasa', time: 6.1,
  async run(ctx) {
    const T = await setupTamasa();
    const stopBirds = loop('birdsong'); onClear(stopBirds);
    const X = (k) => G.world.X(k);
    shot({ x: X(0.3), y: G.H * 0.5 }, { zoom: 1.12 });
    await shot({ x: X(0.55), y: G.H * 0.5 }, { zoom: 1.12, over: 6, ease: 'none' }); // the dolly finds Valmiki writing
    shot(null);
    cue('horn'); // an auto horn still echoing
    const n = (ctx.state.n = cast('narada', 0.02));
    n.face(1); n.feel('bhayanaka', 0.8);
    n.pose('leap', { duration: 0.1 });
    await A_(n.jump ? n.jump({ height: 60, distance: 90 }) : Promise.resolve());
    n.pose('stand', { duration: 0.3 });
    cue('step');
    n.pose('think', { duration: 0.3 }); n.feel('vrida', 0.6); // he straightens his hair
    await wait(1);
    n.pose('stand', { duration: 0.3 });
    // he lays the veena down and walks to Valmiki
    const laid = svgHTML(veenaSVG(170), G.under);
    laid.setAttribute('transform', `translate(${n.x - 120},${G.world.groundAt(n.x) - 8}) rotate(-4)`);
    ctx.state.laid = laid;
    await A_(n.walkTo(X(0.22), { speed: 70 }));
    T.n = n;
  },
};
const shot5A2 = {
  id: '5A2', title: 'The question', place: 'tamasa', keep: true,
  async setup(ctx) {
    const T = await setupTamasa();
    if (!ctx.state.n || !ctx.state.n.root.isConnected) { ctx.state.n = cast('narada', 0.22, { face: 1 }); }
    T.n = ctx.state.n;
  },
  async run(ctx) {
    const T = G.tamasa, n = ctx.state.n, v = T.v;
    shot([n, v], { size: 0.55, aim: 'body', at: [0.5, 0.5], over: 1.2 });
    n.feel('shanta', 0.6);
    v.lookAt(n.x, n.headPos.y);
    await line('5A2.1', v, { emotion: 'autsukya' });
    await line('5A2.2', v, { emotion: 'chinta' });
    n.lookAt(n.x + 40, n.y); // hold; Narada looks down
    await wait(1.5);
    n.feel('shanta', 0.9);
    shot(n, { size: 1.3, aim: 'head', at: [0.4, 0.33] }); // close-up for the answer
    await line('5A2.3', n, { emotion: 'shanta' });
    await wait(2);
  },
};
const shot5B = {
  id: '5B', title: 'Pictures bloom on the river', place: 'tamasa', keep: true,
  async setup(ctx) { await shot5A2.setup(ctx); },
  async run(ctx) {
    const T = G.tamasa, v = T.v, n = ctx.state.n;
    ctx.state.laid && ctx.state.laid.remove();
    n.pose('sit', { duration: 0.6 });
    ctx.state.pv = carryVeena(n, { angle: -18, dx: 14, dy: -6 });
    v.face(1);
    v.lookAt(G.world.X(0.7), G.world.groundAt(G.world.X(0.7)));
    shot(v, { zoom: 2.4, aim: 'head', at: [0.16, 0.42] }); // over Valmiki's shoulder
    await wait(1);
    const melody = [[0, 2, 4, 2, 0], [4, 7, 9, 7, 4, 2], [7, 9, 12, 9, 7, 4, 2, 0]];
    for (let i = 0; i < 3; i++) {
      S.phrase(melody[i], { gap: 0.32, vol: 0.4 });
      const g = PICS[i](G.world.X(0.58 + i * 0.075), G.world.groundAt(G.world.X(0.7)) + 6);
      gsap.fromTo(g, { opacity: 0, scale: 0.6, transformOrigin: '50% 100%' }, { opacity: 0.9, scale: 1, duration: 1.6, ease: 'sine.out' });
      ctx.state.pics = (ctx.state.pics || []).concat(g);
      await wait(1.6);
    }
    v.feel('adbhuta', 0.7);
    await wait(1.2);
  },
};
const shot5C = {
  id: '5C', title: '"Bring a lot of palm leaves."', place: 'tamasa', keep: true,
  async setup(ctx) { await shot5A2.setup(ctx); },
  async run(ctx) {
    const T = G.tamasa, v = T.v, n = ctx.state.n;
    v.face(-1); v.lookAt(n.x, n.headPos.y);
    shot([n, v], { size: 0.5, aim: 'body', at: [0.5, 0.5] });
    for (const p of ctx.state.pics || []) gsap.to(p, { opacity: 0, duration: 6 }); // the pictures fade on the water
    await line('5C.1', v, { emotion: 'dhriti' });
    await line('5C.2', n, { emotion: 'shanta' });
    await line('5C.3', n, { emotion: 'hasya', intensity: 0.4 });
    toPlayer(n); await wait(0.6); fromPlayer(n); // a glance to us
  },
};

/* ---------- 6A to 6C: the freeze, the first lift, the card, HOLD ---------- */
const shot6A = {
  id: '6A', title: 'The freeze: a drop stops mid-air', place: 'tamasa', keep: true,
  async setup(ctx) { await shot5A2.setup(ctx); },
  async run(ctx) {
    const T = G.tamasa, v = T.v, n = ctx.state.n;
    v.feel('dhriti', 0.8); v.pose('think', { duration: 0.4 });
    // a single drop falls from the stylus... and stops. All sound cuts.
    const x = v.x + 40 * v.facing, y0 = v.y - 160 * v.scale;
    const drop = svgEl('path', { d: 'M0,-9 C4,-3 6,2 0,6 C-6,2 -4,-3 0,-9 Z', fill: '#8ac0e0', stroke: '#2a4a6a', 'stroke-width': 1.4 }, G.over);
    const d = { y: y0 };
    const place = () => drop.setAttribute('transform', `translate(${x},${d.y}) scale(1.6)`);
    place();
    shot({ x, y: y0 + 30 }, { zoom: 2.6, at: [0.5, 0.45] });
    ctx.state.drop = { el: drop, x, d, place };
    gsap.to(d, { y: y0 + 60, duration: 0.5, ease: 'power2.in', onUpdate: place });
    await wait(0.5);
    freezeWorld(); // the world's clock stops: the drop hangs
    G.screen.game.classList.add('frozen');
    S.droneOff(0.05);
    await wait(1.5); // hold the silence
  },
};
/** The world has stopped, so Narada steps out of it: a twin on the front stage, which the freeze doesn't hold, takes
 *  his place (the world's one is hidden). Everything from 6A2 on uses the twin. */
function unfrozenNarada(ctx) {
  const n = ctx.state.n;
  if (n._front) return n;
  ctx.state.pv && ctx.state.pv.remove();
  const f = free('narada', n.x, n.y, { front: true, scale: n.scale / G.SC, face: n.facing || 1 });
  f._front = true;
  carryVeena(f);
  n.root && (n.root.style.opacity = 0);
  ctx.state.n = f;
  return f;
}
const shot6A2 = {
  id: '6A2', title: '"A lovely arrangement."', place: 'tamasa', keep: true,
  async setup(ctx) { await shot5A2.setup(ctx); if (!ctx.state.drop) await shot6A.run(ctx); },
  async run(ctx) {
    const n = unfrozenNarada(ctx);
    // Narada stands, in colour, on the right third; the frozen hermitage grey behind him
    n.pose('stand', { duration: 0.5 });
    shot(n, { size: 0.75, aim: 'body', at: [0.66, 0.5] });
    await wait(0.6);
    toPlayer(n);
    await line('6A2.1', n, { emotion: 'shanta' });
    await line('6A2.2', n, { emotion: 'hasya' });
    await line('6A2.3', n, { emotion: 'harsha' });
    await line('6A2.4', n, { emotion: 'chinta' });
    nudge(0.03);
    await line('6A2.5', n, { emotion: 'vrida' });
  },
};
const shot6A3 = {
  // The first lift (new, approved): touch the drop to lift its falling, touch the mango to lend it. ~15 s, can't fail.
  id: '6A3', title: 'The first lift: a mango', place: 'tamasa', keep: true,
  async setup(ctx) { await shot6A2.setup(ctx); unfrozenNarada(ctx); },
  async run(ctx) {
    const T = G.tamasa, v = T.v, n = ctx.state.n, D = ctx.state.drop;
    fromPlayer(n);
    shot(null);
    // a ripe mango hangs just above Valmiki in the mango tree
    const mx = v.x + 10, my = v.y - 300 * v.scale;
    const mango = svgEl('g', {}, G.over);
    svgEl('path', { d: `M${mx},${my - 60} L${mx},${my - 18}`, stroke: '#4a6a2a', 'stroke-width': 3 }, mango);
    const fruit = svgEl('ellipse', { cx: mx, cy: my, rx: 16, ry: 22, fill: '#f2c14e', stroke: '#2a1d17', 'stroke-width': 2.5 }, mango);
    ctx.state.mango = mango;
    const drop = new Thing({ id: 'drop', x: D.x, y: D.d.y, w: 60, h: 60, moments: [{ tag: 'falling' }] });
    const fruitT = new Thing({ id: 'mango', x: mx, y: my, w: 70, h: 80, moments: [] });
    const M = new Moments({ things: [drop, fruitT], narada: n });
    onClear(() => M.destroy());
    await wait(1); // Narada notices the frozen drop; it glows faintly
    M.freezeStart(n.x);
    // a slow 4% drift so the reeds, river and hills slide apart
    gsap.to(G.cam, { z: 1.04, tx: -0.03, duration: 6, ease: 'sine.inOut', onUpdate: G.camApply });
    const run = G.run;
    await new Promise((res) => {
      if (TEST) { gsap.delayedCall(1, () => { M.touch(drop); M.touch(fruitT); res(); }); return; } // test runs play themselves
      const off = onInput('tap', async (p) => {
        const s = { x: ((p.x - G.cam.tx) / G.cam.z) * G.W, y: ((p.y - G.cam.ty) / G.cam.z) * G.H };
        const t = M.hit(s.x, s.y);
        if (!t || (t === fruitT && !M.card) || (t === drop && M.card)) return;
        await n.walkTo(t.cx - 60, { speed: 240 }).catch(() => {});
        n.pose('point', { duration: 0.15 });
        const r = M.touch(t);
        if (r && r.lent) { off(); res(); }
      });
      each(() => { if (run !== G.run) { off(); res(); } });
    });
    M.freezeEnd();
    await wait(0.5);
    // tap to thaw
    prompt('Tap to thaw', 'pulse');
    await tapOrWait(1e6, 0.2);
    prompt('');
    thawWorld(); G.screen.game.classList.remove('frozen'); cue('freeze.out');
    M.settle();
    gsap.to(G.cam, { z: 1, tx: 0, duration: 0.5, onUpdate: G.camApply });
    // the mango drops into Narada's hand; the drop stays hanging, because it has no falling left
    n.walkTo(mx + 20, { speed: 200 }).catch(() => {});
    const ground = new Ground();
    const handY = () => n.y - 150 * n.scale;
    await tween(fruit, { attr: { cy: handY() }, duration: 0.6, ease: 'power2.in' });
    void ground;
    n.react('harsha', 0.8);
    await wait(1);
    v.lookAt(D.x, D.d.y); v.feel('vitarka', 0.6); // Valmiki looks at the floating drop, shrugs, keeps writing
    await wait(1.2);
    v.feel('dhriti', 0.6); v.lookAhead();
    fruit.remove();
    toPlayer(n); // he bites the mango; to us
    await line('6A3.1', n, { emotion: 'hasya' });
    freezeWorld(); G.screen.game.classList.add('frozen'); cue('freeze.in'); // he freezes the world again for 6B
    await wait(0.5);
  },
};
const shot6B = {
  id: '6B', title: 'Narada folds the world into a card', place: 'tamasa', keep: true, prebake: 'lanka-dusk',
  async setup(ctx) { await shot5A2.setup(ctx); },
  async run(ctx) {
    const n = ctx.state.n;
    shot(null);
    const f = free('narada', n.x, n.y, { front: true, scale: n.scale / G.SC, face: n.facing });
    f.setAngle && f.setAngle(0);
    f.feel('dhriti', 0.6);
    n.root.style.opacity = 0;
    const fv = carryVeena(f);
    ctx.state.f = f; ctx.state.fv = fv;
    await walkToCamera(f, { scale: G.SC * 1.5, y: G.GY + 110, dur: 2 });
    gsap.to(f, { x: G.W * 0.3, duration: 0.6 });
    f.pose('point', { duration: 0.3 });
    await wait(0.3);
    // he pinches the frozen world into a card in his hand
    const pct = toPct(f.x + 80, f.y - 220 * f.scale / G.SC * 0.4, true);
    cue('whoosh.down');
    G.screen.game.classList.add('void');
    G.worldEl.style.transformOrigin = `${pct.x}% ${pct.y}%`;
    G.worldEl.classList.add('carded');
    await tween(G.worldEl, { scale: 0.13, duration: 1.6, ease: 'power3.inOut' });
    thawWorld(); G.screen.game.classList.remove('frozen');
    // and tucks it into the gourd
    cue('pop');
    await tween(G.worldEl, { scale: 0.001, duration: 0.7, ease: 'power2.in' });
    G.worldEl.style.visibility = 'hidden';
    f.pose('stand', { duration: 0.3 });
    toPlayer(f);
    await wait(0.8);
  },
};
const shot6C = {
  id: '6C', title: '"Maximum effort." Then HOLD', place: 'tamasa', keep: true, prebake: 'lanka-dusk',
  async setup(ctx) {
    if (!ctx.state.f) {
      G.screen.game.classList.add('void'); G.worldEl.style.visibility = 'hidden';
      const f = (ctx.state.f = free('narada', G.W * 0.3, G.GY + 110, { front: true, scale: 1.5 }));
      ctx.state.fv = carryVeena(f); toPlayer(f);
    }
  },
  async run(ctx) {
    const f = ctx.state.f;
    shot(f, { size: 0.9, aim: 'chest', at: [0.35, 0.45], over: 0.6 });
    await line('6C.1', f, { emotion: 'veera', react: 'veera' });
    await wait(0.6);
    await line('6C.2', f, { emotion: 'vitarka' });
    await holdString('HOLD', { secs: 2 });
    S.pluck(S.note(0, 1), { vol: 0.6 }); S.pluck(S.note(7, 1), { vol: 0.4, when: 0.04 });
    f.react('harsha', 0.8);
    // release: he pulls out the Lanka card
    const card = div('float-card', G.screen.game, cardHTML('Lanka', 'the last day, dusk', { colors: ['#e8a05a', '#5a1838'] }));
    card.style.left = '40%'; card.style.top = '50%';
    onClear(() => card.remove());
    await tween(card, { top: '30%', rotation: -8, duration: 0.6, ease: 'back.out(2)' });
    await wait(0.6);
  },
};

/* ---------- 7A, 7B: Lanka, the last day of the war ---------- */
async function setupLanka(ctx) {
  if (ctx.state.lanka) return ctx.state.lanka;
  G.screen.game.classList.remove('void');
  G.worldEl.classList.remove('carded');
  G.worldEl.style.visibility = ''; gsap.set(G.worldEl, { scale: 1 });
  const { headsOn } = await import('../../cast/heads.js');
  const r = cast('ravana', 0.2, { face: 1, scale: 1.05 });
  const heads = headsOn(r);
  r.feel('vishada', 0.8); heads.all('vishada', 0.7);
  const n = cast('narada', 0.07, { face: 1, scale: 0.9 });
  n.feel('karuna', 0.7);
  ctx.state.lanka = { r, n, heads };
  onClear(() => { ctx.state.lanka = null; });
  const tag = placeholderTag(G.screen.hud, 'Ravana: procedural stand-in, child body', 0.02, 0.86);
  onClear(() => tag.remove());
  return ctx.state.lanka;
}
const shot7A = {
  id: '7A', title: 'Lanka, the last day of the war', place: 'lanka-dusk', time: 19.2, weather: 'fog', prebake: 'lanka-throne',
  async run(ctx) {
    const { r, n } = await setupLanka(ctx);
    const stopWind = loop('wind'); onClear(stopWind);
    S.droneOff(0.3);
    await wait(1);
    n.lookAt(r.x, r.headPos.y);
    shot(r, { zoom: 1.25, aim: 'body', at: [0.42, 0.6], over: 1.5, track: true, lag: 1.6 });
    await A_(r.walkTo(G.world.X(0.86), { speed: 60 })); // he climbs, alone, never looking back
    r.turnTo(180);
    await wait(0.6);
    await A_(G.world.fadeFigure(r, 1, 0, 1.4));
    r.heads && r.heads.heads.forEach((h) => gsap.to(h.wrap, { opacity: 0, duration: 1 }));
    await wait(1);
  },
};
const shot7B = {
  id: '7B', title: 'Narada watches him go', place: 'lanka-dusk', keep: true, prebake: 'lanka-throne',
  async setup(ctx) { await setupLanka(ctx); },
  async run(ctx) {
    const { n } = ctx.state.lanka;
    shot(n, { size: 1.4, aim: 'head', at: [0.68, 0.36] });
    n.face(-1);
    n.lookAt(G.world.X(0.86), G.GY - 200);
    await wait(1.5);
    toPlayer(n);
    await line('7B.1', n, { emotion: 'karuna' });
    await line('7B.2', n, { emotion: 'vishada' });
    fromPlayer(n); n.face(1);
    n.lookAt(G.world.X(0.86), G.GY - 200); // he watches the empty door
    await wait(2);
    n.feel('vishada', 0.8); n.lookAt(n.x + 40, n.y); // he looks down
    await wait(2);
    G.blackout.classList.add('on'); // fade to black, hold 1.5 s
    await wait(1.5);
  },
};

export default [shot1A, shot1B, shot1C, shot1D, shot2, shot3, shot4, shot5A, shot5A2, shot5B, shot5C, shot6A, shot6A2, shot6A3, shot6B, shot6C, shot7A, shot7B];
export { cinema, prebake, camReset, setPlace, Bhava };
