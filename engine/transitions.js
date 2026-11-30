// Transitions (M7), each a plug-in with one shape: run(name, { then }) plays the way out of the old picture, calls
// then() to put in the new one (a place change, a shot), and plays the way in. All are cheap: CSS on the camera
// wrapper, or a snapshot of the old frame (world canvases plus the two figure stages) laid over the new one.
//   cut        a plain cut
//   smash      a hard cut with a white hit and a jolt
//   whip       whip-pan: the frame streaks sideways and lands on the new one
//   ripple     the old picture ripples away from the centre, as on water
//   torn       torn watercolour: the old picture tears down the middle and the halves fall away
//   palm       a palm leaf sweeps across, the new scene under it
import { G, gsap, A_, div } from './game.js';
import { holdSteps } from './clocks.js';
import { quality } from './quality.js';

const tw = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
const fromTo = (t, a, b) => A_(new Promise((r) => gsap.fromTo(t, a, { ...b, onComplete: r })));

/** A picture of the frame as it is now: the painted layers and both figure stages, in one canvas over the game. */
export function snapshot() { return holdSteps(takeSnapshot()); } // the decode runs in real time: tests wait for it
async function takeSnapshot() {
  const game = G.screen.game, W = game.clientWidth, H = game.clientHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'snap';
  const x = c.getContext('2d');
  const cam = G.screen.cam, box = cam.getBoundingClientRect(), g = game.getBoundingClientRect();
  const dx = box.left - g.left, dy = box.top - g.top, sw = box.width, sh = box.height;
  for (const cv of G.screen.world.querySelectorAll('canvas')) if (cv.width > 2) x.drawImage(cv, dx, dy, sw, sh);
  if (quality.level === 'low') return c; // serialising the figure stages is the slow part: a slow phone keeps the painted layers only
  for (const st of [G.stage, G.front]) {
    const svg = st && st.svg; if (!svg) continue;
    try {
      const xml = new XMLSerializer().serializeToString(svg);
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
      await img.decode(); x.drawImage(img, dx, dy, sw, sh);
    } catch (e) { /* a figure that won't serialise: the painted layers alone are enough for a transition */ }
  }
  return c;
}
function cover(canvas) { canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:9;pointer-events:none'; G.screen.game.appendChild(canvas); return canvas; }

export const TRANSITIONS = {
  async cut({ then }) { await then(); },
  async smash({ then }) {
    await then();
    const f = div('fx-flash', G.screen.game);
    gsap.fromTo(G.screen.cam, { x: 14 }, { x: 0, duration: 0.35, ease: 'elastic.out(1,0.3)' });
    try { await fromTo(f, { opacity: 1 }, { opacity: 0, duration: 0.18 }); } finally { f.remove(); }
  },
  async whip({ then, dir = 1 }) {
    const cam = G.screen.cam;
    try {
      await tw(cam, { xPercent: -40 * dir, filter: 'blur(10px)', duration: 0.16, ease: 'power2.in' });
      await then();
      await fromTo(cam, { xPercent: 40 * dir, filter: 'blur(10px)' }, { xPercent: 0, filter: 'blur(0px)', duration: 0.22, ease: 'power2.out' });
    } finally { gsap.killTweensOf(cam, 'xPercent,filter'); gsap.set(cam, { xPercent: 0 }); cam.style.filter = ''; } // a skip mid-pan never leaves the frame off-centre or blurred
  },
  async ripple({ then }) {
    const s = cover(await snapshot());
    try {
      await then();
      const lite = quality.level === 'low'; // the displacement filter is costly on a slow phone: a plain closing circle there
      if (!lite) { s.style.filter = 'url(#ar-ripple)'; ensureRipple(); }
      const o = { r: 0 };
      await tw(o, { r: 1, duration: 0.9, ease: 'sine.in', onUpdate: () => { s.style.clipPath = `circle(${(1 - o.r) * 80}% at 50% 50%)`; !lite && G.ripple && G.ripple.setAttribute('scale', 30 * (1 - o.r) + 4); } });
    } finally { s.remove(); }
  },
  async torn({ then }) {
    const s = await snapshot(), L = cover(s), R = cover(cloneCanvas(s));
    try {
      const edge = Array.from({ length: 12 }, (_, i) => `${50 + ((i * 37) % 9) - 4}% ${(i / 11) * 100}%`);
      L.style.clipPath = `polygon(0 0, ${edge.join(', ')}, 0 100%)`;
      R.style.clipPath = `polygon(100% 0, ${edge.join(', ')}, 100% 100%)`;
      await then();
      gsap.to(L, { xPercent: -60, yPercent: 30, rotation: -12, opacity: 0, duration: 0.9, ease: 'power2.in' });
      await tw(R, { xPercent: 60, yPercent: 30, rotation: 12, opacity: 0, duration: 0.9, ease: 'power2.in' });
    } finally { gsap.killTweensOf([L, R]); L.remove(); R.remove(); }
  },
  async palm({ then }) {
    const leaf = div('fx-palm', G.screen.game, '<i></i><i></i><i></i>');
    try {
      await fromTo(leaf, { xPercent: -110 }, { xPercent: 0, duration: 0.45, ease: 'power2.in' });
      await then();
      await tw(leaf, { xPercent: 110, duration: 0.5, ease: 'power2.out' });
    } finally { gsap.killTweensOf(leaf); leaf.remove(); }
  },
};
function cloneCanvas(c) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; }
function ensureRipple() {
  if (G.ripple) return;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute';
  s.innerHTML = '<filter id="ar-ripple"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="30"/></filter>';
  document.body.appendChild(s);
  G.ripple = s.querySelector('feDisplacementMap');
}
/** Play a transition by name around then(). */
export function transition(name, o) { return (TRANSITIONS[name] || TRANSITIONS.cut)(o); }
