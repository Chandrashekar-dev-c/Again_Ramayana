// Audio (V11): four channels (voice, music, effects, ambience) with their own volumes, music ducking under voice,
// a first-tap unlock, and a cue list. Real files play through Howler; until they exist every cue is a placeholder
// from synth.js, and lines are silent.
//
// Voice files are NOT in the repo yet. When they arrive they go in voice/<blend>/<line-id>.m4a with a loudness track
// <line-id>.loud.json beside each (see voice/README.md) and are listed in voice/manifest.json by the bake step.
// voice(id) returns null when a line has no file, so a missing file is never an error: the line keeps the timing
// of its speech box and the mouth flaps with the letters instead.
import { Howl, Howler } from 'howler';
import * as S from './synth.js';
import { onFrame } from './clocks.js';
import { on as onInput } from './input.js';

export const mix = { voice: 1, music: 0.8, sfx: 0.9, amb: 0.7, muted: false };
let manifest = {}; // { blend: { lineId: { src, loud } } }, filled by loadVoiceManifest
let blend = 'en';
let ducking = 1; // 1 = music at full, 0.35 under a voice

/** Start sound on the first tap (browsers block audio before one). */
export function startAudio() {
  const go = () => { S.unlock(); try { Howler.ctx && Howler.ctx.state === 'suspended' && Howler.ctx.resume(); } catch (e) { /* no audio */ } };
  onInput('tap', go); onInput('hold', go); addEventListener('keydown', go, { once: true });
  onFrame((dt) => {
    // music sits under any voice that is playing, and comes back up after
    const want = playing.size ? 0.35 : 1;
    if (Math.abs(want - ducking) < 0.005) return;
    ducking += (want - ducking) * Math.min(1, dt * 6);
    S.setLevels({ music: mix.music * ducking });
  });
  applyMix();
}
/** Put the mix into effect: the synth buses, Howler's master and mute, and any voice now playing. */
export function applyMix() {
  S.setLevels({ music: mix.music * ducking, sfx: mix.sfx, muted: mix.muted });
  Howler.mute(mix.muted);
  for (const v of playing) v.howl.volume(mix.voice);
}
export function setVolume(ch, v) { mix[ch] = v; applyMix(); }
export function setMuted(m) { mix.muted = m; applyMix(); }

/** The voice pack for a blend, if any recordings exist (they don't yet: the folder is empty). */
export async function loadVoiceManifest(url = 'voice/manifest.json') {
  if (location.protocol === 'file:') return; // a page opened from disk can't fetch; previews and tests run silent
  try { const r = await fetch(url); if (r.ok) manifest = await r.json(); } catch (e) { /* no voice pack: silent lines */ }
}
export function setVoiceBlend(b) { blend = b; }

const playing = new Set();
/**
 * A line's recording, or null. The returned handle has stop() and, when a loudness track exists, loudness()
 * giving 0..1 for the current moment, which the speaker's mouth follows.
 */
export function voice(id) {
  const e = (manifest[blend] && manifest[blend][id]) || (manifest.en && manifest.en[id]);
  if (!e) return null;
  const h = new Howl({ src: [e.src], volume: mix.voice });
  const done = () => { playing.delete(v); h.unload(); }; // a line plays once: let its audio go
  const v = { howl: h, loud: e.loud || null, stop() { h.stop(); done(); },
    loudness() { if (!v.loud) return 0; const i = Math.floor(h.seek() * (v.loud.rate || 50)); return v.loud.values[i] || 0; } };
  if (e.loud && typeof e.loud === 'string') { v.loud = null; fetch(e.loud).then((r) => r.json()).then((j) => { v.loud = j; }).catch(() => {}); }
  playing.add(v);
  h.on('end', done); h.on('loaderror', done); h.on('playerror', done);
  h.play();
  return v;
}

/**
 * The cue list. A shot asks for a cue by name; each name maps to a placeholder now and to a file later.
 * Placeholders are marked so nobody mistakes them for the score.
 */
export const CUES = {
  'mahati.hum': () => S.droneOn(0.07), 'drone.off': () => S.droneOff(1.5), 'drone.on': () => S.droneOn(0.05),
  'mahati.strum': () => S.phrase([0, 2, 4, 7, 9], { gap: 0.09, oct: 1, vol: 0.3 }),
  'mahati.pluck': () => S.pluck(S.note(0, 1), { vol: 0.5 }),
  'mahati.pluck2': () => { S.pluck(S.note(4, 1), { vol: 0.45 }); S.pluck(S.note(9, 1), { vol: 0.3, when: 0.05 }); },
  'freeze.in': () => { S.pluck(S.note(0, 1), { vol: 0.5, bright: 0.8 }); S.whoosh(0.1, 0.4, false); },
  'freeze.out': () => S.whoosh(0.08, 0.3, true),
  lift: () => S.pop(720, 0.12), lend: () => S.pop(520, 0.12), refuse: () => S.pluck(S.note(0, 1) * 0.97, { vol: 0.2, bright: 0.2 }),
  chime: () => S.phrase([0, 4, 7], { gap: 0.08, oct: 2, vol: 0.25 }),
  whoosh: () => S.whoosh(0.15, 0.6, true), 'whoosh.down': () => S.whoosh(0.15, 0.7, false),
  crack: () => S.crack(0.3), step: () => S.step(0.12), pop: () => S.pop(500, 0.12), creak: () => S.creak(0.3),
  horn: () => S.horn({ times: 2, vol: 0.14 }), honks: () => S.horn({ times: 3, vol: 0.2 }),
  rewind: () => S.rewind(1.4), tear: () => S.tear(0.25), glitch: () => S.glitch(0.12), chiptune: () => S.chiptune(3),
  // the moments (M1): one short placeholder sound each
  splash: () => { S.whoosh(0.12, 0.35, false); S.pop(260, 0.1); }, thud: () => { S.crack(0.12); S.pop(120, 0.15); }, slide: () => S.whoosh(0.08, 0.8, false),
  slam: () => { S.crack(0.35); S.pop(90, 0.2); }, bell: () => S.phrase([0, 7, 12], { gap: 0.02, oct: 2, vol: 0.3 }), shh: () => S.shh(0.1),
  heat: () => S.whoosh(0.06, 0.9, true), frost: () => S.pop(1400, 0.06), shrink: () => S.whoosh(0.1, 0.4, true), grow: () => S.whoosh(0.1, 0.4, false),
  'rewind.tick': () => S.pluck(S.note(4, 1) * 0.97, { vol: 0.25, slide: -3 }), splat: () => { S.pop(180, 0.15); S.whoosh(0.08, 0.3, false); },
  'title.sting': () => S.titleSting(), bird: () => S.bird(0), 'heads.turn': () => S.pop(340, 0.05),
};
/** Ambience and loops: return a stop function. */
export const LOOPS = {
  birdsong: () => S.birdsong(true), traffic: () => S.traffic(0.06), shouting: () => S.shouting(0.1), wind: () => S.wind(0.04),
};
export const cueListeners = new Set(); // captions for sound cues (K7) listen here
export function cue(name) { for (const l of cueListeners) l(name); const f = CUES[name]; if (f) try { f(); } catch (e) { /* audio not unlocked yet */ } }
export function loop(name) { const f = LOOPS[name]; try { return (f && f()) || (() => {}); } catch (e) { return () => {}; } }
export { S as synth };
