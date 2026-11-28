// F2, the Bhava spike. Five questions the architecture rests on, each a case you can watch and a result the
// test harness reads from window.__spike. Pick one with ?case=freeze | height | mouth | frozen-render | memory.
//   freeze         world stage paused AND each world figure's tweens paused stops a walkTo; Narada stays live
//   height         a per-figure height offset survives Bhava's ground snapping, through the public hooks API
//   mouth          mouth shapes set from code each frame (the loudness-track lip sync, no audio needed)
//   frozen-render  the world keeps drawing (camera drift, Narada's stage) while the world clock is stopped
//   memory         painted memory per place, from Bhava's memory report, for one and two places held
// Narada and Ravana here are the procedural placeholders in cast/cast.js.
import * as Bhava from 'bhava-js';
import '../cast/cast.js';
import '../content/places.js';
import { boot, placeholderTag } from '../engine/boot.js';
import { clocks, wait, freezeWorld, thawWorld, heldCount, onFrame } from '../engine/clocks.js';
import { say } from '../engine/speech.js';
import { nextTap } from '../engine/input.js';
import { debugLine } from '../engine/debug.js';
import { useHeights, setLift } from '../engine/height.js';

const CASE = new URLSearchParams(location.search).get('case') || location.hash.slice(1) || 'freeze';
const PLACE = { freeze: 'lanka-throne', height: 'tamasa', mouth: 'lanka-throne', 'frozen-render': 'tamasa', memory: 'tamasa' }[CASE] || 'lanka-throne';
const g = await boot({ place: PLACE, time: CASE === 'freeze' ? 20 : 8 });
const { w, frontStage } = g;
const result = (window.__spike = { case: CASE, done: false, pass: null, notes: [] });
const note = (s) => { result.notes.push(s); hud.textContent = `Spike: ${CASE}\n` + result.notes.join('\n'); };
const hud = document.createElement('div');
hud.id = 'note';
hud.style.whiteSpace = 'pre';
g.game.appendChild(hud);
const finish = (pass) => { result.pass = pass; result.done = true; note(pass ? 'PASS' : 'FAIL'); };
debugLine(() => `case ${CASE}  held tweens ${heldCount()}`);

const cases = {
  async freeze() {
    // First the wrong way: pausing only the stage. A walkTo is a gsap tween, so Ravana keeps going.
    const r = w.cast('ravana', { x: 0.08, face: 1 });
    r.hold?.('veena');
    placeholderTag(g.hud, 'Ravana (procedural stand-in)', 0.02, 0.92);
    const walk = r.walkTo(w.X(0.9), { speed: 110 });
    await wait(1.5, 'world');
    w.stage.pause();
    const a0 = r.x;
    await wait(0.8, 'wall');
    const driftStageOnly = Math.abs(r.x - a0);
    w.stage.resume();
    note(`stage.pause() alone: Ravana moved ${driftStageOnly.toFixed(0)} px in 0.8 s`);
    // Now the way the engine does it: freezeWorld() pauses the stage and every world figure's tweens.
    await wait(0.5, 'world');
    freezeWorld();
    const b0 = r.x, w0 = clocks.world;
    const n = new Bhava.Figure(frontStage, 'narada', { x: -60, scale: w.SC });
    n.y = w.GY; n.face(1);
    placeholderTag(g.hud, 'Narada (procedural stand-in)', 0.02, 0.86);
    await n.walkTo(w.W * 0.65, { speed: 160 });
    const narMoved = n.x > w.W * 0.6;
    n.turnTo?.(0);
    await say('Spike card. The hall has stopped; only I move.', { kind: 'card', who: 'Narada', at: [0.06, 0.1, 0.44], draft: true });
    const driftFrozen = Math.abs(r.x - b0);
    note(`freezeWorld(): Ravana moved ${driftFrozen.toFixed(1)} px, world clock moved ${(clocks.world - w0).toFixed(2)} s, Narada walked: ${narMoved}`);
    thawWorld();
    await wait(1, 'world');
    const resumed = Math.abs(r.x - b0) > 5;
    note(`after thaw Ravana walks on: ${resumed}`);
    walk.catch?.(() => {});
    finish(driftStageOnly > 5 && driftFrozen < 0.5 && narMoved && resumed);
  },

  async height() {
    // Bhava snaps every outdoor figure's feet to the ground each frame. engine/height.js adds a per-figure
    // offset after the snap (hook 'world:update'), which falling, floating and weight will drive later.
    useHeights(w);
    const a = w.cast('valmiki', { x: 0.35, face: 1 });
    const b = w.cast('narada', { x: 0.6, face: -1 });
    placeholderTag(g.hud, 'figures are procedural stand-ins', 0.02, 0.92);
    const ys = [];
    Bhava.gsap.to({ v: 0 }, { v: 1, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: 1, onUpdate() { setLift(b, this.targets()[0].v * 140); } });
    const stop = onFrame(() => ys.push(b.y));
    await wait(1.2, 'world');
    const top = w.groundAt(b.x) - b.y;
    await wait(1.4, 'world');
    stop();
    const back = Math.abs(w.groundAt(b.x) - b.y);
    // a stays snapped while b floats: the offset is per figure
    const aSnapped = Math.abs(w.groundAt(a.x) - a.y) < 0.2;
    let jitter = 0;
    for (let i = 2; i < ys.length; i++) jitter = Math.max(jitter, Math.abs(ys[i] - 2 * ys[i - 1] + ys[i - 2]));
    note(`lifted ${top.toFixed(0)} px at the top, back on the ground within ${back.toFixed(1)} px, other figure snapped: ${aSnapped}, worst frame jerk ${jitter.toFixed(1)} px`);
    finish(top > 120 && back < 1 && aSnapped && jitter < 12);
  },

  async mouth() {
    // A baked loudness track (here a made-up one at 50 values a second) opens and closes the mouth every frame,
    // through Bhava's own per-frame hook, with no audio element at all. Voices are not in the repo yet.
    const n = w.cast('narada', { x: 0.5, face: 0, scale: 1.4 });
    placeholderTag(g.hud, 'Narada (procedural stand-in), no voice file', 0.02, 0.92);
    const track = Array.from({ length: 150 }, (_, i) => Math.max(0, Math.sin(i / 3)) * (0.6 + 0.4 * Math.sin(i / 17)));
    const t0 = clocks.story;
    const seen = [];
    n._lip = () => { const i = Math.floor((clocks.story - t0) * 50); n._talk = i < track.length ? track[i] : 0; seen.push(n._talk); };
    await wait(3.2, 'story');
    n._lip = null; n._talk = 0;
    const mouth = n.mouth?.getAttribute?.('d') || '';
    const open = seen.filter((v) => v > 0.3).length, shut = seen.filter((v) => v < 0.05).length;
    note(`frames open ${open}, shut ${shut}, mouth path present: ${mouth.length > 0}`);
    finish(open > 20 && shut > 20);
  },

  async 'frozen-render'() {
    // While the world clock is stopped, the camera can still drift (the freeze's slow push) and Narada's stage
    // still draws. We check the picture changes while frozen and world time does not.
    const r = w.cast('valmiki', { x: 0.4, face: 1 });
    r.walkTo(w.X(0.8), { speed: 60 });
    await wait(0.8, 'world');
    freezeWorld();
    const w0 = clocks.world, x0 = r.x;
    const n = new Bhava.Figure(frontStage, 'narada', { x: w.W * 0.2, scale: w.SC });
    n.y = w.GY; n.face(1);
    const camEl = g.cam;
    let drift = 0;
    const stop = onFrame((dt) => { drift = Math.min(0.04, drift + dt * 0.02); camEl.style.transform = `scale(${1 + drift})`; camEl.style.transformOrigin = '50% 60%'; });
    await n.walkTo(w.W * 0.5, { speed: 120 });
    await wait(1, 'wall');
    stop();
    const frozenOk = clocks.world === w0 && Math.abs(r.x - x0) < 0.5;
    note(`world clock held: ${clocks.world === w0}, walker held: ${Math.abs(r.x - x0) < 0.5}, camera drift ${(drift * 100).toFixed(1)}%, Narada moved ${(n.x - w.W * 0.2).toFixed(0)} px`);
    thawWorld();
    camEl.style.transform = '';
    finish(frozenOk && drift > 0.03 && n.x > w.W * 0.45);
  },

  async memory() {
    // Painted memory for one place, then with the next place prebaked (the rule: current place + one ahead).
    await wait(0.5, 'wall');
    await w.whenReady?.();
    const one = Bhava.memory.report();
    note(`one place (${PLACE}): ${one.totalMB} MB of ${one.budgetMB} MB budget`);
    if (w.prebake) await w.prebake('lanka-dusk');
    await wait(0.5, 'wall');
    const two = Bhava.memory.report();
    note(`with lanka-dusk prebaked: ${two.totalMB} MB`);
    note('kinds: ' + Object.entries(two.kinds || {}).map(([k, v]) => `${k} ${v.MB} MB`).join(', '));
    note('On a phone this needs a real device reading; headless numbers are a desktop estimate.');
    result.memory = { one: one.totalMB, two: two.totalMB, budget: two.budgetMB, kinds: two.kinds };
    finish(two.totalMB > 0 && two.totalMB < two.budgetMB);
  },
};

(async () => {
  try { await cases[CASE](); } catch (e) { note('error: ' + e.message); console.error(e); finish(false); }
  if (!new URLSearchParams(location.search).has('test')) { note('tap to run again'); await nextTap(); location.reload(); }
})();
