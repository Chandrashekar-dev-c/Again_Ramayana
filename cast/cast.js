// The cast of Again Ramayana, and the instruments they carry, drawn in Bhava's style.
import * as Bhava from 'bhava-js';
import 'bhava-js/ravana'; // defines the base 'ravana' character and addHeads
const { defineCharacter, CHARACTERS } = Bhava;

/* Narada's own parts: a small topknot ringed with flowers, a long flower garland, a rudraksha mala. */
const { definePart, el } = Bhava;
const lnk = (fig, x = {}) => ({ stroke: fig.pal.line, 'stroke-width': 1.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...x });
definePart('headwear', 'topknotFlowers', {
  topExtra: 0.35,
  build(fig, L) {
    const { w, h } = fig.H, g = el('g', {}, L.headTop);
    el('ellipse', { cx: 0, cy: -h * 1.08, rx: w * 0.26, ry: h * 0.2, fill: fig.pal.hair, ...lnk(fig) }, g);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.1 + i * 0.2), x = Math.cos(a) * w * 0.3, y = -h * 0.98 - Math.sin(a) * h * 0.06;
      el('circle', { cx: x, cy: y, r: w * 0.065, fill: ['#f6f0e6', '#f2a03a', '#e04a3a', '#f2a03a', '#f6f0e6'][i], ...lnk(fig, { 'stroke-width': 0.8 }) }, g);
    }
    return {};
  },
});
// the same topknot, turned: shifted back on the head for 3/4 and side views
Bhava.defineAnglePart('headwear', 'topknotFlowers', {
  build(fig, L, V) {
    const { w, h } = fig.H, ox = V.name === 'side' ? -0.22 : V.name === 'q' ? -0.1 : 0, g = el('g', {}, L.headTop);
    el('ellipse', { cx: ox * w, cy: -h * 1.08, rx: w * 0.26, ry: h * 0.2, fill: fig.pal.hair, ...lnk(fig) }, g);
    if (V.name === 'back') return {};
    const n = V.name === 'side' ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.1 + i * (0.8 / Math.max(1, n - 1))), x = (ox + 0.12 * (V.name === 'side' ? 1 : 0)) * w + Math.cos(a) * w * 0.3, y = -h * 0.98 - Math.sin(a) * h * 0.06;
      el('circle', { cx: x, cy: y, r: w * 0.065, fill: ['#f6f0e6', '#f2a03a', '#e04a3a', '#f2a03a', '#f6f0e6'][i], ...lnk(fig, { 'stroke-width': 0.8 }) }, g);
    }
    return {};
  },
});
definePart('jewellery', 'garland', {
  build(fig, L) {
    const B = fig.B, T = B.torso, sw = B.shoulderW / 2, g = el('g', { transform: `translate(0,${-(B.thigh + B.shin)})` }, L.armsOver);
    const cols = ['#f6f0e6', '#f2a03a', '#f6f0e6', '#e04a3a'];
    for (let i = 0; i <= 22; i++) {
      const u = i / 22, x = (1 - u) * (1 - u) * -sw * 0.62 + 2 * u * (1 - u) * 0 + u * u * sw * 0.62;
      const y = (1 - u) * (1 - u) * (-T + 1) + 2 * u * (1 - u) * (T * 0.35) + u * u * (-T + 1);
      el('circle', { cx: x, cy: y, r: 3.3, fill: cols[i % 4], stroke: fig.pal.line, 'stroke-width': 0.6 }, g);
    }
    return {};
  },
});
definePart('jewellery', 'rudraksha', {
  build(fig, L) {
    const B = fig.B, T = B.torso, sw = B.shoulderW / 2;
    el('path', { d: `M${-sw * 0.42},${-T + 2} Q0,${-T * 0.35} ${sw * 0.42},${-T + 2}`, fill: 'none', stroke: '#8a4a24', 'stroke-width': 3.6, 'stroke-dasharray': '0.1 4.6', 'stroke-linecap': 'round' }, L.torsoOver);
    return {};
  },
});

// Narada: young, clean-shaven, long hair with a flowered topknot, saffron dhoti and a sheer shawl.
defineCharacter('narada', {
  name: 'Narada', body: { base: 'hero', shoulderW: 44, chestW: 36, waistW: 27, armW: 10, legW: 13 },
  palette: { skin: '#e3ae84', skinShade: '#c68a62', hair: '#1f1612', lower: '#f08a3a', lowerTrim: '#c0392b', drape: '#fbd9b4', drapeTrim: '#c0392b', upper: '#f08a3a' },
  parts: { hairBack: 'long', hairFront: 'parted', headwear: 'topknotFlowers', facialHair: 'none', faceMark: 'vaishnava', upper: 'bare', lower: 'robe', drape: 'angavastram' },
  jewellery: ['rudraksha', 'garland', 'earrings'],
  personality: { expressiveness: 1.25, tempo: 1.15, energy: 1.1, mood: 'hasya', moodIntensity: 0.25, hitReaction: 'surprise' },
});

defineCharacter('valmiki', {
  name: 'Valmiki', body: 'elder',
  palette: { skin: '#b9805a', skinShade: '#9a6644', hair: '#f2eee6', lower: '#efe6d0', lowerTrim: '#b5562e', drape: '#e6dcc0', drapeTrim: '#b5562e', upper: '#efe6d0' },
  parts: { hairBack: 'long', hairFront: 'receding', headwear: 'jata', facialHair: 'longbeard', faceMark: 'tripundra', upper: 'bare', lower: 'robe', drape: 'shawl' },
  jewellery: ['beads'],
  personality: { expressiveness: 0.6, tempo: 0.7, energy: 0.5, mood: 'shanta', moodIntensity: 0.6 },
});

// Ravana: the add-on's look on a grown body, so he stands taller than Narada.
const R = CHARACTERS.ravana;
defineCharacter('ravana', {
  ...R, body: { base: 'hero', shoulderW: 58, chestW: 48, waistW: 36, hipW: 38, armW: 13, legW: 17, torso: 72, posture: 0 },
  palette: { ...R.palette, lower: '#5a1838', lowerTrim: '#e8b23a', drape: '#7a1f22', drapeTrim: '#f0c24e' },
  parts: { ...R.parts, upper: 'armor' },
  personality: { ...R.personality, mood: 'garva', moodIntensity: 0.3 },
});

// Ayodhya's lane: the watchman who sleeps on his step, and the crowd at the bottom of the hill (procedural stand-ins).
defineCharacter('watchman', {
  name: 'Watchman', body: 'stout',
  palette: { skin: '#b9744f', skinShade: '#9a5a3a', hair: '#1f1716', lower: '#efe6d0', lowerTrim: '#8a2a1e', drape: '#c8742f', drapeTrim: '#8a2a1e', upper: '#efe6d0' },
  parts: { hairBack: 'short', hairFront: 'receding', facialHair: 'moustache', faceMark: 'tripundra', upper: 'bare', lower: 'robe', drape: 'shawl' },
  personality: { expressiveness: 1.3, tempo: 0.8, energy: 0.6, mood: 'shanta', moodIntensity: 0.4 },
});
const folk = (i) => ({
  name: 'Townsperson', body: ['heroine', 'stout', 'hero', 'elder'][i],
  palette: { skin: ['#d9a072', '#8d5a3c', '#c98d62', '#a8714a'][i], hair: ['#141010', '#2b1d17', '#1f1716', '#d8d0c6'][i], lower: ['#d8742f', '#3f6f5a', '#e8b23a', '#efe6d0'][i], lowerTrim: '#8a2a1e', drape: ['#8a2f3a', '#e6dcc0', '#5a3a7a', '#c8742f'][i], drapeTrim: '#f0c24e', upper: '#efe6d0' },
  parts: { hairBack: i === 0 ? 'long' : 'short', hairFront: ['parted', 'swept', 'fringe', 'receding'][i], facialHair: i === 1 ? 'moustache' : i === 3 ? 'longbeard' : 'none', faceMark: i === 0 ? 'bindi' : 'none', upper: 'bare', lower: 'robe', drape: i === 0 ? 'shawl' : 'angavastram' },
  personality: { expressiveness: 1.2, tempo: 1, energy: 1, mood: 'hasya', moodIntensity: 0.3 },
});
for (let i = 0; i < 4; i++) defineCharacter('folk' + i, folk(i));

// TV anchors and shoppers for the wrong landings: quick sketches of the modern world.
const anchor = (i) => ({
  name: 'Anchor', body: i % 3 === 0 ? 'stout' : i % 3 === 1 ? 'hero' : 'heroine',
  palette: {
    skin: ['#d9a072', '#b9744f', '#e3ac83', '#8d5a3c', '#c98d62', '#e2b08d', '#a8714a', '#d39a74'][i],
    hair: ['#1f1716', '#2b1d17', '#141010', '#5a3422', '#1f1716', '#2b1d17', '#9a9088', '#141010'][i],
    upper: ['#2f4f8a', '#8a2f3a', '#3f6f5a', '#5a3a7a', '#c8742f', '#2a2a2a', '#4a6a9a', '#9a2a5a'][i],
    upperTrim: '#f2f0ea', lower: '#2a2a33',
  },
  parts: { hairBack: i % 3 === 2 ? 'shoulder' : 'short', hairFront: ['swept', 'parted', 'fringe', 'swept', 'receding', 'parted', 'receding', 'fringe'][i], upper: 'shirt', lower: 'pants', facialHair: i === 4 ? 'moustache' : 'none', faceMark: i % 3 === 2 ? 'bindi' : 'none' },
  jewellery: i % 3 === 2 ? ['earrings'] : [],
  personality: { expressiveness: 1.5, tempo: 1.4, energy: 1.5, mood: 'raudra', moodIntensity: 0.6 },
});
for (let i = 0; i < 8; i++) defineCharacter('anchor' + i, anchor(i));

/* ───────────── instruments ───────────── */

const LINE = '#2a1d17';
/**
 * Mahati, Narada's veena, as SVG markup, lying along +x from 0 to len.
 * The big resonator (kudam) sits at the start, a long fretted neck, a second gourd under the neck,
 * and the curled yali head at the end. glow: 0..1 lights the strings.
 */
export function veenaSVG(len = 1000, { glow = 0, strings = 4, id = 'v' } = {}) {
  const k = len / 1000;
  const s = (v) => (v * k).toFixed(1);
  const frets = [];
  for (let i = 0; i < 20; i++) { const x = 300 + i * 26 - i * i * 0.35; frets.push(`<path d="M${s(x)},${s(-22)} L${s(x)},${s(22)}" stroke="#d9a43a" stroke-width="${s(5)}"/>`); }
  const str = [];
  for (let i = 0; i < strings; i++) {
    const y = -14 + i * (28 / Math.max(1, strings - 1));
    str.push(`<path class="${id}-str" data-i="${i}" d="M${s(170)},${s(y * 0.8)} L${s(905)},${s(y)}" stroke="${glow ? '#fff3c4' : '#efe6cf'}" stroke-width="${s(glow ? 4 : 2.6)}" ${glow ? `filter="url(#ar-glow)"` : ''}/>`);
  }
  return `
  <g class="${id}">
    <ellipse cx="${s(120)}" cy="${s(6)}" rx="${s(150)}" ry="${s(132)}" fill="#8a4a24" stroke="${LINE}" stroke-width="${s(6)}"/>
    <ellipse cx="${s(120)}" cy="${s(6)}" rx="${s(118)}" ry="${s(104)}" fill="#a85a2a"/>
    <path d="M${s(40)},${s(-60)} Q${s(120)},${s(-118)} ${s(200)},${s(-60)}" fill="none" stroke="#e8b23a" stroke-width="${s(7)}"/>
    <path d="M${s(30)},${s(60)} Q${s(120)},${s(128)} ${s(210)},${s(60)}" fill="none" stroke="#e8b23a" stroke-width="${s(7)}"/>
    <circle cx="${s(120)}" cy="${s(6)}" r="${s(34)}" fill="none" stroke="#f2d06a" stroke-width="${s(5)}"/>
    <circle cx="${s(120)}" cy="${s(6)}" r="${s(16)}" fill="#f2d06a"/>
    <rect x="${s(150)}" y="${s(-12)}" width="${s(22)}" height="${s(24)}" fill="#f4ecdc" stroke="${LINE}" stroke-width="${s(3)}"/>
    <path d="M${s(230)},${s(-30)} L${s(900)},${s(-24)} L${s(900)},${s(24)} L${s(230)},${s(30)} Z" fill="#6b3a1c" stroke="${LINE}" stroke-width="${s(6)}"/>
    <path d="M${s(240)},${s(-20)} L${s(895)},${s(-16)}" stroke="#8a4a24" stroke-width="${s(6)}"/>
    ${frets.join('')}
    <circle cx="${s(760)}" cy="${s(92)}" r="${s(66)}" fill="#c8742f" stroke="${LINE}" stroke-width="${s(6)}"/>
    <path d="M${s(760)},${s(26)} L${s(760)},${s(30)}" stroke="${LINE}" stroke-width="${s(14)}"/>
    <path d="M${s(712)},${s(76)} Q${s(760)},${s(60)} ${s(808)},${s(76)}" fill="none" stroke="#f2d06a" stroke-width="${s(6)}"/>
    <path d="M${s(900)},${s(-26)} C${s(960)},${s(-30)} ${s(1000)},${s(-70)} ${s(985)},${s(-110)} C${s(970)},${s(-150)} ${s(915)},${s(-140)} ${s(925)},${s(-100)} C${s(935)},${s(-70)} ${s(965)},${s(-82)} ${s(958)},${s(-100)}"
      fill="none" stroke="${LINE}" stroke-width="${s(26)}" stroke-linecap="round"/>
    <path d="M${s(900)},${s(-26)} C${s(960)},${s(-30)} ${s(1000)},${s(-70)} ${s(985)},${s(-110)} C${s(970)},${s(-150)} ${s(915)},${s(-140)} ${s(925)},${s(-100)} C${s(935)},${s(-70)} ${s(965)},${s(-82)} ${s(958)},${s(-100)}"
      fill="none" stroke="#c8742f" stroke-width="${s(16)}" stroke-linecap="round"/>
    <circle cx="${s(942)}" cy="${s(-118)}" r="${s(5)}" fill="#f2d06a"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${s(860 + i * 14)},${s(-24)} l${s(-6)},${s(-30)}" stroke="#4a2a14" stroke-width="${s(8)}" stroke-linecap="round"/>`).join('')}
    ${str.join('')}
  </g>`;
}

/** The ravanahatha: a coconut-shell resonator with a skin top, a bamboo neck and two strings. */
export function ravanahathaSVG(len = 200) {
  const k = len / 200, s = (v) => (v * k).toFixed(1);
  return `
  <g class="rh">
    <path d="M${s(0)},${s(-6)} L${s(196)},${s(-4)} L${s(196)},${s(4)} L${s(0)},${s(6)} Z" fill="#a8803a" stroke="${LINE}" stroke-width="${s(2.4)}"/>
    ${[40, 80, 120, 160].map((x) => `<path d="M${s(x)},${s(-5)} L${s(x)},${s(5)}" stroke="${LINE}" stroke-width="${s(1.6)}"/>`).join('')}
    <ellipse cx="${s(22)}" cy="0" rx="${s(30)}" ry="${s(34)}" fill="#6b3a1c" stroke="${LINE}" stroke-width="${s(3)}"/>
    <ellipse cx="${s(30)}" cy="0" rx="${s(10)}" ry="${s(30)}" fill="#f1dcae" stroke="${LINE}" stroke-width="${s(2)}"/>
    <path d="M${s(34)},${s(-2)} L${s(192)},${s(-2)} M${s(34)},${s(2)} L${s(192)},${s(2)}" stroke="#f4ecdc" stroke-width="${s(1.2)}"/>
    <path d="M${s(178)},${s(-8)} l${s(-4)},${s(-14)} M${s(188)},${s(-8)} l${s(-4)},${s(-14)}" stroke="${LINE}" stroke-width="${s(4)}" stroke-linecap="round"/>
  </g>`;
}
/** Its bow: a curved stick with a horsehair string and little bells. */
export function bowSVG(len = 150) {
  const k = len / 150, s = (v) => (v * k).toFixed(1);
  return `
  <g class="rh-bow">
    <path d="M0,0 Q${s(75)},${s(-26)} ${s(150)},0" fill="none" stroke="#5a3418" stroke-width="${s(4)}" stroke-linecap="round"/>
    <path d="M${s(4)},${s(1)} L${s(146)},${s(1)}" stroke="#f4ecdc" stroke-width="${s(1.2)}"/>
    ${[30, 60, 90, 120].map((x) => `<circle cx="${s(x)}" cy="${s(-14 + Math.abs(x - 75) * 0.18)}" r="${s(3.6)}" fill="#e8b23a" stroke="${LINE}" stroke-width="${s(1)}"/>`).join('')}
  </g>`;
}

/* ───────────── the instruments as Bhava props (fig.hold('veena') etc.) ───────────── */
const { defineProp } = Bhava;
// a prop is drawn at the holder's scale x 1.3, centred on the hand
defineProp('veena', (g) => { g.innerHTML = veenaSVG(140, { id: 'pv' }); });
defineProp('ravanahatha', (g) => { g.innerHTML = ravanahathaSVG(120); });
defineProp('rhbow', (g) => { g.innerHTML = bowSVG(90); });
// kartals: a pair of wooden clappers with little brass discs
defineProp('kartals', (g) => { g.innerHTML = [-1, 1].map((k) => `<g transform="translate(${k * 3},${k * 2}) rotate(${k * 8})"><rect x="-6" y="-16" width="12" height="32" rx="5" fill="#a8622e" stroke="#2a1d17" stroke-width="1.4"/><circle cx="0" cy="-7" r="3" fill="#e8b23a" stroke="#2a1d17" stroke-width=".8"/><circle cx="0" cy="7" r="3" fill="#e8b23a" stroke="#2a1d17" stroke-width=".8"/></g>`).join(''); });
defineProp('palmleaf', (g) => { g.innerHTML = `<path d="M-30,-3 Q0,-8 30,-3 L30,3 Q0,8 -30,3 Z" fill="#e8d6a0" stroke="#6b4a33" stroke-width="1.2"/><circle cx="-24" cy="0" r="1.5" fill="#6b4a33"/>`; });
import './bases.js';
