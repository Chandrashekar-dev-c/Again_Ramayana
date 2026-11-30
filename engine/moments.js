// The moment model (V8, M1, M2): borrow a moment. Things in a room carry moments; in a freeze Narada lifts a moment
// off one thing and lends it to another; on thaw each lent moment plays out (engine/moment-fx.js) and the room reads
// what happened.
//   moments   the 11 canonical tags below, owned by the storyboard
//   own       a moment that is really the thing's (a falling pot's falling)
//   purple    a false moment a head painted on; it shows only in a freeze, with a violet shimmer and dotted edge
//   gold      sacred things (and a per-chapter list): their OWN moments can never be lifted; purple painted on a gold
//             thing can be. Touching gold ripples its halo and nothing lifts.
//   sealed    ink-blotted by a head (U13): its moments show but can't be lifted this room
// Verbs (M2) are operations, not moments, each switched on by a chapter flag (flags in the save):
//   chain     a lent moment can be lifted again off its new holder in the same breath (U7)
//   reverse   tap the held card to flip it: the moment plays backwards (U8). Kept on the card and the lend as '-tag'
//   two       one card above each hand (U6). A touch lifts while a hand is free and the thing has something to lift;
//             otherwise it lends the newest card
//   fragments stored moments in the deck, dragged onto a thing outside a freeze and spent at once (U12)
// Reach: horizontal, mid layer only; sky things are reachable from anywhere (M3). The glow set is fixed when the
// freeze starts: what glows then is what can be touched in that freeze.
import { G, gsap, svgEl } from './game.js';
import { cue } from './audio.js';
import { setLift } from './height.js';

export const MOMENTS = ['stillness', 'falling', 'sound', 'hush', 'weight', 'floating', 'slam', 'heat', 'cool', 'force', 'smallness'];
export const SACRED = ['rama', 'sita', 'lakshmana', 'hanuman', 'sacred-fire', 'bow', 'bridge'];
// placeholder icons (simple marks, to be replaced by the friends' card art)
const ICON = {
  stillness: 'M-6,-9 h12 M-6,9 h12 M-5,-9 l10,18 M5,-9 l-10,18', // an hourglass: (||) read as the pause button falling: 'M0,-9 v16 M-6,1 l6,7 l6,-7', sound: 'M-8,-3 h4 l6,-6 v18 l-6,-6 h-4z M6,-5 q4,5 0,10',
  hush: 'M-8,0 h16 M-5,-6 l10,12', weight: 'M-8,8 h16 l-3,-12 h-10z M-2,-8 h4', floating: 'M0,9 v-16 M-6,-1 l6,-7 l6,7',
  slam: 'M-9,-9 l18,18 M9,-9 l-18,18', heat: 'M0,9 c-8,-4 -4,-10 0,-18 c4,8 8,14 0,18z', cool: 'M0,-9 v18 M-8,-5 l16,10 M-8,5 l16,-10',
  force: 'M-9,0 h14 M1,-6 l6,6 l-6,6', smallness: 'M-3,-3 h6 v6 h-6z M-9,-9 l4,4 M9,9 l-4,-4',
};
/** '-slam' is slam played backwards. */
export const parseTag = (s) => (s[0] === '-' ? { tag: s.slice(1), rev: true } : { tag: s, rev: false });
export const icon = (tag, parent, x = 0, y = 0, s = 1) => {
  const { tag: t, rev } = parseTag(tag);
  const g = svgEl('g', { transform: `translate(${x},${y}) scale(${s})`, class: 'm-icon' + (rev ? ' rev' : '') }, parent);
  svgEl('circle', { r: 13, fill: rev ? '#e2d6f2' : '#fbf3e2', stroke: '#2a1d17', 'stroke-width': 2 }, g);
  svgEl('path', { d: ICON[t] || 'M0,0', fill: 'none', stroke: '#2a1d17', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: rev ? 'rotate(180)' : '' }, g);
  return g;
};

/**
 * A thing in a room that can hold moments.
 * spec: { id, name, x, y, w, h, moments: [{ tag, purple }], gold, sacredKind, sky, fig (a Bhava figure or any {x, y}),
 *         el (an SVG group drawn around its foot at 0,0: the Thing places it), on: { tag(fx) } (own reaction to a lent
 *         moment, instead of the default), dir (1 | -1, which way force pushes it) }
 * x, y are its centre in stage units; w, h its touch box. sx, sy, rot, tint are its drawn scale, turn and colour.
 */
export class Thing {
  constructor(spec) {
    Object.assign(this, { moments: [], gold: false, lent: [], w: 80, h: 80, sx: 1, sy: 1, rot: 0 }, spec);
    if (this.sacredKind && SACRED.includes(this.sacredKind)) this.gold = true;
    this.draw();
  }
  get cx() { return this.fig ? this.fig.x : this.x; }
  get cy() { return this.fig ? (this.fig.headPos ? (this.fig.y + this.fig.headPos.y) / 2 : this.fig.y - this.h / 2) : this.y; }
  /** its lowest point: where it stands */
  get foot() { return this.fig ? this.fig.y : this.y + this.h / 2; }
  set foot(v) {
    if (this.fig && this.fig.pose) setLift(this.fig, Math.max(0, G.world.groundAt(this.fig.x) - v));
    else if (!this.fig) { this.y = v - this.h / 2; this.draw(); }
  }
  moveX(v) { if (this.fig) this.fig.x = v; else { this.x = v; this.draw(); } }
  draw() {
    if (!this.el || this.fig) return;
    this.el.setAttribute('transform', `translate(${this.x.toFixed(1)},${(this.y + this.h / 2).toFixed(1)}) rotate(${this.rot.toFixed(1)}) scale(${this.sx.toFixed(3)},${this.sy.toFixed(3)})`);
  }
  /** moments that can be lifted: everything on a normal thing, only purple on a gold one, nothing while sealed;
   *  with chain on, what was lent to it this freeze too */
  liftable(chain = false) {
    if (this.sealed) return [];
    const own = this.moments.filter((m) => !this.gold || m.purple);
    return chain ? this.lent.map((s) => ({ ...parseTag(s), lent: true })).reverse().concat(own) : own; // the newest lend first: that is the chain
  }
  has(tag) { return this.moments.some((m) => m.tag === tag) || this.lent.includes(tag); }
}

/**
 * The moments in one room: things, the cards in Narada's hands, the glow set, lifting and lending.
 * room: { things: [Thing], reach (stage units, default 2000 = the whole mid layer), narada (front-stage figure),
 *         flags: { chain, reverse, two }, onRefuse(t), onLend(tag, t) }
 */
export class Moments {
  constructor(room) {
    this.room = room; this.things = room.things; this.hands = []; this.glow = new Set(); this.marks = new Map(); this.log = [];
    this.flags = room.flags || {};
    this.layer = svgEl('g', { class: 'moments' }, G.over);
  }
  /** the first card held (one-hand rooms hold only this one) */
  get card() { return this.hands[0] || null; }
  /** At freeze start: fix which things glow (in reach, or in the sky). */
  freezeStart(narX) {
    const reach = this.room.reach ?? 2000;
    this.glow = new Set(this.things.filter((t) => t.sky || Math.abs(t.cx - narX) <= reach));
    this.chainN = 0;
    for (const t of this.glow) this.mark(t);
  }
  freezeEnd() { for (const m of this.marks.values()) m.remove(); this.marks.clear(); this.glow.clear(); }
  mark(t) {
    const old = this.marks.get(t); if (old) old.remove();
    const g = svgEl('g', { class: 'm-mark' + (t.gold ? ' gold' : '') + (t.sealed ? ' sealed' : '') }, this.layer);
    const lift = t.liftable(this.flags.chain);
    if (t.gold) svgEl('ellipse', { cx: t.cx, cy: t.cy, rx: t.w * 0.75, ry: t.h * 0.7, class: 'halo' }, g);
    if (t.sealed) svgEl('ellipse', { cx: t.cx, cy: t.cy, rx: t.w * 0.65, ry: t.h * 0.6, class: 'ink' }, g);
    else if (lift.length) {
      svgEl('ellipse', { cx: t.cx, cy: t.cy, rx: t.w * 0.65, ry: t.h * 0.6, class: lift.some((m) => m.purple) ? 'purple' : 'soft' }, g);
      // what each glowing thing would give, as small badges over it, so the player can plan before the breath runs out
      const n = lift.length, y = t.cy - t.h * 0.6 - 16;
      lift.forEach((m, i) => { const b = icon((m.rev ? '-' : '') + m.tag, g, t.cx + (i - (n - 1) / 2) * 22, y, 0.7); b.classList.add('badge'); if (m.purple) b.classList.add('badge-p'); });
    }
    this.marks.set(t, g);
  }
  /** The thing under a point (stage units), if it glows this freeze. */
  hit(x, y) {
    let best = null, bd = 1e9;
    for (const t of this.glow) {
      const dx = Math.abs(x - t.cx) / (t.w * 0.8), dy = Math.abs(y - t.cy) / (t.h * 0.8);
      const d = Math.max(dx, dy);
      if (d < 1 && d < bd) { best = t; bd = d; }
    }
    return best;
  }
  /** Is a point (stage units) on a held card? Returns its index. */
  hitCard(x, y) {
    const n = this.room.narada;
    for (let i = 0; i < this.hands.length; i++) { const p = this.cardPos(i); if (Math.hypot(x - p.x, y - p.y) < 40 * (n ? n.scale / G.SC : 1) + 10) return i; }
    return -1;
  }
  cardPos(i) {
    const n = this.room.narada, two = this.hands.length > 1;
    return { x: n.x + (two ? (i ? 46 : -46) : 0) * n.scale, y: n.y - 260 * n.scale };
  }
  /** Touch a thing in a freeze: lift or lend (see the verbs above). Returns what happened. */
  touch(t) {
    if (!t) return null;
    const cap = this.flags.two ? 2 : 1, lift = t.liftable(this.flags.chain);
    const canLift = this.hands.length < cap && lift.length > 0;
    if (canLift) return this.lift(t, lift[0]);
    if (!this.hands.length) { this.refuse(t); return { refused: t }; }
    if (t.gold || t.sealed) { this.refuse(t); return { refused: t }; } // nothing is lent to the sacred, or to ink
    const c = this.hands[this.hands.length - 1];
    if (t === c.from && !c.rev) return null; // putting it back unchanged is just not lending
    return this.lend(c, t);
  }
  lift(t, m) {
    if (m.lent) t.lent.splice(t.lent.indexOf((m.rev ? '-' : '') + m.tag), 1);
    else t.moments.splice(t.moments.indexOf(m), 1);
    const c = { tag: m.tag, from: t, purple: !!m.purple, rev: !!m.rev, chained: !!m.lent };
    this.hands.push(c);
    this.log.push({ lift: m.tag, from: t.id, chain: c.chained || undefined });
    cue('lift');
    this.showCard(c, t);
    this.mark(t);
    return { lifted: m.tag, from: t, chain: c.chained };
  }
  lend(c, t) {
    const key = (c.rev ? '-' : '') + c.tag;
    t.lent.push(key);
    if (c.chained) this.chainN++;
    this.log.push({ lend: c.tag, rev: c.rev || undefined, to: t.id, from: c.from.id, chain: c.chained ? this.chainN : undefined });
    this.hands.splice(this.hands.indexOf(c), 1);
    cue('lend');
    this.flyCardTo(c, t, key);
    this.mark(t);
    this.room.onLend && this.room.onLend(key, t);
    return { lent: c.tag, rev: c.rev, to: t, from: c.from };
  }
  /** Reverse (U8): flip a held card. Needs the reverse flag. */
  flip(i = this.hands.length - 1) {
    const c = this.hands[i];
    if (!c || !this.flags.reverse) return false;
    c.rev = !c.rev;
    cue('rewind.tick');
    const old = c.el; c.el = this.cardIcon(c);
    old && old.remove();
    gsap.fromTo(c.el, { scaleX: 0.1 }, { scaleX: 1, duration: 0.25, transformOrigin: 'center' });
    this.log.push({ flip: c.tag, rev: c.rev });
    return true;
  }
  refuse(t) {
    cue('refuse');
    const m = this.marks.get(t);
    if (m) gsap.fromTo(m, { scale: 1, transformOrigin: `${t.cx}px ${t.cy}px` }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1 });
    this.room.onRefuse && this.room.onRefuse(t);
  }
  cardIcon(c) { const g = svgEl('g', {}, this.host()); icon((c.rev ? '-' : '') + c.tag, g, 0, 0, 1.4); return g; }
  host() { return (this._host ||= svgEl('g', { class: 'cards' }, G.frontOver)); }
  /** The lifted moment peels off as a small card that rides above Narada's hand. */
  showCard(c, from) {
    c.el = this.cardIcon(c);
    const i = this.hands.indexOf(c);
    gsap.fromTo(c.el, { x: from.cx, y: from.cy }, { x: () => this.cardPos(i).x, y: () => this.cardPos(i).y, duration: 0.5, ease: 'power2.out', onComplete: () => { c.flown = true; } });
    if (!this._ride) {
      const n = this.room.narada;
      this._ride = n.stage.on('tick', () => this.hands.forEach((h, k) => { if (h.flown && h.el && !gsap.isTweening(h.el)) { const p = this.cardPos(k); gsap.set(h.el, { x: p.x, y: p.y }); } }));
    }
  }
  flyCardTo(c, t, key) {
    const el = c.el;
    if (el) gsap.to(el, { x: t.cx, y: t.cy - t.h * 0.6, duration: 0.5, ease: 'power2.in', onComplete: () => el.remove() });
    // the lent thing carries the icon until thaw
    const ic = icon(key, this.layer, t.cx, t.cy - t.h * 0.6 - 26 * (t.lent.length - 1), 1);
    ic.classList.add('lent');
    (this.lentIcons ||= []).push(ic);
  }
  /** After thaw: clear lent icons; an unspent card flies home to its source (U6). */
  settle() {
    for (const ic of this.lentIcons || []) ic.remove();
    this.lentIcons = [];
    for (const c of this.hands) {
      if (c.chained) c.from.lent.push((c.rev ? '-' : '') + c.tag); else c.from.moments.push({ tag: c.tag, purple: c.purple });
      if (c.el) { const el = c.el; gsap.to(el, { x: c.from.cx, y: c.from.cy, opacity: 0, duration: 0.45, ease: 'power2.in', onComplete: () => el.remove() }); }
    }
    this.hands = [];
  }
  /** Ink (U13): seal every thing that carries tag, for this room. Returns the sealed things. */
  inkBlot(tag) {
    const hit = this.things.filter((t) => !t.gold && t.moments.some((m) => m.tag === tag));
    for (const t of hit) { t.sealed = true; splat(this.layer, t.cx, t.cy); }
    return hit;
  }
  destroy() { this.freezeEnd(); this.settle(); this._ride && this._ride(); this.layer.remove(); this._host && this._host.remove(); }
  snapshot() { return this.things.map((t) => ({ id: t.id, moments: t.moments.map((m) => ({ ...m })), lent: [...t.lent] })); }
  restore(s) { for (const r of s) { const t = this.things.find((q) => q.id === r.id); if (t) { t.moments = r.moments.map((m) => ({ ...m })); t.lent = [...r.lent]; } } }
}

/** A purple ink splat that drips onto a source (U13). */
export function splat(layer, x, y) {
  const g = svgEl('g', { class: 'ink-splat', transform: `translate(${x},${y})` }, layer);
  const pts = [];
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, r = (k % 2 ? 18 : 34) * (0.8 + ((k * 37) % 10) / 25); pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`); }
  svgEl('polygon', { points: pts.join(' '), fill: 'rgba(110,40,150,.78)' }, g);
  for (const dx of [-10, 6, 16]) svgEl('path', { d: `M${dx},20 q2,${18 + dx} 0,${30 + dx}`, stroke: 'rgba(110,40,150,.78)', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
  gsap.from(g, { scale: 0.1, duration: 0.35, ease: 'back.out', svgOrigin: `${x} ${y}` });
  return g;
}
