// Narada borrows a push (Chapter 7): a jump along an arc, his feet still following the ground under him at the end.
import { G, gsap, wait } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
/** Leap Narada from where he is to x, peaking `up` pixels above his start. Resolves when he lands. */
export async function leap(R, x, up = 220, dur = 1.1) {
  const n = R.narada, L = R.naradaLift, x0 = n.x, y0 = G.world.groundAt(x0), y1 = G.world.groundAt(x);
  cue('whoosh'); n.face(x > x0 ? 1 : -1); n.pose('leap', { duration: 0.2 });
  const o = { k: 0 };
  await new Promise((res) => gsap.to(o, { k: 1, duration: dur, ease: 'none', onUpdate: () => {
    n.x = x0 + (x - x0) * o.k;
    const base = y0 + (y1 - y0) * o.k, arc = 4 * up * o.k * (1 - o.k); // above the straight line between the feet
    L.v = Math.max(0, G.world.groundAt(n.x) - (base - arc));
  }, onComplete: res }));
  L.v = 0; n.pose('stand', { duration: 0.2 }); cue('thud');
  await wait(0.3);
}
