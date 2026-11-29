// The screen (F4): a 16:9 landscape frame, letterboxed on any phone, kept inside the safe areas (notch, home bar).
// Held upright, a rotate card shows and the game pauses until the phone is turned.
import { setPaused } from './clocks.js';

/** Build the game frame inside #app and return its parts. */
export function makeScreen(app = document.getElementById('app')) {
  app.innerHTML = `<div id="game"><div id="cam"><div id="world"></div><div id="front"></div></div>
    <div id="speech"></div><div id="bars"><i></i><i></i></div><div id="hud"></div></div>`;
  const game = app.querySelector('#game');
  const fit = () => {
    const cs = getComputedStyle(document.documentElement);
    const px = (v) => parseFloat(cs.getPropertyValue(v)) || 0;
    const W = innerWidth - px('--sal') - px('--sar'), H = innerHeight - px('--sat') - px('--sab');
    const w = Math.min(W, (H * 16) / 9);
    game.style.width = w + 'px';
    game.style.height = (w * 9) / 16 + 'px';
    game.style.setProperty('--u', w / 100 + 'px'); // 1 unit = 1% of the frame width, for HUD and boxes
  };
  addEventListener('resize', fit);
  fit();
  rotateCard(document.body);
  return { app, game, cam: game.querySelector('#cam'), world: game.querySelector('#world'), front: game.querySelector('#front'),
    speech: game.querySelector('#speech'), bars: game.querySelector('#bars'), hud: game.querySelector('#hud') };
}

function rotateCard(host) {
  const c = document.createElement('div');
  c.id = 'rotate';
  c.innerHTML = `<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><g class="ph"><rect x="38" y="14" width="44" height="80" rx="8" fill="#fbf3e2" stroke="#2a1d17" stroke-width="3"/><circle cx="60" cy="84" r="3" fill="#2a1d17"/></g><path d="M22 70 A40 40 0 0 1 40 30" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/><path d="M34 26 L41 29 L38 36" fill="none" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></svg><p>Turn your phone sideways</p>`;
  host.appendChild(c);
  const mq = matchMedia('(orientation: portrait) and (max-width: 900px)');
  const set = () => { setPaused('rotate', mq.matches); c.classList.toggle('on', mq.matches); };
  mq.addEventListener('change', set);
  set();
}

/** Letterbox bars for a shot (0 = none, 0.12 = a wide film). */
export function bars(screen, f) { for (const i of screen.bars.children) i.style.height = f * 100 + '%'; }
