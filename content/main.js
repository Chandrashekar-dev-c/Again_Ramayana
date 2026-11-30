// The game page (V14): the playable slice, from the cold open through the first Ayodhya room.
// ?test=1 plays itself; ?at=<shot id> starts at a shot (previews and tests); ?debug=1 opens the debug bar.
import '../cast/cast.js';
import './places.js';
import { boot, landscapeReady, placeholderTag } from '../engine/boot.js';
import { G } from '../engine/game.js';
import { makeScene } from '../engine/scene.js';
import { TEST } from '../engine/clocks.js';
import { startAudio, loadVoiceManifest } from '../engine/audio.js';
import { Director } from '../engine/director.js';
import { titleScreen, pauseMenu } from '../engine/menus.js';
import { loadSettings } from '../engine/settings.js';
import { save, load } from '../engine/save.js';
import { bakeRavanaHeads } from '../cast/heads.js';
import { explore } from '../engine/explore.js';
import { P, loadProfile, saveProfile } from '../engine/profile.js';
import { owned, needsFor, earnAt, PAYWALL } from '../engine/unlocks.js';
import { ATLAS } from './atlas.js';
import coldopen from './shots/coldopen.js';
import slip from './shots/slip.js';
import level1 from './shots/level1.js';
import again from './shots/again.js';
import ch2a, { sEnd } from './shots/ch2a.js';
import ch2b from './shots/ch2b.js';
import ch3 from './shots/ch3.js';
import ch4 from './shots/ch4.js';
import ch5 from './shots/ch5.js';
import ch6 from './shots/ch6.js';
import ch7 from './shots/ch7.js';
import ch8 from './shots/ch8.js';
import ch9 from './shots/ch9.js';
import ch10 from './shots/ch10.js';

// where a Continue picks up: the start of each stretch
const CHECKPOINTS = ['1A', '8A', 'L0', 'L1', 'L2', 'L3', 'L4', 'A1', '2.1', 'R2A1', 'B1', 'R2B1', 'BR1', 'M1', 'R31', 'MR1', 'E1', 'R41', 'ER1', 'P1', 'R51', 'PR1', 'X1', 'X3', 'XR1', 'K1', 'R71', 'KR1', 'H1', 'R81', 'HR1', 'S1', 'R91', 'SR1', 'Z1', 'R10', 'ZR1'];

const s = await boot({ world: false });
await landscapeReady(s.game);
makeScene(s, { place: 'mahati-void', time: 19.5 });
startAudio();
placeholderTag(s.hud, 'Narada and the cast: procedural stand-ins; all sound is synth placeholder; no voices yet', 0.02, 0.92);
loadVoiceManifest().catch(() => {}); // no voice files yet: every line runs silent on its script timing
const heads = bakeRavanaHeads(G.SC * 1.05).catch(() => {}); // the nine heads, baked once in the background

import { startFreeze } from '../engine/freeze.js';
import { serializeBaked } from '../engine/baked-files.js';
if (TEST || /[?&]perf=1/.test(location.search)) { window.__G = G; window.__P = P; window.__freeze = startFreeze; window.__serializeBaked = serializeBaked; } // perf=1: the measuring script (tools/perf-bake.mjs) reads the world
const shots = [...coldopen, ...slip, ...level1, ...again, ...ch2a, ...ch2b, ...ch3, ...ch4, ...ch5, ...ch6, ...ch7, ...ch8, ...ch9, ...ch10, sEnd];
const director = (G.director = new Director(shots, {
  onShot(shot) {
    earnAt(shot.id);
    if (!CHECKPOINTS.includes(shot.id)) return;
    save({ shot: shot.id });
    if (!(P.reached ||= []).includes(shot.id)) { P.reached.push(shot.id); saveProfile(); } // the chapter list on the title screen
  },
  gate: (i) => (owned(needsFor(shots, i)) ? i : shots.findIndex((s) => s.id === PAYWALL)), // a locked chunk plays the deck instead (K1, K2)
  onEnd() { save({ shot: '1A' }); director.play(0); },
}));
pauseMenu({ onRestart: () => director.jump(director.i) });

const q = new URLSearchParams(location.search);
let at = q.get('at');
let ex = q.get('explore'); // explore mode (Stage 4): ?explore=ayodhya walks the city; ?age= and ?place= pick where
await loadSettings(); // text size, captions, reduced motion, language (K3, K7)
await loadProfile(); // unlocks and reached chapters live in the profile
if (!at && !TEST && !ex) {
  const saved = await load();
  const idx = (id) => shots.findIndex((s) => s.id === id);
  const pick = await titleScreen({ canContinue: !!(saved && saved.shot && saved.shot !== '1A'), reached: P.reached || [], cities: ATLAS, needs: (id) => needsFor(shots, idx(id)) });
  if (pick.a === 'continue') at = saved.shot;
  if (pick.a === 'chapter') at = pick.shot;
  if (pick.a === 'explore') ex = pick.city;
}
await heads;
if (ex && ATLAS[ex]) {
  const testPlan = TEST ? { steps: [1, 'age', -1, 'leave'], age: 'kali' } : null;
  await explore({ city: ATLAS[ex], cityId: ex, age: q.get('age') || 'treta', at: q.get('place'), testPlan });
  if (TEST) window.__exploreDone = true; else location.href = location.pathname; // back to the title
} else director.play(at || 0);
