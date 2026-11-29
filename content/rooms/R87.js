// The set piece (H4, frame H4): the rooftop chase after Hanuman, never catching him. Every jump is a gap too wide at
// a run, and every jump gets a 1-second freeze: lift the force off the tile falling beside it and lend it to Narada.
// Three waves, one per taunt from the speed head. Tiles, gaps and embers are drawn placeholders.
import { G, gsap, wait, onClear } from '../../engine/game.js';
import { cue } from '../../engine/audio.js';
import { line } from '../../engine/lines.js';
import { skin } from '../../engine/skins.js';
import { placeholderTag } from '../../engine/boot.js';
import { coconut } from './kishkindha-props.js';
import { roofGap, ember } from './lanka-props.js';
import { leap } from './kish-leap.js';

function wave(n) {
  return {
    id: 'H4', place: 'lanka-roofs', time: 22, breath: 1.2, // one second: do not think
    string: { x: 0.14 }, start: { x: 0.01, walk: 0.1 },
    hint: { thing: 'tile' },
    fragment: n === 3 ? 'force' : null,
    solve: [[['tile', 'narada']]],
    build(R) {
      const X = (f) => f * G.W, gy = (x) => G.world.groundAt(x), s = R.state;
      const tx = X(0.26 + n * 0.03); const c = coconut(tx, gy(tx) - 300, gy(tx)); c.el.setAttribute('fill', '#c8742f'); // a tile
      R.thing({ id: 'tile', name: 'the falling tile', x: tx, y: gy(tx) - 150, w: 40, h: 300, moments: [{ tag: 'force' }] });
      const gx = X(0.56); roofGap(gx, gy(gx), X(0.1 + n * 0.02));
      s.em = ember(gx, gy(gx) - 200); // an ember over the gap, collected mid-flight
      R.thing({ id: 'narada', name: 'Narada', fig: R.narada, w: 60, h: 170, moments: [],
        on: { force: async () => { s.done = true; gsap.to(s.em, { opacity: 0, delay: 0.5, duration: 0.2 }); const k = skin(); if (k && k.ember) k.ember(); await leap(R, X(0.8), 200, 1); } } });
      s.k = 0;
      s.tags = [placeholderTag(G.screen.hud, 'Tiles, gaps and embers: drawn placeholders', 0.02, 0.86)];
      onClear(() => s.tags.forEach((t) => t.remove()));
    },
    async intro(R) {
      await line(['H4.1', 'H4.2', 'H4.3'][n - 1], null, { auto: true }); /* uses H4.1 H4.2 H4.3 */ // the speed head
      R.state.going = true;
    },
    tick(R, dt) { const s = R.state; if (!s.going || s.done) return; s.k += dt / (12 - n * 2); if (s.k >= 1) R.fail(); },
    async thaw(R) { if (!R.state.done) return null; await wait(0.6); return 'solved'; },
    async failBeat() { cue('thud'); await wait(0.5, 'wall'); },
    take(R) { return { k: R.state.k }; },
    give(R, st) { const s = R.state; s.k = Math.min(st ? st.k : 0, 0.5); s.done = false; },
  };
}
export const JUMP1 = wave(1), JUMP2 = wave(2), JUMP3 = wave(3);
