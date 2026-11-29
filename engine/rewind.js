// Rewind on fail (V10). A room takes a snapshot of its moments, its world and the story clock every 10 seconds of
// story time; a fail plays the "Again" rewind (engine/effects.js: the layers slide back past each other) and
// restores the last snapshot while it plays.
import { effect } from './effects.js';
import { clocks } from './clocks.js';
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
  /** Fail: the Again rewind, restoring the last snapshot. first=true goes back to the room's start instead. */
  async fail({ first = false } = {}) {
    const s = first ? this.snaps[0] : this.snaps[this.snaps.length - 1];
    await effect('again', { restore: () => this.give(s.state) });
  }
}
