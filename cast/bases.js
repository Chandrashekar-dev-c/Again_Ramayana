// The cast pipeline (P2). Seven body bases cover everyone in the story; a new character is a short spec on one of
// them (palette, parts, personality), so adding one takes minutes, and each one gets a test sheet (sheet.html) for
// approval before it goes into a chapter. Animals use Bhava's own quad and bird rigs (deer, horse, elephant, Jatayu,
// crow, parrot); new ones are defineAnimal specs on those.
//   person(id, base, spec)   define a character on a base: spec { name, palette, parts, jewellery, personality, body }
//   CHARACTERS_BY_CHAPTER    who appears first in which chapter, for the sheet page
//   APPROVAL                 each character's state on the sheet: 'approved', 'waiting' (for the person's look), or 'stand-in'
import * as Bhava from 'bhava-js';
const { defineCharacter } = Bhava;

/** The seven bases: a Bhava body plus the parts every member shares. */
export const BASES = {
  king: { body: { base: 'hero', torso: 70, shoulderW: 50, chestW: 42, waistW: 36, hipW: 36, belly: 0.25, posture: 2 }, parts: { headwear: 'mukuta', upper: 'bare', lower: 'dhoti', drape: 'angavastram', facialHair: 'moustache', faceMark: 'vaishnava' }, jewellery: ['necklace', 'earrings', 'armlets', 'sacredThread'], personality: { tempo: 0.9, energy: 0.9, mood: 'dhriti' } },
  queen: { body: { base: 'heroine' }, parts: { hairBack: 'braid', hairFront: 'parted', headwear: 'tiara', upper: 'blouse', lower: 'saree', drape: 'pallu', faceMark: 'bindi' }, jewellery: ['necklace', 'earrings', 'bangles', 'nosering'], personality: { tempo: 0.9, mood: 'shanta' } },
  sage: { body: { base: 'elder' }, parts: { hairBack: 'long', headwear: 'jata', facialHair: 'longbeard', faceMark: 'tripundra', upper: 'bare', lower: 'robe', drape: 'shawl' }, jewellery: ['beads', 'sacredThread'], personality: { tempo: 0.8, energy: 0.6, mood: 'shanta' } },
  warrior: { body: { base: 'hero', shoulderW: 52, chestW: 44, armW: 12, legW: 15 }, parts: { hairBack: 'shoulder', upper: 'armor', lower: 'dhoti', drape: 'sash', facialHair: 'moustache' }, jewellery: ['armlets'], personality: { tempo: 1.1, energy: 1.2, mood: 'veera' } },
  vanara: { body: { base: 'monkey' }, parts: { face: 'monkey', ears: 'monkey', tail: 'monkey', hairFront: 'fur', upper: 'bare', lower: 'loincloth' }, jewellery: ['armlets'], personality: { tempo: 1.3, energy: 1.4, mood: 'hasya' } },
  demon: { body: { base: 'giant' }, parts: { hairBack: 'wild', hairFront: 'spiky', mouthExtra: 'fangs', facialHair: 'beard', faceMark: 'warpaint', upper: 'bare', lower: 'loincloth' }, jewellery: ['armlets', 'earrings'], personality: { tempo: 1, energy: 1.2, mood: 'raudra' } },
  child: { body: { base: 'child' }, parts: { hairBack: 'short', hairFront: 'fringe', upper: 'bare', lower: 'dhoti' }, jewellery: ['anklets'], personality: { tempo: 1.3, energy: 1.3, mood: 'harsha' } },
};
export const APPROVAL = {};
export const CHARACTERS_BY_CHAPTER = {};
const merge = (a = {}, b = {}) => ({ ...a, ...b });

/** Define a character on a base. */
export function person(id, base, spec, { chapter = '2A', state = 'waiting' } = {}) {
  const B = BASES[base];
  if (!B) throw new Error('no body base ' + base);
  const body = typeof spec.body === 'string' ? spec.body : merge(B.body, spec.body);
  defineCharacter(id, {
    name: spec.name || id, body,
    palette: spec.palette,
    parts: merge(B.parts, spec.parts),
    jewellery: spec.jewellery || B.jewellery,
    personality: { expressiveness: 1.15, ...B.personality, ...spec.personality },
  });
  APPROVAL[id] = state;
  (CHARACTERS_BY_CHAPTER[chapter] ||= []).push({ id, base, name: spec.name || id });
}

/* ───────────── Chapter 2A: Ayodhya ───────────── */
const AYO = { lowerTrim: '#8a2a1e', drapeTrim: '#f0c24e' };
person('dasharatha', 'king', {
  name: 'Dasharatha', body: { base: 'elder', shoulderW: 48, chestW: 42, waistW: 38, belly: 0.3 }, // an old king, sixty years on the throne
  palette: { skin: '#c98d62', skinShade: '#a8714a', hair: '#e8e2d8', lower: '#f2e6c8', upper: '#f2e6c8', drape: '#8a1f2a', ...AYO },
  parts: { hairBack: 'shoulder', hairFront: 'receding', facialHair: 'beard' },
  personality: { expressiveness: 1.3, mood: 'autsukya', moodIntensity: 0.4 },
});
person('rishyashringa', 'sage', {
  name: 'Rishyashringa',
  palette: { skin: '#b9805a', skinShade: '#9a6644', hair: '#2b1d17', lower: '#e8dcc0', upper: '#e8dcc0', drape: '#c86a2a', lowerTrim: '#b5562e', drapeTrim: '#b5562e' },
  parts: { facialHair: 'beard' }, // a young sage: dark hair, short beard
  personality: { mood: 'hasya', moodIntensity: 0.25 },
});
// the three queens and the market women each get their own build, face, hair and clothes, so no two look alike
person('kausalya', 'queen', { // the eldest queen: fuller, older, hair in a low bun, a shawl over the shoulders
  name: 'Kausalya', body: { base: 'heroine', headR: 19, headW: 0.9, jaw: 0.45, waistW: 31, hipW: 42, belly: 0.2, posture: 3, browW: 2.2 },
  palette: { skin: '#b9805a', skinShade: '#9a6644', hair: '#3a2a24', lower: '#e8b23a', upper: '#8a1f2a', drape: '#f2e6c8', ...AYO },
  parts: { hairBack: 'bun', hairFront: 'parted', headwear: 'mukuta', drape: 'shawl', faceMark: 'bindi' }, jewellery: ['necklace', 'earrings', 'bangles'],
  personality: { mood: 'shanta', moodIntensity: 0.35, tempo: 0.8 },
});
person('kaikeyi', 'queen', { // the youngest, tallest and proudest: long loose hair, a circlet, a sash, the most gold
  name: 'Kaikeyi', body: { base: 'heroine', headR: 17, headW: 0.8, headH: 1.22, jaw: 0.6, torso: 66, shoulderW: 42, waistW: 23, thigh: 64, shin: 60, browW: 1.6 },
  palette: { skin: '#e3ae84', skinShade: '#c68a62', hair: '#0e0a0a', lower: '#3f6f8a', upper: '#e8b23a', drape: '#7a1f4a', ...AYO },
  parts: { hairBack: 'long', hairFront: 'swept', headwear: 'circlet', drape: 'sash', faceMark: 'none' }, jewellery: ['necklace', 'earrings', 'bangles', 'armlets', 'nosering'],
  personality: { mood: 'garva', moodIntensity: 0.4, tempo: 1.1 },
});
person('sumitra', 'queen', { // small and round-faced, quick to smile: a short braid, no crown, flowers
  name: 'Sumitra', body: { base: 'heroine', headR: 19, headW: 0.94, headH: 1.06, jaw: 0.35, torso: 56, shoulderW: 38, thigh: 54, shin: 50, browW: 2 },
  palette: { skin: '#a8714a', skinShade: '#8d5a3c', hair: '#1f1612', lower: '#5a8a4a', upper: '#f2e6c8', drape: '#d8742f', ...AYO },
  parts: { hairBack: 'shoulder', hairFront: 'fringe', headwear: 'none', drape: 'pallu', faceMark: 'bindi' }, jewellery: ['earrings', 'bangles', 'anklets'],
  personality: { mood: 'harsha', moodIntensity: 0.35, tempo: 1.2 },
});
person('milkman', 'king', {
  name: 'Milkman', body: { base: 'stout' },
  palette: { skin: '#a8714a', skinShade: '#8d5a3c', hair: '#1f1716', lower: '#f4ecdc', upper: '#f4ecdc', drape: '#6a9aa8', ...AYO },
  parts: { headwear: 'horns', faceMark: 'none', hairBack: 'short', hairFront: 'swept' }, // "It is a hat."
  jewellery: ['earrings'], personality: { mood: 'garva', moodIntensity: 0.4, tempo: 1.1 },
});
person('gheeseller', 'queen', { // a market woman: broad, sleeves rolled, a turban against the dust, a sash tied for work
  name: 'Ghee seller', body: { base: 'stout', headR: 20, headW: 0.98, jaw: 0.4, bust: 0.5, hipW: 50, browW: 3 },
  palette: { skin: '#8d5a3c', skinShade: '#6e4430', hair: '#141010', lower: '#d8742f', upper: '#6a9aa8', drape: '#e8b23a', ...AYO },
  parts: { headwear: 'turban', hairBack: 'none', hairFront: 'none', drape: 'sash', upper: 'shirt', faceMark: 'none' }, jewellery: ['earrings', 'beads'],
  personality: { mood: 'hasya', moodIntensity: 0.3, tempo: 1.2 },
});
person('oldwoman', 'queen', { // thin and stooped, white hair under a plain shawl, no ornaments but bangles
  name: 'Old woman', body: { base: 'elder', headR: 18, headW: 0.82, jaw: 0.3, shoulderW: 36, chestW: 32, waistW: 28, hipW: 32, posture: 12, browW: 2.4 },
  palette: { skin: '#a8714a', skinShade: '#8d5a3c', hair: '#ece8e0', lower: '#9a8a7a', upper: '#efe6d0', drape: '#efe6d0', ...AYO },
  parts: { headwear: 'none', hairBack: 'short', hairFront: 'receding', drape: 'shawl', upper: 'robeTop', faceMark: 'none' }, jewellery: ['bangles'],
  personality: { mood: 'karuna', moodIntensity: 0.25, tempo: 0.75 },
});
person('raider', 'demon', {
  name: 'Raider (purple ink)', body: { base: 'hero', shoulderW: 50, chestW: 42 }, // painted in by the strategist: human-sized, purple
  palette: { skin: '#7a5a9a', skinShade: '#5a3a7a', hair: '#1a1020', lower: '#3a2448', upper: '#3a2448', drape: '#5a1838', lowerTrim: '#c8a0f0', drapeTrim: '#c8a0f0' },
  parts: { mouthExtra: 'none', drape: 'shawl' },
});
person('juggler', 'warrior', {
  name: 'Juggler', body: { base: 'hero', shoulderW: 42, chestW: 34, waistW: 26 },
  palette: { skin: '#d9a072', skinShade: '#b9835e', hair: '#141010', lower: '#e04a3a', upper: '#efe6d0', drape: '#f2c14e', ...AYO },
  parts: { upper: 'bare', headwear: 'turban', facialHair: 'none', drape: 'sash' }, personality: { mood: 'harsha', moodIntensity: 0.5, tempo: 1.3 },
});
person('priest', 'sage', {
  name: 'Priest', body: { base: 'stout' },
  palette: { skin: '#c98d62', skinShade: '#a8714a', hair: '#1f1716', lower: '#f4ecdc', upper: '#f4ecdc', drape: '#f2c14e', lowerTrim: '#c0392b', drapeTrim: '#c0392b' },
  parts: { headwear: 'none', hairBack: 'none', hairFront: 'receding', facialHair: 'none' },
});
// the four babies: Rama is a built-in Bhava character as a young man; here he is a baby on the child base
person('babyrama', 'child', { name: 'Baby Rama', body: { base: 'child', torso: 30, thigh: 22, shin: 20, upperArm: 18, foreArm: 16 }, palette: { skin: '#5a7aa8', skinShade: '#4a6a98', hair: '#141010', lower: '#f2e6c8', upper: '#f2e6c8', drape: '#f2c14e' }, parts: { hairFront: 'none' } }, { state: 'stand-in' });
person('babylakshmana', 'child', { name: 'Baby Lakshmana', body: { base: 'child', torso: 30, thigh: 22, shin: 20, upperArm: 18, foreArm: 16 }, palette: { skin: '#e3ae84', skinShade: '#c68a62', hair: '#141010', lower: '#f2e6c8', upper: '#f2e6c8', drape: '#e8b23a' }, parts: { hairFront: 'none' } }, { state: 'stand-in' });
// the radiant figure in the fire: gold, never liftable
person('fireborn', 'sage', { name: 'The one from the fire', palette: { skin: '#f6c25a', skinShade: '#e8962a', hair: '#fff2c8', lower: '#ffd27a', upper: '#ffd27a', drape: '#fff2c8', lowerTrim: '#e8962a', drapeTrim: '#e8962a' }, parts: { headwear: 'mukuta', facialHair: 'beard', faceMark: 'none' } });
// the characters that came before the pipeline (cast.js) are on the sheet too
for (const id of ['narada', 'valmiki', 'ravana', 'watchman']) APPROVAL[id] = id === 'narada' ? 'approved' : 'stand-in';
CHARACTERS_BY_CHAPTER.slice = [{ id: 'narada', base: 'hero', name: 'Narada' }, { id: 'valmiki', base: 'elder', name: 'Valmiki' }, { id: 'ravana', base: 'hero', name: 'Ravana' }, { id: 'watchman', base: 'stout', name: 'Watchman' }];
export const ANIMALS_ON_SHEET = ['deer', 'horse', 'elephant', 'jatayu', 'crow', 'parrot'];

/* ───────────── Chapter 2B: the boyhood ───────────── */
// Vishvamitra, Rama, Lakshmana and Tataka are Bhava's own cast. Rama and Lakshmana are always gold (never controlled).
const C2B = { chapter: '2B' };
person('vasishtha', 'sage', {
  name: 'Vasishtha', palette: { skin: '#c98d62', skinShade: '#a8724e', hair: '#e8e4dc', lower: '#f2e6c8', upper: '#f2e6c8', drape: '#e8b23a' },
  parts: { headwear: 'jata', facialHair: 'longbeard' },
}, C2B);
person('boatman', 'warrior', {
  name: 'Boatman', body: { base: 'hero', shoulderW: 46, chestW: 40, waistW: 34, belly: 0.3 },
  palette: { skin: '#8a5a3a', skinShade: '#6e4630', hair: '#141010', lower: '#e8d6a0', upper: '#e8d6a0', drape: '#3f6f8a' },
  parts: { upper: 'bare', headwear: 'turban', facialHair: 'moustache', drape: 'sash' }, personality: { mood: 'hasya', tempo: 0.9 },
}, C2B);
person('villagegirl', 'queen', {
  name: 'Village girl', body: { base: 'heroine', torso: 52, thigh: 40, shin: 38 },
  palette: { skin: '#b9835e', skinShade: '#9a6a48', hair: '#141010', lower: '#3f8a6a', upper: '#e04a3a', drape: '#f2c14e' },
  parts: { headwear: 'none', hairBack: 'braid', drape: 'none' }, jewellery: ['bangles', 'earrings'], personality: { mood: 'autsukya', tempo: 1.2 },
}, C2B);
person('cowherd', 'warrior', {
  name: 'Cowherd', body: { base: 'hero', shoulderW: 42, chestW: 34, waistW: 28 },
  palette: { skin: '#a8724e', skinShade: '#8a5a3a', hair: '#141010', lower: '#f2e6c8', upper: '#f2e6c8', drape: '#d8742f' },
  parts: { upper: 'bare', headwear: 'turban', facialHair: 'none', drape: 'angavastram' }, personality: { mood: 'nirveda', tempo: 0.8 },
}, C2B);
person('minion', 'demon', { // the mimic's crew: small, purple, more nervous than frightening
  name: 'Minion (purple ink)', body: { base: 'hero', torso: 56, thigh: 40, shin: 38, shoulderW: 38, chestW: 32 },
  palette: { skin: '#7a5a9a', skinShade: '#5a3a7a', hair: '#1a1020', lower: '#3a2448', upper: '#3a2448', drape: '#5a1838', lowerTrim: '#c8a0f0', drapeTrim: '#c8a0f0' },
  parts: { mouthExtra: 'none', drape: 'none' }, personality: { mood: 'bhaya', moodIntensity: 0.3, tempo: 1.3 },
}, C2B);
person('ahalya', 'queen', {
  name: 'Ahalya', palette: { skin: '#d9a072', skinShade: '#b9835e', hair: '#141010', lower: '#f2ece0', upper: '#f2ece0', drape: '#e8dcc8' },
  parts: { headwear: 'none', hairBack: 'long' }, jewellery: ['beads'], personality: { mood: 'shanta' },
}, C2B);
person('bharata', 'warrior', {
  name: 'Bharata', body: { base: 'hero', shoulderW: 44, chestW: 36, waistW: 28 },
  palette: { skin: '#5a7aa8', skinShade: '#4a6a98', hair: '#141010', lower: '#f2c14e', upper: '#f2c14e', drape: '#8a2a1e' },
  parts: { upper: 'bare', headwear: 'mukuta', facialHair: 'none', drape: 'angavastram' }, personality: { mood: 'shanta' },
}, C2B);
person('shatrughna', 'warrior', {
  name: 'Shatrughna', body: { base: 'hero', shoulderW: 42, chestW: 34, waistW: 27 },
  palette: { skin: '#e3ae84', skinShade: '#c68a62', hair: '#141010', lower: '#e8b23a', upper: '#e8b23a', drape: '#3f6f8a' },
  parts: { upper: 'bare', headwear: 'mukuta', facialHair: 'none', drape: 'angavastram' }, personality: { mood: 'harsha' },
}, C2B);

/* ───────────── Chapter 3: Mithila ───────────── */
// Sita is Bhava's own and always gold (never controlled).
const C3 = { chapter: '3' };
person('janaka', 'king', {
  name: 'Janaka', palette: { skin: '#c98d62', skinShade: '#a8724e', hair: '#e8e4dc', lower: '#f2e6c8', upper: '#f2e6c8', drape: '#3f8a6a', lowerTrim: '#e8b23a', drapeTrim: '#e8b23a' },
  parts: { facialHair: 'beard' }, personality: { mood: 'shanta' },
}, C3);
person('suitorking', 'king', {
  name: 'Suitor king', body: { base: 'hero', belly: 0.5, waistW: 42 },
  palette: { skin: '#d9a072', skinShade: '#b9835e', hair: '#141010', lower: '#7a1f22', upper: '#7a1f22', drape: '#f2c14e' },
  personality: { mood: 'garva', tempo: 1.1 },
}, C3);
person('oldking', 'king', {
  name: 'Old king', body: { base: 'elder' },
  palette: { skin: '#c98d62', skinShade: '#a8724e', hair: '#f2f0ea', lower: '#5a3a7a', upper: '#5a3a7a', drape: '#e8b23a' },
  parts: { facialHair: 'longbeard' }, personality: { mood: 'vishada', tempo: 0.7 },
}, C3);
person('gardener', 'warrior', {
  name: 'Gardener', body: { base: 'hero', shoulderW: 40, chestW: 34, waistW: 30, posture: 6 },
  palette: { skin: '#8a5a3a', skinShade: '#6e4630', hair: '#d8d4cc', lower: '#e8d6a0', upper: '#e8d6a0', drape: '#4a8a5a' },
  parts: { upper: 'bare', headwear: 'turban', facialHair: 'beard', drape: 'angavastram' }, personality: { mood: 'shanta', tempo: 0.8 },
}, C3);
person('parashurama', 'sage', {
  name: 'Parashurama', body: { base: 'hero', shoulderW: 54, chestW: 46, armW: 12 },
  palette: { skin: '#a8724e', skinShade: '#8a5a3a', hair: '#141010', lower: '#d8742f', upper: '#d8742f', drape: '#8a2a1e' },
  parts: { facialHair: 'beard', headwear: 'jata' }, personality: { mood: 'raudra', energy: 1.3 },
}, C3);

/* ───────────── Chapter 4: coronation eve ───────────── */
const C4 = { chapter: '4' };
person('manthara', 'queen', { // Kaikeyi's old nurse: small, hunched, sharp-eyed; plain, dark cloth
  name: 'Manthara', body: { base: 'elder', posture: 14 },
  palette: { skin: '#b9835e', skinShade: '#9a6a48', hair: '#d8d4cc', lower: '#4a3a5a', upper: '#4a3a5a', drape: '#2a2030' },
  parts: { headwear: 'none', hairBack: 'bun', drape: 'shawl' }, jewellery: ['bangles'], personality: { mood: 'amarsha', tempo: 0.8 },
}, C4);
person('lampseller', 'warrior', {
  name: 'Lamp seller', body: { base: 'hero', shoulderW: 44, chestW: 38, belly: 0.3 },
  palette: { skin: '#a8724e', skinShade: '#8a5a3a', hair: '#141010', lower: '#e8d6a0', upper: '#e8d6a0', drape: '#e8742f' },
  parts: { upper: 'bare', headwear: 'turban', facialHair: 'moustache', drape: 'angavastram' }, personality: { mood: 'harsha' },
}, C4);
person('child', 'child', {
  name: 'Child', palette: { skin: '#b9835e', skinShade: '#9a6a48', hair: '#141010', lower: '#3f6f8a', upper: '#efe6d0', drape: '#f2c14e' },
  parts: { hairFront: 'none' }, personality: { mood: 'autsukya', tempo: 1.3 },
}, C4);
person('maid', 'queen', {
  name: 'Maid', body: { base: 'heroine', torso: 54 },
  palette: { skin: '#a8724e', skinShade: '#8a5a3a', hair: '#141010', lower: '#6a9a8a', upper: '#e8d6a0', drape: '#6a9a8a' },
  parts: { headwear: 'none', hairBack: 'bun' }, jewellery: ['bangles'], personality: { mood: 'nirveda', tempo: 1.1 },
}, C4);
person('flowerseller', 'queen', {
  name: 'Flower seller', body: { base: 'heroine', waistW: 30, hipW: 40 },
  palette: { skin: '#c98d62', skinShade: '#a8724e', hair: '#141010', lower: '#e8742f', upper: '#f2c14e', drape: '#e04a3a' },
  parts: { headwear: 'none', hairBack: 'braid' }, jewellery: ['bangles', 'nosering'], personality: { mood: 'harsha' },
}, C4);

/* ───────────── Chapter 5: Panchavati ───────────── */
const C5 = { chapter: '5' };
person('forestsage', 'sage', { // one of the sages of the Dandaka huts: thin, sleepy, content
  name: 'Sage', palette: { skin: '#a8724e', skinShade: '#8a5a3a', hair: '#d8d4cc', lower: '#e8d6a0', upper: '#e8d6a0', drape: '#c8742f' },
  parts: { headwear: 'jata', facialHair: 'beard' }, personality: { mood: 'shanta', tempo: 0.7 },
}, C5);
person('maricha', 'demon', { // Ravana's uncle, retired and unhappy about it: grey, bony, a hermit's cloth over a demon's frame
  name: 'Maricha', body: { base: 'hero', shoulderW: 40, chestW: 34, waistW: 30 },
  palette: { skin: '#6a5a7a', skinShade: '#4a3a5a', hair: '#c8c4cc', lower: '#c8a878', upper: '#c8a878', drape: '#8a6a4a' },
  parts: { headwear: 'jata', facialHair: 'beard', drape: 'shawl' }, personality: { mood: 'nirveda', tempo: 0.9 },
}, C5);
person('shurpanakha', 'queen', { // Ravana's sister: tall, sharp, all in dark red and gold
  name: 'Shurpanakha', body: { base: 'heroine', torso: 60 },
  palette: { skin: '#7a5a6a', skinShade: '#5a3a4a', hair: '#141010', lower: '#5a1828', upper: '#5a1828', drape: '#e8b23a' },
  parts: { headwear: 'none', hairBack: 'wild' }, jewellery: ['bangles', 'nosering'], personality: { mood: 'garva', tempo: 1.1 },
}, C5);

/* ───────────── Chapter 6: the abduction ───────────── */
const C6 = { chapter: '6' };
person('shabari', 'queen', { // very old, tiny, bright-eyed; a forest woman in bark-brown, a broom in her life for years
  name: 'Shabari', body: { base: 'elder', headR: 18, shoulderW: 34, chestW: 30, waistW: 28, hipW: 30, posture: 16 },
  palette: { skin: '#8a5a3a', skinShade: '#6a4228', hair: '#ece8e0', lower: '#7a5a3a', upper: '#7a5a3a', drape: '#9a7a4a' },
  parts: { headwear: 'none', hairBack: 'bun', drape: 'shawl' }, jewellery: [], personality: { mood: 'harsha', tempo: 0.7 },
}, C6);

/* ───────────── Chapter 7: Kishkindha ───────────── */
const C7 = { chapter: '7' };
const VAN = { skin: '#b8743c', skinShade: '#96582a', hair: '#8a4a20', muzzle: '#f0c49a', lips: '#7a2a20' };
person('vanaraclerk', 'vanara', { // the recruitment desk: spectacles of leaf, a stylus behind one ear
  name: 'Vanara clerk', palette: { ...VAN, lower: '#e8d6a0', drape: '#3f6f8a' }, parts: { drape: 'angavastram' }, personality: { mood: 'nirveda', tempo: 0.9 },
}, C7);
person('youngvanara', 'vanara', {
  name: 'Young vanara', palette: { ...VAN, skin: '#c8844a', lower: '#e05a2a' }, personality: { mood: 'autsukya', tempo: 1.4 },
}, C7);
person('vanarachild', 'vanara', {
  name: 'Child', body: { base: 'child' }, palette: { ...VAN, skin: '#d0945a', lower: '#4a8a5a' }, personality: { mood: 'hasya', tempo: 1.5 },
}, C7);
person('sugriva', 'vanara', { // the brothers look exactly alike: only Sugriva's garland (KR2) tells them apart
  name: 'Sugriva', body: { base: 'monkey', shoulderW: 52, chestW: 46 },
  palette: { ...VAN, skin: '#a8642c', lower: '#c8742f', lowerTrim: '#f2c14e', drape: '#e8b23a' }, parts: { headwear: 'mukuta', drape: 'angavastram' }, jewellery: ['necklace', 'armlets', 'earrings'], personality: { mood: 'chinta' },
}, C7);
person('vali', 'vanara', {
  name: 'Vali', body: { base: 'monkey', shoulderW: 52, chestW: 46 },
  palette: { ...VAN, skin: '#a8642c', lower: '#c8742f', lowerTrim: '#f2c14e', drape: '#e8b23a' }, parts: { headwear: 'mukuta', drape: 'angavastram' }, jewellery: ['necklace', 'armlets', 'earrings'], personality: { mood: 'garva' },
}, C7);
person('tara', 'vanara', { // Vali's queen: wise, quick, the one who sobers Sugriva up
  name: 'Tara', body: { base: 'monkey', torso: 58, shoulderW: 40, chestW: 34 },
  palette: { ...VAN, skin: '#c08050', lower: '#3f6f8a', upper: '#3f6f8a', drape: '#f2c14e' }, parts: { headwear: 'tiara', upper: 'blouse', lower: 'saree', drape: 'pallu' }, jewellery: ['necklace', 'earrings', 'bangles'], personality: { mood: 'dhriti' },
}, C7);

/* ───────────── Chapter 8: Lanka ───────────── */
const C8 = { chapter: '8' };
person('nightguard', 'demon', { // Lanka's night watch: big, bored, a helmet slightly too small
  name: 'Night guard', palette: { skin: '#5a6a8a', skinShade: '#3a4a6a', hair: '#141018', lower: '#3a2448', upper: '#c8a050', drape: '#7a1f22' },
  parts: { headwear: 'circlet', upper: 'armor' }, personality: { mood: 'nirveda', tempo: 0.8 },
}, C8);
person('palacecook', 'demon', {
  name: 'Palace cook', body: { base: 'giant', belly: 0.8 }, palette: { skin: '#7a6a8a', skinShade: '#5a4a6a', hair: '#141018', lower: '#e8dcc8', drape: '#e8dcc8' },
  parts: { headwear: 'turban', mouthExtra: 'none' }, personality: { mood: 'amarsha', tempo: 1 },
}, C8);
person('catkeeper', 'queen', {
  name: 'Cat-keeper', palette: { skin: '#8a6a7a', skinShade: '#6a4a5a', hair: '#141018', lower: '#5a3a6a', upper: '#e8b23a', drape: '#5a3a6a' },
  parts: { headwear: 'none', hairBack: 'bun' }, personality: { mood: 'harsha', tempo: 0.9 },
}, C8);
person('surasa', 'queen', { // mother of serpents, risen from mid-ocean: vast, green, amused
  name: 'Surasa', body: { base: 'heroine', torso: 64 }, palette: { skin: '#4a7a5a', skinShade: '#2a5a3a', hair: '#1a2a1a', lower: '#2a5a4a', upper: '#2a5a4a', drape: '#c8b040' },
  parts: { headwear: 'tiara', hairBack: 'long' }, jewellery: ['necklace', 'earrings'], personality: { mood: 'hasya', tempo: 0.8 },
}, C8);

/* ───────────── Chapter 9: the bridge ───────────── */
const C9 = { chapter: '9' };
person('nala', 'vanara', { // the engineer: Vishvakarma's son, a plumb line and a head full of drawings
  name: 'Nala', palette: { skin: '#b07040', skinShade: '#905228', hair: '#7a4020', muzzle: '#f0c49a', lips: '#7a2a20', lower: '#3f6f8a', drape: '#e8dcc8' },
  parts: { drape: 'angavastram', headwear: 'turban' }, personality: { mood: 'chinta', tempo: 1.1 },
}, C9);
person('jambavan', 'sage', { // king of the bears, older than anyone: a stand-in on the sage base until a bear base exists
  name: 'Jambavan', body: { base: 'giant' }, palette: { skin: '#4a3428', skinShade: '#33231a', hair: '#d8d0c4', lower: '#6a4a30', drape: '#8a6a4a' },
  parts: { headwear: 'none', facialHair: 'longbeard', faceMark: 'none' }, personality: { mood: 'hasya', tempo: 0.7 },
}, C9);
person('bear', 'sage', {
  name: 'Bear', body: { base: 'giant' }, palette: { skin: '#3a2a20', skinShade: '#2a1c14', hair: '#2a1c14', lower: '#6a4a30', drape: '#6a4a30' },
  parts: { headwear: 'none', facialHair: 'beard', faceMark: 'none' }, personality: { mood: 'nirveda', tempo: 0.8 },
}, C9);
person('leafboy', 'child', {
  name: 'Boy', palette: { lower: '#4a8a5a' }, personality: { mood: 'autsukya', tempo: 1.5 },
}, C9);
person('vibhishana', 'demon', { // Ravana's younger brother: the only calm face in Lanka
  name: 'Vibhishana', body: { base: 'hero' }, palette: { skin: '#5a6a8a', skinShade: '#3a4a6a', hair: '#141018', lower: '#e8dcc8', upper: '#e8dcc8', drape: '#c8a050' },
  parts: { headwear: 'mukuta', hairFront: 'none', mouthExtra: 'none', faceMark: 'tilak', upper: 'kurta', drape: 'angavastram' }, jewellery: ['necklace'], personality: { mood: 'shanta', tempo: 0.8 },
}, C9);
person('ocean', 'king', { // the ocean, risen as a figure out of the water
  name: 'The ocean', palette: { skin: '#3a7a9a', skinShade: '#2a5a7a', hair: '#e8f4fa', lower: '#2a5a7a', drape: '#e8f4fa' },
  parts: { headwear: 'mukuta', facialHair: 'longbeard' }, jewellery: ['necklace', 'earrings'], personality: { mood: 'dhriti', tempo: 0.7 },
}, C9);

/* ---------- storytelling poses (review, section 11): recoil, lean, clasp, slump. guard is Bhava's own. ---------- */
// Front-rig channels, then the turned rig's; spine > 0 leans forward, headTilt / nod > 0 bows the head.
Bhava.defineFullPose('recoil', // torso back, a forearm up: surprise, dread
  { armL: 38, elbowL: 118, armR: 24, elbowR: 84, wL: 1, wR: 1, hipL: 6, hipR: 12, kneeR: 10, spine: -8, headTilt: -4, handL: 'open', handR: 'open' },
  { aP0: 40, aR0: 12, e0: 108, aP1: 28, aR1: 10, e1: 84, w0: 1, w1: 1, lP0: 4, lP1: -10, k1: 10, spine: -8, nod: -4 });
Bhava.defineFullPose('lean', // a slight lean in: a confidence, an aside
  { armR: 14, elbowR: 38, wR: 1, spine: 8, headTilt: 5 },
  { aP1: 12, aR1: 8, e1: 36, w1: 1, spine: 9, nod: 6 });
Bhava.defineFullPose('clasp', // hands folded at the waist: reverence, waiting, grief held in
  { armL: 16, elbowL: 74, armR: 16, elbowR: 74, wL: 1, wR: 1, headTilt: 4, handL: 'flat', handR: 'flat' },
  { aP0: 18, aR0: 6, e0: 72, aP1: 18, aR1: 6, e1: 72, w0: 1, w1: 1, nod: 5 });
Bhava.defineFullPose('slump', // shoulders down, head bowed
  { armL: 3, armR: 3, elbowL: 6, elbowR: 6, spine: 9, headTilt: 11, kneeL: 4, kneeR: 4 },
  { aP0: 0, aP1: 0, e0: 6, e1: 6, spine: 12, nod: 12, k0: 4, k1: 4 });
