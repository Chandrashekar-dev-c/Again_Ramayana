// Placeholder sound (V11): every cue is synthesised here until recordings and library tracks arrive. A tanpura
// drone, Karplus-Strong veena plucks, a bowed ravanahatha, birdsong, horns, TV shouting, a chiptune glitch.
// Timers use gsap.delayedCall, which runs on the game's own clock, so a pause holds them too.
import * as Bhava from 'bhava-js';
import { soundRandom as rnd } from './random.js';
const later = (s, f) => Bhava.gsap.delayedCall(s, f);
let ctx = null, master = null, musicBus = null, sfxBus = null, rev = null;
const KS = new Map();

export const SA = 146.83; // D3: the tonic
const SCALE = [0, 2, 4, 7, 9]; // mohanam: sa ri ga pa dha
export const note = (deg, oct = 0) => { const n = SCALE.length; const o = Math.floor(deg / n); const d = ((deg % n) + n) % n; return SA * Math.pow(2, (SCALE[d] + 12 * (o + oct)) / 12); };

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  // a short synthetic room: 1.4 s at the context's rate (a convolver refuses any other rate), with a cheap cube for
  // the decay instead of Math.pow, so the first tap stays light on a slow phone
  rev = ctx.createConvolver();
  const sr = ctx.sampleRate, len = Math.round(sr * 1.4), b = ctx.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) { const k = 1 - i / len; d[i] = (rnd() * 2 - 1) * k * k * k; } }
  rev.buffer = b;
  const revGain = ctx.createGain(); revGain.gain.value = 0.28; rev.connect(revGain).connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master); musicBus.connect(rev);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  setLevels(); // the player's volumes and mute, even if they were set before this first tap
}
export const ready = () => !!ctx;
// What the buses should be at. Kept here so settings chosen before the first tap (when there is no audio yet)
// take effect the moment there is.
const lv = { music: 1, sfx: 1, muted: false, sfxOn: true };
const to = (node, v, t = 0.05) => { if (node && Math.abs(node.gain.value - v) > 0.002) node.gain.setTargetAtTime(v, ctx.currentTime, t); };
/** Set any of { music, sfx, muted } (0..1, music already including ducking) and apply them if audio is running. */
export function setLevels(o = {}) {
  Object.assign(lv, o);
  if (!ctx) return;
  to(master, lv.muted ? 0 : 0.8);
  to(musicBus, lv.music);
  to(sfxBus, lv.sfxOn ? lv.sfx : 0, 0.2);
}
export function setMuted(m) { setLevels({ muted: m }); }
/** Hide every sound effect (painful scenes: music only). */
export function sfxOn(on) { setLevels({ sfxOn: on }); }

/* ───────────── veena pluck (Karplus-Strong) ───────────── */
function ksBuffer(freq, dur = 2.6, bright = 0.5) {
  const key = freq.toFixed(2) + ':' + bright;
  if (KS.has(key)) return KS.get(key);
  const sr = ctx.sampleRate, n = Math.floor(sr * dur), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  const P = Math.max(2, Math.round(sr / freq)), buf = new Float32Array(P);
  for (let i = 0; i < P; i++) buf[i] = rnd() * 2 - 1;
  let idx = 0, last = 0;
  const damp = 0.996 - (1 - bright) * 0.004;
  for (let i = 0; i < n; i++) {
    const cur = buf[idx];
    const next = buf[(idx + 1) % P];
    // a little buzz (the veena's jivari): a soft clip on the string
    const v = (cur + next) * 0.5 * damp;
    buf[idx] = v + (Math.abs(v) > 0.3 ? v * 0.02 : 0);
    d[i] = cur * 0.6 + last * 0.4; last = cur;
    idx = (idx + 1) % P;
  }
  KS.set(key, b);
  return b;
}
export function pluck(freq = note(0, 1), { vol = 0.5, bright = 0.6, when = 0, slide = 0, bus = 'music' } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const src = ctx.createBufferSource(); src.buffer = ksBuffer(freq, 2.6, bright);
  if (slide) src.playbackRate.setValueAtTime(1, t + 0.12), src.playbackRate.linearRampToValueAtTime(Math.pow(2, slide / 12), t + 0.4);
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(g).connect(bus === 'sfx' ? sfxBus : musicBus);
  src.start(t);
}
/** A short phrase of plucks: degrees in the scale, gap in seconds. */
export function phrase(degs, { gap = 0.22, oct = 1, vol = 0.45 } = {}) {
  degs.forEach((d, i) => d != null && pluck(note(d, oct), { vol, when: i * gap }));
}

/* ───────────── tanpura drone ───────────── */
let drone = null;
export function droneOn(vol = 0.08) {
  if (!ctx) return;
  if (drone) { drone.g.gain.setTargetAtTime(vol, ctx.currentTime, 1.2); return; }
  const g = ctx.createGain(); g.gain.value = 0;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.7;
  lp.connect(g).connect(musicBus);
  const oscs = [SA / 2 * 1.4983, SA, SA * 1.002, SA / 2].map((f, i) => {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
    const og = ctx.createGain(); og.gain.value = i === 3 ? 0.5 : 0.28;
    // each string swells in turn, like a tanpura being plucked round
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.22 + i * 0.03;
    const lg = ctx.createGain(); lg.gain.value = 0.16; lfo.connect(lg).connect(og.gain); lfo.start();
    o.connect(og).connect(lp); o.start();
    return { o, lfo };
  });
  g.gain.setTargetAtTime(vol, ctx.currentTime, 1.5);
  drone = { g, oscs };
}
export function droneOff(t = 1.5) { if (drone && ctx) drone.g.gain.setTargetAtTime(0, ctx.currentTime, t / 3); }

/* ───────────── bowed ravanahatha ───────────── */
export function bow() {
  if (!ctx) return { set() {}, stop() {} };
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = note(0, 0);
  const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = note(0, 0) * 1.003;
  const vib = ctx.createOscillator(); vib.frequency.value = 5.2;
  const vg = ctx.createGain(); vg.gain.value = 2.2; vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); vib.start();
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.9;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
  const g = ctx.createGain(); g.gain.value = 0;
  o.connect(bp); o2.connect(bp); bp.connect(lp).connect(g).connect(musicBus);
  // bow noise: the rosin
  const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
  const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true;
  const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 3000; nf.Q.value = 1.5;
  const ng = ctx.createGain(); ng.gain.value = 0;
  ns.connect(nf).connect(ng).connect(musicBus); ns.start();
  o.start(); o2.start();
  return {
    set(freq, level, scratch = 0) {
      const t = ctx.currentTime;
      if (freq) { o.frequency.setTargetAtTime(freq, t, 0.04); o2.frequency.setTargetAtTime(freq * 1.003, t, 0.04); }
      g.gain.setTargetAtTime(level * 0.22, t, 0.05);
      ng.gain.setTargetAtTime(level * 0.02 + scratch * 0.06, t, 0.05);
    },
    stop() { const t = ctx.currentTime; g.gain.setTargetAtTime(0, t, 0.1); ng.gain.setTargetAtTime(0, t, 0.1); later(0.8, () => { try { o.stop(); o2.stop(); ns.stop(); vib.stop(); } catch (e) {} }); },
  };
}

/* ───────────── sound effects ───────────── */
function env(node, t, a, peak, d) { node.gain.setValueAtTime(0, t); node.gain.linearRampToValueAtTime(peak, t + a); node.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function noiseSrc(dur) { const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; return s; }

export function horn({ times = 2, when = 0, vol = 0.18 } = {}) {
  if (!ctx) return;
  for (let i = 0; i < times; i++) {
    const t = ctx.currentTime + when + i * 0.22;
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(480, t + 0.16);
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 640;
    const g = ctx.createGain(); env(g, t, 0.01, vol, 0.17);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    o.connect(lp); o2.connect(lp); lp.connect(g).connect(sfxBus);
    o.start(t); o2.start(t); o.stop(t + 0.22); o2.stop(t + 0.22);
  }
}
export function bigHorn({ when = 0, vol = 0.12, dur = 0.6 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  [233, 294].forEach((f) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const g = ctx.createGain(); env(g, t, 0.02, vol, dur); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; o.connect(lp).connect(g).connect(sfxBus); o.start(t); o.stop(t + dur + 0.1); });
}
/** A room of shouting: formant-ish noise bursts. Returns stop(). */
export function shouting(vol = 0.12) {
  if (!ctx) return () => {};
  let live = true;
  const tick = () => {
    if (!live) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const s = noiseSrc(0.3), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500 + rnd() * 1400; bp.Q.value = 6;
      const g = ctx.createGain(); env(g, t + i * 0.07, 0.02, vol * (0.5 + rnd()), 0.2);
      s.connect(bp).connect(g).connect(sfxBus); s.start(t + i * 0.07);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140 + rnd() * 160, t + i * 0.07); o.frequency.linearRampToValueAtTime(180 + rnd() * 200, t + i * 0.07 + 0.18);
      const og = ctx.createGain(); env(og, t + i * 0.07, 0.02, vol * 0.25, 0.16); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2;
      o.connect(f).connect(og).connect(sfxBus); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.25);
    }
    later(0.16 + rnd() * 0.12, tick);
  };
  tick();
  return () => { live = false; };
}
export function traffic(vol = 0.07) {
  if (!ctx) return () => {};
  const s = noiseSrc(3); s.loop = true; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
  const g = ctx.createGain(); g.gain.value = vol; s.connect(lp).connect(g).connect(sfxBus); s.start();
  let live = true;
  const honk = () => { if (!live) return; rnd() < 0.5 ? horn({ times: 1 + (rnd() * 3 | 0), vol: 0.06 + rnd() * 0.08 }) : bigHorn({ vol: 0.05 }); later(0.25 + rnd() * 0.7, honk); };
  honk();
  return () => { live = false; g.gain.setTargetAtTime(0, ctx.currentTime, 0.1); later(0.6, () => s.stop()); };
}
export function bird(when = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when, n = 2 + (rnd() * 4 | 0), base = 2400 + rnd() * 1600;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * (0.09 + rnd() * 0.05);
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.2 + rnd() * 0.5), t + 0.06);
    const g = ctx.createGain(); env(g, t, 0.01, 0.035, 0.07);
    o.connect(g).connect(musicBus); o.start(t); o.stop(t + 0.12);
  }
}
export function birdsong(on) {
  if (!ctx) return () => {};
  let live = true;
  const go = () => { if (!live) return; bird(); later(0.7 + rnd() * 2.2, go); };
  go();
  return () => { live = false; };
}
export function wind(vol = 0.05) {
  if (!ctx) return () => {};
  const s = noiseSrc(4); s.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 400; bp.Q.value = 0.6;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.15; const lg = ctx.createGain(); lg.gain.value = 250; lfo.connect(lg).connect(bp.frequency); lfo.start();
  const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol, ctx.currentTime, 1);
  s.connect(bp).connect(g).connect(musicBus); s.start();
  return () => { g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); later(3, () => { s.stop(); lfo.stop(); }); };
}
export function creak(vol = 0.3) {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.18); o.frequency.linearRampToValueAtTime(70, t + 0.45);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 38; const lg = ctx.createGain(); lg.gain.value = 40; lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t + 0.5);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 3;
  const g = ctx.createGain(); env(g, t, 0.03, vol, 0.45);
  o.connect(bp).connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.55);
}
export function step(vol = 0.05) {
  if (!ctx) return;
  const t = ctx.currentTime, s = noiseSrc(0.08), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
  const g = ctx.createGain(); env(g, t, 0.005, vol, 0.07); s.connect(lp).connect(g).connect(sfxBus); s.start(t);
}
export function shh(vol = 0.08) {
  if (!ctx) return;
  const t = ctx.currentTime, s = noiseSrc(0.5), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
  const g = ctx.createGain(); env(g, t, 0.05, vol, 0.35); s.connect(hp).connect(g).connect(sfxBus); s.start(t);
}
export function whoosh(vol = 0.15, dur = 0.6, up = true) {
  if (!ctx) return;
  const t = ctx.currentTime, s = noiseSrc(dur + 0.1), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(up ? 300 : 2400, t); bp.frequency.exponentialRampToValueAtTime(up ? 2400 : 300, t + dur);
  const g = ctx.createGain(); env(g, t, dur * 0.4, vol, dur * 0.6); s.connect(bp).connect(g).connect(sfxBus); s.start(t);
}
export function pop(f = 660, vol = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.08);
  const g = ctx.createGain(); env(g, t, 0.005, vol, 0.12); o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.15);
}
export function crack(vol = 0.25) {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 5; i++) { const s = noiseSrc(0.05), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800 + i * 300; const g = ctx.createGain(); env(g, t + i * 0.035, 0.002, vol, 0.04); s.connect(hp).connect(g).connect(sfxBus); s.start(t + i * 0.035); }
}
/** 8-bit: square-wave arpeggio and a bitcrush-ish blip run. */
export function chiptune(dur = 3) {
  if (!ctx) return;
  const t0 = ctx.currentTime, notes = [0, 2, 4, 7, 9, 7, 4, 2, 5, 7, 9, 12, 9, 7, 4, 2];
  const step = 0.11;
  for (let i = 0; i * step < dur; i++) {
    const t = t0 + i * step, o = ctx.createOscillator(); o.type = 'square';
    o.frequency.value = note(notes[i % notes.length], 1) * (i % 8 < 4 ? 1 : 1.5);
    const g = ctx.createGain(); env(g, t, 0.003, 0.05, step * 0.9);
    o.connect(g).connect(sfxBus); o.start(t); o.stop(t + step);
    if (i % 2 === 0) { const b = ctx.createOscillator(); b.type = 'triangle'; b.frequency.value = note([0, 0, 3, 4][(i / 4 | 0) % 4], -1); const bg = ctx.createGain(); env(bg, t, 0.003, 0.08, step * 1.6); b.connect(bg).connect(sfxBus); b.start(t); b.stop(t + step * 2); }
  }
}
export function glitch(vol = 0.12) {
  if (!ctx) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 8; i++) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 80 + rnd() * 2000; const g = ctx.createGain(); env(g, t + i * 0.03, 0.002, vol, 0.03); o.connect(g).connect(sfxBus); o.start(t + i * 0.03); o.stop(t + i * 0.03 + 0.05); }
}
/** Rewind: a falling tape-whirr. */
export function rewind(dur = 1.4) {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(220, t + dur);
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 2;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.05, t); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(sfxBus); o.start(t); o.stop(t + dur);
  const s = noiseSrc(dur), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000; const ng = ctx.createGain(); ng.gain.setValueAtTime(0.05, t); ng.gain.linearRampToValueAtTime(0, t + dur); s.connect(hp).connect(ng).connect(sfxBus); s.start(t);
}
export function tear(vol = 0.25) {
  if (!ctx) return;
  const t = ctx.currentTime, s = noiseSrc(0.7), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8; bp.frequency.setValueAtTime(1500, t); bp.frequency.linearRampToValueAtTime(5000, t + 0.6);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
  for (let i = 0; i < 14; i++) g.gain.setValueAtTime(vol * (0.4 + rnd() * 0.6), t + i * 0.045), g.gain.setValueAtTime(vol * 0.1, t + i * 0.045 + 0.02);
  g.gain.linearRampToValueAtTime(0, t + 0.7);
  s.connect(bp).connect(g).connect(sfxBus); s.start(t);
}
/** A sad slow line on the bow, for the throne room: plays a sequence and returns when done (seconds). */
export function lament(degs = [4, 3, 2, 1, 2, 0], { dur = 0.9, broken = true } = {}) {
  if (!ctx) return 0;
  const b = bow(); let t = 0;
  degs.forEach((d, i) => {
    const dd = dur * (broken && i % 3 === 2 ? 1.6 : 1);
    later(t, () => b.set(note(d, 0), broken && i === degs.length - 2 ? 0.25 : 0.7, broken && i % 4 === 3 ? 0.6 : 0));
    if (broken && i % 3 === 1) later(t + dd * 0.8, () => b.set(null, 0));
    t += dd;
  });
  later(t, () => b.stop());
  return t;
}
export function titleSting() {
  if (!ctx) return;
  phrase([0, 2, 4, 5, 7], { gap: 0.12, oct: 1, vol: 0.4 });
  later(0.7, () => pluck(note(0, 0), { vol: 0.6, bright: 0.3 }));
  later(0.72, () => pluck(note(0, 2), { vol: 0.35 }));
}
