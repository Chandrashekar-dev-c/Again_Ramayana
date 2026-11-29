// V6: Ravana with a live centre head and a baked head sheet.
// Ravana's nine extra heads, baked to images (the guide: "For a game, bake each head to sprites").
//
// Bhava's Ravana add-on makes every extra head a full Figure, which costs about one character per
// head. Here we use the add-on once, off screen, to draw each head in each feeling and view we
// need, rasterise every drawing to a small PNG, and then show Ravana as one live Figure (his main
// head, which keeps blinking and lip-sync) plus nine images pinned around it. Swapping a head's
// feeling swaps its picture.
import * as Bhava from 'bhava-js';
import { addHeads } from 'bhava-js/ravana';
import { holdSteps } from '../engine/clocks.js';
export { addHeads };

const { gsap } = Bhava;
// every feeling an extra head shows in this game (default = the head's own rasa)
const FRONT = ['default', 'vishada', 'garva', 'shanka', 'shanka>', 'adbhuta', 'bhayanaka', 'dhriti', 'hasya', 'vrida', 'bibhatsa', 'chinta', 'sleepy'];
const VIEWS = [
  { key: 'front', angle: 0, emotions: FRONT },
  { key: 'side+', angle: 90, emotions: ['default', 'vishada', 'bhayanaka', 'hasya', 'vrida', 'shanka'] },
  { key: 'side-', angle: -90, emotions: ['default', 'vishada', 'garva'] },
  { key: 'back', angle: 180, emotions: ['vishada'] },
];
const RES = 2.5; // pixels per stage unit in the baked images

let atlasP = null;
/** Bake once (about a second, behind the start screen). Resolves to { scale, views: { key: { emotion: [ {url,x,y,w,h} x9 ] } } }. */
export function bakeHeads(scale, onProgress) {
  if (atlasP) return atlasP;
  atlasP = (async () => {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-4000px;top:0;width:1100px;height:700px;pointer-events:none';
    document.body.appendChild(host);
    const st = new Bhava.Stage(host, { width: 1100, height: 700, groundY: 600, background: 'none', boil: false, step: 'ones', quality: 'high' });
    const r = new Bhava.Figure(st, 'ravana', { x: 550, scale });
    r.y = 600;
    const heads = addHeads(r);
    const all = [r, ...heads.heads.map((h) => h.fig)];
    all.forEach((f) => { f._nextBlink = Infinity; f.personality.expressiveness = 1; });
    const ser = new XMLSerializer();
    const atlas = { scale, views: {} };
    const jobs = [];
    let t = st.time;
    const settle = () => { for (let k = 0; k < 3; k++) { t += 0.05; r.update(t, 0.05); } };
    for (const V of VIEWS) {
      r.setAngle(V.angle);
      atlas.views[V.key] = {};
      for (const e of V.emotions) {
        const emo = e.replace('>', '');
        heads.heads.forEach((h) => {
          const name = emo === 'default' ? h.rasa : emo;
          h.fig.mix({ [name]: 0.85 }, { duration: 0, stagger: 0 });
          h.fig._nextBlink = Infinity;
          if (e.endsWith('>')) h.fig.lookAt(r.x + 600, r.y - 300); else h.fig.lookAhead();
        });
        settle();
        // the main head is the anchor: its origin, in stage units
        const anchor = headOrigin(r, st);
        const defs = ser.serializeToString(st.defs);
        const list = [];
        for (const h of heads.heads) {
          const bb = h.wrap.getBBox();
          const pad = 4, x = bb.x + h.dx - pad, y = bb.y + h.dy - pad, w = bb.width + pad * 2, hh = bb.height + pad * 2;
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.ceil(w * RES)}" height="${Math.ceil(hh * RES)}" viewBox="${x} ${y} ${w} ${hh}">${defs}${ser.serializeToString(h.wrap)}</svg>`;
          list.push({ svg, x: x - anchor.x, y: y - anchor.y, w, h: hh });
        }
        const slot = atlas.views[V.key];
        jobs.push(Promise.all(list.map(rasterise)).then((pics) => { slot[e] = pics; onProgress && onProgress(++done / jobs.length); }));
      }
    }
    let done = 0;
    await Promise.all(jobs);
    r.destroy(); st.destroy(); host.remove();
    return atlas;
  })();
  return holdSteps(atlasP); // rasterising runs in real time: tests wait for it
}
function rasterise(item) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(item.w * RES); c.height = Math.ceil(item.h * RES);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => res({ url: URL.createObjectURL(b), x: item.x, y: item.y, w: item.w, h: item.h }), 'image/png');
    };
    img.onerror = () => res({ url: '', x: item.x, y: item.y, w: item.w, h: item.h });
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(item.svg);
  });
}
/** Where a figure's main head is, in stage units (the add-on pins its heads the same way). */
function headOrigin(fig, st) {
  const v = fig._viewNow || 'front';
  const el = v === 'front' ? fig.L.head : fig.views[v].L.head;
  const G = st.layers.actors.getCTM(), m = el && el.getCTM();
  if (!G || !m) return { x: fig.x, y: fig.y - 200 * fig.scale };
  const mm = G.inverse().multiply(m);
  return { x: mm.e, y: mm.f };
}

const NINE = ['shanta', 'karuna', 'bhayanaka', 'bibhatsa', 'hasya', 'shringara', 'adbhuta', 'raudra', 'veera'];
/** Light stand-in for one extra head, with the calls our scenes make on a head. */
class Head {
  constructor(set, i) {
    this.set = set; this.i = i; this.rasa = NINE[i];
    this.base = 'default'; this.now = 'default'; this.looking = false; this._until = 0;
    this.wrap = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    this.wrap.setAttribute('preserveAspectRatio', 'none');
    this.wrap.style.pointerEvents = 'none';
    this.pos = { x: 0, y: 0, w: 0, h: 0 };
    this.bob = Math.random() * 6;
  }
  get stage() { return this.set.fig.stage; }
  get scale() { return this.set.fig.scale; }
  get pal() { return this.set.fig.pal; }
  get x() { return this.pos.x + this.pos.w / 2; }
  get y() { return this.pos.y + this.pos.h; }
  get facing() { return this.set.fig.facing; }
  get headPos() { return { x: this.pos.x + this.pos.w / 2, y: this.pos.y + this.pos.h / 2 }; }
  get metrics() { return { topY: -(this.pos.h / Math.max(0.01, this.scale)) - 10 }; }
  feel(e) { this.base = e === this.rasa ? 'default' : e; this.now = this.base; this._until = 0; return Promise.resolve(); }
  mix(w) { const k = Object.keys(w).sort((a, b) => w[b] - w[a])[0]; return this.feel(k); }
  react(e, _i, { hold = 1.1 } = {}) { this.now = e; this._until = this.set.time + hold; this.kick = 1; return Promise.resolve(); }
  lookAt(x) { this.looking = x != null; return this; }
  lookAhead() { this.looking = false; return this; }
  follow() { return this; }
  blink() {}
  /** A speech bubble above the head (the main figure's own bubble code, borrowed). */
  say(text, o = {}) { return Bhava.Character.prototype.say.call(this._bubbleHost(), text, { ...o, emotion: undefined }); }
  hush() { if (this._bh) Bhava.Character.prototype.hush.call(this._bh); }
  _bubbleHost() {
    // say() needs a few character fields; give it a tiny shim that stands where this head is
    const self = this, fig = this.set.fig;
    this._bh ||= { stage: fig.stage, pal: fig.pal, _viseme() {}, feel() {}, hush() { Bhava.Character.prototype.hush.call(this); }, get x() { return self.headPos.x; }, get y() { return self.pos.y + 10; }, get scale() { return fig.scale * 0.8; }, get facing() { return fig.facing; }, metrics: { topY: 0 } };
    return this._bh;
  }
  key() {
    const e = this.set.time < this._until ? this.now : this.base;
    return e === 'shanka' && this.looking ? 'shanka>' : e;
  }
}

/** Attach baked heads to a live Ravana Figure. Same calls as the add-on's Heads: get, all, ripple, settle, lookAt. */
export class BakedHeads {
  constructor(fig, atlas) {
    this.fig = fig; this.atlas = atlas; this.time = 0;
    const st = fig.stage;
    this.g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    this.g.setAttribute('class', 'baked-heads');
    st.layers.actors.insertBefore(this.g, fig.root);
    this.heads = NINE.map((_, i) => new Head(this, i));
    this.heads.forEach((h) => { h.fig = h; this.g.appendChild(h.wrap); });
    const upd = fig.update.bind(fig);
    fig.update = (t, dt) => { upd(t, dt); this.update(dt || 0.016); };
    const destroy = fig.destroy.bind(fig);
    fig.destroy = () => { this.heads.forEach((h) => h.hush()); this.g.remove(); destroy(); };
    fig.heads = this;
  }
  get(i) { return this.heads[i]; }
  get count() { return 10; }
  all(e, k = 1) { this.fig.feel(e, k); this.heads.forEach((h) => h.feel(e)); return this; }
  ripple(e, { gap = 0.07, intensity = 1 } = {}) {
    this.fig.feel(e, intensity);
    const order = [4, 3, 5, 2, 6, 1, 7, 0, 8];
    order.forEach((i, k) => gsap.delayedCall(k * gap, () => this.heads[i].feel(e)));
    return this;
  }
  settle() { this.heads.forEach((h) => h.feel(h.rasa)); return this; }
  lookAt(x, y) { this.heads.forEach((h) => h.lookAt(x, y)); return this; }
  update(dt) {
    this.time += dt;
    const fig = this.fig, v = fig._viewNow || 'front';
    const vk = v === 'front' || v === 'q' ? (v === 'q' && Math.abs(fig.angle) > 30 ? (fig.facing > 0 ? 'side+' : 'side-') : 'front') : v === 'side' ? (fig.facing > 0 ? 'side+' : 'side-') : 'back';
    const set = this.atlas.views[vk] || this.atlas.views.front;
    const a = headOrigin(fig, fig.stage);
    const k = fig.scale / this.atlas.scale;
    for (const h of this.heads) {
      const key = h.key();
      const pics = set[key] || set.default || this.atlas.views.front.default;
      const p = pics[h.i];
      if (h._url !== p.url) { h._url = p.url; h.wrap.setAttribute('href', p.url); }
      h.kick = Math.max(0, (h.kick || 0) - dt * 3);
      const bob = Math.sin(this.time * 2.2 + h.bob) * 0.8 - (h.kick || 0) * 4;
      const x = a.x + p.x * k, y = a.y + p.y * k + bob, w = p.w * k, hh = p.h * k;
      h.pos.x = x; h.pos.y = y; h.pos.w = w; h.pos.h = hh;
      h.wrap.setAttribute('x', x.toFixed(1)); h.wrap.setAttribute('y', y.toFixed(1));
      h.wrap.setAttribute('width', w.toFixed(1)); h.wrap.setAttribute('height', hh.toFixed(1));
    }
  }
}

/** Ravana's nine extra heads on a figure: the baked sheet when ready, the live add-on otherwise. */
let atlas = null;
export function bakeRavanaHeads(scale) { return bakeHeads(scale).then((a) => (atlas = a)); }
export function headsOn(fig) { return atlas ? new BakedHeads(fig, atlas) : addHeads(fig); }
