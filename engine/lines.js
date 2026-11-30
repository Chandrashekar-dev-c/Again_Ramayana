// Lines (V1): every spoken line lives in content/lines/en.json under an id "<frame>.<n>" taken from the storyboard.
// A shot says a line by id; the speech box, the speaker's face and (when it exists) the voice file follow from it.
// Blends (K3) will override English line by line; anything missing falls back to English.
import EN from '../content/lines/en.json';
import { say } from './speech.js';
import { onScreen } from './camera.js';
import { G, guard } from './game.js';
import { voice } from './audio.js';
import { worldFigures } from './clocks.js';

let blend = null; // { id: { text } } for the chosen blend, later
export function setBlend(b) { blend = b; }
export function lineText(id) { const b = blend && blend[id]; return (b && b.text) || EN[id]?.text || ''; }
export function lineInfo(id) { return EN[id] || null; }
export const allLines = EN;

/**
 * Say a line by id. fig is the speaker (null for a level card or an unseen voice).
 * o: { emotion, react, kind (override), at, side, punch, hold, beat (seconds of picture before the box), glance, heads }
 * Card lines (to the lens) sit on the side of the frame away from the speaker; bubbles sit by the head with a tail.
 */
let sideTurn = 0; // which side heads act next (fixed order, so test pictures repeat)
export async function line(id, fig, o = {}) {
  const info = EN[id];
  if (!info) throw new Error('no line ' + id);
  const run = G.run;
  const text = lineText(id);
  const kind = o.kind || info.kind;
  if (fig && o.react) fig.react(o.react, o.intensity ?? 0.8);
  // the others near the speaker glance over as the line starts (review, section 11): a frame of listening, not statues
  // Ravana's side heads act on their own while he talks: two of them roll an eye, sneer or worry (review, section 11)
  if (fig && fig.heads && fig.heads.get && !G.painful && o.heads !== false) {
    const moods = ['bibhatsa', 'hasya', 'chinta', 'shanka'];
    for (let k = 0; k < 2; k++) { const h = fig.heads.get((sideTurn * 4 + k * 5) % 9); h && h.react && h.react(moods[(sideTurn + k) % moods.length]); }
    sideTurn++;
  }
  if (fig && o.glance !== false && fig.stage === G.stage) for (const f of worldFigures()) if (f !== fig && f.glance && Math.abs(f.x - fig.x) < G.W * 0.6) f.glance(fig, 1.4);
  if (fig && o.emotion) fig.feel(o.emotion, o.intensity ?? 0.7);
  const opts = { kind, who: info.who, draft: info.tag === 'draft', punch: o.punch, enter: o.enter ?? (o.beat ?? 0.25), hold: o.hold, auto: o.auto, painful: o.painful }; // beat: let the picture land first (review, section 12)
  if (o.at) opts.at = o.at;
  else if (fig && kind === 'card') {
    const p = onScreen(fig);
    opts.at = p.x > 0.5 ? [0.1, 0.14, 0.42] : [0.53, 0.1, 0.42]; // the left card clears the Pause button
  } else if (fig && kind === 'bubble') {
    const p = onScreen(fig);
    const w = Math.min(0.42, 0.16 + text.length * 0.004);
    const x = Math.min(0.97 - w, Math.max(0.03, p.x + (p.x > 0.5 ? -w - 0.04 : 0.04)));
    const y = Math.max(x < 0.1 ? 0.14 : 0.1, p.y - 0.2); // near the Pause button, sit a little lower
    opts.at = [x, y, w];
    opts.tail = [p.x, p.y];
  } else if (kind === 'whisper') opts.at = o.at || [0.3, 0.82, 0.4];
  // the mouth: a voice file with its loudness track if there is one, otherwise a flap while the line types
  const v = voice(id);
  const stopMouth = fig ? mouth(fig, v, text) : () => {};
  // one sentence per box (the guide's rule): a two-sentence line is two boxes in a row, one voice file
  const parts = splitSentences(text);
  try { for (let k = 0; k < parts.length; k++) await say(parts[k], k ? { ...opts, enter: 0.05 } : opts); } finally { stopMouth(); v && v.stop(); }
  guard(run);
}

function mouth(fig, v, text) {
  // P4: a recording's loudness track drives the mouth once it has loaded (it may arrive a moment after the line
  // starts); until then, or with no recording at all, the mouth flaps with the letters at typing speed
  let i = 0, acc = 0;
  fig._lip = () => {
    if (v && v.loud) { fig._talk = v.loudness(); return; }
    acc += 1 / 60;
    while (acc > 0.045 && i < text.length) { acc -= 0.045; const c = text[i++].toLowerCase(); fig._talk = /[aeiou]/.test(c) ? 0.5 : /[ ,.!?]/.test(c) ? 0 : 0.18; }
    if (i >= text.length) fig._talk = 0;
  };
  return () => { fig._lip = null; fig._talk = 0; };
}

/** Split a line into sentences: "Wrong Ramayana. There are about three hundred." -> two boxes. */
export function splitSentences(t) { return t.split(/(?<=[.!?])\s+(?=[A-Z"'(])/).filter(Boolean); }
