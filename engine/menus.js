// Menus v2 (Stage 5, K6): the title screen (Continue, Begin, Chapters, Walk, Shop, Saves, Settings, Credits), and the
// pause menu, which is the freeze in a room. Settings live in settings.js and show the same panel in both places.
import { G, div } from './game.js';
import { setPaused, clocks, freezeWorld, thawWorld } from './clocks.js';
import { settingsHTML, wireSettings } from './settings.js';
import { listSlots, useSlot, slotIndex, exportCode, importCode } from './save.js';
import { owned, UNLOCKS } from './unlocks.js';
import { offer } from './store.js';
import { isDev } from './dev.js';

/** The chapters, by their first shot. The title screen lists the ones the player has reached. */
export const CHAPTERS = [
  ['1A', 'The cold open'], ['L0', 'Level 1, The Theft'], ['A1', 'Again'], ['2.1', 'Chapter 2A, the birth'],
  ['B1', 'Chapter 2B, the boyhood'], ['M1', 'Chapter 3, the bow at Mithila'], ['E1', 'Chapter 4, coronation eve'],
  ['P1', 'Chapter 5, Panchavati'], ['X1', 'Chapter 6, the silent one'], ['K1', 'Chapter 7, Kishkindha'],
  ['H1', 'Chapter 8, Lanka'], ['S1', 'Chapter 9, the bridge'], ['Z1', 'Chapter 10, the last day'],
];
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The title screen. Resolves { a: 'begin' | 'continue' | 'chapter' | 'explore', shot?, city? }.
 *  reached: shot ids the player has been to; cities: { id: { name, unlock } } from the atlas; needs(shot): its unlock. */
export function titleScreen({ canContinue = false, reached = [], cities = {}, needs = () => 'free' } = {}) {
  return new Promise((res) => {
    const t = div('title-screen ui', G.screen.game, `
      <div class="ts-art"><svg viewBox="0 0 400 120" aria-hidden="true"><path d="M20,90 Q200,40 380,70" stroke="#e8b23a" stroke-width="3" fill="none"/>
      <path d="M20,96 Q200,46 380,76" stroke="#e8b23a" stroke-width="2" fill="none" opacity=".7"/><path d="M20,102 Q200,52 380,82" stroke="#e8b23a" stroke-width="1.5" fill="none" opacity=".5"/>
      <path d="M20,108 Q200,58 380,88" stroke="#e8b23a" stroke-width="1" fill="none" opacity=".4"/></svg></div>
      <h1>Again Ramayana</h1>
      <div class="ts-btns">${canContinue ? '<button data-a="continue">Continue</button>' : ''}<button data-a="begin">${canContinue ? 'Begin again' : 'Begin'}</button>
        <button data-a="chapters">Chapters</button><button data-a="walk">Walk</button></div>
      <div class="ts-btns small"><button data-a="shop">Shop</button><button data-a="saves">Saves</button><button data-a="settings">Settings</button><button data-a="credits">Credits</button></div>
      <p class="ts-note">Turn your phone sideways. Sound on.</p>`);
    let panel = null;
    const close = () => { if (panel) panel.remove(); panel = null; };
    const show = (title, body, wire) => { close(); panel = div('pause-menu ui ts-panel', G.screen.game, `<div class="pm-card"><h2>${title}</h2>${body}<div class="pm-btns"><button data-a="back">Back</button></div></div>`); panel.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'back') close(); else if (wire) wire(b); }; return panel; };
    const done = (r) => { close(); t.classList.add('out'); setTimeout0(() => t.remove()); res(r); };
    const list = (rows) => `<div class="pm-list">${rows.join('')}</div>`;
    const panels = {
      chapters: () => show('Chapters', list(CHAPTERS.map(([id, name]) => {
        const seen = isDev() || reached.includes(id) || id === '1A', ok = owned(needs(id));
        return `<button data-shot="${id}" ${seen ? '' : 'disabled'}>${esc(name)}${seen ? (ok ? '' : ' (locked)') : ' (not reached yet)'}</button>`;
      })), (b) => { if (b.dataset.shot) done({ a: 'chapter', shot: b.dataset.shot }); }),
      walk: () => show('Walk', list(Object.entries(cities).map(([id, c]) => `<button data-city="${id}">${esc(c.name)}${owned(c.unlock) ? '' : ' (locked)'}</button>`)),
        async (b) => { const id = b.dataset.city; if (!id) return; if (owned(cities[id].unlock) || await offer(cities[id].unlock)) done({ a: 'explore', city: id }); }),
      shop: () => show('Shop', list(Object.entries(UNLOCKS).filter(([, u]) => u.how === 'bought').map(([k, u]) => `<button data-k="${k}" ${owned(k) ? 'disabled' : ''}>${esc(u.name)}${owned(k) ? ' (yours)' : ''}</button>`)) +
        '<p class="ph-note">PLACEHOLDER: prices come from the App Store and Play Store (Stage 6).</p>', async (b) => { if (b.dataset.k && await offer(b.dataset.k)) panels.shop(); }),
      saves: async () => {
        const slots = await listSlots(), cur = slotIndex();
        const name = (s) => (s ? esc((CHAPTERS.filter(([id]) => id === s.shot)[0] || [0, 'at ' + s.shot])[1]) : 'empty');
        show('Saves', list(slots.map((s, i) => `<button data-slot="${i}">${i === cur ? '● ' : ''}Slot ${i + 1}: ${name(s)}</button>`)) +
          '<p>Move a save to another phone: copy its code there and paste it in.</p><textarea class="save-code" rows="3" aria-label="Save code"></textarea>' +
          '<div class="pm-btns"><button data-a="export">Show this save\'s code</button><button data-a="import">Use the code above</button></div><p class="save-msg" aria-live="polite"></p>',
        async (b) => {
          const msg = panel.querySelector('.save-msg'), box = panel.querySelector('.save-code');
          if (b.dataset.slot) { useSlot(+b.dataset.slot); location.reload(); }
          if (b.dataset.a === 'export') { box.value = await exportCode(); msg.textContent = box.value ? 'This is your save. Purchases come back from the store, not the code.' : 'Nothing saved in this slot yet.'; box.select(); }
          if (b.dataset.a === 'import') msg.textContent = (await importCode(box.value.trim())) ? 'Done. Loading it now.' : "That code didn't work. Check it was copied whole.";
          if (b.dataset.a === 'import' && msg.textContent.startsWith('Done')) location.reload();
        });
      },
      settings: () => wireSettings(show('Settings', settingsHTML())),
      credits: () => show('Credits', '<p>Again Ramayana, after Valmiki.</p><p class="ph-note">PLACEHOLDER: the friends who voice, play and paint it will be named here.</p>'),
    };
    t.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.a; if (!a) return;
      if (panels[a]) return panels[a]();
      done({ a });
    };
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
    if (menu) return;
    const panelHTML = settingsHTML();
    setPaused('menu', true);
    if (roomPause() && freezeWorld()) { held = true; G.screen.game.classList.add('frozen'); }
    menu = div('pause-menu ui', G.screen.game, `
      <div class="pm-card"><h2>Paused</h2>
        ${panelHTML}
        <div class="pm-btns"><button data-a="resume">Resume</button>${roomPause() && G.room.def.hint && !G.room.frozen ? '<button data-a="hint">Where should I look?</button>' : ''}${onRestart ? '<button data-a="restart">Restart this scene</button>' : ''}</div>
        ${isDev() && G.director ? `<div class="pm-dev"><b>Dev</b> <select data-dev="chapter"><option value="">Jump to chapter…</option>${CHAPTERS.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select>
          <button data-a="dev-shots">Shots…</button><button data-a="dev-back">◀ Shot</button><button data-a="dev-skip">Skip ▶</button><span class="pm-dev-at">${esc(G.director.shots[G.director.i]?.id || '')}</span></div>` : ''}
      </div>`);
    const jumpTo = (id) => { const i = G.director.index.get(id); if (i == null) return; close(); G.director.jump(i); };
    menu.querySelector('[data-dev="chapter"]')?.addEventListener('change', (e) => { if (e.target.value) jumpTo(e.target.value); });
    wireSettings(menu);
    menu.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'resume') close();
      if (a === 'hint') { // close the menu but keep the world still while Narada walks over and points
        menu.remove(); menu = null; setPaused('menu', false);
        G.room.hint().finally(() => { if (held) { held = false; thawWorld(); G.screen.game.classList.remove('frozen'); } });
      }
      if (a === 'restart') { close(); onRestart(); }
      if (a === 'dev-shots') { close(); G.director.picker(); }
      if (a === 'dev-back') { close(); G.director.jump(Math.max(0, G.director.i - 1)); }
      if (a === 'dev-skip') { close(); G.director.skip(); }
    };
  }
  return { open, close, get open_() { return !!menu; }, clocks };
}
