// Level 1, "The Theft", shots L0 to L5 with the fail beat LF. The player is Ravana.
//   L1 the lullaby: hold the long notes (a hold lane with drowsy and awake meters; no rhythm scoring)
//   L2 the nine heads: step across the floor tiles; tap a head to hear its hint; a creak cuts to Narada stirring
//   L3 the grab: slide Mahati off his lap slowly; at halfway one eye opens, no words
//   L4 the rewrite: tap to pluck, the palace goes 8-bit, the crown grows, a tap tears the frame
//   LF a fail: Narada half-wakes, sighs, plucks thin air, "Again.", rewind
//   L5 Narada wakes to an empty lap and dives into the tear
// In test mode (?test=1) each stage plays itself, so a smoke run can walk the whole slice.
import { G, gsap, wait, A_, svgEl, div, each, onClear, tapOrWait, clamp } from '../../engine/game.js';
import { carryVeena } from '../../engine/scene.js';
import { shot } from '../../engine/camera.js';
import { line } from '../../engine/lines.js';
import { cue, synth as S } from '../../engine/audio.js';
import { TEST, freezeWorld, thawWorld } from '../../engine/clocks.js';
import { setupThrone, asleep, sleepOff, meters, touch, prompt, pixelate, tornBurst } from '../stage.js';

const PLACE = { place: 'lanka-throne', time: 22.5, keep: true };
const throne = () => setupThrone({ narada: 'asleep' });
function clearHud() { meters.clear(); prompt(''); const t = touch(); t.className = ''; t.innerHTML = ''; }

/** LF: the fail beat, then the stage starts again. */
async function failBeat(T) {
  clearHud();
  const { n } = T;
  shot(n, { size: 0.9, aim: 'body', at: [0.6, 0.55], over: 0.4 });
  n._asleep = false;
  n.feel('nirveda', 0.8);
  await wait(1.5); // half-wakes, sighs
  S.pluck(S.note(2, 1), { vol: 0.25, bright: 0.2 }); // plucks thin air
  await wait(1);
  await line('LF.1', n);
  const wash = div('rewind-wash on', G.screen.hud, '<span>◀◀</span>');
  cue('rewind');
  await wait(1.5, 'wall');
  wash.remove();
  n._asleep = true;
  asleep(T);
  shot(null);
}
/** Play a stage until it is won; a loss plays LF and starts the stage again. */
async function untilWon(T, play) {
  for (let tries = 0; ; tries++) {
    const won = await play(tries);
    clearHud();
    if (won) return tries;
    await failBeat(T);
  }
}

/* ---------- L0: the level card ---------- */
const L0 = {
  id: 'L0', title: 'Level card: "The Theft"', ...PLACE, enter: 'fade',
  async run() {
    await throne();
    shot(null);
    const card = div('level-card ui', G.screen.hud, '<b>Level 1</b><h2>The Theft</h2>');
    gsap.fromTo(card, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out' });
    await line('L0.1', null, { at: [0.25, 0.62, 0.5] });
    await tapOrWait(TEST ? 0.5 : 1e6, 0.3);
    card.remove();
  },
};

/* ---------- L1: the lullaby ---------- */
function lullaby(T, tries) {
  const help = tries > 0;
  const t = touch();
  t.className = 'lane';
  t.innerHTML = `<div class="lane-box"><div class="lane-string"></div><div class="lane-glow"></div><div class="lane-mark"></div><div class="lane-bow"></div><div class="notes"></div></div>`;
  const notesEl = t.querySelector('.notes'), glow = t.querySelector('.lane-glow'), bowEl = t.querySelector('.lane-bow');
  const drowsy = meters.add('drowsy', 'Narada drowsy', { color: '#8a7ab8', icon: 'z' });
  const awake = meters.add('awake', 'Narada awake', { color: '#d9662a', icon: '!', side: 'right' });
  prompt('Hold while a note crosses the line. Hold the long ones all the way.', 'top');
  // the tune: long notes worth the most, short ones in between; a little slower after a fail
  const speed = help ? 20 : 24, MARK = 18; // % of the lane per second; the bow line
  const degs = [4, 2, 0, 2, 4, 4, 5, 4, 2, 0, 1, 2, 0];
  const notes = [];
  let at = 2.2;
  for (let k = 0; k < 26; k++) {
    const long = k % 3 !== 1, len = long ? 1.4 : 0.45;
    const el = div('note' + (long ? ' long' : ''), notesEl);
    el.style.width = len * speed + '%'; el.style.top = '43%';
    notes.push({ t: at, len, long, el, deg: degs[k % degs.length], got: 0 });
    at += len + (long ? 0.55 : 0.4);
  }
  const end = at + 1;
  let down = false, now = 0;
  const press = (v) => (e) => { e.preventDefault(); down = v; };
  t.onpointerdown = press(true); t.onpointerup = t.onpointercancel = t.onpointerleave = press(false);
  const bow = S.bow();
  const dz = help ? 1 / 15 : 1 / 18;
  return new Promise((res) => {
    const stop = each((dt) => {
      now += dt;
      const cur = notes.find((q) => now >= q.t && now < q.t + q.len);
      if (TEST) down = !!cur;
      for (const q of notes) q.el.style.left = MARK + (q.t - now) * speed + '%';
      glow.style.opacity = down ? 1 : 0;
      bowEl.classList.toggle('on', down);
      if (down && cur) {
        drowsy.set(drowsy.v + dt * (cur.long ? dz : dz * 0.5));
        awake.set(awake.v - dt * 0.03);
        cur.el.classList.add('bowed');
        bow.set(S.note(cur.deg, 0), 0.9);
        gsap.set(T.rh, { bowX: Math.sin(now * 3) * 30 });
      } else if (down) { awake.set(awake.v + dt * 0.22); bow.set(S.note(0, 0) * 0.94, 0.5, 0.8); } // scraping in a gap
      else {
        if (cur && cur.long && now > cur.t + 0.25) awake.set(awake.v + dt * 0.1); // let go of a long note too soon
        bow.set(0, 0);
      }
      T.n.feel(drowsy.v > 0.6 ? 'sleepy' : 'shanta', 0.5 + drowsy.v * 0.5);
      const done = drowsy.v >= 1 ? true : awake.v >= 1 ? false : now > end ? drowsy.v > 0.85 : null;
      if (done !== null) { stop(); bow.stop(); t.onpointerdown = t.onpointerup = t.onpointercancel = t.onpointerleave = null; res(done); }
    });
    onClear(() => { stop(); bow.stop(); });
  });
}
const L1 = {
  id: 'L1', title: 'Stage 1: the lullaby', ...PLACE,
  async run() {
    const T = await throne();
    T.rh.set(true); T.rh.bow.style.opacity = 1;
    shot([T.r, T.n], { size: 0.6, aim: 'body', at: [0.5, 0.45] });
    await wait(2); // Ravana starts bowing
    await line('L1.1', T.n);
    await untilWon(T, async (tries) => { if (tries === 1) await line('L1.2', T.n); return lullaby(T, tries); });
    T.n.feel('sleepy', 1); // he slumps
    T.lap && gsap.to(T.lap, { rot: -4, duration: 1 });
    await wait(2);
  },
};

/* ---------- L2: the nine heads and the floor ---------- */
const TILES = 7, tileX = (i) => G.world.X(0.3 + (i - 1) * 0.075);
/* uses L2.1 L2.2 L2.3 L2.4 */ const HEADS = [{ id: 'L2.1', name: 'Strategist', head: 2 }, { id: 'L2.2', name: 'Poet', head: 5 }, { id: 'L2.3', name: 'Hungry one', head: 6 }, { id: 'L2.4', name: 'Self-narrator', head: 3, loud: true }];
const CREAKY = [3]; // third tile from the throne: the Strategist's hint
function floor() {
  const g = svgEl('g', { class: 'tiles' }, G.under);
  for (let i = 1; i <= TILES; i++) {
    const x = tileX(i), y = G.world.groundAt ? G.world.groundAt(x) : G.GY;
    svgEl('path', { d: `M${x - 36},${y - 8} L${x + 36},${y - 8} L${x + 42},${y + 12} L${x - 42},${y + 12} Z`, fill: 'rgba(255,230,180,.16)', stroke: 'rgba(60,30,10,.55)', 'stroke-width': 2, class: 'tile t' + i }, g);
  }
  return g;
}
function creep(T, tiles) {
  const { r, n } = T;
  const t = touch();
  t.className = 'heads';
  t.innerHTML = '<div class="head-panel"></div>';
  const noise = meters.add('noise', 'Noise', { color: '#d9662a', icon: '♪' });
  prompt('Tap a floor tile to step, one or two ahead. Tap a head to hear what it thinks.', 'bottom');
  let at = 0, busy = false, settled = false;
  return new Promise((res) => {
    const finish = (v) => { if (settled) return; settled = true; stopN(); res(v); };
    const panel = t.querySelector('.head-panel');
    for (const h of HEADS) {
      const b = div('head-btn', panel, `<small>${h.name}</small>`);
      b.onpointerdown = async (e) => {
        e.stopPropagation();
        if (b.classList.contains('talking')) return;
        b.classList.add('talking');
        T.heads.get(h.head).react('hasya');
        if (h.loud) noise.set(noise.v + 0.3); // he narrates at full volume
        try { await line(h.id, null, { at: [0.3, 0.82, 0.4] }); } catch (err) { if (!err.abort) throw err; }
        b.classList.remove('talking');
      };
    }
    const tileBtns = [];
    for (let i = 1; i <= TILES; i++) {
      const b = document.createElement('button');
      b.className = 'tile-btn'; b.setAttribute('aria-label', 'Tile ' + i);
      t.appendChild(b); tileBtns.push(b); // placed each frame below, through the camera
      b.onpointerdown = (e) => { e.stopPropagation(); step(i); };
    }
    const place = () => tileBtns.forEach((b, k) => { const x = tileX(k + 1), y = G.world.groundAt ? G.world.groundAt(x) : G.GY; const c = G.cam; b.style.left = (c.tx + c.z * (x / G.W)) * 100 + '%'; b.style.top = (c.ty + c.z * (y / G.H)) * 100 + '%'; });
    const stopN = each((dt) => { place(); noise.set(noise.v - dt * 0.05); if (noise.v >= 1) finish(false); });
    async function step(i) {
      if (busy || settled || i <= at || i > at + 2) return;
      busy = true;
      const jump = i - at;
      r.face(1);
      await r.walkTo(tileX(i), { speed: jump > 1 ? 90 : 60 }).catch(() => {});
      at = i;
      noise.set(noise.v + (jump > 1 ? 0.18 : 0.06));
      if (CREAKY.includes(i)) {
        cue('creak');
        tiles.querySelector('.t' + i).classList.add('creaked');
        noise.set(noise.v + 0.45);
        // a jump cut to Narada stirring
        shot(n, { size: 1.1, aim: 'head', at: [0.6, 0.4] });
        n.react('chinta', 0.7);
        await wait(1.2);
        shot([r, n], { size: 0.55, aim: 'body', at: [0.5, 0.5] });
      } else cue('step');
      busy = false;
      if (at >= TILES && !settled) finish(true);
    }
    if (TEST) { (async () => { for (const i of [1, 2, 4, 5, 6, 7]) { await wait(0.8); await step(i); } })().catch(() => {}); }
  });
}
const L2 = {
  id: 'L2', title: 'Stage 2: the nine heads', ...PLACE,
  async run() {
    const T = await throne(), { r, n, heads } = T;
    T.rh.set(false);
    r.pose('stand', { duration: 0.4 });
    const home = r.x;
    const tiles = floor();
    onClear(() => tiles.remove());
    shot([r, n], { size: 0.5, aim: 'body', at: [0.58, 0.5] }); // the side heads clear the left edge (x >= 0.16)
    heads.ripple('vitarka'); // the heads argue about the tiles
    for (const k of [2, 5, 6, 3]) { heads.get(k).react('amarsha'); await wait(0.7); }
    await untilWon(T, async () => {
      r.x = home; tiles.querySelectorAll('.tile').forEach((e) => e.classList.remove('creaked'));
      return creep(T, tiles);
    });
    heads.settle();
    await wait(0.5);
  },
};

/* ---------- L3: the grab ---------- */
function grab(T) {
  const { n } = T;
  const t = touch();
  t.className = 'slide';
  t.innerHTML = '<div class="track"><div class="track-fill"></div><div class="handle">Mahati</div></div>';
  const track = t.querySelector('.track'), fill = t.querySelector('.track-fill'), handle = t.querySelector('.handle');
  const stir = meters.add('stir', 'Narada stirring', { color: '#d9662a', icon: '!' });
  prompt('Drag Mahati off his lap. Slowly.', 'top');
  let k = 0, last = 0, drag = false, halfDone = false, frozen = false, saidPlayer = false;
  const at = (e) => { const b = track.getBoundingClientRect(); return clamp((e.clientX - b.left) / b.width, 0, 1); };
  return new Promise((res) => {
    let settled = false;
    const finish = (v) => { if (settled) return; settled = true; stop(); res(v); };
    handle.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); drag = true; handle.classList.add('down'); last = at(e); };
    t.onpointermove = (e) => { if (!drag || frozen) return; const x = at(e); if (x > k) { const d = x - k; k = Math.min(x, k + 0.05); stir.set(stir.v + Math.max(0, d - 0.012) * 6); handle.classList.toggle('fast', d > 0.02); } last = x; };
    t.onpointerup = t.onpointercancel = () => { drag = false; handle.classList.remove('down', 'fast'); };
    const stop = each((dt) => {
      if (TEST && !frozen) k = Math.min(1, k + dt * 0.08);
      stir.set(stir.v - dt * 0.12);
      fill.style.width = k * 100 + '%'; handle.style.left = k * 100 + '%';
      if (T.lap) T.lap.off = k * 60;
      if (!saidPlayer && k > 0.3) { saidPlayer = true; line('L3.2', null, { at: [0.3, 0.62, 0.4] }).catch(() => {}); }
      if (!halfDone && k >= 0.5) {
        // halfway: one note, freeze, one eye opens and closes. No words.
        halfDone = true; frozen = true; drag = false;
        S.pluck(S.note(4, 1), { vol: 0.3 });
        freezeWorld(); G.screen.game.classList.add('frozen');
        n.feel('vitarka', 0.6);
        n.emote && n.emote('!');
        gsap.delayedCall(2.5, () => { thawWorld(); G.screen.game.classList.remove('frozen'); n.feel('sleepy', 1); frozen = false; });
      }
      if (stir.v >= 1) finish(false);
      else if (k >= 1) finish(true);
    });
    onClear(() => { stop(); if (frozen) { thawWorld(); G.screen.game.classList.remove('frozen'); } });
  });
}
const L3 = {
  id: 'L3', title: 'Stage 3: the grab', ...PLACE,
  async run() {
    const T = await throne(), { r, n } = T;
    r.x = G.world.X(0.76); r.face(1);
    await A_(shot(n, { zoom: 2, aim: 'body', at: [0.55, 0.55], over: 1.5 })); // push in to the lap
    line('L3.1', null, { at: [0.3, 0.62, 0.4] }).catch(() => {});
    await untilWon(T, async () => { if (T.lap) T.lap.off = 0; return grab(T); });
    T.lap && T.lap.remove(); T.lap = null;
    await wait(0.5);
  },
};

/* ---------- L4: the rewrite ---------- */
const L4 = {
  id: 'L4', title: 'Stage 4: the rewrite', ...PLACE,
  async run() {
    const T = await throne(), { r, heads } = T;
    if (T.lap) { T.lap.remove(); T.lap = null; }
    sleepOff(T);
    r.pose('stand', { duration: 0.3 }); r.face(-1);
    const rv = carryVeena(r);
    shot(r, { size: 0.7, aim: 'body', at: [0.45, 0.58] }); // low angle
    r.feel('garva', 0.9);
    await wait(1);
    prompt('Tap to pluck.', 'bottom');
    await tapOrWait(TEST ? 0.6 : 1e6, 0.3);
    prompt('');
    cue('mahati.pluck'); cue('glitch'); cue('chiptune');
    const unpix = pixelate();
    await wait(3);
    unpix();
    // the crown grows
    const crown = svgEl('path', { d: 'M-40,0 L-46,-46 L-22,-20 L0,-60 L22,-20 L46,-46 L40,0 Z', fill: '#e8b23a', stroke: '#2a1d17', 'stroke-width': 3 }, G.over);
    const cs = { s: 0.35 };
    const place = each(() => crown.setAttribute('transform', `translate(${r.x},${r.y - 262 * r.scale}) scale(${cs.s})`));
    onClear(() => { place(); crown.remove(); });
    gsap.to(cs, { s: 0.9, duration: 3, ease: 'power2.out' });
    await line('L4.1', r, { at: [0.08, 0.18, 0.3] });
    heads.get(1).react('bibhatsa');
    await line('L4.2', r, { at: [0.6, 0.18, 0.3] });
    heads.get(7).react('bibhatsa');
    shot(r, { size: 1.2, aim: 'head', at: [0.5, 0.42], over: 0.5 });
    await line('L4.3', r, { emotion: 'raudra' });
    prompt('Tap.', 'bottom');
    await tapOrWait(TEST ? 0.6 : 1e6, 0.3);
    prompt('');
    // the frame tears; he is gone
    cue('tear');
    tornBurst(r.x, r.y - 120);
    const tear = svgEl('path', { d: `M${r.x},${r.y - 400} l-30,90 l40,60 l-50,110 l30,90 l-10,60`, class: 'tear-line', stroke: '#fff3c4', 'stroke-width': 10, fill: 'none' }, G.over);
    onClear(() => tear.remove());
    G.state = G.state || {};
    G.state.tear = { x: r.x, y: r.y, el: tear };
    rv.remove(); place(); crown.remove();
    try { G.world.fadeFigure ? G.world.fadeFigure(r, 0.4) : (r.root.style.opacity = 0); } catch (e) { r.root.style.opacity = 0; }
    await wait(2);
  },
};

/* ---------- L5: the empty lap ---------- */
const L5 = {
  id: 'L5', title: 'Narada wakes. Ravana and Mahati are gone', ...PLACE,
  async run() {
    const T = await throne(), { n } = T;
    if (T.r && T.r.root) T.r.root.style.opacity = 0;
    if (T.lap) { T.lap.remove(); T.lap = null; }
    clearHud();
    shot(null);
    n.feel('sleepy', 1);
    await wait(2); // snores
    n.pose('point', { duration: 0.4 }); // his hand pats an empty lap
    await wait(1);
    sleepOff(T); n._asleep = false;
    cue('whoosh');
    await A_(shot(n, { size: 2.2, aim: 'head', at: [0.5, 0.4], over: 0.2, ease: 'power3.in' })); // crash zoom
    n.react('avega', 1);
    await wait(0.8);
    const tx = (G.state && G.state.tear && G.state.tear.x) || G.world.X(0.76);
    cue('whoosh');
    await A_(shot({ x: tx, y: G.GY - 200 }, { zoom: 1.6, over: 0.35, ease: 'power3.inOut' })); // whip to the closing tear
    await wait(1.1);
    shot(n, { size: 1.2, aim: 'head', at: [0.6, 0.38] });
    n.pose('stand', { duration: 0.3 });
    await line('L5.1', n, { emotion: 'nirveda' });
    await line('L5.2', n, { emotion: 'vrida' });
    prompt('Tap to dive.', 'bottom');
    await tapOrWait(TEST ? 0.5 : 1e6, 0.3);
    prompt('');
    n.face(n.x < tx ? 1 : -1);
    n.pose('leap', { duration: 0.2 });
    cue('whoosh.down');
    await A_(new Promise((r) => gsap.to(n, { x: tx, y: G.GY - 200, scale: n.scale * 0.2, duration: 1, ease: 'power2.in', onComplete: r })));
  },
};

export default [L0, L1, L2, L3, L4, L5];
