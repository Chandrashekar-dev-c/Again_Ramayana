// The four ages (yugas) and Mahati's dial of the ages: the cold open's wordless beat (1D) and explore mode's time
// travel (E4) use the same four strings and the same four marks: a lotus, a bow, a chariot wheel and a TV.
import { G, gsap, A_, div, onClear } from './game.js';
import { cue } from './audio.js';
import { on as onInput } from './input.js';
import { TEST } from './clocks.js';

export const AGES = ['satya', 'treta', 'dvapara', 'kali'];
export const AGE_NAMES = { satya: 'Satya', treta: 'Treta', dvapara: 'Dvapara', kali: 'Kali' };
/** Placeholder marks for the four ages, until the friends' art arrives. */
export const AGE_ICONS = [
  'M0,6 C-8,-2 -8,-10 0,-14 C8,-10 8,-2 0,6Z M0,6 C-12,4 -16,-4 -14,-8 M0,6 C12,4 16,-4 14,-8', // a lotus
  'M-6,-14 C10,-8 10,8 -6,14 M-6,-14 L-6,14 M-12,0 L12,0 M8,-3 L12,0 L8,3', // a bow and arrow
  'M0,-13 A13,13 0 1,0 0.1,-13Z M0,-13 L0,13 M-13,0 L13,0 M-9,-9 L9,9 M9,-9 L-9,9', // a chariot wheel
  'M-13,-6 h26 v18 h-26z M-6,-6 L-10,-16 M6,-6 L10,-16 M-9,-1 h18 v9 h-18z', // a television
];

const tween = (t, v) => A_(new Promise((r) => gsap.to(t, { ...v, onComplete: r })));
/**
 * The dial as a picker (E4): the bead sits on the age you are in; the ages you can reach glow; tap one to go there.
 * Resolves with the chosen age, or null if the player taps away. test: pick this age at once.
 */
export async function pickAge(now, open, { test = null } = {}) {
  const W = 600, xs = [60, 220, 380, 540];
  const d = div('yuga-dial picker ui', G.screen.game, `<svg viewBox="0 0 ${W} 120">
    ${[0, 1, 2, 3].map((i) => `<path class="str" d="M20,${36 + i * 16} H${W - 20}"/>`).join('')}
    ${xs.map((x, i) => `<g class="age${open.includes(AGES[i]) ? ' open' : ''}${AGES[i] === now ? ' lit' : ''}" data-age="${AGES[i]}" transform="translate(${x},4) scale(1.7)"><circle r="16" class="hit"/><path d="${AGE_ICONS[i]}"/></g>`).join('')}
    <circle class="bead" r="9" cx="${xs[AGES.indexOf(now)]}" cy="60"/></svg>`);
  onClear(() => d.remove());
  await tween(d, { opacity: 1, duration: 0.25 });
  const choice = await new Promise((res) => {
    if (TEST && test) { res(test); return; }
    d.onclick = (e) => { const g = e.target.closest('.age.open'); res(g ? g.dataset.age : null); };
    const off = onInput('tap', () => { off(); res(null); }); // a tap on the world closes it
  });
  if (choice && choice !== now) {
    cue('mahati.pluck');
    await tween(d.querySelector('.bead'), { attr: { cx: xs[AGES.indexOf(choice)] }, duration: 0.6, ease: 'power2.inOut' });
  }
  await tween(d, { opacity: 0, duration: 0.2 }); d.remove();
  return choice === now ? null : choice;
}
