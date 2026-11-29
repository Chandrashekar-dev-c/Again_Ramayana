// The store (Stage 5, K2): what happens when the player taps the glowing card. On the App Store and Play Store builds
// this will call the platform's purchase sheet (Stage 6); on the web it shows the store buttons. Until then it is a
// stand-in sheet that says so, and a debug "pretend to buy" for previews. Nothing is ever charged here.
import { G, div } from './game.js';
import { UNLOCKS, grant } from './unlocks.js';
import { TEST } from './clocks.js';

/** Offer an unlock. Resolves true if it is now held, false if the player went back. */
export function offer(key, { test = false } = {}) {
  const u = UNLOCKS[key];
  if (TEST) { if (test) grant(key); return Promise.resolve(!!test); }
  return new Promise((res) => {
    const d = div('store-sheet ui', G.screen.game, `<div class="pm-card"><h2>${u.name}</h2>
      <p class="ph-note">PLACEHOLDER: the price and the purchase come from the App Store and Play Store (Stage 6). Nothing is charged here.</p>
      <div class="pm-btns"><button data-a="web" disabled>App Store</button><button data-a="web2" disabled>Google Play</button></div>
      <div class="pm-btns"><button data-a="pretend">Pretend to buy (preview)</button><button data-a="back">Not now</button></div></div>`);
    d.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'pretend') { grant(key); d.remove(); res(true); }
      if (a === 'back') { d.remove(); res(false); }
    };
  });
}
