// One command builds every page into dist/ as a self-contained HTML file, plus dist/index.html, the preview hub.
//   node build.mjs            every page in PAGES
//   PAGE=spike node build.mjs  just one
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { execSync } from 'node:child_process';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });
const bhava = join(root, 'vendor/bhava-js/src');

// Every page the build makes. The preview hub lists them with their notes and test cases.
export const PAGES = [
  { id: 'spike', entry: 'tests/spike.js', title: 'Bhava spike (F2)', note: 'Five questions the engine rests on. Pick a case.',
    cases: ['freeze', 'height', 'mouth', 'frozen-render', 'memory'] },
  { id: 'game', entry: 'content/main.js', title: 'Again Ramayana', note: 'The whole game, from the cold open to Chapter 10, plus explore mode. ?at=<shot> starts at a shot; ?debug=1 opens the shot list.' },
  { id: 'lab', entry: 'content/lab.js', title: 'Moments lab (Stage 2)', note: 'Every moment, the verbs, weather, skins, transitions, effects and camera moves in one room. Tap the string to freeze.' },
  { id: 'sheet', entry: 'content/sheet.js', title: 'Cast sheet (Stage 3)', note: 'Every character on its body base, with each one\'s approval state. ?chapter=2A for one chapter.' },
  { id: 'shell', entry: 'tests/shell.js', title: 'Shell: clocks, screen, input (F3, F4)', note: 'Tap, hold, drag, idle; pause; the debug bar.' },
];

const alias = {
  'bhava-js': join(bhava, 'index.js'),
  'bhava-js/world': join(bhava, 'bhava-world.js'),
  'bhava-js/ravana': join(bhava, 'addons/bhava-ravana.js'),
};
const base = { bundle: true, minify: !process.env.NOMIN, format: 'esm', logLevel: 'warning', target: 'es2022', legalComments: 'none', alias, nodePaths: [join(root, 'node_modules')] };
const worker = (await build({ ...base, entryPoints: [join(bhava, 'world/bake-worker.js')], write: false })).outputFiles[0].text;

let rev = 'local';
try { rev = execSync('git rev-parse --short HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* no commits yet */ }
const branch = process.env.BRANCH || (() => { try { return execSync('git branch --show-current', { cwd: root }).toString().trim(); } catch (e) { return ''; } })();

const font = (f) => `url(data:font/woff2;base64,${readFileSync(join(root, 'vendor/fonts', f)).toString('base64')}) format('woff2')`;
const css = `@font-face{font-family:Kalam;font-weight:400;font-display:block;src:${font('kalam-400.woff2')}}
@font-face{font-family:Kalam;font-weight:700;font-display:block;src:${font('kalam-700.woff2')}}
` + readFileSync(join(root, 'engine/style.css'), 'utf8') + readFileSync(join(root, 'engine/game.css'), 'utf8');
const shell = readFileSync(join(root, 'engine/shell.html'), 'utf8');

const only = process.env.PAGE;
for (const p of PAGES) {
  if (only && p.id !== only) continue;
  const r = await build({
    ...base, entryPoints: [join(root, p.entry)], write: false,
    define: { __BHAVA_BAKE_WORKER__: JSON.stringify(worker), __BUILD__: JSON.stringify({ rev, branch, page: p.id }) },
    logOverride: { 'empty-import-meta': 'silent' },
  });
  const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  writeFileSync(join(dist, p.id + '.html'), shell.replace('/*TITLE*/', p.title).replace('/*STYLE*/', () => css).replace('/*BUNDLE*/', () => js));
  console.log(`built dist/${p.id}.html ${((js.length + css.length) / 1024).toFixed(0)} KB`);
}

// The preview hub: one page per branch that lists every page and case, so a phone can open any of them.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rows = PAGES.map((p) => `<li><a href="${p.id}.html">${esc(p.title)}</a><span>${esc(p.note)}</span>${
  p.cases ? `<div class="cases">${p.cases.map((c) => `<a href="${p.id}.html#${c}">${c}</a>`).join('')}</div>` : ''}</li>`).join('');
// On main the site's front door is the game itself, and the hub moves to hub.html. On a branch the hub is the front door.
const hubFile = branch === 'main' ? 'hub.html' : 'index.html';
if (branch === 'main') copyFileSync(join(dist, 'game.html'), join(dist, 'index.html'));
if (existsSync(join(root, 'baked'))) cpSync(join(root, 'baked'), join(dist, 'baked'), { recursive: true }); // places as image files (tools/bake-places.mjs)
writeFileSync(join(dist, hubFile), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Again Ramayana previews</title><style>body{font:16px/1.4 system-ui,sans-serif;background:#f3e8d2;color:#2a1d17;margin:0;padding:20px;max-width:720px}
h1{font-size:22px;margin:0 0 4px}p{margin:0 0 16px;color:#6b5848}ul{list-style:none;padding:0;margin:0}li{background:#fbf3e2;border:1px solid #d9c7a8;border-radius:10px;padding:12px 14px;margin:0 0 10px}
li>a{font-weight:600;color:#8a2c1d;font-size:18px;text-decoration:none}li>span{display:block;color:#6b5848;font-size:14px}.cases{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.cases a{background:#2a1d17;color:#fbf3e2;text-decoration:none;font-size:13px;padding:4px 10px;border-radius:14px}code{font-size:13px}</style></head><body>
<h1>Again Ramayana previews</h1><p>Branch <code>${esc(branch || 'local')}</code> · build <code>${esc(rev)}</code> · turn your phone sideways to play. Add <code>?debug=1</code> to any page for the debug bar.</p>
<ul>${rows}</ul></body></html>`);
console.log(branch === 'main' ? 'built dist/index.html (the game) and dist/hub.html (preview hub)' : 'built dist/index.html (preview hub)');
