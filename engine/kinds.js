// Scene kinds (M12): a shot names its kind and the kind sets the defaults, so each shot stays short.
//   cinematic   wordless cinematic: bars, no boxes, no input except skip
//   dialogue    two-hander: bars; lines alternate sides (the line box already sits by each speaker)
//   aside       to-lens aside: the world frozen, Narada on his own stage, the box near the lens
//   gameplay    input and HUD on, no bars
//   card        graphic card: flat art, no cast, a timed hold; no bars
//   montage     hard cuts on the beat; the next shot's place is prebaked during every shot
//   painful     HUD and effects off, ambience and narration only, slower boxes
//   restored    a restored episode (M9): the genre skin is switched off and the telling strip carries it
// The Director calls enterKind(shot) before setup and exitKind(shot) when the shot ends.
import { G } from './game.js';
import { input } from './input.js';
import { freezeWorld, thawWorld } from './clocks.js';
import { setSkin, skin } from './skins.js';

export const KINDS = {
  cinematic: { bars: true, input: false, hud: true },
  dialogue: { bars: true },
  aside: { bars: true, freeze: true },
  gameplay: { bars: false, hud: true },
  card: { bars: false },
  montage: { bars: true, prebakeNext: true },
  painful: { bars: true, hud: false, painful: true },
  restored: { bars: true, skinOff: true },
};
let savedSkin = null;
export function enterKind(shot) {
  const k = KINDS[shot.kind];
  if (!k) return {};
  if (shot.bars === undefined) shot.bars = k.bars;
  input.enabled = k.input !== false;
  G.screen.hud.style.visibility = k.hud === false ? 'hidden' : '';
  G.screen.game.classList.toggle('kind-painful', !!k.painful);
  G.painful = !!k.painful;
  if (k.freeze && freezeWorld()) { G.screen.game.classList.add('frozen'); shot._froze = true; }
  if (k.skinOff && skin()) { savedSkin = skin().name; setSkin(null); }
  return k;
}
export function exitKind(shot) {
  const k = KINDS[shot.kind];
  if (!k) return;
  input.enabled = true;
  G.screen.hud.style.visibility = '';
  G.screen.game.classList.remove('kind-painful');
  G.painful = false;
  if (shot._froze) { thawWorld(); G.screen.game.classList.remove('frozen'); shot._froze = false; }
  if (k.skinOff && savedSkin) { setSkin(savedSkin); savedSkin = null; }
}
