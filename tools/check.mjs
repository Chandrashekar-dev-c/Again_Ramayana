// Content and code checks that fail the build. For now: no setTimeout or setInterval in game code, because
// they run on real time and would not stop for a pause, a freeze or the rotate card (F3).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['engine', 'content', 'cast', 'tests'];
const SKIP = new Set(['tests/run.mjs']); // the harness runs in Node, not in the game
const bad = [];
const walk = (d) => {
  for (const f of readdirSync(join(root, d))) {
    const p = join(d, f);
    if (statSync(join(root, p)).isDirectory()) { walk(p); continue; }
    if (!/\.(js|mjs)$/.test(f) || SKIP.has(p)) continue;
    readFileSync(join(root, p), 'utf8').split('\n').forEach((line, i) => {
      const code = line.replace(/\/\/.*$/, '');
      if (/\bset(Timeout|Interval)\s*\(/.test(code)) bad.push(`${p}:${i + 1}: ${line.trim()}`);
    });
  }
};
for (const d of DIRS) walk(d);
let fails = bad.length;
if (bad.length) console.error('setTimeout and setInterval are banned in game code (use wait() or onFrame()):\n  ' + bad.join('\n  '));
// further checks register here as the content formats arrive (V1)
const extra = await import('./content-check.mjs').then((m) => m.default(root)).catch((e) => (e.code === 'ERR_MODULE_NOT_FOUND' ? [] : [String(e)]));
for (const e of extra) console.error(e);
fails += extra.length;
if (fails) process.exit(1);
console.log('check: ok');
