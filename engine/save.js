// Saves (V12, K5): three slots in IndexedDB, each with a version number. The game autosaves at checkpoints (the start
// of each marked shot and each room) and on room changes. An older save is migrated step by step when it loads; a
// save from a newer version is ignored rather than misread. A save can leave the device as a short code (export) and
// come back in on another (import): that is how a web save moves to the app. If IndexedDB is missing or refuses
// (private browsing, some previews), the game still runs; it just starts from the beginning next time.
export const SAVE_VERSION = 2;
export const SLOTS = ['slot1', 'slot2', 'slot3'];
const DB = 'again-ramayana', STORE = 'saves';
let SLOT = 'slot1';
/** Migrations: MIGRATE[v] turns a version-v save into a version v+1 save. */
const MIGRATE = {
  1: (d) => ({ ...d, profile: { flags: {}, habits: {}, fragments: [], ...(d.profile || {}), unlocks: { ...((d.profile || {}).unlocks || {}) } } }), // v2: unlocks live in the profile
};
export function migrate(d) {
  if (!d || typeof d.v !== 'number' || d.v > SAVE_VERSION) return null;
  let x = d;
  while (x.v < SAVE_VERSION) { const f = MIGRATE[x.v]; if (!f) return null; x = { ...f(x), v: x.v + 1 }; }
  return x;
}

let dbp = null; // one connection for the whole session, opened on first use
function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('no IndexedDB'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => { const db = r.result; db.onversionchange = () => { db.close(); dbp = null; }; db.onclose = () => { dbp = null; }; res(db); };
    r.onerror = () => rej(r.error);
  });
  dbp.catch(() => { dbp = null; }); // a refusal now (private mode) may not be a refusal later
  return dbp;
}
async function tx(mode, f) {
  const db = await open();
  return new Promise((res, rej) => { const t = db.transaction(STORE, mode); const q = f(t.objectStore(STORE)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
}
/** Read, change and write one slot inside a single readwrite transaction, so two saves on the same tick merge
 *  instead of the later one writing back a stale copy over the earlier one. */
async function update(slot, change) {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, 'readwrite'), s = t.objectStore(STORE);
    const g = s.get(slot);
    g.onsuccess = () => s.put(change(migrate(g.result) || {}), slot);
    t.oncomplete = () => res(true); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
/** Which slot the game reads and writes (0, 1 or 2). */
export function useSlot(n) { SLOT = SLOTS[n] || SLOTS[0]; try { localStorage.setItem('ar-slot', SLOT); } catch (e) { /* no storage */ } }
try { const s = localStorage.getItem('ar-slot'); if (SLOTS.includes(s)) SLOT = s; } catch (e) { /* no storage */ }
export const slotIndex = () => SLOTS.indexOf(SLOT);
/** Save { shot, settings, profile, ... } with the version and time. Fields not given keep their saved values. */
export async function save(data, slot = SLOT) {
  try { return await update(slot, (old) => ({ ...old, ...data, v: SAVE_VERSION, at: Date.now() })); } catch (e) { return false; }
}
/** The saved game in a slot, migrated to this version, or null. */
export async function load(slot = SLOT) {
  try { return migrate(await tx('readonly', (s) => s.get(slot))); } catch (e) { return null; }
}
/** A summary of every slot, for the slot picker. */
export async function listSlots() { return Promise.all(SLOTS.map(async (k) => { const d = await load(k); return d ? { shot: d.shot, at: d.at } : null; })); }
export async function wipe(slot = SLOT) { try { await tx('readwrite', (s) => s.delete(slot)); } catch (e) { /* nothing saved */ } }

/* ---------- moving a save between devices: a short code ---------- */
const sum = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).slice(0, 5); };
const b64 = (t) => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (t) => decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))));
/** The save as text (the settings stay on the device: they belong to it, not to the player). */
export function encodeSave(d) { const { settings, ...rest } = d || {}; void settings; const body = b64(JSON.stringify(rest)); return `AR${SAVE_VERSION}.${body}.${sum(body)}`; }
/** Read a code back, or null if it is mistyped or from a newer game. */
export function decodeSave(code) {
  const m = /^AR(\d+)\.([A-Za-z0-9_-]+)\.([a-z0-9]+)$/.exec((code || '').trim());
  if (!m || sum(m[2]) !== m[3]) return null;
  try { return migrate(JSON.parse(unb64(m[2]))); } catch (e) { return null; }
}
export async function exportCode(slot = SLOT) { const d = await load(slot); return d ? encodeSave(d) : ''; }
export async function importCode(code, slot = SLOT) {
  const d = decodeSave(code); if (!d) return false;
  if (d.profile) d.profile.unlocks = {}; // purchases come back from the store (Stage 6), never from a code; earned ones are earned again on the way
  try { return await update(slot, (old) => ({ ...d, settings: old.settings, at: Date.now() })); } catch (e) { return false; }
}
