// Speech boxes as HTML over the picture, following the storyboard's rules:
//   kinds: bubble (tail to the mouth), card (to-lens: cream, name tab, no tail), edge (speaker off-frame), whisper
//   enters 0.3 s after a cut; reading time 1.2 s + 0.06 s per character, then it waits for a tap;
//   an early tap skips the wait, never the line; leaves with a 0.15 s fade before the next cut.
//   painful: smaller, slower (1.5 s + 0.08 s per character), fade only.
// Times here run on the wall clock, so a freeze never stalls reading.
import { onTap } from './input.js';
import { wait, clocks, onFrame, TEST } from './clocks.js';

let layer = null;
export function speechLayer(el) { layer = el; }

const sleep = (s) => wait(s, 'wall');

/**
 * Show one sentence and wait until it is read.
 * o: { kind: 'card'|'bubble'|'edge'|'whisper', who, at: [x, y, w] (fractions of the frame), side: 'l'|'r'|'t'|'b',
 *      tail: [x, y] (fraction, for bubbles), enter: seconds after now (default 0.3), painful, punch }
 */
export async function say(text, o = {}) {
  const kind = o.kind || 'bubble';
  const b = document.createElement('div');
  b.className = `sb sb-${kind}${o.painful ? ' sb-pain' : ''}`;
  const [x, y, w] = o.at || [0.55, 0.12, 0.4];
  Object.assign(b.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%' });
  b.innerHTML = (kind === 'card' && o.who ? `<span class="sb-who">${o.who}</span>` : '') + `<p>${text}</p>`;
  if (kind === 'bubble' && o.tail) {
    b.style.setProperty('--tx', ((o.tail[0] - x) / w) * 100 + '%');
    b.dataset.tail = o.tail[1] > y ? 'down' : 'up';
  }
  if (kind === 'edge') b.dataset.side = o.side || 'r';
  await sleep(o.enter ?? 0.3);
  layer.appendChild(b);
  requestAnimationFrame(() => b.classList.add('on'));
  const read = o.painful ? 1.5 + 0.08 * text.length : 1.2 + 0.06 * text.length;
  const t0 = clocks.wall;
  if (o.draft) b.classList.add('draft'); // previews outline lines that are not approved yet
  await new Promise((res) => {
    const off = onTap(() => { if (clocks.wall - t0 > 0.35) { off(); stop(); res(); } });
    const stop = onFrame(() => {
      if (clocks.wall - t0 >= read) { b.classList.add('ready'); if (TEST) { off(); stop(); res(); } else stop(); } // tests read at reading speed
    }); // tap mark after reading time
  });
  if (o.punch) await sleep(0.6);
  b.classList.remove('on');
  await sleep(0.15);
  b.remove();
}
