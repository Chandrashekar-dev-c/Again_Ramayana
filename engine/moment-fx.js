// What each moment does when it is lent (M1, M3). One small module per tag that plays the moment on any thing:
// a Bhava figure (its feet, its lift off the ground, its scale) or a drawn prop (a Thing with an el). A thing can
// answer a moment its own way with spec.on[tag]; otherwise these defaults run. A reversed moment (U8) plays its
// opposite: falling and floating, heat and cool, sound and hush, slam opens, stillness stirs, force pulls, weight
// lightens, smallness grows.
// The ground decides (U24, U25): falling drops to the next level below, floating rises to the next level above or
// the ceiling, weight slides only on marked slopes, force carries further downhill and dies early uphill, water
// sinks weight, holds floating and stops a fall with a splash, and nothing leaves the room.
import { G, gsap, svgEl, A_ } from './game.js';
import { cue } from './audio.js';
import { parseTag } from './moments.js';

const OPP = { falling: 'floating', floating: 'falling', heat: 'cool', cool: 'heat', sound: 'hush', hush: 'sound' };
const to = (target, vars) => A_(new Promise((r) => gsap.to(target, { ...vars, onComplete: r })));
const ease = (v, end, dur, e, onUpdate) => { const o = { v }; return to(o, { v: end, duration: dur, ease: e, onUpdate: () => onUpdate(o.v) }); };
/** Paint a figure or prop: a CSS filter on its drawing. */
function tint(t, f) { const el = t.fig ? t.fig.root : t.el; if (el) el.style.filter = f || ''; }
function scaleTo(t, k, dur = 0.5) {
  if (t.fig && t.fig.pose) return to(t.fig, { scale: t.fig.scale * k, duration: dur, ease: 'back.out' });
  const foot = t.foot; // it shrinks or grows where it stands
  t.w *= k; t.h *= k; t.y = foot - t.h / 2;
  return to(t, { sx: t.sx * k, sy: t.sy * k, duration: dur, ease: 'back.out', onUpdate: () => t.draw() });
}
function ring(x, y, color, n = 3, r = 140) {
  for (let i = 0; i < n; i++) {
    const c = svgEl('circle', { cx: x, cy: y, r: 10, fill: 'none', stroke: color, 'stroke-width': 4, opacity: 0.9 }, G.over);
    gsap.to(c, { attr: { r }, opacity: 0, duration: 0.9, delay: i * 0.18, ease: 'sine.out', onComplete: () => c.remove() });
  }
}
function puff(x, y, color = 'rgba(240,240,240,.8)', n = 6) {
  for (let i = 0; i < n; i++) {
    const c = svgEl('circle', { cx: x + (i - n / 2) * 8, cy: y, r: 8, fill: color }, G.over);
    gsap.to(c, { attr: { cy: y - 60 - i * 6, r: 16 }, opacity: 0, duration: 1.2, delay: i * 0.05, onComplete: () => c.remove() });
  }
}
const near = (room, t, d) => room.things.filter((q) => q !== t && Math.abs(q.cx - t.cx) < d);

export const FX = {
  async falling({ room, t }) {
    const g = room.ground, x = t.cx, w = g.water(x);
    const floor = g.floorBelow(x, t.foot + 2); // the next level below, not the one it stands on
    if (w !== null && w > t.foot && w < floor + 1) { // water stops a fall with a splash
      await ease(t.foot, w, Math.max(0.2, Math.sqrt((w - t.foot) / 1400)), 'power2.in', (v) => (t.foot = v));
      ring(x, w, '#cfe6f2', 2, 90); cue('splash'); t.wet = true; return;
    }
    await ease(t.foot, floor, Math.max(0.15, Math.sqrt(Math.max(0, floor - t.foot) / 1400)), 'power2.in', (v) => (t.foot = v));
    cue('thud'); puff(x, floor, 'rgba(200,170,120,.7)', 4);
  },
  async floating({ room, t }) {
    const g = room.ground, x = t.cx, w = g.water(x);
    if (w !== null && t.foot >= w - 4) { // water holds floating: it bobs at the surface
      await ease(t.foot, w, 0.6, 'sine.out', (v) => (t.foot = v)); t.afloat = true;
      gsap.to(t, { rot: 4, duration: 1.2, yoyo: true, repeat: 3, ease: 'sine.inOut', onUpdate: () => t.draw() });
      return;
    }
    const top = g.roofAbove(x, t.foot - t.h) + t.h;
    t.afloat = true;
    await ease(t.foot, top, Math.max(0.6, (t.foot - top) / 160), 'sine.out', (v) => (t.foot = v));
  },
  async weight({ room, t }) {
    const g = room.ground; t.heavy = true;
    const w = g.water(t.cx);
    if (w !== null && t.foot >= w - 4) { await ease(t.foot, g.bed(t.cx), 1.2, 'power1.in', (v) => (t.foot = v)); cue('splash'); t.sunk = true; return; }
    const dir = g.downhill(t.cx);
    if (dir) { // a marked slope: it slides to the bottom of the marked stretch
      const s = g.slopes.find((q) => t.cx >= q.x0 && t.cx <= q.x1), end = g.clampX(dir > 0 ? s.x1 : s.x0);
      cue('slide');
      await ease(t.cx, end, Math.max(0.5, Math.abs(end - t.cx) / 260), 'power2.in', (v) => { t.moveX(v); if (!t.fig) t.foot = g.floorBelow(v, t.foot - 30); });
      return;
    }
    cue('thud'); // gentle ground: it just sits heavy, pressed down
    if (!t.fig) await to(t, { sy: t.sy * 0.88, sx: t.sx * 1.06, duration: 0.15, yoyo: true, repeat: 1, onUpdate: () => t.draw() });
  },
  async force({ room, t, rev }) {
    const g = room.ground, n = room.narada;
    let dir = t.dir || Math.sign(t.cx - (n ? n.x : 0)) || 1;
    if (rev) dir = -dir; // pulled toward Narada instead
    const slope = g.slope(t.cx) * dir; // positive when it runs downhill
    const dist = 240 * (slope > 0.04 ? 1.7 : slope < -0.04 ? 0.45 : 1);
    const end = g.clampX(t.cx + dir * dist);
    cue('whoosh');
    await ease(t.cx, end, 0.9, 'power2.out', (v) => { t.moveX(v); if (!t.fig) t.foot = g.floorBelow(v, t.foot - 40); });
  },
  async stillness({ t, rev }) {
    if (rev) { t.still = false; t.restless = true; if (!t.fig) await to(t, { rot: 6, duration: 0.12, yoyo: true, repeat: 5, onUpdate: () => t.draw() }); return; }
    t.still = true; t.restless = false;
    gsap.killTweensOf(t); t.fig && gsap.killTweensOf(t.fig);
    tint(t, 'saturate(.7)');
    cue('freeze.out');
  },
  async slam({ t, rev }) {
    t.shut = !rev;
    cue(rev ? 'creak' : 'slam');
    if (t.door && !t.fig) await to(t, { sx: rev ? 1 : 0.14, duration: rev ? 0.6 : 0.12, ease: rev ? 'sine.out' : 'power4.in', onUpdate: () => t.draw() });
    else if (!t.fig) await to(t, { rot: rev ? -10 : 10, duration: 0.08, yoyo: true, repeat: 1, onUpdate: () => t.draw() });
    if (!rev) ring(t.cx, t.cy, '#2a1d17', 1, 90);
    if (!rev) gsap.fromTo(G.screen.cam, { x: 6 }, { x: 0, duration: 0.3, ease: 'elastic.out(1,0.3)' });
  },
  async sound({ room, t }) {
    if (t.silent) return; // a hushed thing can't ring
    t.loud = true;
    cue('bell'); ring(t.cx, t.cy, '#f2c14e', 3, 180);
    for (const q of near(room, t, 420)) if (q.asleep) { q.asleep = false; q.woke && q.woke(t); }
    room.onSound && room.onSound(t);
  },
  async hush({ t }) {
    t.silent = true; t.loud = false;
    tint(t, 'brightness(.85) saturate(.6)');
    cue('shh');
    const s = svgEl('text', { x: t.cx + t.w * 0.4, y: t.cy - t.h * 0.5, class: 'fx-shh' }, G.over); s.textContent = 'shh';
    gsap.to(s, { opacity: 0, y: -20, duration: 1.6, delay: 0.6, onComplete: () => s.remove() });
  },
  async heat({ room, t }) {
    t.hot = true; t.cold = false;
    tint(t, 'sepia(.4) saturate(1.6) hue-rotate(-12deg) brightness(1.08)');
    cue('heat'); puff(t.cx, t.cy - t.h * 0.4, 'rgba(255,210,160,.6)');
    for (const q of near(room, t, 200)) if (q.ice) { q.ice = false; q.melt && q.melt(); }
    const w = room.ground.water(t.cx); if (w !== null) puff(t.cx, w, 'rgba(255,255,255,.8)', 8); // steam
  },
  async cool({ room, t }) {
    t.cold = true; t.hot = false;
    tint(t, 'saturate(.5) hue-rotate(160deg) brightness(1.1)');
    cue('frost');
    for (const q of near(room, t, 200)) if (q.fire) { q.fire = false; q.douse && q.douse(); }
    const g = room.ground, pool = g.pools.find((p) => t.cx >= p.x0 - 120 && t.cx <= p.x1 + 120);
    if (pool && !pool.frozen) { pool.frozen = true; g.surfaces.push({ x0: pool.x0, x1: pool.x1, y: pool.y }); pool.onFreeze && pool.onFreeze(); } // ice you can stand on
  },
  async smallness({ t, rev }) { cue(rev ? 'grow' : 'shrink'); await scaleTo(t, rev ? 1.6 : 0.45); t.small = !rev; },
};

/** Play one lent moment on a thing. */
export function playMoment(room, t, key) {
  let { tag, rev } = parseTag(key);
  if (rev && OPP[tag]) { tag = OPP[tag]; rev = false; }
  if (rev && tag === 'weight') { tag = 'floating'; rev = false; } // lightness
  const own = t.on && t.on[tag];
  const ctx = { room, t, rev, tag };
  return Promise.resolve(own ? own(ctx) : FX[tag] ? FX[tag](ctx) : null).catch((e) => { if (!e.abort) throw e; });
}
/** On thaw: every lent moment in the room plays out together. */
export function playLent(room) {
  const all = [];
  for (const t of room.things) for (const key of t.lent) all.push(playMoment(room, t, key));
  return Promise.all(all);
}
