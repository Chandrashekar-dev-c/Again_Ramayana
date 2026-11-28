// F3 and F4 on a phone: the clocks, the 16:9 frame, the rotate card, and every gesture.
// Tap, hold, drag or leave it idle: each shows up on screen. The debug bar is open (?debug=1 is implied here).
import '../cast/cast.js';
import '../content/places.js';
import { boot } from '../engine/boot.js';
import { clocks, onFrame, onPause } from '../engine/clocks.js';
import { on } from '../engine/input.js';

const g = await boot({ place: 'ayodhya-roof', time: 10 });
document.getElementById('dbg').classList.add('on');
const log = document.createElement('div');
log.id = 'note';
log.style.whiteSpace = 'pre';
g.game.appendChild(log);
const seen = (window.__shell = { tap: 0, hold: 0, holdend: 0, dragstart: 0, drag: 0, dragend: 0, idle: 0, pauses: 0, last: '' });
const dot = document.createElement('div');
Object.assign(dot.style, { position: 'absolute', width: '22px', height: '22px', margin: '-11px', borderRadius: '50%', background: '#c0392b', opacity: 0, transition: 'opacity .3s' });
g.hud.appendChild(dot);
const show = (e, p) => {
  seen[e]++; seen.last = e;
  if (p) { dot.style.left = p.x * 100 + '%'; dot.style.top = p.y * 100 + '%'; dot.style.opacity = e === 'dragend' || e === 'holdend' ? 0 : 1; }
};
for (const e of ['tap', 'hold', 'holdend', 'dragstart', 'drag', 'dragend', 'idle']) on(e, (p) => show(e, p));
onPause((p) => { if (p) seen.pauses++; });
onFrame(() => {
  log.textContent = `last: ${seen.last}\ntaps ${seen.tap}  holds ${seen.hold}  drags ${seen.dragstart}  idles ${seen.idle}\n` +
    `story ${clocks.story.toFixed(1)} s  (stops when paused or the phone is upright)`;
});
