// Board to data (P1), the cheap way: print a skeleton shot file for a run of board frames, with each frame's
// beats, framing notes and line ids already in place, ready to be filled in by hand. The checker
// (tools/content-check.mjs) then catches a wrong line id, a missing place or a line left out.
//   node tools/board/scaffold.mjs 2.4 2.10 > content/shots/new.js      frames 2.4 to 2.10, in board order
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const board = JSON.parse(readFileSync(join(root, 'tools/board/board.json'), 'utf8'));
const lines = JSON.parse(readFileSync(join(root, 'content/lines/en.json'), 'utf8'));
const [from, to = from] = process.argv.slice(2);
const a = board.findIndex((f) => f.id === from), b = board.findIndex((f) => f.id === to);
if (a < 0 || b < a) { console.error(`no run of frames from ${from} to ${to}`); process.exit(1); }
const secs = (f) => f.beats.reduce((s, [t]) => s + (parseFloat(t) || 0), 0);
const out = ["import { G, wait, A_ } from '../../engine/game.js';", "import { cast } from '../../engine/scene.js';", "import { shot } from '../../engine/camera.js';", "import { line } from '../../engine/lines.js';", ''];
const names = [];
for (const f of board.slice(a, b + 1)) {
  const v = 's' + f.id.replace(/\W/g, '_');
  names.push(v);
  out.push(`// ${f.id} · ${f.title} · ${f.cap.split(' · ').slice(1).join(' · ')}`);
  for (const k of ['Composition', 'Camera', 'Transition']) if (f.dl[k] && f.dl[k] !== '-') out.push(`//   ${k}: ${f.dl[k]}`);
  out.push(`const ${v} = {`, `  id: '${f.id}', title: ${JSON.stringify(f.title)}, place: 'TODO', // about ${secs(f).toFixed(1)}s`, '  async run() {');
  for (const [t, beat] of f.beats) out.push(`    // ${t}: ${beat}`);
  for (const id of Object.keys(lines).filter((k) => k.replace(/\.\d+$/, '') === f.id)) out.push(`    await line('${id}', null); // ${lines[id].who}: ${lines[id].text}`);
  out.push('  },', '};', '');
}
out.push(`export default [${names.join(', ')}];`);
console.log(out.join('\n'));
