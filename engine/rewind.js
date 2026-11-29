// Rewind on fail (V10). A room takes a snapshot of its moments, its world and the story clock every 10 seconds of
// story time; a fail plays the rewind and restores the last snapshot. Cheap first: a sepia wash and a plain fade
// back. The "Again" effect (frame rewinding with the layers sliding back past each other) is M8.
import { G, div, wait } from './game.js';
import { clocks } from './clocks.js';
import { cue } from './audio.js';
import { each } from './game.js';

export class Rewinder {
  /** take() returns the room's state; give(state) puts it back. */
  constructor(take, give, { every = 10 } = {}) {
    this.take = take; this.give = give; this.every = every; this.snaps = [];
    this.mark();
    let acc = 0;
    this.stop = each((dt) => { if (clocks.frozen) return; acc += dt; if (acc >= this.every) { acc = 0; this.mark(); } });
  }
  mark() { this.snaps.push({ at: clocks.story, state: this.take() }); if (this.snaps.length > 6) this.snaps.shift(); }
  /** Fail: wash, rewind sound, restore the last snapshot. first=true goes back to the room's start instead. */
  async fail({ first = false } = {}) {
    const wash = div('rewind-wash', G.screen.hud, '<span>◀◀</span>');
    cue('rewind');
    requestAnimationFrame(() => wash.classList.add('on'));
    await wait(1.2, 'wall');
    const s = first ? this.snaps[0] : this.snaps[this.snaps.length - 1];
    await this.give(s.state);
    wash.classList.remove('on');
    await wait(0.4, 'wall');
    wash.remove();
  }
}
