// Quality and budgets (M13). Three presets on top of Bhava's own quality levels (high, medium, low), each also
// scaling the game's decorative extras: weather drops, effect particles, the camera's fast foreground layer.
// 'auto' lets Bhava step down when frames run long. The budgets are the architecture plan's, checked by the tests
// (tests/run.mjs: budget:* and soak) and readable on a phone from the debug bar.
import * as Bhava from 'bhava-js';

export const BUDGET = { figures: 4, avgFrameMs: 16, worstFrameMs: 33, memoryMB: 250, sceneMB: 3, coreMB: 1.5 };
const DECOR = { high: 1, medium: 0.6, low: 0.3 };

export const quality = {
  level: 'high',
  get decor() { return DECOR[this.level] ?? 1; },
  set(mode) {
    Bhava.quality.set(mode);
    this.level = mode === 'auto' ? Bhava.quality.level : mode;
    document.documentElement.dataset.quality = this.level; // CSS drops grain and glows at low
  },
};
Bhava.quality.on?.('change', ({ level }) => { quality.level = level; document.documentElement.dataset.quality = level; });

/**
 * Measure frames for a while: { avg, worst, figures, memoryMB } and which budgets it breaks.
 * Used by tests and by the debug bar's "budget" button.
 */
export function measure(frames, figures = 0) {
  const sorted = [...frames].sort((a, b) => a - b);
  const avg = frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length);
  const worst = sorted[Math.floor(sorted.length * 0.99)] || 0; // the 99th percentile, so one GC hiccup isn't "worst"
  const memoryMB = performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0;
  const over = [];
  if (avg > BUDGET.avgFrameMs) over.push(`average frame ${avg.toFixed(1)} ms > ${BUDGET.avgFrameMs}`);
  if (worst > BUDGET.worstFrameMs) over.push(`worst frame ${worst.toFixed(1)} ms > ${BUDGET.worstFrameMs}`);
  if (figures > BUDGET.figures) over.push(`${figures} figures in focus > ${BUDGET.figures}`);
  if (memoryMB > BUDGET.memoryMB) over.push(`memory ${memoryMB.toFixed(0)} MB > ${BUDGET.memoryMB}`);
  return { avg, worst, figures, memoryMB, over };
}
