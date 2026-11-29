// Height offset per figure (architecture plan, "Ground"). Bhava snaps every outdoor figure's feet to the ground
// curve each frame. We add one offset after that snap, through the public hook 'world:update', so a figure can
// stand on a ledge, fall, float or be pressed down by weight without fighting Bhava.
//   setLift(fig, px)  raise the figure px above the ground under it (0 = on the ground)
import * as Bhava from 'bhava-js';

let installed = null;
export function useHeights(world) {
  if (installed) return;
  installed = Bhava.hooks.on('world:update', (w) => {
    if (w !== world) return;
    for (const f of Object.values(w.figs)) if (f._lift) f.y = w.groundAt(f.x) - f._lift;
  });
}
export function setLift(fig, px) { fig._lift = px; }
export function getLift(fig) { return fig._lift || 0; }
