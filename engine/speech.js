// Speech boxes (V4): HTML over the picture, one sentence per box, following the storyboard's rules.
//   kinds: bubble (tail to the mouth), card (to the lens: cream, name tab, no tail), whisper, strip (telling
//   strip, along the bottom), edge (speaker off-frame)
//   The box enters after the camera settles (enter, default 0.3 s), types the line, and a tap finishes the typing;
//   after the reading time (1.2 s + 0.06 s a letter) a small mark shows and the next tap moves on. An early tap
//   never skips a line it hasn't shown. Leaves with a 0.15 s fade.
// Times run on the wall clock, so a freeze never stalls reading; a pause stops them.
import { onTap } from './input.js';
import { wait, clocks, onFrame, TEST } from './clocks.js';

let layer = null;
export function speechLayer(el) { layer = el; }
const sleep = (s) => wait(s, 'wall');
const TYPE = 0.028; // seconds a letter
export const speech = { auto: TEST, speed: 1, gen: 0 };

/**
 * Show one sentence and wait until it is read.
 * o: { kind, who, at: [x, y, w] (fractions of the frame), tail: [x, y], side, enter, painful, punch, draft, hold }
 */
export async function say(text, o = {}) {
  const kind = o.kind || 'bubble';
  const b = document.createElement('div');
  b.className = `sb sb-${kind}${o.painful ? ' sb-pain' : ''}${o.draft ? ' draft' : ''}`;
  const [x, y, w] = o.at || (kind === 'strip' ? [0.1, 0.8, 0.8] : [0.55, 0.12, 0.4]);
  Object.assign(b.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%' });
  b.innerHTML = (kind === 'card' && o.who ? `<span class="sb-who"></span>` : '') + '<p></p>';
  if (o.who && kind === 'card') b.querySelector('.sb-who').textContent = o.who;
  const p = b.querySelector('p');
  // the full text sets the box size from the start; letters are revealed by colour, so nothing reflows
  const spans = [...text].map((c) => { const s = document.createElement('span'); s.textContent = c; s.className = 'u'; p.appendChild(s); return s; });
  if (kind === 'bubble' && o.tail) {
    b.style.setProperty('--tx', Math.max(8, Math.min(92, ((o.tail[0] - x) / w) * 100)) + '%');
    b.dataset.tail = o.tail[1] > y ? 'down' : 'up';
  }
  if (kind === 'edge') b.dataset.side = o.side || 'r';
  await sleep(o.enter ?? 0.3);
  layer.appendChild(b);
  requestAnimationFrame(() => b.classList.add('on'));
  const per = (o.painful ? TYPE * 1.6 : TYPE) / speech.speed;
  const read = (o.hold ?? (o.painful ? 1.5 + 0.08 * text.length : 1.2 + 0.06 * text.length)) / speech.speed;
  const t0 = clocks.wall, gen = speech.gen;
  let shown = 0, typed = false;
  await new Promise((res) => {
    let tapT = t0;
    const off = onTap(() => {
      if (clocks.wall - tapT < 0.2) return;
      tapT = clocks.wall;
      if (!typed) { shown = spans.length; return; } // first tap finishes the typing
      if (clocks.wall - t0 > 0.35) { off(); stop(); res(); }
    });
    const stop = onFrame(() => {
      if (gen !== speech.gen) { off(); stop(); res(); return; } // cleared by a skip
      const want = Math.min(spans.length, Math.floor((clocks.wall - t0) / per) + 1);
      shown = Math.max(shown, want);
      for (let i = 0; i < shown; i++) if (spans[i].className) spans[i].className = '';
      if (shown >= spans.length && !typed) { typed = true; }
      if (typed && clocks.wall - t0 >= read) {
        b.classList.add('ready');
        if (speech.auto || o.auto) { off(); stop(); res(); }
      }
    });
  });
  if (o.punch) await sleep(0.6);
  b.classList.remove('on');
  await sleep(0.15);
  b.remove();
}
/** Remove every box at once (a skip or a jump). */
export function clearSpeech() { speech.gen++; if (layer) layer.innerHTML = ''; }
