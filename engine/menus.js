// Menus v1 (V13): the title screen with Begin (and Continue when there is a save), a plain pause, and settings for
// volume and text speed. The full deck, chapter select and shop are K6.
import { G, div } from './game.js';
import { setPaused, clocks, freezeWorld, thawWorld } from './clocks.js';
import { mix, setMuted } from './audio.js';
import { speech } from './speech.js';
import { save } from './save.js';

/** The title screen. Resolves 'begin' or 'continue'. */
export function titleScreen({ canContinue = false } = {}) {
  return new Promise((res) => {
    const t = div('title-screen ui', G.screen.game, `
      <div class="ts-art"><svg viewBox="0 0 400 120" aria-hidden="true"><path d="M20,90 Q200,40 380,70" stroke="#e8b23a" stroke-width="3" fill="none"/>
      <path d="M20,96 Q200,46 380,76" stroke="#e8b23a" stroke-width="2" fill="none" opacity=".7"/><path d="M20,102 Q200,52 380,82" stroke="#e8b23a" stroke-width="1.5" fill="none" opacity=".5"/>
      <path d="M20,108 Q200,58 380,88" stroke="#e8b23a" stroke-width="1" fill="none" opacity=".4"/></svg></div>
      <h1>Again Ramayana</h1>
      <div class="ts-btns">${canContinue ? '<button data-a="continue">Continue</button>' : ''}<button data-a="begin">${canContinue ? 'Begin again' : 'Begin'}</button><button data-a="explore">Walk in Ayodhya</button></div>
      <p class="ts-note">Turn your phone sideways. Sound on.</p>`);
    t.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; t.classList.add('out'); setTimeout0(() => t.remove()); res(b.dataset.a); };
  });
}
const setTimeout0 = (f) => requestAnimationFrame(() => requestAnimationFrame(f));

/** The pause button and the pause menu with settings. */
export function pauseMenu({ onRestart } = {}) {
  const btn = div('pause-btn ui', G.screen.game, '<svg viewBox="0 0 20 20"><path d="M6,4v12M14,4v12" stroke="#fbf3e2" stroke-width="3" stroke-linecap="round"/></svg>');
  btn.setAttribute('role', 'button'); btn.setAttribute('aria-label', 'Pause');
  let menu = null;
  // M5: in a room, pause is the freeze: the world stops and greys, and Narada can point at what is worth a look.
  // A chapter that wants a plain pause (Chapter 6) sets plainPause on its room.
  const roomPause = () => G.room && !G.room.def.plainPause && !G.room.done;
  let held = false;
  const close = () => { if (!menu) return; menu.remove(); menu = null; setPaused('menu', false); if (held) { held = false; thawWorld(); G.screen.game.classList.remove('frozen'); } };
  btn.onpointerdown = (e) => { e.stopPropagation(); if (menu) return close(); open(); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') (menu ? close() : open()); });
  function open() {
    setPaused('menu', true);
    if (roomPause() && freezeWorld()) { held = true; G.screen.game.classList.add('frozen'); }
    menu = div('pause-menu ui', G.screen.game, `
      <div class="pm-card"><h2>Paused</h2>
        <label>Music <input type="range" min="0" max="1" step="0.05" data-k="music" value="${mix.music}"></label>
        <label>Effects <input type="range" min="0" max="1" step="0.05" data-k="sfx" value="${mix.sfx}"></label>
        <label>Voices <input type="range" min="0" max="1" step="0.05" data-k="voice" value="${mix.voice}"></label>
        <label>Text speed <input type="range" min="0.6" max="1.8" step="0.1" data-k="text" value="${speech.speed}"></label>
        <label class="row"><input type="checkbox" data-k="mute" ${mix.muted ? 'checked' : ''}> Mute everything</label>
        <div class="pm-btns"><button data-a="resume">Resume</button>${roomPause() && G.room.def.hint && !G.room.frozen ? '<button data-a="hint">Where should I look?</button>' : ''}${onRestart ? '<button data-a="restart">Restart this scene</button>' : ''}</div>
      </div>`);
    menu.oninput = (e) => {
      const k = e.target.dataset.k;
      if (k === 'text') speech.speed = +e.target.value;
      else if (k === 'mute') setMuted(e.target.checked);
      else if (k) mix[k] = +e.target.value;
      save({ ...(G.saveData || {}), settings: { mix: { ...mix }, text: speech.speed } });
    };
    menu.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'resume') close();
      if (a === 'hint') { // close the menu but keep the world still while Narada walks over and points
        menu.remove(); menu = null; setPaused('menu', false);
        G.room.hint().finally(() => { if (held) { held = false; thawWorld(); G.screen.game.classList.remove('frozen'); } });
      }
      if (a === 'restart') { close(); onRestart(); }
    };
  }
  return { open, close, get open_() { return !!menu; }, clocks };
}
