// The moment model (V8): borrow a moment. Things in a room carry moments; in a freeze Narada lifts a moment off one
// thing and lends it to another; on thaw the room reads what was lent and plays out.
//   moments   the 11 canonical tags below, owned by the storyboard
//   own       a moment that is really the thing's (a falling pot's falling)
//   purple    a false moment a head painted on; it shows only in a freeze, with a violet shimmer and dotted edge
//   gold      sacred things (and a per-chapter list): their OWN moments can never be lifted; purple painted on a gold
//             thing can be. Touching gold ripples its halo and nothing lifts.
// Reach: horizontal, in the mid layer only (sky moments are reachable from anywhere, Stage 2). The glow set is
// fixed when the freeze starts: what glows then is what can be touched in that freeze.
// Cheap first (backlog V8): the modules for the moments the slice uses: stillness, falling, force. The others
// exist as tags with icons, and their effects arrive in Stage 2 (M1).
import { G, gsap, svgEl, div } from './game.js';
import { cue } from './audio.js';

export const MOMENTS = ['stillness', 'falling', 'sound', 'hush', 'weight', 'floating', 'slam', 'heat', 'cool', 'force', 'smallness'];
export const SACRED = ['rama', 'sita', 'lakshmana', 'hanuman', 'sacred-fire', 'bow', 'bridge'];
// placeholder icons (simple marks, to be replaced by the friends' card art)
const ICON = {
  stillness: 'M-6,-8 v16 M6,-8 v16', falling: 'M0,-9 v16 M-6,1 l6,7 l6,-7', sound: 'M-8,-3 h4 l6,-6 v18 l-6,-6 h-4z M6,-5 q4,5 0,10',
  hush: 'M-8,0 h16 M-5,-6 l10,12', weight: 'M-8,8 h16 l-3,-12 h-10z M-2,-8 h4', floating: 'M0,9 v-16 M-6,-1 l6,-7 l6,7',
  slam: 'M-9,-9 l18,18 M9,-9 l-18,18', heat: 'M0,9 c-8,-4 -4,-10 0,-18 c4,8 8,14 0,18z', cool: 'M0,-9 v18 M-8,-5 l16,10 M-8,5 l16,-10',
  force: 'M-9,0 h14 M1,-6 l6,6 l-6,6', smallness: 'M-3,-3 h6 v6 h-6z M-9,-9 l4,4 M9,9 l-4,-4',
};
export const icon = (tag, parent, x = 0, y = 0, s = 1) => {
  const g = svgEl('g', { transform: `translate(${x},${y}) scale(${s})`, class: 'm-icon' }, parent);
  svgEl('circle', { r: 13, fill: '#fbf3e2', stroke: '#2a1d17', 'stroke-width': 2 }, g);
  svgEl('path', { d: ICON[tag] || 'M0,0', fill: 'none', stroke: '#2a1d17', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  return g;
};

/**
 * A thing in a room that can hold moments.
 * spec: { id, name, x, y, w, h, moments: [{ tag, purple }], gold, sacredKind, fig (a Bhava figure or animal), el (an SVG group) }
 * x, y are its centre in stage units (y at its middle); w, h its touch box.
 */
export class Thing {
  constructor(spec) {
    Object.assign(this, { moments: [], gold: false, lent: [], w: 80, h: 80 }, spec);
    if (this.sacredKind && SACRED.includes(this.sacredKind)) this.gold = true;
  }
  get cx() { return this.fig ? this.fig.x : this.x; }
  get cy() { return this.fig ? (this.fig.headPos ? (this.fig.y + this.fig.headPos.y) / 2 : this.fig.y - this.h / 2) : this.y; }
  /** moments that can be lifted: everything on a normal thing, only purple on a gold one */
  liftable() { return this.moments.filter((m) => !this.gold || m.purple); }
  has(tag) { return this.moments.some((m) => m.tag === tag) || this.lent.includes(tag); }
}

/**
 * The moments in one room: things, the card in Narada's hand, the glow set, lifting and lending.
 * room: { things: [Thing], reach (stage units, default 2000 = the whole mid layer), narada (front-stage figure) }
 */
export class Moments {
  constructor(room) {
    this.room = room; this.things = room.things; this.card = null; this.glow = new Set(); this.marks = new Map(); this.log = [];
    this.layer = svgEl('g', { class: 'moments' }, G.over);
  }
  /** At freeze start: fix which things glow (in reach, with something to lift, or able to take a lent card). */
  freezeStart(narX) {
    const reach = this.room.reach ?? 2000;
    this.glow = new Set(this.things.filter((t) => Math.abs(t.cx - narX) <= reach));
    for (const t of this.glow) this.mark(t);
  }
  freezeEnd() { for (const m of this.marks.values()) m.remove(); this.marks.clear(); this.glow.clear(); }
  mark(t) {
    const g = svgEl('g', { class: 'm-mark' + (t.gold ? ' gold' : '') }, this.layer);
    const lift = t.liftable();
    if (t.gold) svgEl('ellipse', { cx: t.cx, cy: t.cy, rx: t.w * 0.75, ry: t.h * 0.7, class: 'halo' }, g);
    else if (lift.length) svgEl('ellipse', { cx: t.cx, cy: t.cy, rx: t.w * 0.65, ry: t.h * 0.6, class: lift.some((m) => m.purple) ? 'purple' : 'soft' }, g);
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
  /** Touch a thing in a freeze: lift if Narada's hand is empty, lend if it holds a card. Returns what happened. */
  touch(t) {
    if (!t) return null;
    if (t.gold && !(this.card === null && t.liftable().length)) { this.refuse(t); return { refused: t }; }
    if (!this.card) {
      const m = t.liftable()[0];
      if (!m) { this.refuse(t); return { refused: t }; }
      t.moments.splice(t.moments.indexOf(m), 1);
      this.card = { tag: m.tag, from: t, purple: !!m.purple };
      this.log.push({ lift: m.tag, from: t.id });
      cue('lift');
      this.showCard(t);
      return { lifted: m.tag, from: t };
    }
    const c = this.card;
    if (t === c.from) return null; // putting it back is just not lending
    t.lent.push(c.tag);
    this.log.push({ lend: c.tag, to: t.id, from: c.from.id });
    this.card = null;
    cue('lend');
    this.flyCardTo(t, c.tag);
    return { lent: c.tag, to: t, from: c.from };
  }
  refuse(t) {
    cue('refuse');
    const m = this.marks.get(t);
    if (m) gsap.fromTo(m, { scale: 1, transformOrigin: `${t.cx}px ${t.cy}px` }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1 });
    this.room.onRefuse && this.room.onRefuse(t);
  }
  /** The lifted moment peels off as a small card that rides above Narada's hand. */
  showCard(from) {
    const n = this.room.narada;
    this.cardEl && this.cardEl.remove();
    const host = svgEl('g', {}, G.frontOver);
    const ic = icon(this.card.tag, host, 0, 0, 1.4);
    this.cardEl = host;
    gsap.fromTo(ic, { x: from.cx, y: from.cy }, { x: () => n.x, y: () => n.y - 260 * n.scale, duration: 0.5, ease: 'power2.out' });
    this._ride = n.stage.on('tick', () => { if (!gsap.isTweening(ic)) ic.setAttribute('transform', `translate(${n.x},${n.y - 260 * n.scale}) scale(1.4)`); });
  }
  flyCardTo(t, tag) {
    const host = this.cardEl;
    this._ride && this._ride();
    this.cardEl = null;
    if (host) gsap.to(host.firstChild, { x: t.cx, y: t.cy - t.h * 0.6, duration: 0.5, ease: 'power2.in', onComplete: () => host.remove() });
    // the lent thing carries the icon until thaw
    const ic = icon(tag, this.layer, t.cx, t.cy - t.h * 0.6, 1);
    ic.classList.add('lent');
    this.lentIcons = (this.lentIcons || []).concat(ic);
  }
  /** After thaw: clear lent icons (the room's own outcome code has read t.lent). */
  settle() {
    for (const ic of this.lentIcons || []) ic.remove();
    this.lentIcons = [];
    if (this.card) { this.card.from.moments.push({ tag: this.card.tag, purple: this.card.purple }); this.card = null; } // an unspent card goes home
    this.cardEl && this.cardEl.remove(); this.cardEl = null; this._ride && this._ride();
  }
  destroy() { this.freezeEnd(); this.settle(); this.layer.remove(); }
  snapshot() { return this.things.map((t) => ({ id: t.id, moments: t.moments.map((m) => ({ ...m })), lent: [...t.lent] })); }
  restore(s) { for (const r of s) { const t = this.things.find((q) => q.id === r.id); if (t) { t.moments = r.moments.map((m) => ({ ...m })); t.lent = [...r.lent]; } } }
}
export { div };
