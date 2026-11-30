// The unlock list (Stage 5, K1). Every chunk of the game names what unlocks it, and chapters, explore cities and the
// map all ask this one list. An unlock is free, earned (by reaching a shot) or bought (one purchase, the rest of the
// story). ?unlock=all opens everything for previews; test runs open everything unless ?locked=1.
import { TEST } from './clocks.js';
import { isDev } from './dev.js';
import { P, saveProfile } from './profile.js';

export const UNLOCKS = {
  free: { how: 'free', name: 'The free part: the cold open and Chapter 2A, and Ayodhya to walk' },
  full: { how: 'bought', product: 'again_ramayana_full', name: 'The rest of the story: Chapters 2B to 10' },
  'age:kali': { how: 'earned', at: '2.1', name: "Today's Ayodhya, once Narada has seen it from the TV" },
};
/** Chunks of the story in order: from this shot on, until the next chunk, this unlock is needed. */
export const CHUNKS = [{ from: '1A', needs: 'free' }, { from: 'B1', needs: 'full' }];
export const PAYWALL = '2.13'; // the deck at the end of the free part

const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const openAll = q.get('unlock') === 'all' || (TEST && !q.has('locked'));

/** Is this unlock held? */
export function owned(key) {
  if (!key || openAll || isDev()) return true; // dev mode opens everything
  const u = UNLOCKS[key];
  return !!(u && (u.how === 'free' || (P.unlocks && P.unlocks[key])));
}
/** Hold an unlock from now on (earned or bought), saved with the profile. */
export function grant(key) { (P.unlocks ||= {})[key] = Date.now(); saveProfile(); }
/** Earned unlocks that open when a shot is reached. */
export function earnAt(shotId) { for (const [k, u] of Object.entries(UNLOCKS)) if (u.how === 'earned' && u.at === shotId && !(P.unlocks && P.unlocks[k])) grant(k); }
/** What a shot needs, given the shots in order. */
export function needsFor(shots, i) {
  let need = 'free';
  const at = new Map(CHUNKS.map((c) => [c.from, c.needs]));
  for (let k = 0; k <= i && k < shots.length; k++) if (at.has(shots[k].id)) need = at.get(shots[k].id);
  return need;
}
