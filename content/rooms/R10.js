// The stair (frames R10a to R10c, BM10: leave it). Chapter 10 has no fail. Every step of Ravana's glows; nothing
// stops you. Lift one and Narada holds it, looks at it, and the game waits as long as you like. Thaw puts it back.
// He climbs. You let him. Ravana is the procedural stand-in.
import { G, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { headsOn } from '../../cast/heads.js';
import { placeholderTag } from '../../engine/boot.js';

export default {
  id: 'R10', place: 'lanka-dusk', time: 19.2, weather: 'fog', breath: 600, // hold it as long as you like
  string: { x: 0.3 }, start: { x: 0.22, walk: 0.3 },
  hint: { thing: 's1' },
  solve: [[['s1']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    s.r = cast('ravana', X(0.42), { face: 1, scale: 1.05 }); headsOn(s.r); s.r.feel('vishada', 0.8);
    [0.48, 0.56, 0.64, 0.72].forEach((f, i) => R.thing({ id: 's' + i, name: "a step of Ravana's", x: X(f), y: gy(X(f)) - 10, w: 50, h: 24, moments: [{ tag: 'weight' }] }));
    s.tags = [placeholderTag(G.screen.hud, 'Ravana: procedural stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro() {},
  async thaw() { await wait(0.4); return 'solved'; }, // whatever was lifted goes back; nothing was changed
  async failBeat() {},
};
