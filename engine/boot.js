// Shared start-up for every page: screen, loop, input, debug bar, and (optionally) a World and Narada's front stage.
import * as Bhava from 'bhava-js';
import { World } from 'bhava-js/world';
import { makeScreen } from './screen.js';
import { startLoop, attachWorld, TEST } from './clocks.js';
import { startInput } from './input.js';
import { startDebug } from './debug.js';
import { speechLayer } from './speech.js';
import { seedRandom } from './random.js';

/** opts: { place, time, world: false to skip the World } */
export function boot(opts = {}) {
  if (TEST) seedRandom(Number(new URLSearchParams(location.search).get('seed') || 1));
  const s = makeScreen();
  Bhava.quality.LEVELS.high.dpr = 1.5;
  Bhava.quality.set(TEST ? 'high' : 'auto');
  startLoop();
  startInput(s.game);
  startDebug();
  speechLayer(s.speech);
  if (opts.world === false) return { ...s, Bhava };
  const H = s.world.clientWidth * 9 / 16;
  const w = new World(Bhava, s.world, { place: opts.place, time: opts.time ?? 17, pan: false, height: H, cache: true, quality: TEST ? 'high' : 'auto' });
  w.layers.clockEl.style.display = 'none';
  w.dayRun = false;
  attachWorld(w);
  const front = new Bhava.Stage(s.front, { width: w.W, height: w.H, groundY: w.GY, background: 'none', boil: false, step: 'ones' });
  return { ...s, Bhava, w, frontStage: front };
}

/** A pink tag on screen that marks a placeholder, so friends know what to replace. */
export function placeholderTag(host, text, x, y) {
  const t = document.createElement('div');
  t.className = 'ph-tag';
  t.textContent = 'PLACEHOLDER: ' + text;
  Object.assign(t.style, { left: x * 100 + '%', top: y * 100 + '%' });
  host.appendChild(t);
  return t;
}
