// Keeping the painted World sharp without flashing (fix for "the screen goes grey for a moment").
// Bhava's World repaints every layer from scratch on every window resize, and the canvases are blank until the
// repaint lands. Phone browsers and the preview viewer resize all the time (the address bar sliding in and out),
// so the picture kept flashing grey. Our frame is always 16:9, so a resize only changes how big the picture is
// drawn, not what is in it: the browser can stretch the canvases we have. We repaint only when the size settles
// and has changed enough to matter for sharpness (a real rotation or a new window size).
import * as Bhava from 'bhava-js';

export function keepWorldSize(w, game, { settle = 0.6, change = 0.2 } = {}) {
  removeEventListener('resize', w._onResize); // Bhava's own handler: a full repaint 200 ms after any resize
  let baked = game.clientWidth, pending = null;
  const check = () => {
    pending = null;
    const now = game.clientWidth;
    if (now < 200) return; // upright phone or a frame with no size yet: the rotate card is showing
    if (Math.abs(now - baked) / baked < change) return; // close enough: let the browser scale the picture
    baked = now;
    w.resize();
  };
  const onResize = () => { if (pending) pending.kill(); pending = Bhava.gsap.delayedCall(settle, check); };
  addEventListener('resize', onResize);
  return () => removeEventListener('resize', onResize);
}
