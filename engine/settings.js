// Settings (Stage 5: K3, K6, K7). Kept per device with the save: volumes, text speed and size, language, picture
// quality, captions for sound cues and reduced motion. The same panel shows in the pause menu and on the title screen.
import { G, div } from './game.js';
import { mix, setMuted, cueListeners, setVoiceBlend, applyMix } from './audio.js';
import { speech } from './speech.js';
import { save, load } from './save.js';
import { setBlend } from './lines.js';
import { quality } from './quality.js';
import { TEST, holdSteps } from './clocks.js';
import { dev } from './dev.js';

const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const S = { textSize: 'm', captions: false, reducedMotion: reduce, language: 'en', quality: 'auto', dev: false };
const SIZES = { s: 0.9, m: 1, l: 1.2, xl: 1.4 };

/* ---------- K3: language blends. English is in the game; each blend is its own small download. ---------- */
let blends = null;
/** The blends on offer: lines/blends.json lists them ({ id, name }); English is always there. */
export async function listBlends() {
  if (blends) return blends;
  blends = [{ id: 'en', name: 'English' }];
  if (TEST || location.protocol === 'file:') return blends; // a page opened from disk can't fetch: English only
  try { const r = await fetch('lines/blends.json'); if (r.ok) blends = blends.concat((await r.json()).filter((b) => b.id !== 'en')); } catch (e) { /* none yet */ }
  return blends;
}
/** Switch blend: its lines override English line by line, and any line it lacks stays English. Voices the same way. */
export async function useBlend(id) {
  S.language = id;
  if (id === 'en') { setBlend(null); setVoiceBlend('en'); return true; }
  try { const r = await fetch(`lines/${id}.json`); if (!r.ok) throw new Error(r.status); setBlend(await r.json()); setVoiceBlend(id); return true; } catch (e) { S.language = 'en'; setBlend(null); return false; }
}

/* ---------- K7: captions for sound cues ---------- */
const CAPTION = {
  whoosh: 'whoosh', 'whoosh.down': 'whoosh', thud: 'thud', crack: 'crack', splash: 'splash', slam: 'slam', chime: 'a chime',
  'mahati.pluck': "Mahati's string", 'mahati.pluck2': "Mahati's strings", 'mahati.strum': 'Mahati, strummed', 'freeze.in': 'time stops',
  'freeze.out': 'time runs again', horn: 'a horn', honks: 'horns', bell: 'a bell', shh: 'shh', heat: 'a hiss of heat', frost: 'a crackle of frost',
  shrink: 'a whoosh, smaller', grow: 'a whoosh, bigger', rewind: 'rewinding', tear: 'a tear', bird: 'a bird', creak: 'a creak', splat: 'splat',
};
let capEl = null, capT = 0;
cueListeners.add((name) => {
  if (!S.captions || !CAPTION[name] || !G.screen) return;
  capEl ||= div('cue-caption', G.screen.hud);
  capEl.textContent = `[ ${CAPTION[name]} ]`; capEl.classList.add('on');
  const t = ++capT; requestAnimationFrame(() => setTimeout1(() => { if (t === capT) capEl.classList.remove('on'); }));
});
// a caption stays up about a second: counted in frames, not timers
function setTimeout1(f) { let n = 60; const tick = () => (--n > 0 ? requestAnimationFrame(tick) : f()); requestAnimationFrame(tick); }

/** Put the settings into effect. */
export function applySettings() {
  const g = G.screen && G.screen.game;
  if (g) g.style.setProperty('--ts', SIZES[S.textSize] || 1);
  G.reducedMotion = !!S.reducedMotion;
  if (g) g.classList.toggle('reduced-motion', !!S.reducedMotion);
  if (!TEST) quality.set(S.quality);
  applyMix(); // volumes and mute, from the saved settings or a slider
  dev.on = !!S.dev;
}
/** Load the saved settings and put them into effect (at boot). */
export async function loadSettings() {
  const d = await holdSteps(load()); // a storage read runs in real time: tests wait for it
  const st = (d && d.settings) || {};
  if (st.mix) Object.assign(mix, st.mix);
  if (st.text) speech.speed = st.text;
  Object.assign(S, st.s || {});
  await listBlends();
  if (S.language !== 'en') await useBlend(S.language);
  applySettings();
}
export function saveSettings() { save({ settings: { mix: { ...mix }, text: speech.speed, s: { ...S } } }); }

/** The settings panel's HTML (pause menu and title screen share it). */
export function settingsHTML() {
  const bl = blends || [{ id: 'en', name: 'English' }]; // listBlends() runs at boot, so the menus open at once
  const opt = (v, cur, label) => `<option value="${v}"${v === cur ? ' selected' : ''}>${label}</option>`;
  return `
    <label>Music <input type="range" min="0" max="1" step="0.05" data-k="music" value="${mix.music}"></label>
    <label>Effects <input type="range" min="0" max="1" step="0.05" data-k="sfx" value="${mix.sfx}"></label>
    <label>Voices <input type="range" min="0" max="1" step="0.05" data-k="voice" value="${mix.voice}"></label>
    <label>Text speed <input type="range" min="0.6" max="1.8" step="0.1" data-k="text" value="${speech.speed}"></label>
    <label>Text size <select data-k="textSize">${opt('s', S.textSize, 'Small')}${opt('m', S.textSize, 'Medium')}${opt('l', S.textSize, 'Large')}${opt('xl', S.textSize, 'Largest')}</select></label>
    <label>Language <select data-k="language">${bl.map((b) => opt(b.id, S.language, b.name)).join('')}</select></label>
    <label>Picture <select data-k="quality">${opt('auto', S.quality, 'Automatic')}${opt('high', S.quality, 'High')}${opt('medium', S.quality, 'Medium')}${opt('low', S.quality, 'Low (older phones)')}</select></label>
    <label class="row"><input type="checkbox" data-k="captions" ${S.captions ? 'checked' : ''}> Captions for sounds</label>
    <label class="row"><input type="checkbox" data-k="reducedMotion" ${S.reducedMotion ? 'checked' : ''}> Reduce motion</label>
    <label class="row"><input type="checkbox" data-k="mute" ${mix.muted ? 'checked' : ''}> Mute everything</label>
    <label class="row dev-row"><input type="checkbox" data-k="dev" ${S.dev ? 'checked' : ''}> Dev mode (open every chapter, jump to any shot, S skips)</label>`;
}
/** Wire a panel's inputs. */
export function wireSettings(el) {
  el.addEventListener('input', async (e) => {
    const k = e.target.dataset.k; if (!k) return;
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    if (k === 'text') speech.speed = +v;
    else if (k === 'mute') setMuted(v);
    else if (k in mix) mix[k] = +v;
    else if (k === 'language') await useBlend(v);
    else S[k] = v;
    applySettings(); saveSettings();
  });
}
