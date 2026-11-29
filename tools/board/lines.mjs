// Builds the lines file, content/lines/en.json, from the storyboard's frames (tools/board/board.json).
// Every spoken line gets an id "<frame>.<n>" (n counts from 1 within the frame) and keeps who says it, the box kind
// and its status: pdf (the person's PDF, verbatim), approved, or draft. Blends override these by id (K3).
//   node tools/board/lines.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const board = JSON.parse(readFileSync(join(root, 'tools/board/board.json'), 'utf8'));
const KIND = { 'to-lens card': 'card', bubble: 'bubble', whisper: 'whisper', 'telling strip': 'strip', edge: 'edge' };
const out = {};
let n = 0;
for (const f of board) {
  let i = 0;
  for (const d of f.dlg) {
    if (!d.line || !d.who) continue; // stage notes without a speaker are not lines
    i++;
    const tag = /pdf/i.test(d.tag) ? 'pdf' : /draft/i.test(d.tag) ? 'draft' : 'approved';
    out[`${f.id}.${i}`] = { who: d.who.trim(), kind: KIND[d.kind] || 'bubble', tag, text: d.line.trim() };
    n++;
  }
}
writeFileSync(join(root, 'content/lines/en.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`content/lines/en.json: ${n} lines from ${board.length} frames`);
