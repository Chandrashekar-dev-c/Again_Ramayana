// Room R2A3, who brings a torch to a fire? (frames R2A3a to R2A3e). Three guests walk right toward the sacrifice
// ground; in a freeze one of them glows purple: a torch under his shawl. A juggler at the left; a baby asleep in a
// sling.
//   way one: lift falling off the juggler's balls, lend it to the false guest: his shawl falls, and so does his
//            torch; the other guests step round it, offended (R2A3c, d)
//   way two: lift stillness off the sleeping baby, lend it to the false guest: he stops dead in the road; the guests
//            walk on (R2A3e)
// Lifting the purple heat off him (the torch under the shawl) puts it out too: purple is always the head's own lie.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cast } from '../../engine/scene.js';
import { cue } from '../../engine/audio.js';
import { placeholderTag } from '../../engine/boot.js';
import { torch, dropTorch, balls, sling } from './ayodhya-props.js';

const SPEED = 26, FIRE = 0.86;

export default {
  id: 'R2A3', place: 'ayodhya-guestroad', time: 16.5, breath: 8,
  string: { x: 0.22 }, start: { x: 0.01, walk: 0.16 },
  hint: { thing: 'guest', line: 'R2A3b.1' },
  tear: { line: 'TR2A3.1', map: 'guests' },
  fragment: 'stillness',
  solve: [[['juggler', 'guest']], [['baby', 'guest']]],
  build(R) {
    const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
    const j = (s.juggler = cast('juggler', X(0.1), { face: 1 }));
    j.feel('harsha', 0.6);
    s.balls = balls(j);
    s.jugT = R.thing({ id: 'juggler', name: 'the juggler', fig: j, w: 80, h: 200, moments: [{ tag: 'falling' }],
      on: { falling: async () => {} } });
    // lifting the falling off the juggler leaves his balls hanging in the air
    const bx = X(0.04);
    sling(bx, gy(bx));
    R.thing({ id: 'baby', name: 'the sleeping baby', x: bx, y: gy(bx) - 110, w: 70, h: 60, moments: [{ tag: 'stillness' }] });
    // the guests: two real ones and one painted in
    s.guests = [['folk0', 0.34], ['priest', 0.4], ['folk2', 0.47]].map(([id, f]) => { const g = cast(id, X(f), { face: 1 }); g.motion.walk = 1; return g; });
    const fake = (s.fake = s.guests[1]);
    s.torch = torch(fake, { purple: true }); s.torch.hidden = true; // under his shawl
    s.guest = R.thing({ id: 'guest', name: 'the guest with a torch', fig: fake, w: 80, h: 190, moments: [{ tag: 'heat', purple: true }],
      on: {
        falling: async () => { s.how = 'falling'; s.torch.hidden = false; await dropTorch(s.torch, gy(fake.x) - 6, { wet: false }); cue('thud'); s.torch.out(); fake.react('vrida', 1); },
        stillness: async () => { s.how = 'stillness'; fake.motion.walk = 0; fake.feel('vismaya', 0.8); },
        heat: async () => {},
      } });
    s.tags = [placeholderTag(G.screen.hud, 'Juggling balls, sling, torch: drawn placeholders; the guest is a stand-in', 0.02, 0.86)];
    onClear(() => s.tags.forEach((t) => t.remove()));
  },
  async intro(R) { await wait(0.3); R.state.walking = true; },
  tick(R, dt) {
    const s = R.state;
    if (!s.walking) return;
    s.balls.falling = s.jugT.moments.some((m) => m.tag === 'falling');
    for (const g of s.guests) if (g !== s.fake || !s.how) g.x += SPEED * dt; else g.motion.walk = 0;
    if (!s.how && s.fake.x >= G.W * FIRE) R.fail();
  },
  async thaw(R) {
    const s = R.state;
    if (!s.how && !s.guest.moments.some((m) => m.purple)) s.how = 'lifted'; // the lie lifted off him
    if (!s.how) return null;
    for (const g of s.guests) if (g !== s.fake) { g.react('amarsha', 0.7); } // they step round it, offended
    if (s.how === 'lifted') { s.fake.motion.walk = 0; s.fake.feel('vrida', 0.8); }
    await wait(2);
    return 'solved';
  },
  async failBeat(R) { for (const g of R.state.guests) g.react('bhaya', 0.9); await wait(0.5, 'wall'); },
  take(R) { return { xs: R.state.guests.map((g) => g.x) }; },
  give(R, st) {
    const s = R.state, X = (f) => f * G.W;
    const start = [0.34, 0.4, 0.47].map(X);
    s.guests.forEach((g, i) => { g.x = Math.min(st ? st.xs[i] : start[i], start[i] + X(0.16)); g.motion.walk = 1; });
    s.how = null; s.torch.held = true; s.torch.hidden = true; s.torch.relight();
  },
};
