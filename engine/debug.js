// The hidden debug bar and profiler (F4). Opens with ?debug=1, the ` key, or a four-finger tap.
// Shows the three clocks, frame time, memory, and buttons for pause, freeze, Bhava's profiler and a slow-motion step.
import * as Bhava from 'bhava-js';
import { clocks, onFrame, setPaused, freezeWorld, thawWorld } from './clocks.js';

/** True on a preview opened with ?debug=1: preview tools (the S skip, placeholder tags) show only then. */
export const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug');
/** A key pressed while the player types in a field (the save code box) belongs to the field, not the game. */
export const typing = (e) => !!(e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'));

const extras = []; // [label, fn] buttons a page adds
const lines = []; // () => string, extra readout lines a page adds
export function debugButton(label, fn) { extras.push([label, fn]); render?.(); }
export function debugLine(f) { lines.push(f); }

let render = null;
export function startDebug() {
  const bar = document.createElement('div');
  bar.id = 'dbg';
  bar.className = 'ui';
  document.body.appendChild(bar);
  // while the bar shows, the body says so, so modals can leave room for it at the bottom
  new MutationObserver(() => document.body.classList.toggle('dbg-on', bar.classList.contains('on'))).observe(bar, { attributes: true, attributeFilter: ['class'] });
  const out = document.createElement('div');
  out.className = 'r';
  let prof = null;
  const base = [
    ['pause', () => setPaused('debug', !clocks.why.has('debug'))],
    ['freeze', () => (clocks.frozen ? thawWorld() : freezeWorld())],
    ['profiler', () => { if (prof) { prof.destroy?.(); prof = null; } else prof = Bhava.showProfiler?.(); }],
    ['hide', () => bar.classList.remove('on')],
  ];
  render = () => {
    bar.replaceChildren(out);
    for (const [l, f] of base.concat(extras)) { const b = document.createElement('button'); b.textContent = l; b.onclick = f; bar.appendChild(b); }
  };
  render();
  const toggle = () => bar.classList.toggle('on');
  if (new URLSearchParams(location.search).has('debug')) bar.classList.add('on');
  addEventListener('keydown', (e) => { if (e.key === '`') toggle(); });
  addEventListener('touchstart', (e) => { if (e.touches.length >= 4) toggle(); }, { passive: true });
  let acc = 0;
  onFrame((dt) => {
    acc += dt;
    if (acc < 0.2 || !bar.classList.contains('on')) return;
    acc = 0;
    const s = Bhava.frame.stats, m = Bhava.memory?.report?.() || {};
    out.textContent = `wall ${clocks.wall.toFixed(1)}  story ${clocks.story.toFixed(1)}  world ${clocks.world.toFixed(1)}${clocks.frozen ? '  FROZEN' : ''}\n` +
      `${(s.fps || 0).toFixed(0)} fps  p95 ${(s.p95Ms || 0).toFixed(1)} ms  work ${(s.workMs || 0).toFixed(1)} ms  mem ${m.totalMB ?? '?'}/${m.budgetMB ?? '?'} MB` +
      lines.map((f) => '\n' + f()).join('');
  });
}
