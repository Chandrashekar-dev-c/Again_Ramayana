// Tears (TR*): what a room shows when you fail. The frame tears down the middle; left of the tear the room stays
// frozen at the moment it went wrong; right of it, for about two seconds, the wrong Ramayana: the head's own
// version, played on his war map. No one on the heroes' side is ever shown hurt: the tear cuts before anything lands.
// Then Narada plucks backwards and the room's rewind runs (engine/rewind.js).
//   tear({ line, map })   map is what the toy pieces on the war map do: 'cart' | 'awning' | 'guests' | 'flags'
// The war map is placeholder art until the friends' tear paintings arrive.
import { G, gsap, wait, div, A_ } from './game.js';
import { line as say } from './lines.js';
import { cue } from './audio.js';
import { TEST } from './clocks.js';
import { placeholderTag } from './boot.js';

const PIECES = {
  // a toy cart runs down a drawn lane into a stall square
  cart: '<path d="M10,70 L80,30" class="lane"/><rect x="72" y="18" width="18" height="14" class="stall"/><g class="piece run"><rect x="-7" y="-5" width="14" height="8" rx="2"/><circle cx="-4" cy="4" r="2.5"/><circle cx="4" cy="4" r="2.5"/></g>',
  // one square is shaded, then the next along
  awning: '<rect x="20" y="30" width="16" height="16" class="sq a"/><rect x="40" y="30" width="16" height="16" class="sq b"/><rect x="60" y="30" width="16" height="16" class="sq c"/>',
  // guests scatter away from a flame mark that stays alone
  guests: '<path d="M80,40 q-4,-8 0,-14 q4,6 0,14z" class="flame"/><circle cx="62" cy="40" r="3" class="g g1"/><circle cx="66" cy="46" r="3" class="g g2"/><circle cx="60" cy="48" r="3" class="g g3"/>',
  // Chapter 2B: a dot walks off the path into the dark (and the picture cuts to static)
  path: '<path d="M10,50 H60" class="lane"/><path d="M60,50 q10,-4 26,-22" class="lane dark"/><circle cx="0" cy="0" r="3" class="g walker"/><rect x="2" y="2" width="96" height="76" class="static"/>',
  // villagers follow a voice down the wrong fork
  fork: '<path d="M10,60 L50,40 L90,20 M50,40 L90,64" class="lane"/><circle cx="50" cy="40" r="3" class="g g1"/><circle cx="44" cy="44" r="3" class="g g2"/><circle cx="38" cy="47" r="3" class="g g3"/>',
  // the ferry drifts off its rope, empty
  ferry: '<path d="M2,52 h96" class="lane"/><path d="M30,48 v-10" class="lane"/><g class="piece drift"><rect x="-10" y="-3" width="20" height="6" rx="2"/></g>',
  // the minions reach the camp, see one calm boy with a bow, and back away
  camp: '<path d="M78,44 q-4,-10 0,-16 M82,30 v14" class="flame"/><circle cx="56" cy="40" r="3" class="g g1"/><circle cx="50" cy="44" r="3" class="g g2"/>',
  // two flags planted
  flags: '<path d="M30,60 v-26 l12,5 l-12,5" class="flag f1"/><path d="M66,60 v-26 l12,5 l-12,5" class="flag f2"/>',
};

export async function tear({ line, map = 'flags' } = {}) {
  const game = G.screen.game;
  const t = div('tear', game, `<div class="tear-right"><svg viewBox="0 0 100 80" class="warmap"><rect x="2" y="2" width="96" height="76" rx="3" class="paper"/><path d="M2,26 h96 M2,52 h96 M34,2 v76 M66,2 v76" class="grid"/>${PIECES[map] || ''}</svg></div><svg class="tear-edge" viewBox="0 0 10 100" preserveAspectRatio="none"><path d="M5,0 L7,8 L3,15 L6,24 L2,33 L7,42 L4,50 L8,59 L3,68 L6,77 L2,86 L6,94 L4,100"/></svg>`);
  const tag = placeholderTag(t, 'Tear glimpse: placeholder war map', 0.52, 0.9);
  cue('tear');
  t.classList.add('play-' + map);
  await A_(new Promise((r) => gsap.fromTo(t.querySelector('.tear-right'), { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.4, ease: 'power2.out', onComplete: r })));
  try {
    if (line) await say(line, null, { at: [0.56, 0.12, 0.38], auto: true });
    else await wait(TEST ? 0.3 : 2);
    cue('mahati.pluck'); // Narada plucks backwards
    await A_(new Promise((r) => gsap.to(t, { opacity: 0, duration: 0.35, onComplete: r })));
  } finally { tag.remove(); t.remove(); }
}
