// Effects as plug-ins (M8). Each registers by name and is only run where a shot asks for it: effect(name, opts).
// An effect returns a stop() (for ones that stay on) or a promise (for ones that play and end).
//   flashback       the colour drains, the picture dissolves in a soft vignette; memory poses are the shot's job
//   eightBit        Ravana's rewrite: the palace goes to big pixels for a few seconds (L4)
//   crack           the screen cracks from a point, as if the glass of the story broke
//   cardFold        the whole frame folds down into a card (6B), then can unfold
//   strings         Mahati's four strings glow across the frame
//   inkBlot         a head's ink splashes across the frame and drips
//   again           the "Again" rewind: sepia, the layers slide back past each other at different speeds, ◀◀
import { G, gsap, A_, div, svgEl, each } from './game.js';
import { cue } from './audio.js';
import { snapshot } from './transitions.js';
import { quality } from './quality.js';

const tw = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
export const EFFECTS = {};
export function defineEffect(name, f) { EFFECTS[name] = f; }
export function effect(name, o = {}) { const f = EFFECTS[name]; if (!f) throw new Error('no effect ' + name); return f(o); }

defineEffect('flashback', ({ over = 0.8 } = {}) => {
  const w = G.screen.cam, v = div('fx-vignette', G.screen.game);
  gsap.to(w, { filter: 'sepia(.55) saturate(.45) brightness(1.05) blur(.4px)', duration: over });
  gsap.fromTo(v, { opacity: 0 }, { opacity: 1, duration: over });
  return () => { gsap.to(w, { filter: 'none', duration: over, onComplete: () => (w.style.filter = '') }); gsap.to(v, { opacity: 0, duration: over, onComplete: () => v.remove() }); };
});

defineEffect('eightBit', ({ px = 7, every = 0.2 } = {}) => {
  const L = G.world.layers, src = L.cv.sky;
  const big = document.createElement('canvas'); big.className = 'pixel-view';
  G.screen.cam.appendChild(big);
  const small = document.createElement('canvas');
  let live = true;
  const draw = () => {
    if (!live) return;
    const W = src.width, H = src.height, sw = Math.max(32, Math.round(W / (px * (W / G.screen.game.clientWidth)))), sh = Math.round((sw * H) / W);
    const full = document.createElement('canvas'); full.width = W; full.height = H;
    const c = full.getContext('2d');
    for (const k of ['sky', 'back', 'mid', 'front', 'fx']) if (L.cv[k]) c.drawImage(L.cv[k], 0, 0);
    small.width = sw; small.height = sh;
    const s = small.getContext('2d', { willReadFrequently: true }); s.drawImage(full, 0, 0, sw, sh);
    const d = s.getImageData(0, 0, sw, sh), a = d.data;
    for (let i = 0; i < a.length; i += 4) { a[i] = Math.round(a[i] / 42) * 42; a[i + 1] = Math.round(a[i + 1] / 42) * 42; a[i + 2] = Math.round(a[i + 2] / 52) * 52; }
    s.putImageData(d, 0, 0);
    big.width = sw; big.height = sh; big.getContext('2d').drawImage(small, 0, 0);
  };
  draw();
  let acc = 0;
  const stop = each((dt) => { acc += dt; if (acc >= every) { acc = 0; draw(); } });
  return () => { live = false; stop(); big.remove(); };
});

defineEffect('crack', ({ x = 0.5, y = 0.45 } = {}) => {
  const s = svgEl('svg', { viewBox: '0 0 100 56.25', preserveAspectRatio: 'none', class: 'fx-crack' });
  G.screen.game.appendChild(s);
  const cx = x * 100, cy = y * 56.25, paths = [];
  for (let k = 0; k < 9; k++) {
    let a = (k / 9) * Math.PI * 2 + ((k * 13) % 7) * 0.05, px = cx, py = cy, d = `M${cx},${cy}`;
    for (let j = 0; j < 5; j++) { a += (((k * 31 + j * 17) % 11) - 5) * 0.06; const r = 4 + j * 3.2; px += Math.cos(a) * r; py += Math.sin(a) * r; d += ` L${px.toFixed(1)},${py.toFixed(1)}`; }
    paths.push(svgEl('path', { d }, s));
  }
  for (const p of paths) { const L = p.getTotalLength ? p.getTotalLength() : 60; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }
  cue('crack');
  gsap.to(paths, { strokeDashoffset: 0, duration: 0.25, stagger: 0.02, ease: 'power3.out' });
  gsap.fromTo(G.screen.cam, { x: -10 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' });
  return () => s.remove();
});

defineEffect('cardFold', async ({ title = '', unfold = false } = {}) => {
  const snap = await snapshot();
  const card = div('fx-fold', G.screen.game); card.appendChild(snap);
  if (title) { const b = document.createElement('b'); b.textContent = title; card.appendChild(b); }
  cue('whoosh');
  const small = { scale: 0.22, rotationY: 0, rotation: -6, borderRadius: '6%', duration: 0.8, ease: 'power3.inOut' };
  if (unfold) { gsap.set(card, small); await tw(card, { scale: 1, rotation: 0, borderRadius: '0%', duration: 0.7, ease: 'power3.inOut' }); card.remove(); return null; }
  await tw(card, { scaleY: 0.02, duration: 0.25, ease: 'power2.in' }); // folds flat
  await tw(card, { scaleY: 1, ...small }); // and opens as a card
  return () => card.remove();
});

defineEffect('strings', ({ n = 4 } = {}) => {
  const s = svgEl('svg', { viewBox: '0 0 100 56.25', preserveAspectRatio: 'none', class: 'fx-strings' });
  G.screen.game.appendChild(s);
  const lines = Array.from({ length: n }, (_, i) => svgEl('path', { d: `M-2,${18 + i * 6} Q50,${14 + i * 6} 102,${20 + i * 6}` }, s));
  gsap.fromTo(lines, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.12 });
  const stop = each(() => lines.forEach((l, i) => l.setAttribute('stroke-width', (0.35 + 0.15 * Math.sin(performance.now() / 180 + i)).toFixed(2))));
  return () => { stop(); gsap.to(s, { opacity: 0, duration: 0.4, onComplete: () => s.remove() }); };
});

defineEffect('inkBlot', ({ x = 0.5, y = 0.4 } = {}) => {
  const s = svgEl('svg', { viewBox: '0 0 100 56.25', preserveAspectRatio: 'none', class: 'fx-ink' });
  G.screen.game.appendChild(s);
  const g = svgEl('g', { transform: `translate(${x * 100},${y * 56.25})` }, s);
  const pts = Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * Math.PI * 2, r = (k % 2 ? 9 : 16) * (0.8 + ((k * 37) % 10) / 25); return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.9).toFixed(1)}`; });
  svgEl('polygon', { points: pts.join(' ') }, g);
  const drips = [-8, -2, 5, 11].map((dx, i) => svgEl('rect', { x: dx, y: 6, width: 1.6, height: 2, rx: 0.8 }, g));
  cue('splat');
  gsap.from(g, { scale: 0.05, duration: 0.3, ease: 'back.out', svgOrigin: '0 0' });
  gsap.to(drips, { attr: { height: () => 10 + Math.random() * 18 }, duration: 2.5, ease: 'sine.in', stagger: 0.2 });
  return () => gsap.to(s, { opacity: 0, duration: 0.6, onComplete: () => s.remove() });
});

/** The "Again" rewind (U11, V10 cheap version upgraded): plays while restore() puts the room back. */
defineEffect('again', async ({ restore, secs = 1.4 } = {}) => {
  const L = G.world.layers.cv, game = G.screen.game;
  const wash = div('rewind-wash on', G.screen.hud, '<span>◀◀</span>');
  cue('rewind');
  game.classList.add('rewinding');
  const speeds = { sky: 2, back: 6, mid: 14, front: 26, fx: 26 }, k = quality.decor;
  const moves = Object.entries(L).filter(([n]) => speeds[n]).map(([n, cv]) => gsap.fromTo(cv, { x: 0 }, { x: speeds[n] * 4 * k, duration: secs / 6, yoyo: true, repeat: 5, ease: 'sine.inOut' }));
  gsap.fromTo(G.screen.front, { x: 0 }, { x: 60 * k, duration: secs / 6, yoyo: true, repeat: 5, ease: 'sine.inOut' });
  await A_(new Promise((r) => gsap.delayedCall(secs * 0.6, r)));
  if (restore) await restore();
  await A_(new Promise((r) => gsap.delayedCall(secs * 0.4, r)));
  moves.forEach((m) => m.kill()); Object.values(L).forEach((cv) => gsap.set(cv, { x: 0 })); gsap.set(G.screen.front, { x: 0 });
  game.classList.remove('rewinding');
  wash.classList.remove('on');
  gsap.delayedCall(0.4, () => wash.remove());
  return null;
});
