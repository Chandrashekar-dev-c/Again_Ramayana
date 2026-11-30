// Hold and survive (M11): Chapter 6's mode. The player keeps a finger on Narada while a surge pattern plays out:
// data in the shot, each surge { t (seconds from the start), dur, strength (0..1), pull (-1 left, 1 right, 0 shake) }.
// Lifting the finger is the failure. There is no HUD at all: feedback is only Narada's acting and the screen.
// Returns a promise: 'survived' or 'released'. (The tear and the Again rewind to the stage's start are the shot's.)
import { G, gsap, each, onClear, clamp } from './game.js';
import { TEST } from './clocks.js';

export function holdAndSurvive(fig, pattern, { length } = {}) {
  const end = length ?? Math.max(...pattern.map((s) => s.t + s.dur)) + 1;
  const game = G.screen.game, home = fig.x;
  let down = TEST, started = TEST, t = 0, settled = false;
  const onScreen = (e) => {
    const g = game.getBoundingClientRect(), c = G.cam, x = ((e.clientX - g.left) / g.width - c.tx) / c.z * G.W, y = ((e.clientY - g.top) / g.height - c.ty) / c.z * G.H;
    return Math.abs(x - fig.x) < 90 * fig.scale / G.SC && y < fig.y + 20 && y > fig.y - 300 * fig.scale;
  };
  const dn = (e) => { if (onScreen(e)) { down = true; started = true; } };
  const up = () => { down = false; };
  game.addEventListener('pointerdown', dn); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  return new Promise((res) => {
    const finish = (v) => { if (settled) return; settled = true; stop(); game.removeEventListener('pointerdown', dn); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); gsap.to(fig, { x: home, duration: 0.4 }); gsap.set(G.screen.cam, { x: 0, y: 0 }); res(v); };
    let felt = null, feltAmt = -1;
    const stop = each((dt) => {
      if (!started) return; // waits for the finger
      if (!down) return finish('released');
      t += dt;
      const s = pattern.find((q) => t >= q.t && t < q.t + q.dur);
      const k = s ? s.strength * Math.sin(Math.PI * (t - s.t) / s.dur) : 0;
      fig.x = home + (s ? s.pull : 0) * k * 60 + (Math.random() - 0.5) * k * 8;
      const mood = k > 0.5 ? 'bhaya' : 'dhriti', amt = Math.round(clamp(0.4 + k, 0, 1) * 10) / 10;
      if (mood !== felt || amt !== feltAmt) { felt = mood; feltAmt = amt; fig.feel(mood, amt); } // a face change only when it shows
      gsap.set(G.screen.cam, { x: (Math.random() - 0.5) * k * 14, y: (Math.random() - 0.5) * k * 10 });
      if (t >= end) finish('survived');
    });
    onClear(() => finish('released'));
  });
}
