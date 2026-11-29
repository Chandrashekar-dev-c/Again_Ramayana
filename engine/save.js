// Saves (V12): one slot in IndexedDB with a version number. The game autosaves at checkpoints (the start of each
// marked shot and each room) and on room changes. Three slots and migrations are K5. If IndexedDB is missing or
// refuses (private browsing, some previews), the game still runs; it just starts from the beginning next time.
export const SAVE_VERSION = 1;
const DB = 'again-ramayana', STORE = 'saves', SLOT = 'slot1';

function open() {
  return new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('no IndexedDB'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, f) {
  const db = await open();
  return new Promise((res, rej) => { const t = db.transaction(STORE, mode); const q = f(t.objectStore(STORE)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); });
}
/** Save { shot, settings, profile, ... } with the version and time. Fields not given keep their saved values. */
export async function save(data) {
  try { const old = (await load()) || {}; await tx('readwrite', (s) => s.put({ ...old, ...data, v: SAVE_VERSION, at: Date.now() }, SLOT)); return true; } catch (e) { return false; }
}
/** The saved game, or null. A save from a newer version is ignored rather than misread. */
export async function load() {
  try { const d = await tx('readonly', (s) => s.get(SLOT)); return d && d.v <= SAVE_VERSION ? d : null; } catch (e) { return null; }
}
export async function wipe() { try { await tx('readwrite', (s) => s.delete(SLOT)); } catch (e) { /* nothing saved */ } }
