// The telling strip (M9): a palm-leaf strip along the lower edge in Narada's narrating voice. It stays up for
// 1.5 s plus 0.07 s a character (unless a voice file sets its length), needs no tap, and sits in its own lane at the
// very bottom, so it never collides with a character's speech box.
import { line, lineText } from './lines.js';
import { voice } from './audio.js';

export const LANE = [0.07, 0.885, 0.86];
export function tellTime(text) { return 1.5 + 0.07 * text.length; }
/** Tell a line by id on the strip. */
export function tell(id, o = {}) {
  const text = lineText(id), v = voice(id);
  const hold = v && v.duration ? v.duration : tellTime(text);
  return line(id, null, { kind: 'strip', at: LANE, hold, auto: true, ...o });
}
