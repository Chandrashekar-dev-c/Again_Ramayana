// The bake step (P3): one command turns source art and recordings into what the game loads.
//   node tools/bake.mjs            bake everything that changed
//   node tools/bake.mjs --check    report only, write nothing (used by the tests)
//
// art/src/**/*.png      -> art/baked/**/*.webp           (quality 86; sprites keep their alpha)
// voice/src/<blend>/<line-id>.(wav|m4a|mp3|ogg|flac)
//                       -> voice/<blend>/<line-id>.m4a    (AAC, mono, 64 kbps, loudness-normalised)
//                       +  voice/<blend>/<line-id>.loud.json  (the loudness track the mouth follows, 50 a second)
//                       +  voice/manifest.json            (every baked line, with its length in seconds)
//
// Head sheets, custom places and landmark backdrops are painted by Bhava when the game starts, so they need no bake.
// Nothing here is required: with no art and no recordings the game runs on placeholders and silent lines.
// Voice files are never committed (see voice/README.md and .gitignore): the repo is public.
import { readdirSync, statSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const RATE = 50; // loudness values a second
const lines = JSON.parse(readFileSync(join(root, 'content/lines/en.json'), 'utf8'));
const files = (d) => (existsSync(d) ? readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)])) : []);
const newer = (src, out) => !existsSync(out) || statSync(out).mtimeMs < statSync(src).mtimeMs;
const ff = (args, opts = {}) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { maxBuffer: 1 << 28, ...opts });
const report = { art: 0, voice: 0, skipped: 0, problems: [] };

// art
const artSrc = join(root, 'art/src');
for (const src of files(artSrc).filter((f) => extname(f).toLowerCase() === '.png')) {
  const out = join(root, 'art/baked', relative(artSrc, src)).replace(/\.png$/i, '.webp');
  if (!newer(src, out)) { report.skipped++; continue; }
  report.art++;
  if (CHECK) continue;
  mkdirSync(dirname(out), { recursive: true });
  ff(['-i', src, '-c:v', 'libwebp', '-quality', '86', '-lossless', '0', out]);
}

// voice
const voiceSrc = join(root, 'voice/src');
const manifestPath = join(root, 'voice/manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
/** The loudness track: RMS over 20 ms windows of the decoded audio, scaled so the loudest tenth reads about 1. */
function loudness(file) {
  const raw = ff(['-i', file, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { encoding: 'buffer' });
  const n = 8000 / RATE, vals = [];
  for (let i = 0; i + 2 <= raw.length; i += n * 2) {
    let s = 0, c = 0;
    for (let j = i; j < Math.min(raw.length - 1, i + n * 2); j += 2) { const v = raw.readInt16LE(j) / 32768; s += v * v; c++; }
    vals.push(Math.sqrt(s / Math.max(1, c)));
  }
  const top = [...vals].sort((a, b) => b - a)[Math.floor(vals.length * 0.1)] || 1;
  return { rate: RATE, seconds: vals.length / RATE, values: vals.map((v) => Math.round(Math.min(1, v / top) * 100) / 100) };
}
for (const src of files(voiceSrc).filter((f) => /\.(wav|m4a|mp3|ogg|flac)$/i.test(f))) {
  const blend = relative(voiceSrc, src).split(/[\\/]/)[0], id = basename(src).replace(/\.[^.]+$/, '');
  if (!lines[id]) { report.problems.push(`voice/src/${blend}/${basename(src)}: no line "${id}" in content/lines/en.json`); continue; }
  const out = join(root, 'voice', blend, id + '.m4a'), loudOut = out.replace(/\.m4a$/, '.loud.json');
  if (!newer(src, out) && existsSync(loudOut)) { report.skipped++; continue; }
  report.voice++;
  if (CHECK) continue;
  mkdirSync(dirname(out), { recursive: true });
  ff(['-i', src, '-ac', '1', '-af', 'loudnorm=I=-16:TP=-1.5', '-c:a', 'aac', '-b:a', '64k', out]);
  const loud = loudness(out);
  writeFileSync(loudOut, JSON.stringify(loud));
  // A2's timing check: a recording much longer than the script's hold for that line will feel rushed or cut
  const script = 1.2 + lines[id].text.length * 0.06;
  if (loud.seconds > script * 1.8) report.problems.push(`${blend}/${id}: recording ${loud.seconds.toFixed(1)}s, script allows about ${script.toFixed(1)}s`);
  (manifest[blend] ||= {})[id] = { src: `voice/${blend}/${id}.m4a`, loud: `voice/${blend}/${id}.loud.json`, seconds: Math.round(loud.seconds * 10) / 10 };
}
if (!CHECK && report.voice) writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + '\n');

console.log(`bake: ${report.art} art, ${report.voice} recordings${CHECK ? ' to bake' : ' baked'}, ${report.skipped} up to date`);
for (const p of report.problems) console.log('  ' + p);
if (report.problems.some((p) => p.includes('no line'))) process.exitCode = 1;
