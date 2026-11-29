// A room (U1): one side-on screen, read left to right. Narada walks in from the left; a string glows where he can
// freeze; sources of moments on one side, the problem on the other; the exit on the right.
// The player taps the ground to walk, taps the string to freeze, taps things in the freeze to lift and lend, taps
// the string again (or runs out of breath) to thaw. A fail rewinds (V10).
//
// A room definition (content/rooms/*.js) gives data plus its own staging:
//   { id, place, time, breath, string: { x }, start: { x }, ground: { surfaces, ceiling }, hint: { thing, line },
//     build(R)   make the things (R.thing(spec)) and the cast; return nothing
//     intro(R)   the opening beat (the cart breaks loose)
//     tick(R, dt) the problem moving while the world runs (call R.fail() when it wins)
//     thaw(R)    read what was lent (thing.lent) and play the outcome; return 'solved' | 'fail' | null
//     take(R) / give(R, s)  the room's own state for rewind snapshots }
import * as Bhava from 'bhava-js';
import { G, gsap, wait, A_, guard, each, svgEl, div, onClear, Abort } from './game.js';
import { clocks } from './clocks.js';
import { on as onInput } from './input.js';
import { startFreeze } from './freeze.js';
import { Moments, Thing } from './moments.js';
import { Ground } from './ground.js';
import { Rewinder } from './rewind.js';
import { line } from './lines.js';
import { cue } from './audio.js';
import { carryVeena } from './scene.js';

export class Room {
  constructor(def) {
    this.def = def; this.things = []; this.state = {}; this.frozen = null; this.done = false; this.fails = 0;
    this.ground = new Ground(def.ground);
  }
  thing(spec) { const t = new Thing(spec); this.things.push(t); return t; }
  /** stage units from a tap (fractions of the frame), through the camera */
  toStage(p) {
    const c = G.cam, cx = G.world.cam.x || 0, cy = G.world.cam.y || 0;
    return { x: ((p.x - c.tx) / c.z) * G.W + cx, y: ((p.y - c.ty) / c.z) * G.H + cy };
  }
  /** Play the room until it is solved. */
  async play() {
    const d = this.def, run = G.run;
    // Narada lives on his own stage so a freeze never stops him; his feet follow the world's ground
    const n = (this.narada = new Bhava.Figure(G.front, 'narada', { x: (d.start?.x ?? 0.04) * G.W, scale: G.SC }));
    n.face(1); n.angleMode = 'auto';
    this.veena = carryVeena(n);
    const lift = { v: 0 };
    this.naradaLift = lift;
    each(() => { n.y = this.ground.floorBelow(n.x, n.y - 40) - lift.v; });
    onClear(() => { try { n.destroy(); } catch (e) { /* gone */ } });
    this.moments = new Moments({ things: this.things, narada: n, reach: d.reach, onRefuse: (t) => this.refused(t) });
    onClear(() => this.moments.destroy());
    d.build(this);
    this.drawString();
    this.rewinder = new Rewinder(() => ({ room: d.take ? d.take(this) : null, m: this.moments.snapshot() }), (s) => this.restore(s));
    // walk in from the left
    await A_(n.walkTo((d.start?.walk ?? 0.12) * G.W, { speed: 140 }));
    if (d.intro) await d.intro(this);
    this.bindInput();
    if (d.tick) each((dt) => { if (!clocks.frozen && !this.busy && !this.done) d.tick(this, dt); });
    await new Promise((res, rej) => { this.solved = res; this.abort = rej; each(() => { if (run !== G.run) rej(new Abort()); }); });
    guard(run);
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
      if (onString) { this.frozen.thaw('player'); return; }
      const t = this.moments.hit(s.x, s.y);
      if (!t) { this.walk(s.x); return; }
      this.busy = true;
      try {
        await this.walk(t.cx - 70 * Math.sign(t.cx - n.x || 1), 260);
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
    n.face(to > n.x ? 1 : -1);
    return n.walkTo(to, { speed }).catch(() => {});
  }
  async freeze() {
    const n = this.narada, d = this.def;
    this.busy = true;
    await this.walk(this.stringX - 40, 220);
    n.face(1);
    n.pose('point', { duration: 0.15 });
    this.busy = false;
    const f = (this.frozen = startFreeze({ breath: d.breath ?? 8 }));
    if (!f) return;
    this.moments.freezeStart(n.x);
    this.showHint(true);
    const why = await f.done;
    this.showHint(false);
    this.moments.freezeEnd();
    this.frozen = null;
    n.pose('stand', { duration: 0.2 });
    this.busy = true;
    let out = null;
    try { out = d.thaw ? await d.thaw(this, why) : null; } finally { this.busy = false; }
    this.moments.settle();
    if (out === 'solved') { this.done = true; cue('chime'); this.solved(); }
    else if (out === 'fail') await this.fail();
  }
  async fail() {
    if (this.failing) return;
    this.failing = true; this.busy = true; this.fails++;
    if (this.frozen) this.frozen.thaw('fail');
    try {
      if (this.def.failBeat) await this.def.failBeat(this);
      await this.rewinder.fail();
    } finally { this.failing = false; this.busy = false; }
  }
  async restore(s) {
    this.moments.settle();
    this.moments.restore(s.m);
    for (const t of this.things) t.lent = [];
    if (this.def.give) await this.def.give(this, s.room);
  }
  refused(t) {
    if (this.saidGold) return;
    this.saidGold = true;
    line('U3.1', this.narada).catch(() => {});
  }
  showHint(on) {
    const h = this.def.hint;
    if (!h) return;
    if (!on) { this.hintBtn && this.hintBtn.remove(); this.hintBtn = null; return; }
    const b = (this.hintBtn = div('hint-btn ui', G.screen.hud, '?'));
    b.title = 'Hint';
    b.onpointerdown = async (e) => {
      e.stopPropagation(); b.remove();
      const t = this.things.find((q) => q.id === h.thing), n = this.narada;
      this.busy = true;
      try {
        await this.walk(t.cx - 80, 240);
        n.pose('point', { duration: 0.2 });
        n.lookAt(t.cx, t.cy);
        if (h.line) await line(h.line, n, { kind: 'card' });
      } catch (err) { if (!err.abort) throw err; } finally { this.busy = false; n.pose('stand', { duration: 0.2 }); }
    };
  }
}
export { gsap };
