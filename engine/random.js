// Seeded randomness for tests: the same seed paints the same frames, so pictures can be compared.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// the browser's own generator, kept for sound: the synth's noise runs on the audio clock (real time), so if it drew
// from the seeded stream it would shift every later picture by however many notes happened to play first
export const soundRandom = Math.random;
export function seedRandom(seed) { Math.random = mulberry32(seed); }
