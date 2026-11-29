// Genre skins (M10): each chapter's genre is an overlay, props and a HUD skin on top of a normal side-on Bhava place.
// A skin has no rules of its own: underneath, it is always borrow a moment. Placeholder art until the HUD art comes.
//   strategy       2A: a tower-defence HUD: a grid wash, a resource bar, a wave counter
//   footage        2B: found-footage grain, a REC dot and a timecode
//   studio         3:  game-show spotlights and a scoreboard
//   soap           4:  a daily-soap banner, and thunder on a dramatic beat (skin.beat())
//   kitchen        5:  a cooking-show counter and a countdown
//   runner         8:  an endless runner's distance counter and embers
//   fighter        7:  a fighting game's health bars (SUGRIVA, VALI) and the round
// setSkin(name) puts one on (taking off the last); setSkin(null) takes it off. A restored episode turns skins off.
import { G, div, gsap, each } from './game.js';
import { clocks } from './clocks.js';
import { cue } from './audio.js';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const SKINS = {
  strategy: (el) => {
    el.innerHTML = '<div class="sk-grid"></div><div class="sk-bar"><span>⚑ Wave <b class="w">1</b>/3</span><span>◈ Gold <b class="g">120</b></span><span>♜ Towers <b>3</b></span></div>';
    return { set: (k, v) => { const b = el.querySelector('.' + k); if (b) b.textContent = v; } };
  },
  footage: (el) => {
    el.innerHTML = '<div class="sk-grain"></div><div class="sk-rec"><i></i> REC</div><div class="sk-tc">00:00</div><div class="sk-corners"></div>';
    const tc = el.querySelector('.sk-tc'), t0 = clocks.story;
    const stop = each(() => { tc.textContent = fmt(clocks.story - t0); });
    return { off: stop };
  },
  studio: (el) => {
    el.innerHTML = '<div class="sk-spot l"></div><div class="sk-spot r"></div><div class="sk-score"><span>RAVANA <b class="a">0</b></span><span>NARADA <b class="b">0</b></span></div>';
    return { set: (k, v) => { const b = el.querySelector('.' + k); if (b) { b.textContent = v; gsap.fromTo(b, { scale: 1.6 }, { scale: 1, duration: 0.4 }); } } };
  },
  soap: (el) => {
    el.innerHTML = '<div class="sk-banner">Raghukul Ki Bahu <small>Episode 4,512</small></div><div class="sk-thunder"></div>';
    const th = el.querySelector('.sk-thunder');
    return { beat: () => { cue('crack'); gsap.fromTo(th, { opacity: 0.9 }, { opacity: 0, duration: 0.5 }); gsap.fromTo(G.screen.cam, { scale: 1.06 }, { scale: 1, duration: 0.6 }); } };
  },
  fighter: (el) => { // the fighter head's versus screen (Chapter 7): two health bars and the round
    el.innerHTML = '<div class="sk-hp l"><b>SUGRIVA</b><i><u class="a"></u></i></div><div class="sk-hp r"><b>VALI</b><i><u class="b"></u></i></div><div class="sk-round">ROUND 1</div>';
    return { set: (k, v) => { const u = el.querySelector('.' + k); if (u) gsap.to(u, { width: Math.max(0, Math.min(100, v)) + '%', duration: 0.3 }); } };
  },
  runner: (el) => { // the speed head's endless runner (Chapter 8): a distance counter and embers collected
    el.innerHTML = '<div class="sk-dist">0 m</div><div class="sk-embers">✦ <b>0</b></div>';
    const d = el.querySelector('.sk-dist'), e = el.querySelector('.sk-embers b'); let m = 0, n = 0;
    const stop = each((dt) => { if (!clocks.frozen) { m += dt * 9; d.textContent = Math.floor(m) + ' m'; } });
    return { off: stop, ember: () => { n++; e.textContent = n; gsap.fromTo(e, { scale: 1.6 }, { scale: 1, duration: 0.3 }); } };
  },
  kitchen: (el) => {
    el.innerHTML = '<div class="sk-counter"></div><div class="sk-clock">03:00</div>';
    const c = el.querySelector('.sk-clock'); let left = 180;
    const stop = each((dt) => { left = Math.max(0, left - dt); c.textContent = fmt(left); c.classList.toggle('hot', left < 30); });
    return { off: stop, set: (k, v) => { if (k === 'time') left = v; } };
  },
};

let current = null;
/** Put a skin on (or take it off with null). Returns its controls: set(key, value), beat(). */
export function setSkin(name) {
  if (current) { current.off && current.off(); current.el.remove(); current = null; }
  if (!name || !SKINS[name]) return null;
  const el = div('skin skin-' + name, G.screen.game);
  G.screen.game.insertBefore(el, G.screen.speech);
  current = { name, el, ...SKINS[name](el) };
  gsap.from(el, { opacity: 0, duration: 0.5 });
  return current;
}
export const skin = () => current;
