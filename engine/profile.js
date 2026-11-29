// The player profile (M2, M6), saved with the game and never part of a rewind snapshot:
//   flags      game-wide and verb flags: chain, reverse, two (each turned on by a chapter), mahati-returned, ...
//   habits     what the player does, counted: habit('lend', 'stillness'). The heads read it (U13): the moment the
//              player lends most gets ink-blotted in the next room that asks for it
//   fragments  card fragments: stored moments, each lent once (U12)
import { save, load } from './save.js';
import { holdSteps } from './clocks.js';

export const P = { flags: {}, habits: {}, fragments: [] };
let ready = null;
/** Load the saved profile once (missing storage just means a fresh profile). */
export function loadProfile() { return (ready ||= holdSteps(load().then((d) => { if (d && d.profile) Object.assign(P, d.profile); return P; }).catch(() => P))); } // a storage read runs in real time: tests wait for it
let pending = null;
/** Save the profile soon (batched, so a burst of habits is one write). */
export function saveProfile() { if (!pending) pending = Promise.resolve().then(() => { pending = null; return save({ profile: P }); }); return pending; }

export function habit(kind, what) { const k = kind + ':' + what; P.habits[k] = (P.habits[k] || 0) + 1; saveProfile(); }
/** The thing of this kind the player does most, if they have done it at least min times. */
export function favourite(kind, min = 2) {
  let best = null, n = min - 1;
  for (const [k, v] of Object.entries(P.habits)) if (k.startsWith(kind + ':') && v > n) { best = k.slice(kind.length + 1); n = v; }
  return best;
}
export function flag(name, v) { if (v === undefined) return !!P.flags[name]; P.flags[name] = v; saveProfile(); return v; }
export function addFragment(tag) { P.fragments.push(tag); saveProfile(); }
export function spendFragment(i) { const [t] = P.fragments.splice(i, 1); saveProfile(); return t; }
