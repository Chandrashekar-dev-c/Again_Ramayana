// Shared start-up for every page: screen, loop, input, debug bar, and (optionally) a World and Narada's front stage.
import { keepWorldSize } from './resize.js';
import * as Bhava from 'bhava-js';
import { World } from 'bhava-js/world';
import { makeScreen } from './screen.js';
import { startLoop, attachWorld, TEST, holdSteps } from './clocks.js';
import { startInput } from './input.js';
import { startDebug, DEBUG } from './debug.js';
import { speechLayer } from './speech.js';
import { seedRandom } from './random.js';

/**
 * opts: { place, time, world: false to skip the World }
 * Async: the World is built only once the game frame has a real landscape size. Bhava fixes a World's shape when it
 * is made, so a World made while the page is still laying out (a frame 0 px high inside the preview viewer, or a
 * phone held upright) is drawn at the wrong shape and shows blank or cropped. That was the blank screen in the
 * Stage 0 preview.
 */
export async function boot(opts = {}) {
  if (TEST) seedRandom(Number(new URLSearchParams(location.search).get('seed') || 1));
  const s = makeScreen();
  Bhava.quality.LEVELS.high.dpr = 1.5;
  Bhava.quality.set(TEST ? 'high' : 'auto');
  startLoop();
  startInput(s.game);
  startDebug();
  speechLayer(s.speech);
  if (opts.world === false) return { ...s, Bhava };
  await landscapeReady(s.game);
  const H = s.game.clientHeight;
  const w = new World(Bhava, s.world, { place: opts.place, time: opts.time ?? 17, pan: false, height: H, cache: true, quality: TEST ? 'high' : 'auto' });
  w.layers.clockEl.style.display = 'none';
  if (TEST) testHooks(w);
  w.dayRun = false;
  attachWorld(w);
  keepWorldSize(w, s.game);
  const front = new Bhava.Stage(s.front, { width: w.W, height: w.H, groundY: w.GY, background: 'none', boil: false, step: 'ones' });
  return { ...s, Bhava, w, frontStage: front };
}

/** Test runs: everything that would run on real time is held to the stepped clock, so a picture taken N frames
 *  into a shot is the same picture on every machine, however busy. */
export function testHooks(w) {
  const st = document.createElement('style'); st.textContent = '*,*::before,*::after{transition:none!important}'; document.head.appendChild(st); // CSS fades
  const pb = w.prebake.bind(w); w.prebake = (...a) => holdSteps(pb(...a)); // painting ahead on a worker: the clock waits for it
  const op = w._onPage.bind(w); w._onPage = (job) => { op(job); w._finish(job); }; // painting on the page: all at once, not a few ms a frame
}
/** A pink tag on screen that marks a placeholder, so friends know what to replace. Previews only (?debug=1): the
 *  public page never shows them, and the tag comes back detached so callers can still remove() it. */
export function placeholderTag(host, text, x, y) {
  const t = document.createElement('div');
  if (!DEBUG) return t;
  t.className = 'ph-tag';
  t.textContent = 'PLACEHOLDER: ' + text;
  Object.assign(t.style, { left: x * 100 + '%', top: y * 100 + '%' });
  host.appendChild(t);
  return t;
}

/** Resolve once the frame is at least 200 px wide, wider than tall, and laid out. Checked each animation frame. */
export function landscapeReady(game) {
  return new Promise((resolve) => {
    const ok = () => game.clientWidth >= 200 && game.clientHeight >= 100 && game.clientWidth > game.clientHeight;
    const check = () => (ok() ? resolve() : requestAnimationFrame(check));
    check();
  });
}
