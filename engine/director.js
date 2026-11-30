// The Director (V2): plays a shot list on the story clock. A shot is data plus its staging:
//   { id: '1A', title, kind, place, time, weather, bars, enter, prebake, setup, run }
//     kind                a scene kind (engine/kinds.js): cinematic, dialogue, aside, gameplay, card, montage, painful, restored
//     place/time/weather  where it happens (put in before run unless the place is already showing)
//     enter               'cut' (default) | 'fade' (from black) | 'flash' | 'wipe' | 'whip': Bhava cuts or a fade, or
//                         one of our transitions (engine/transitions.js): 'smash' | 'ripple' | 'torn' | 'palm' | 'whip-pan'
//     prebake             the next shot's place, painted in the background now so its cut never waits
//     setup(ctx)          builds the shot's starting state if it isn't there (so a jump or a scrub can land here)
//     run(ctx)            the staging: timed beats (wait) and event beats (a line ending, a tap, a room solved)
// Skip ends the current shot and starts the next; jump(i) scrubs to any shot (debug bar). A shot that is left
// early is stopped by the run token in game.js: every wait it was in throws Abort.
import { G, Abort } from './game.js';
import { setPlace, prebake, cinema, clearScene } from './scene.js';
import { clearSpeech } from './speech.js';
import { wait as clockWait, clocks } from './clocks.js';
import { debugButton, debugLine, typing } from './debug.js';
import { isDev } from './dev.js';
import { endFreeze } from './freeze.js';
import { enterKind, exitKind } from './kinds.js';
import { transition } from './transitions.js';

export class Director {
  constructor(shots, { onShot, onEnd, gate } = {}) {
    this.shots = shots; this.i = -1; this.onShot = onShot; this.onEnd = onEnd; this.gate = gate; this.state = {}; this.playing = false; // gate(i): the shot to play instead, if locked (K1)
    this.index = new Map(shots.map((s, i) => [s.id, i]));
    debugLine(() => { const s = this.shots[this.i]; return s ? `shot ${s.id} (${this.i + 1}/${this.shots.length}) ${s.title || ''}` : 'no shot'; });
    debugButton('◀ shot', () => this.jump(Math.max(0, this.i - 1)));
    debugButton('skip ▶', () => this.skip());
    debugButton('shots…', () => this.picker());
    addEventListener('keydown', (e) => { if ((e.key === 's' || e.key === 'S') && isDev() && !typing(e)) this.skip(); }); // dev mode only (Settings or ?debug=1), never while typing a save code
  }
  /** Start at a shot index or id. */
  play(at = 0) { this.jump(typeof at === 'string' ? (this.index.get(at) ?? 0) : at); }
  skip() { if (this.i + 1 < this.shots.length) this.jump(this.i + 1); }
  async jump(i, next = false) { // next: the story moving on by itself, not a skip, a jump back or a restart
    G.run++; // stops whatever was running
    clearSpeech();
    if (!next) endFreeze(); // a skip or restart mid-freeze must never leave the world stopped. Scripted freezes that
    // run across shots (the cold open's hanging drop) carry on when the story moves on by itself.
    if (this.cur) { exitKind(this.cur); this.cur = null; }
    if (this.gate) i = this.gate(i);
    const my = G.run;
    this.i = i;
    const shot = this.shots[i];
    if (!shot) return;
    try {
      const kind = enterKind(shot); // scene kind presets (M12) fill in the shot's defaults
      this.cur = shot;
      if (kind.prebakeNext && this.shots[i + 1]?.place) prebake(this.shots[i + 1].place);
      await this.enter(shot, my);
      if (my !== G.run) return;
      this.onShot && this.onShot(shot, i);
      if (shot.setup) await shot.setup(this.ctx(shot));
      if (shot.prebake) prebake(shot.prebake);
      if (shot.run) await shot.run(this.ctx(shot));
      if (my !== G.run) return;
      if (i + 1 < this.shots.length) this.jump(i + 1, true);
      else { this.onEnd && this.onEnd(); }
    } catch (e) {
      if (e && e.abort) return; // skipped or jumped: the next shot is already starting
      console.error(`shot ${shot.id}:`, e);
      if (my === G.run && i + 1 < this.shots.length) this.jump(i + 1, true); // a broken shot never stops the game
    }
  }
  async enter(shot, my) {
    cinema(shot.bars !== false);
    const fade = shot.enter === 'fade';
    if (fade && !G.blackout.classList.contains('on')) { // fade out to full black first, then change the picture in the dark
      G.blackout.classList.add('on');
      await clockWait(0.25, 'wall');
      if (my !== G.run) throw new Abort();
    }
    if (shot.place) {
      const same = G.world.place?.id === shot.place && shot.keep;
      const ours = { smash: 'smash', ripple: 'ripple', torn: 'torn', palm: 'palm', 'whip-pan': 'whip' }[shot.enter];
      const put = () => setPlace(shot.place, { time: shot.time, weather: shot.weather, cut: ['flash', 'wipe', 'whip'].includes(shot.enter) ? shot.enter : null });
      if (!same) await (ours ? transition(ours, { then: put }) : put());
    } else if (!shot.keep) clearScene();
    if (my !== G.run) throw new Abort();
    if (fade) { await clockWait(0.1, 'wall'); G.blackout.classList.remove('on'); } // a breath of black, then up
  }
  ctx(shot) { return { shot, state: this.state, director: this }; }
  /** A list of every shot, for jumping in previews. */
  picker() {
    let p = document.getElementById('shot-picker');
    if (p) { p.remove(); return; }
    p = document.createElement('div');
    p.id = 'shot-picker'; p.className = 'ui';
    p.innerHTML = this.shots.map((s, i) => `<button data-i="${i}">${s.id} · ${(s.title || '').replace(/</g, '&lt;')}</button>`).join('');
    p.onclick = (e) => { const b = e.target.closest('button'); if (b) { p.remove(); this.jump(+b.dataset.i); } };
    document.body.appendChild(p);
  }
}
export { clocks };
