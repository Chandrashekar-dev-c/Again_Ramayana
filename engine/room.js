// A room (U1): one side-on screen, read left to right. Narada walks in from the left; a string glows where he can
// freeze; sources of moments on one side, the problem on the other; the exit on the right.
// The player taps the ground to walk, taps the string to freeze, taps things in the freeze to lift and lend (and a
// held card to flip it, once reverse is unlocked), taps the string again (or runs out of breath) to thaw. On thaw
// every lent moment plays out (engine/moment-fx.js), then the room reads the result. A fail rewinds (V10).
//
// A room definition (content/rooms/*.js) gives data plus its own staging:
//   { id, place, time, breath, string: { x }, start: { x }, ground: { surfaces, ceiling, slopes, water }, reach,
//     hint: { thing, line }, flags: { chain, reverse, two } (on top of the saved profile's),
//     ink: { tag: lineId } (U13: the head ink-blots the player's favourite moment, with that line), fragment: tag,
//     build(R)   make the things (R.thing(spec)) and the cast; return nothing
//     intro(R)   the opening beat (the cart breaks loose)
//     tick(R, dt) the problem moving while the world runs (call R.fail() when it wins)
//     thaw(R)    read what was lent (thing.lent) after it played; return 'solved' | 'fail' | null
//     tear: { line, map }  what the tear shows when the room fails (engine/tear.js)
//     take(R) / give(R, s)  the room's own state for rewind snapshots }
import * as Bhava from 'bhava-js';
import { G, gsap, wait, A_, guard, each, svgEl, div, onClear, Abort } from './game.js';
import { clocks } from './clocks.js';
import { on as onInput } from './input.js';
import { startFreeze } from './freeze.js';
import { Moments, Thing, icon } from './moments.js';
import { playLent, playMoment } from './moment-fx.js';
import { Ground } from './ground.js';
import { Rewinder } from './rewind.js';
import { line } from './lines.js';
import { cue } from './audio.js';
import { carryVeena } from './scene.js';
import { P, habit, favourite, addFragment, loadProfile } from './profile.js';
import { deck } from './deck.js';
import { tear } from './tear.js';

export class Room {
  constructor(def) {
    this.def = def; this.things = []; this.state = {}; this.frozen = null; this.done = false; this.fails = 0; this.breaths = 0;
    this.ground = new Ground(typeof def.ground === 'function' ? def.ground() : def.ground); // a function when it needs stage units
  }
  thing(spec) { const t = new Thing(spec); this.things.push(t); return t; }
  /** stage units from a tap (fractions of the frame), through the camera */
  toStage(p) {
    const c = G.cam, cx = G.world.cam.x || 0, cy = G.world.cam.y || 0;
    return { x: ((p.x - c.tx) / c.z) * G.W + cx, y: ((p.y - c.ty) / c.z) * G.H + cy };
  }
  /** Any thing under a point, glowing or not (fragments can go anywhere in the room). */
  thingAt(x, y) { return this.things.find((t) => Math.abs(x - t.cx) < t.w * 0.8 && Math.abs(y - t.cy) < t.h * 0.8) || null; }
  /** Play the room until it is solved. */
  async play() {
    const d = this.def, run = G.run;
    await loadProfile();
    G.room = this;
    onClear(() => { if (G.room === this) G.room = null; });
    // Narada lives on his own stage so a freeze never stops him; his feet follow the world's ground
    const n = (this.narada = new Bhava.Figure(G.front, 'narada', { x: (d.start?.x ?? 0.04) * G.W, scale: G.SC }));
    n.face(1); n.angleMode = 'auto';
    this.veena = carryVeena(n);
    const lift = { v: 0 };
    this.naradaLift = lift;
    each(() => { n.y = this.ground.floorBelow(n.x, n.y - 40) - lift.v; });
    onClear(() => { try { n.destroy(); } catch (e) { /* gone */ } });
    this.flags = { ...P.flags, ...(d.flags || {}) };
    this.moments = new Moments({ things: this.things, narada: n, reach: d.reach, flags: this.flags, onRefuse: (t) => this.refused(t), onLend: (k, t) => habit('lend', k) });
    onClear(() => this.moments.destroy());
    d.build(this);
    this.drawString();
    if (P.fragments.length || d.deck) this.deck = deck(this);
    this.rewinder = new Rewinder(() => ({ room: d.take ? d.take(this) : null, m: this.moments.snapshot() }), (s) => this.restore(s));
    // walk in from the left
    await A_(n.walkTo((d.start?.walk ?? 0.12) * G.W, { speed: 140 }));
    // the room can be solved from here on (even during the intro), so the promise exists before anything plays
    const solved = new Promise((res, rej) => { this.solved = res; this.abort = rej; each(() => { if (run !== G.run) rej(new Abort()); }); });
    solved.catch(() => {});
    await this.inkBlot();
    if (d.intro) await d.intro(this);
    this.bindInput();
    if (d.tick) each((dt) => { if (!clocks.frozen && !this.busy && !this.done) d.tick(this, dt); });
    await solved;
    guard(run);
    await this.cleared();
  }
  /** U13: the moment the player lends most is splashed with ink in a room that asks for it; the head whispers. */
  async inkBlot() {
    const ink = this.def.ink;
    if (!ink) return;
    const fav = favourite('lend');
    if (!fav || !ink[fav]) return;
    const hit = this.moments.inkBlot(fav);
    if (!hit.length) return;
    cue('splat');
    await wait(1);
    await line(ink[fav], null).catch((e) => { if (!e.abort) throw e; });
  }
  drawString() {
    const x = this.def.string.x * G.W, y = this.ground.ground(x);
    const g = (this.stringEl = svgEl('g', { class: 'room-string' }, G.over));
    svgEl('rect', { x: x - 2.5, y: y - 220, width: 5, height: 210, rx: 2.5, class: 'str' }, g); // a rect, not a line: a zero-width box would clip its glow
    svgEl('circle', { cx: x, cy: y - 230, r: 9, class: 'knob' }, g);
    this.stringX = x;
  }
  bindInput() {
    const offTap = onInput('tap', (p) => this.onTap(p));
    onClear(offTap);
  }
  async onTap(p) {
    if (this.busy || this.done) return;
    const s = this.toStage(p), n = this.narada;
    const onString = Math.abs(s.x - this.stringX) < 46 && s.y > this.ground.ground(this.stringX) - 260;
    if (this.frozen) {
      const ci = this.moments.hitCard(s.x, s.y);
      if (ci >= 0 && this.moments.flip(ci)) return; // reverse: tap the held card to flip it
      if (onString) { this.frozen.thaw('player'); return; }
      const t = this.moments.hit(s.x, s.y);
      if (!t) { this.walk(s.x); return; }
      this.busy = true;
      try {
        await this.walk(t.cx - (t.stand ?? 70) * Math.sign(t.cx - n.x || 1), 260); // t.stand: how far from its centre to stop (a long body)
        n.pose('point', { duration: 0.15 });
        const r = this.moments.touch(t);
        this.def.onTouch && this.def.onTouch(this, r);
        await wait(0.3, 'wall');
        n.pose('stand', { duration: 0.2 });
      } finally { this.busy = false; }
      return;
    }
    if (onString) { await this.freeze(); return; }
    this.walk(s.x);
  }
  walk(x, speed = 170) {
    const n = this.narada, to = this.ground.clampX(x);
    this.walks = (this.walks || 0) + 1;
    n.face(to > n.x ? 1 : -1);
    return n.walkTo(to, { speed }).catch(() => {});
  }
  async freeze() {
    const n = this.narada, d = this.def;
    // the world stops the moment the string is touched; Narada steps up to it inside the freeze (he lives on his
    // own stage), and the glow set is read from where he will stand
    const f = (this.frozen = startFreeze({ breath: d.breath ?? 8 }));
    if (!f) return;
    const at = this.ground.clampX(this.stringX - 40);
    const arrive = Math.abs(n.x - at) > 4 ? this.walk(at, 320) : Promise.resolve(), w = this.walks;
    arrive.then(() => { if (this.frozen === f && this.walks === w) { n.face(1); n.pose('point', { duration: 0.15 }); } });
    this.breaths++;
    this.moments.freezeStart(at);
    this.showHint(true);
    const why = await f.done;
    this.showHint(false);
    this.moments.freezeEnd();
    this.frozen = null;
    n.pose('stand', { duration: 0.2 });
    this.moments.settle(); // a card still held flies home
    try { await this.resolve(why); } catch (e) { if (!e || !e.abort) throw e; } // the scene was skipped mid-thaw: nothing left to resolve
  }
  /** Play what was lent, then let the room read it. */
  async resolve(why) {
    this.busy = true;
    let out = null;
    try {
      await playLent(this);
      out = this.def.thaw ? await this.def.thaw(this, why) : null;
    } finally { this.busy = false; }
    for (const t of this.things) t.lent = [];
    if (out === 'solved') { this.done = true; cue('chime'); this.solved(); }
    else if (out === 'fail') await this.fail();
  }
  /** A fragment dragged from the deck (U12): it plays at once, outside a freeze. */
  async lendFragment(t, tag) {
    if (this.busy || this.done) return;
    this.moments.log.push({ fragment: tag, to: t.id });
    habit('lend', tag);
    t.lent.push(tag);
    await this.resolve('fragment');
  }
  async fail() {
    if (this.failing) return;
    this.failing = true; this.busy = true; this.fails++;
    if (this.frozen) this.frozen.thaw('fail');
    try {
      if (this.def.failBeat) await this.def.failBeat(this);
      if (this.def.tear) await tear(this.def.tear); // TR*: the wrong Ramayana, for a moment
      await this.rewinder.fail();
    } finally { this.failing = false; this.busy = false; }
  }
  async restore(s) {
    this.moments.settle();
    this.moments.restore(s.m);
    for (const t of this.things) t.lent = [];
    if (this.def.give) await this.def.give(this, s.room);
  }
  /** U21: room cleared. Marks over the exit if earned (fewest breaths, no rewind) and a fragment flies to the deck. */
  async cleared() {
    const d = this.def, marks = [];
    if (this.breaths <= (d.par ?? 1)) marks.push('lungs');
    if (!this.fails) marks.push('no rewind');
    const box = div('cleared ui', G.screen.hud, marks.map((m) => `<span class="mark">${m === 'lungs' ? '◯' : '↺̸'} ${m}</span>`).join(''));
    onClear(() => box.remove());
    gsap.from(box.children, { scale: 0, duration: 0.35, stagger: 0.15, ease: 'back.out' });
    if (d.fragment) {
      addFragment(d.fragment);
      const g = icon(d.fragment, G.frontOver, G.W * 0.8, G.H * 0.4, 1.6);
      await A_(new Promise((r) => gsap.to(g, { x: G.W * 0.06, y: G.H * 0.9, scale: 0.8, duration: 1, ease: 'power2.in', onComplete: () => { g.remove(); r(); } })));
      this.deck ? this.deck.draw() : (this.deck = deck(this));
    } else await wait(1);
    habit('room', marks.length === 2 ? 'clean' : 'messy');
  }
  refused(t) {
    if (t.sealed || this.saidGold) return;
    this.saidGold = true;
    line('U3.1', this.narada).catch(() => {});
  }
  /** The hint (U10): Narada walks to the room's hint thing and points, with one dry line. Used by the freeze's ?
   *  button and by pause (M5). */
  async hint() {
    const h = this.def.hint, n = this.narada;
    const t = h && this.things.find((q) => q.id === h.thing);
    if (!t) return;
    this.busy = true;
    try {
      await this.walk(t.cx - 80, 240);
      n.pose('point', { duration: 0.2 });
      n.lookAt(t.cx, t.cy);
      if (h.line) await line(h.line, n, { kind: 'card' });
    } catch (err) { if (!err.abort) throw err; } finally { this.busy = false; n.pose('stand', { duration: 0.2 }); }
  }
  showHint(on) {
    if (!this.def.hint) return;
    if (!on) { this.hintBtn && this.hintBtn.remove(); this.hintBtn = null; return; }
    const b = (this.hintBtn = div('hint-btn ui', G.screen.hud, '?'));
    b.title = 'Hint';
    b.onpointerdown = (e) => { e.stopPropagation(); b.remove(); this.hint(); };
  }
}
export { gsap, playMoment };
