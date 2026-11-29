// The content checker (P1): shot and room files are typed from the board, and this catches the mistakes.
// It runs inside `node tools/check.mjs` (and so in every test run and in CI). It fails when:
//   - a line id used in content isn't in content/lines/en.json, or is still a draft
//   - a shot's id isn't a board frame (rooms may use the room id, R2A1 for R2A1a to R2A1e)
//   - a shot or room names a place that no definePlace() makes
//   - a finished chapter leaves out one of its board lines (FINISHED below). A line shown some other way is marked
//     in the code with a comment such as /* uses 2.1 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// frame-id patterns for the stretches that are typed in; every spoken line in them must be used somewhere
export const FINISHED = {
  'cold open': /^(1[A-D]|[2-4]|5[A-C]|5A2|6A\d?|6[BC]|7[AB])$/,
  slip: /^(8[A-Z]?|9[A-Z]?|1[0-4][A-Z]?)$/,
  'level 1': /^L\d$/,
  again: /^A\d$/,
  'chapter 2A': /^(2\.\d+|2R\d|R2A\d[a-e]|H2A[a-e]|TR2A\d|BM2A|WE2A)$/,
  'chapter 3': /^(M\d+|MR\d|R3\d[a-e]|H3[a-e]|TR3\d|BM3|WE3|GR3)$/,
  'chapter 4': /^(E\d+|ER\d|R4\d[a-e]|H4[a-e]|TR4\d|BM4|WE4|GR4)$/,
  'chapter 5': /^(P\d|PR\d|R5\d[a-e]|H5[a-e]|TR5\d|BM5|WE5|GR5)$/,
  'chapter 6': /^(X\d+b?|XR\d|R6[a-e]|TR6\d?|BM6|WE6|GR6)$/,
  'chapter 7': /^(K\d+|KR\d|R7\d[a-e]|H7[a-e]|TR7\d|BM7|WE7|GR7)$/,
  'chapter 8': /^(H\d+|HR\d|R8\d[a-e]|H8[a-e]|TR8\d|BM8|WE8|GR8)$/,
  'chapter 9': /^(S\d|SR\d|R9\d[a-e]|H9[a-e]|TR9\d|BM9|WE9|GR9)$/,
  'chapter 10': /^(Z\d|ZR\d|R10[a-c]|TR10|BM10|WE10|GR10)$/,
  'chapter 2B': /^(B\d+|BR\d|R2B\d[a-e]|H2B[a-e]|TR2B\d|BM2B|WE2B|GR2B)$/,
};
const EXTRA_IDS = new Set(['end', 'title']); // shots of our own that no board frame names

export default function check(root) {
  const errs = [];
  const board = JSON.parse(readFileSync(join(root, 'tools/board/board.json'), 'utf8'));
  const frames = new Set(board.map((f) => f.id));
  const lines = JSON.parse(readFileSync(join(root, 'content/lines/en.json'), 'utf8'));
  const files = [];
  const walk = (d) => { for (const f of readdirSync(join(root, d))) { const p = join(d, f); if (statSync(join(root, p)).isDirectory()) walk(p); else if (/\.js$/.test(f)) files.push(p); } };
  walk('content');
  const places = new Set();
  const src = files.map((p) => [p, readFileSync(join(root, p), 'utf8')]);
  for (const [, s] of src) for (const m of s.matchAll(/definePlace\('([^']+)'/g)) places.add(m[1]);
  const used = new Set();
  for (const [p, s] of src) {
    const at = (i) => `${p}:${s.slice(0, i).split('\n').length}`;
    // line ids: line('X'...), lineId: 'X', line: 'X', and ink maps { tag: 'X' }
    for (const m of s.matchAll(/\b(?:line|tell|talk)\(\s*'([^']+)'|\b(?:line|lineId|said|open)\s*:\s*'([^']+)'|\bink\s*:\s*\{([^}]*)\}|\blines\s*:\s*\[([^\]]*)\]|\/\* uses ([^*]+)\*\//g)) {
      const ids = m[1] || m[2] ? [m[1] || m[2]] : m[5] ? m[5].trim().split(/[\s,]+/) : [...(m[3] || m[4]).matchAll(/'([^']+)'/g)].map((q) => q[1]);
      for (const id of ids) {
        used.add(id);
        if (!lines[id]) errs.push(`${at(m.index)}: no line "${id}" in content/lines/en.json`);
        else if (lines[id].tag === 'draft') errs.push(`${at(m.index)}: line "${id}" is still a draft on the board`);
      }
    }
    if (!/^content\/(shots|rooms)\//.test(p)) continue;
    for (const m of s.matchAll(/^\s*(?:const \w+ = \{\s*)?id:\s*'([^']+)'/gm)) {
      const id = m[1];
      if (!frames.has(id) && !frames.has(id + 'a') && !EXTRA_IDS.has(id)) errs.push(`${at(m.index)}: shot "${id}" is not a board frame`);
    }
    for (const m of s.matchAll(/\bplace:\s*'([^']+)'/g)) if (!places.has(m[1])) errs.push(`${at(m.index)}: no place "${m[1]}" (definePlace it in content/places.js)`);
  }
  for (const [name, re] of Object.entries(FINISHED)) {
    const missing = Object.keys(lines).filter((id) => re.test(id.replace(/\.\d+$/, '')) && !used.has(id));
    if (missing.length) errs.push(`${name} is marked finished but these board lines are never used: ${missing.join(', ')}`);
  }
  return errs;
}
