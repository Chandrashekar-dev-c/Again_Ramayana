// The painted places of the cold open and Level 1.
import { definePlace, definePalette } from 'bhava-js/world';

definePalette('lanka', {
  wall: '#d9b878', wallDark: '#a8783a', trim: '#8a2a1e', gold: '#e8b23a', floor: '#b8925a', floorLine: '#7a5a34',
  stone: '#d8c08a', wood: '#4a2a1a', cloth: '#8a1f22', cloth2: '#c8742f', ceiling: '#3a1e14',
  hillFar: '#a88aa0', hillMid: '#8a6a7a', meadow: '#9a7a5a', ground: '#a8865a', grass: '#8a7a4a', sand: '#d8b880',
  rock: '#8a7466', dirt: '#9a7a52', water: '#4a6a8a',
}, 'palace');

// Shot 1: the void around Mahati. A quiet twilight with stars and cloud floor.
definePlace('mahati-void', {
  kind: 'outdoor', realm: 'celestial', palette: 'heaven', length: 1,
  sky: { clouds: 0.25, stars: 1 },
  background: [
    { type: 'cloudbank', color: '#cdbbd8', height: 150, parallax: 0.2 },
    { type: 'cloudbank', color: '#e8d8e8', height: 80, parallax: 0.4 },
  ],
  terrain: { points: [[0, 0], [0.5, 6], [1, 0]], surfaces: [[0, 1, 'cloud']] },
  life: [{ type: 'sparkles', count: 30 }],
  items: [],
});

// Shot 3: the hermitage on the Tamasa river at dawn.
definePlace('tamasa', {
  kind: 'outdoor', palette: 'ashram', length: 1,
  sky: { clouds: 0.45 },
  background: [
    { type: 'hills', color: '#9fb0b0', height: 190, parallax: 0.1 },
    { type: 'hills', color: '#8aa094', height: 120, parallax: 0.22 },
  ],
  water: { x0: 0.56, x1: 1, level: 0, color: '#6a9aa8' },
  terrain: { points: [[0, 0], [0.45, 2], [0.55, -14], [0.6, -26], [1, -26]], surfaces: [[0, 0.56, 'grass'], [0.53, 0.6, 'sand']] },
  life: [{ type: 'birds', count: 5 }, { type: 'butterflies', count: 4, x0: 0.05, x1: 0.5 }],
  items: [
    { type: 'tree', x: 0.05, h: 400 },
    { type: 'hut', x: 0.2, w: 170 },
    { type: 'palm', x: 0.31, h: 330, lean: 0.06 },
    { type: 'bush', x: 0.4 },
    { type: 'flowers', x: 0.45 },
    { type: 'reeds', x: 0.55 },
    { type: 'lotus', x: 0.72 },
    { type: 'reeds', x: 0.93 },
    { type: 'tree', x: 0.98, h: 360 },
  ],
});

// Shot 5: Lanka on the war's last day, dusk. The palace stair climbs to the right.
definePlace('lanka-dusk', {
  kind: 'outdoor', palette: 'lanka', length: 1,
  sky: { clouds: 0.7 },
  background: [
    { type: 'temples', color: '#5a3a3a', height: 300, parallax: 0.08 },
    { type: 'hills', color: '#4a3434', height: 200, parallax: 0.16 },
    { type: 'hills', color: '#3a2a2a', height: 120, parallax: 0.26 },
  ],
  terrain: {
    points: [[0, 120], [0.14, 120], [0.17, 0], [0.42, 0], [0.46, 14], [0.5, 30], [0.54, 46], [0.58, 62], [0.62, 78], [0.66, 94], [0.7, 110], [1, 110]],
    surfaces: [[0, 0.16, 'rock'], [0.16, 1, 'rock']],
  },
  items: [
    { type: 'pillar', x: 0.03 },
    { type: 'pillar', x: 0.13 },
    { type: 'flag', x: 0.3, h: 200, color: '#8a1f22' },
    { type: 'fire', x: 0.09, s: 0.5 },
    { type: 'wall', x0: 0.7, x1: 1, top: 120, ceiling: false },
    { type: 'arch', x: 0.86, w: 150, h: 230 },
    { type: 'pillar', x: 0.74 },
    { type: 'pillar', x: 0.98 },
    { type: 'lamp', x: 0.78, h: 110 },
  ],
});

// The slip and Level 1: Ravana's throne room at night. Empty seats for his sons and brothers.
definePlace('lanka-throne', {
  kind: 'indoor', palette: 'lanka', length: 1,
  items: [
    { type: 'wall', top: 64 },
    { type: 'window', x: 0.1 },
    { type: 'arch', x: 0.5, w: 170, h: 280 },
    { type: 'window', x: 0.9 },
    { type: 'floor' },
    { type: 'banner', x: 0.3 },
    { type: 'banner', x: 0.7 },
    { type: 'throne', x: 0.19, s: 0.62 },
    { type: 'throne', x: 0.3, s: 0.6 },
    { type: 'throne', x: 0.41, s: 0.58 },
    { type: 'throne', x: 0.6, s: 0.58 },
    { type: 'throne', x: 0.12, s: 0.98 },
    { type: 'lamp', x: 0.25 },
    { type: 'lamp', x: 0.55 },
    { type: 'fire', x: 0.92, s: 0.7 },
    { type: 'pillar', x: 0.02, front: true },
    { type: 'pillar', x: 0.98, front: true },
    { type: 'curtain', side: 'left' },
    { type: 'curtain', side: 'right' },
  ],
});

// The ending: a rooftop in Ayodhya at dawn. The roof runs to its edge at 0.3, then the city falls away below:
// houses, banners, the Sarayu and, on the far right, the palace.
definePalette('ayodhya', {
  wall: '#ecd2a4', wallDark: '#c79a62', trim: '#b5562e', gold: '#e8b23a', floor: '#c8875a', floorLine: '#8a5434',
  stone: '#e8d2a8', wood: '#6b4a33', cloth: '#d8742f', cloth2: '#f2c14e', ceiling: '#7a4a2e',
  hillFar: '#d8c0b0', hillMid: '#c2a898', meadow: '#c2b27a', ground: '#c98a5a', grass: '#9aa55a', sand: '#c98a5a',
  rock: '#b08a6a', dirt: '#b39b6a', water: '#6a9ab8',
}, 'palace');
definePlace('ayodhya-roof', {
  kind: 'outdoor', palette: 'ayodhya', length: 2.4,
  sky: { clouds: 0.35 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 170, parallax: 0.06 },
    { type: 'temples', color: '#f0d8b4', height: 300, parallax: 0.12 },
    { type: 'palaces', color: '#e6c8a0', height: 220, parallax: 0.22 },
    { type: 'palaces', color: '#d8b088', height: 160, parallax: 0.34 },
  ],
  water: { x0: 0.5, x1: 0.68, level: -150, color: '#6a9ab8' },
  terrain: {
    points: [[0, 150], [0.3, 150], [0.305, -120], [0.5, -130], [0.52, -150], [0.68, -150], [0.7, -110], [1, -110]],
    surfaces: [[0, 0.305, 'sand'], [0.305, 1, 'dirt']],
  },
  life: [{ type: 'birds', count: 7 }],
  items: [
    { type: 'flag', x: 0.02, h: 170, color: '#d8742f' },
    { type: 'bush', x: 0.06 },
    { type: 'lamp', x: 0.14, h: 90 },
    { type: 'flowers', x: 0.22 },
    { type: 'bush', x: 0.28 },
    { type: 'wall', x0: 0.33, x1: 0.4, top: 200, ceiling: false },
    { type: 'flag', x: 0.37, h: 240, color: '#f2c14e' },
    { type: 'wall', x0: 0.42, x1: 0.48, top: 160, ceiling: false },
    { type: 'palm', x: 0.49, h: 300 },
    { type: 'reeds', x: 0.53 }, { type: 'boat', x: 0.63 }, { type: 'reeds', x: 0.67 },
    { type: 'tree', x: 0.71, h: 320 },
    { type: 'wall', x0: 0.74, x1: 1, top: 300, ceiling: false },
    { type: 'arch', x: 0.82, w: 170, h: 250 },
    { type: 'arch', x: 0.93, w: 150, h: 220 },
    { type: 'pillar', x: 0.76 }, { type: 'pillar', x: 0.88 }, { type: 'pillar', x: 0.99 },
    { type: 'flag', x: 0.78, h: 360, color: '#d8742f' }, { type: 'flag', x: 0.9, h: 380, color: '#f2c14e' },
  ],
});

// Chapter 2A, room 1: a sloping lane in Ayodhya. The lane runs gently downhill from the cow at the top left to the
// crowd at the bottom right, which is why the cart runs at all (R2A1a).
definePlace('ayodhya-lane', {
  kind: 'outdoor', palette: 'ayodhya', length: 1,
  sky: { clouds: 0.3 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 150, parallax: 0.05 },
    { type: 'temples', color: '#f0d8b4', height: 260, parallax: 0.12 },
    { type: 'palaces', color: '#e2c09a', height: 200, parallax: 0.24 },
  ],
  terrain: { points: [[0, 92], [0.18, 90], [0.8, 4], [1, 0]], surfaces: [[0, 1, 'dirt']] },
  life: [{ type: 'birds', count: 4 }],
  items: [
    { type: 'wall', x0: 0, x1: 0.16, top: 230, ceiling: false },
    { type: 'flag', x: 0.05, h: 230, color: '#d8742f' },
    { type: 'lamp', x: 0.24, h: 90 },
    { type: 'flowers', x: 0.33 },
    { type: 'wall', x0: 0.38, x1: 0.52, top: 170, ceiling: false },
    { type: 'banner', x: 0.45 },
    { type: 'bush', x: 0.58 },
    { type: 'wall', x0: 0.82, x1: 1, top: 210, ceiling: false },
    { type: 'flag', x: 0.9, h: 260, color: '#f2c14e' },
  ],
});

// Chapter 2A, shot 2.2: Ayodhya awake. The market lane runs away uphill toward the palace and the smoke of the
// sacrifice ground on the right.
definePlace('ayodhya-market', {
  kind: 'outdoor', palette: 'ayodhya', length: 1.4,
  sky: { clouds: 0.35 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 160, parallax: 0.05 },
    { type: 'palaces', color: '#efd2a6', height: 300, parallax: 0.14 },
    { type: 'temples', color: '#e2be92', height: 210, parallax: 0.26 },
  ],
  terrain: { points: [[0, 0], [0.25, 16], [0.5, 6], [0.75, 22], [1, 30]], surfaces: [[0, 1, 'sand']] }, // GR2A's mounds, kept gentle so the stalls sit right
  life: [{ type: 'birds', count: 6 }],
  items: [
    // stalls as mats, flags and banners (the 'roof' piece drew one huge canopy across the frame)
    { type: 'flag', x: 0.14, h: 200, color: '#d8742f' },
    { type: 'mat', x: 0.28 }, { type: 'flowers', x: 0.33 },
    { type: 'banner', x: 0.52 },
    { type: 'mat', x: 0.66 }, { type: 'lamp', x: 0.72, h: 100 },
    { type: 'fire', x: 0.95, s: 0.9 }, { type: 'flag', x: 0.88, h: 300, color: '#f2c14e' },
  ],
});

// Chapter 2A, room 2 (R2A2): a market street that humps over a culvert, a balcony above the middle, an awning and a
// water trough at the right. The balcony is drawn by the room as a second level.
definePlace('ayodhya-street', {
  kind: 'outdoor', palette: 'ayodhya', length: 1,
  sky: { clouds: 0.2 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 150, parallax: 0.05 },
    { type: 'palaces', color: '#efd2a6', height: 260, parallax: 0.14 },
  ],
  terrain: { points: [[0, 10], [0.36, 10], [0.48, 44], [0.6, 10], [1, 10]], surfaces: [[0, 1, 'dirt']] },
  life: [{ type: 'birds', count: 3 }],
  items: [
    { type: 'wall', x0: 0.28, x1: 0.62, top: 300, ceiling: false },
    { type: 'flag', x: 0.06, h: 220, color: '#d8742f' },
    { type: 'wall', x0: 0.7, x1: 1, top: 230, ceiling: false },
  ],
});

// Chapter 2A, room 3 (R2A3): the guests' road to the sacrifice ground; the smoke of the fire at the far right.
definePlace('ayodhya-guestroad', {
  kind: 'outdoor', palette: 'ayodhya', length: 1,
  sky: { clouds: 0.3 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 150, parallax: 0.05 },
    { type: 'temples', color: '#f0d8b4', height: 240, parallax: 0.14 },
  ],
  terrain: { points: [[0, 20], [0.5, 26], [1, 20]], surfaces: [[0, 1, 'sand']] },
  life: [{ type: 'birds', count: 4 }],
  items: [
    { type: 'tree', x: 0.04, h: 330 }, { type: 'flowers', x: 0.2 }, { type: 'lamp', x: 0.4, h: 90 },
    { type: 'flag', x: 0.62, h: 260, color: '#f2c14e' }, { type: 'fire', x: 0.95, s: 0.8 },
  ],
});

// Chapter 2A, room 4 (R2A4): a lane falling toward the gate at the right. The cart has the slope; the torch has the
// height (a balcony over the middle, drawn by the room).
definePlace('ayodhya-gate', {
  kind: 'outdoor', palette: 'ayodhya', length: 1,
  sky: { clouds: 0.3 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 150, parallax: 0.05 },
    { type: 'palaces', color: '#e2c09a', height: 220, parallax: 0.2 },
  ],
  terrain: { points: [[0, 110], [0.12, 108], [0.7, 20], [1, 14]], surfaces: [[0, 1, 'dirt']] },
  items: [
    { type: 'wall', x0: 0, x1: 0.1, top: 220, ceiling: false },
    { type: 'wall', x0: 0.34, x1: 0.56, top: 300, ceiling: false },
    { type: 'arch', x: 0.93, w: 170, h: 260 }, { type: 'pillar', x: 0.86 }, { type: 'pillar', x: 0.995 },
  ],
});

// Chapter 2A, 2.5 and the set piece 2.8: the long street to the sacrifice ground, two screens long, the fire at the
// right end.
definePlace('ayodhya-longstreet', {
  kind: 'outdoor', palette: 'ayodhya', length: 2,
  sky: { clouds: 0.3 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 160, parallax: 0.05 },
    { type: 'palaces', color: '#efd2a6', height: 300, parallax: 0.14 },
    { type: 'temples', color: '#e2be92', height: 210, parallax: 0.26 },
  ],
  terrain: { points: [[0, 60], [0.3, 30], [0.6, 40], [1, 10]], surfaces: [[0, 1, 'sand']] },
  life: [{ type: 'birds', count: 5 }],
  items: [
    { type: 'mat', x: 0.08 }, { type: 'flag', x: 0.12, h: 220, color: '#d8742f' },
    { type: 'lamp', x: 0.3, h: 100 }, { type: 'banner', x: 0.48 },
    { type: 'lamp', x: 0.7, h: 100 }, { type: 'flag', x: 0.8, h: 300, color: '#f2c14e' },
    { type: 'fire', x: 0.94, s: 1.1 },
  ],
});

// Chapter 2A, 2.10 and the restored episode (2R2 to 2R4): the sacrifice ground, the fire at centre, priests round it.
definePlace('ayodhya-yagna', {
  kind: 'outdoor', palette: 'ayodhya', length: 1,
  sky: { clouds: 0.25 },
  background: [
    { type: 'hills', color: '#e2c8b8', height: 140, parallax: 0.05 },
    { type: 'palaces', color: '#efd2a6', height: 280, parallax: 0.14 },
  ],
  terrain: { points: [[0, 10], [1, 10]], surfaces: [[0, 1, 'sand']] },
  items: [
    { type: 'flag', x: 0.08, h: 280, color: '#d8742f' }, { type: 'mat', x: 0.3 }, { type: 'fire', x: 0.5, s: 1.3 },
    { type: 'mat', x: 0.7 }, { type: 'flag', x: 0.92, h: 280, color: '#f2c14e' }, { type: 'lamp', x: 0.2, h: 100 }, { type: 'lamp', x: 0.8, h: 100 },
  ],
});

// Chapter 2A, 2R5, 2R6, 2.11: the royal nursery. Four cradles in a row (drawn by the shot), a lamp at each end, the
// window on the right third.
definePlace('ayodhya-nursery', {
  kind: 'indoor', palette: 'ayodhya', length: 1,
  items: [
    { type: 'wall', top: 70 },
    { type: 'window', x: 0.76 },
    { type: 'floor' },
    { type: 'lamp', x: 0.1 }, { type: 'lamp', x: 0.62 },
    { type: 'curtain', side: 'left' },
    { type: 'pillar', x: 0.99, front: true },
  ],
});

/* ───────────── Chapter 2B: the boyhood (GR2B: forest path and river banks; WE2B: mist, wet leaves) ───────────── */
// B1 to B3: Dasharatha's court, years later. The doors on the right, the throne at the centre-left.
definePlace('kosala-court', {
  kind: 'indoor', palette: 'palace', length: 1,
  items: [
    { type: 'wall', top: 60 }, { type: 'floor' }, { type: 'rug', x: 0.42 },
    { type: 'throne', x: 0.3 }, { type: 'pillar', x: 0.12 }, { type: 'pillar', x: 0.56 },
    { type: 'lamp', x: 0.2 }, { type: 'lamp', x: 0.66 }, { type: 'arch', x: 0.86, w: 200, h: 300 },
    { type: 'curtain', side: 'left' },
  ],
});
// B4 (hub H2B) and B5: the road along the Sarayu, villages on the bank, the crossing at the right end.
definePlace('sarayu-road', {
  kind: 'outdoor', palette: 'ashram', length: 2.4,
  sky: { clouds: 0.5 },
  background: [
    { type: 'hills', color: '#a8b8a8', height: 180, parallax: 0.06 },
    { type: 'hills', color: '#8fa290', height: 120, parallax: 0.2, trees: true },
  ],
  water: { x0: 0.82, x1: 1, level: 10, color: '#6a9aa8' },
  terrain: { points: [[0, 20], [0.3, 30], [0.55, 10], [0.8, 16], [0.84, -10], [1, -10]], surfaces: [[0, 0.82, 'grass'], [0.8, 0.85, 'sand']] },
  life: [{ type: 'birds', count: 6 }],
  items: [
    { type: 'tree', x: 0.04, h: 380 }, { type: 'hut', x: 0.16, w: 160 }, { type: 'bush', x: 0.26 },
    { type: 'palm', x: 0.36, h: 320, lean: 0.05 }, { type: 'hut', x: 0.5, w: 150 }, { type: 'tree', x: 0.64, h: 400 },
    { type: 'reeds', x: 0.78 }, { type: 'boat', x: 0.9 }, { type: 'reeds', x: 0.97 },
  ],
});
// B6 to B9 and the rooms R2B1, R2B2 and the set piece: the forest path at night, mist between the trunks.
definePlace('horror-forest', {
  kind: 'outdoor', palette: 'forest', length: 1,
  sky: { clouds: 0.6 },
  background: [
    { type: 'hills', color: '#4a5a52', height: 240, parallax: 0.06, trees: true },
    { type: 'hills', color: '#3a4a42', height: 160, parallax: 0.2, trees: true },
  ],
  terrain: { points: [[0, 30], [0.4, 26], [0.7, 40], [1, 34]], surfaces: [[0, 1, 'grass']] },
  items: [
    { type: 'pine', x: 0.06, h: 420 }, { type: 'tree', x: 0.22, h: 440 }, { type: 'bush', x: 0.34 },
    { type: 'rock', x: 0.5 }, { type: 'tree', x: 0.62, h: 460 }, { type: 'bush', x: 0.78 }, { type: 'pine', x: 0.94, h: 400 },
  ],
});
// R2B3: the ferry crossing at night; the river on the right, the ferry on its rope.
definePlace('sarayu-ferry', {
  kind: 'outdoor', palette: 'forest', length: 1,
  sky: { clouds: 0.5 },
  background: [{ type: 'hills', color: '#4a5a52', height: 200, parallax: 0.06, trees: true }],
  water: { x0: 0.56, x1: 1, level: 20, color: '#4a6a78' },
  terrain: { points: [[0, 30], [0.5, 26], [0.56, 0], [1, 0]], surfaces: [[0, 0.56, 'grass'], [0.52, 0.58, 'sand']] },
  items: [{ type: 'tree', x: 0.06, h: 440 }, { type: 'bush', x: 0.26 }, { type: 'reeds', x: 0.52 }, { type: 'boat', x: 0.78 }, { type: 'reeds', x: 0.98 }],
});
// R2B4: a ledge above a ravine; the boys' camp past the right edge.
definePlace('forest-ravine', {
  kind: 'outdoor', palette: 'forest', length: 1,
  sky: { clouds: 0.5 },
  background: [{ type: 'hills', color: '#4a5a52', height: 220, parallax: 0.06, trees: true }],
  terrain: { points: [[0, 40], [0.3, 40], [0.33, -230], [0.5, -250], [0.53, 40], [1, 30]], surfaces: [[0, 1, 'dirt']] },
  items: [{ type: 'tree', x: 0.04, h: 420 }, { type: 'crag', x: 0.42 }, { type: 'pine', x: 0.66, h: 380 }, { type: 'bush', x: 0.86 }],
});
// BR1 to BR5: Tataka's forest. Grey (the shot drains it), then colour again by morning.
definePlace('tataka-forest', {
  kind: 'outdoor', palette: 'forest', length: 1,
  sky: { clouds: 0.3 },
  background: [{ type: 'hills', color: '#8a9a8a', height: 200, parallax: 0.06, trees: true }],
  terrain: { points: [[0, 20], [1, 20]], surfaces: [[0, 1, 'dirt']] },
  items: [{ type: 'tree', x: 0.08, h: 420 }, { type: 'tree', x: 0.3, h: 380 }, { type: 'boulder', x: 0.56 }, { type: 'tree', x: 0.74, h: 440 }, { type: 'tree', x: 0.94, h: 400 }],
});
// BR6: Ahalya's abandoned hermitage.
definePlace('ahalya-hermitage', {
  kind: 'outdoor', palette: 'ashram', length: 1,
  sky: { clouds: 0.3 },
  background: [{ type: 'hills', color: '#9fb0a0', height: 170, parallax: 0.08 }],
  terrain: { points: [[0, 10], [1, 10]], surfaces: [[0, 1, 'grass']] },
  items: [{ type: 'tree', x: 0.06, h: 380 }, { type: 'hut', x: 0.72, w: 180 }, { type: 'flowers', x: 0.4 }, { type: 'bush', x: 0.9 }],
});
// BR7: the road north, toward Mithila.
definePlace('north-road', {
  kind: 'outdoor', palette: 'ashram', length: 2,
  sky: { clouds: 0.35 },
  background: [{ type: 'hills', color: '#b8c0a8', height: 170, parallax: 0.06 }, { type: 'hills', color: '#a0b090', height: 110, parallax: 0.2, trees: true }],
  terrain: { points: [[0, 20], [0.5, 30], [1, 10]], surfaces: [[0, 1, 'dirt']] },
  life: [{ type: 'birds', count: 5 }],
  items: [{ type: 'tree', x: 0.1, h: 360 }, { type: 'bush', x: 0.4 }, { type: 'palm', x: 0.62, h: 300 }, { type: 'tree', x: 0.9, h: 380 }],
});

/* ───────────── Chapter 3: the bow at Mithila (WE3: clear cold sky, a breeze at every tent flap; GR3: flat) ───────────── */
// M1, M2 (hub H3): the festival street, kings training, stalls, the palace garden gate at the right end.
definePlace('mithila-street', {
  kind: 'outdoor', palette: 'palace', length: 2.4,
  sky: { clouds: 0.15 },
  background: [
    { type: 'hills', color: '#d8d0c0', height: 150, parallax: 0.05 },
    { type: 'palaces', color: '#efe0c0', height: 280, parallax: 0.14 },
    { type: 'temples', color: '#e6d0a8', height: 200, parallax: 0.26 },
  ],
  terrain: { points: [[0, 10], [1, 10]], surfaces: [[0, 1, 'sand']] },
  life: [{ type: 'birds', count: 4 }],
  items: [
    { type: 'flag', x: 0.05, h: 260, color: '#e04a3a' }, { type: 'banner', x: 0.16 }, { type: 'mat', x: 0.26 },
    { type: 'flag', x: 0.38, h: 300, color: '#f2c14e' }, { type: 'banner', x: 0.5 }, { type: 'mat', x: 0.62 },
    { type: 'flag', x: 0.74, h: 280, color: '#3f6f8a' }, { type: 'bush', x: 0.86 }, { type: 'arch', x: 0.95, w: 170, h: 250 },
  ],
});
// M3: the palace garden, a hedge across the middle.
definePlace('mithila-garden', {
  kind: 'outdoor', palette: 'ashram', length: 1,
  sky: { clouds: 0.2 },
  background: [{ type: 'palaces', color: '#efe0c0', height: 240, parallax: 0.1 }],
  terrain: { points: [[0, 10], [1, 10]], surfaces: [[0, 1, 'grass']] },
  life: [{ type: 'butterflies', count: 5, x0: 0.1, x1: 0.9 }],
  items: [{ type: 'flowers', x: 0.12 }, { type: 'tree', x: 0.24, h: 340 }, { type: 'bush', x: 0.46 }, { type: 'bush', x: 0.52 }, { type: 'flowers', x: 0.7 }, { type: 'tree', x: 0.9, h: 360 }],
});
// M4 to M8 and the rooms: the contest hall turned studio, a stage across the middle, flat by choice.
definePlace('mithila-studio', {
  kind: 'indoor', palette: 'palace', length: 1,
  items: [
    { type: 'wall', top: 60 }, { type: 'floor' }, { type: 'rug', x: 0.5 },
    { type: 'pillar', x: 0.04 }, { type: 'pillar', x: 0.96 }, { type: 'curtain', side: 'left' }, { type: 'curtain', side: 'right' },
    { type: 'lamp', x: 0.2 }, { type: 'lamp', x: 0.8 },
  ],
});
// MR1 to MR6: Janaka's court, the bow on its eight-wheeled cart at the centre.
definePlace('mithila-court', {
  kind: 'indoor', palette: 'palace', length: 1,
  items: [
    { type: 'wall', top: 60 }, { type: 'floor' }, { type: 'rug', x: 0.5 }, { type: 'throne', x: 0.12 },
    { type: 'pillar', x: 0.28 }, { type: 'pillar', x: 0.72 }, { type: 'lamp', x: 0.4 }, { type: 'lamp', x: 0.6 }, { type: 'banner', x: 0.86 },
  ],
});
// MR7: the road home to Ayodhya.
definePlace('mithila-road', {
  kind: 'outdoor', palette: 'ashram', length: 1.6,
  sky: { clouds: 0.3 },
  background: [{ type: 'hills', color: '#c0c8b0', height: 170, parallax: 0.06 }, { type: 'hills', color: '#a8b898', height: 110, parallax: 0.2, trees: true }],
  terrain: { points: [[0, 20], [1, 14]], surfaces: [[0, 1, 'dirt']] },
  items: [{ type: 'tree', x: 0.08, h: 360 }, { type: 'bush', x: 0.4 }, { type: 'tree', x: 0.82, h: 380 }],
});

/* ───────────── Chapter 4: the exile (WE4: hot still night, purple dry thunder; GR4: palace floors and a courtyard) ───────────── */
// E4 to E7 and the rooms: the palace corridors at night, lamps in niches.
definePlace('palace-corridor', {
  kind: 'indoor', palette: 'palace', length: 1,
  items: [
    { type: 'wall', top: 60 }, { type: 'floor' }, { type: 'rug', x: 0.5 }, { type: 'window', x: 0.3 },
    { type: 'pillar', x: 0.08 }, { type: 'pillar', x: 0.62 }, { type: 'lamp', x: 0.18 }, { type: 'lamp', x: 0.46 }, { type: 'lamp', x: 0.8 },
  ],
});
// E7, ER2, ER3, ER4, ER7: the inner chambers.
definePlace('palace-chamber', {
  kind: 'indoor', palette: 'palace', length: 1,
  items: [{ type: 'wall', top: 70 }, { type: 'floor' }, { type: 'rug', x: 0.45 }, { type: 'window', x: 0.76 }, { type: 'curtain', side: 'left' }, { type: 'lamp', x: 0.62 }, { type: 'pillar', x: 0.96, front: true }],
});

/* ───────────── Chapter 5: Panchavati (WE5: morning mist off the river, dew, a welcome noon sun; GR5: the hut on a rise above the river) ───────────── */
// P1, P2, the rooms, PR1 to PR4, PR6, PR7: the hut on its rise, the Godavari below.
definePlace('panchavati', {
  kind: 'outdoor', palette: 'forest', length: 1,
  sky: { clouds: 0.25 },
  background: [{ type: 'hills', color: '#9fb0a8', height: 190, parallax: 0.08, trees: true }, { type: 'hills', color: '#8aa094', height: 110, parallax: 0.2 }],
  water: { x0: 0.72, x1: 1, level: -20, color: '#6a9aa8' },
  terrain: { points: [[0, 10], [0.3, 34], [0.55, 30], [0.7, 4], [0.74, -30], [1, -30]], surfaces: [[0, 0.72, 'grass'], [0.7, 0.76, 'sand']] },
  life: [{ type: 'birds', count: 5 }],
  items: [{ type: 'tree', x: 0.05, h: 420 }, { type: 'hut', x: 0.4, w: 180 }, { type: 'tree', x: 0.62, h: 380 }, { type: 'reeds', x: 0.76 }],
});
// P3 to P7 and the set piece: a clearing where the minions have lit a cooking fire.
definePlace('panchavati-clearing', {
  kind: 'outdoor', palette: 'forest', length: 1,
  sky: { clouds: 0.2 },
  background: [{ type: 'hills', color: '#8a9a8a', height: 200, parallax: 0.06, trees: true }],
  terrain: { points: [[0, 16], [1, 16]], surfaces: [[0, 1, 'dirt']] },
  items: [{ type: 'tree', x: 0.04, h: 420 }, { type: 'tree', x: 0.9, h: 440 }, { type: 'bush', x: 0.66 }, { type: 'fire', x: 0.3 }],
});
// PR5: Maricha's hermitage by the sea.
definePlace('maricha-hermitage', {
  kind: 'outdoor', palette: 'coast', length: 1,
  sky: { clouds: 0.35 },
  water: { x0: 0.7, x1: 1, level: -10, color: '#4a7a9a' },
  terrain: { points: [[0, 10], [0.66, 8], [0.72, -16], [1, -16]], surfaces: [[0, 0.7, 'sand']] },
  items: [{ type: 'palm', x: 0.1 }, { type: 'hut', x: 0.36, w: 160 }, { type: 'palm', x: 0.62 }],
});

/* ───────────── Chapter 6: the abduction (WE6: no weather; GR6: the clearing, kept plain) ───────────── */
// XR5: Shabari's tiny hermitage, the path swept clean.
definePlace('shabari-hermitage', {
  kind: 'outdoor', palette: 'ashram', length: 1,
  sky: { clouds: 0.2 },
  background: [{ type: 'hills', color: '#a0a890', height: 160, parallax: 0.08, trees: true }],
  terrain: { points: [[0, 12], [1, 12]], surfaces: [[0, 1, 'dirt']] },
  items: [{ type: 'tree', x: 0.08, h: 380 }, { type: 'hut', x: 0.7, w: 140 }, { type: 'bush', x: 0.9 }, { type: 'flowers', x: 0.5 }],
});

/* ───────────── Chapter 7: Kishkindha (WE7: heavy rain, Rama waits out the season; GR7: Kishkindha is rock) ───────────── */
// K1, K2 and the hub: boulders above the Tungabhadra.
definePlace('kishkindha', {
  kind: 'outdoor', palette: 'mountain', length: 1,
  sky: { clouds: 0.5 },
  background: [{ type: 'hills', color: '#a89a80', height: 230, parallax: 0.08 }, { type: 'hills', color: '#8a7a64', height: 140, parallax: 0.2 }],
  terrain: { points: [[0, 30], [0.3, 50], [0.5, 40], [0.7, 64], [1, 50]], surfaces: [[0, 1, 'rock']] },
  life: [{ type: 'birds', count: 4 }],
  items: [{ type: 'boulder', x: 0.12 }, { type: 'palm', x: 0.3 }, { type: 'crag', x: 0.58 }, { type: 'boulder', x: 0.76 }, { type: 'cave', x: 0.92 }],
});
// R71: a river channel to jump. Room terrain only: the rooms add their own things.
definePlace('kishkindha-river', {
  kind: 'outdoor', palette: 'mountain', length: 1,
  sky: { clouds: 0.4 },
  background: [{ type: 'hills', color: '#a89a80', height: 220, parallax: 0.08 }],
  water: { x0: 0.42, x1: 0.62, level: -70, color: '#5a8aa8' },
  terrain: { points: [[0, 40], [0.4, 40], [0.43, -90], [0.61, -90], [0.64, 40], [1, 40]], surfaces: [[0, 0.42, 'rock'], [0.63, 1, 'rock']] },
  items: [{ type: 'palm', x: 0.3 }, { type: 'palm', x: 0.86 }],
});
// R72: a slope down to the recruitment queue.
definePlace('kishkindha-slope', {
  kind: 'outdoor', palette: 'mountain', length: 1,
  sky: { clouds: 0.4 },
  background: [{ type: 'hills', color: '#a89a80', height: 220, parallax: 0.08 }],
  terrain: { points: [[0, 40], [0.3, 140], [0.5, 90], [0.75, 30], [1, 30]], surfaces: [[0, 1, 'rock']] },
  items: [{ type: 'bush', x: 0.9 }],
});
// R74: the foot of a cliff, and the lookout ledge on top of it.
definePlace('kishkindha-cliff', {
  kind: 'outdoor', palette: 'mountain', length: 1,
  sky: { clouds: 0.5 },
  background: [{ type: 'hills', color: '#a89a80', height: 220, parallax: 0.08 }],
  terrain: { points: [[0, 30], [0.62, 30], [0.64, 300], [1, 300]], surfaces: [[0, 1, 'rock']] },
  items: [{ type: 'palm', x: 0.2 }],
});
// K5, K6 to K9 and the set piece: the arena below the brothers' cave.
definePlace('kishkindha-arena', {
  kind: 'outdoor', palette: 'mountain', length: 1,
  sky: { clouds: 0.3 },
  background: [{ type: 'hills', color: '#a89a80', height: 240, parallax: 0.06 }, { type: 'hills', color: '#8a7a64', height: 150, parallax: 0.16 }],
  terrain: { points: [[0, 24], [1, 24]], surfaces: [[0, 1, 'dirt']] },
  items: [{ type: 'crag', x: 0.06 }, { type: 'cave', x: 0.9 }],
});
// KR4: Sugriva's palace in the rains, a party.
definePlace('sugriva-palace', {
  kind: 'indoor', palette: 'palace', length: 1,
  items: [{ type: 'wall', top: 60 }, { type: 'floor' }, { type: 'rug', x: 0.5 }, { type: 'banner', x: 0.3 }, { type: 'lamp', x: 0.2 }, { type: 'lamp', x: 0.7 }, { type: 'door', x: 0.9 }],
});

/* ───────────── Chapter 8: Lanka (WE8: clear sky, full moon over gold roofs, a sea wind; GR8: the roofs are the ground) ───────────── */
// H1: Mount Mahendra at dawn, the army small below.
definePlace('mahendra', {
  kind: 'outdoor', palette: 'mountain', length: 1,
  sky: { clouds: 0.2 },
  background: [{ type: 'hills', color: '#b0a890', height: 260, parallax: 0.06 }],
  terrain: { points: [[0, 30], [0.35, 40], [0.55, 260], [0.75, 300], [1, 160]], surfaces: [[0, 1, 'rock']] },
  items: [{ type: 'pine', x: 0.08, h: 360 }, { type: 'crag', x: 0.3 }],
});
// H2 to H6 and the rooms: the golden rooftops of Lanka at night. The roofs are the ground.
definePlace('lanka-roofs', {
  kind: 'outdoor', palette: 'lanka', length: 1,
  sky: { clouds: 0.1, stars: 1 },
  background: [{ type: 'hills', color: '#3a2a48', height: 200, parallax: 0.06 }],
  terrain: { points: [[0, 120], [0.3, 130], [0.6, 120], [1, 128]], surfaces: [[0, 1, 'gold']] },
  items: [{ type: 'flag', x: 0.2 }, { type: 'lamp', x: 0.5 }, { type: 'flag', x: 0.84 }],
});
// H5: the streets of Lanka by night, the palace kitchens.
definePlace('lanka-street', {
  kind: 'outdoor', palette: 'lanka', length: 1.4,
  sky: { clouds: 0.1, stars: 1 },
  background: [{ type: 'hills', color: '#3a2a48', height: 220, parallax: 0.06 }],
  terrain: { points: [[0, 20], [1, 20]], surfaces: [[0, 1, 'stone']] },
  items: [{ type: 'lamp', x: 0.1 }, { type: 'wall', x: 0.3 }, { type: 'lamp', x: 0.5 }, { type: 'arch', x: 0.7 }, { type: 'lamp', x: 0.9 }],
});
// HR2: mid-ocean.
definePlace('mid-ocean', {
  kind: 'outdoor', palette: 'coast', length: 1,
  sky: { clouds: 0.3 },
  water: { x0: 0, x1: 1, level: 0, color: '#3a6a8a' },
  terrain: { points: [[0, -60], [1, -60]], surfaces: [[0, 1, 'sand']] },
  items: [],
});
// HR4, HR5: the ashoka grove inside the palace walls.
definePlace('ashoka-grove', {
  kind: 'outdoor', palette: 'lanka', length: 1,
  sky: { clouds: 0.1, stars: 1 },
  terrain: { points: [[0, 16], [1, 16]], surfaces: [[0, 1, 'grass']] },
  items: [{ type: 'tree', x: 0.3, h: 420 }, { type: 'wall', x: 0.04 }, { type: 'tree', x: 0.78, h: 380 }, { type: 'flowers', x: 0.5 }],
});
// Chapter 9, S1 and the rooms: the southern shore. The sand runs into the sea; Lanka is a smudge on the far side.
definePlace('southern-shore', {
  kind: 'outdoor', palette: 'coast', length: 1,
  sky: { clouds: 0.4 },
  background: [{ type: 'hills', color: '#8a9aa8', height: 70, parallax: 0.04 }],
  water: { x0: 0.6, x1: 1, level: 0, color: '#3a6a8a' },
  terrain: { points: [[0, 24], [0.5, 16], [0.6, -20], [1, -40]], surfaces: [[0, 0.62, 'sand']] },
  items: [{ type: 'palm', x: 0.06 }, { type: 'reeds', x: 0.56 }],
});
// S2 (hub H9): the army camp on the beach, Nala at his drawings, the cooking fires.
definePlace('shore-camp', {
  kind: 'outdoor', palette: 'coast', length: 1.4,
  sky: { clouds: 0.4 },
  background: [{ type: 'hills', color: '#8a9aa8', height: 70, parallax: 0.04 }],
  water: { x0: 0.82, x1: 1, level: 0, color: '#3a6a8a' },
  terrain: { points: [[0, 20], [0.78, 16], [0.84, -20], [1, -30]], surfaces: [[0, 0.84, 'sand']] },
  items: [{ type: 'palm', x: 0.04 }, { type: 'hut', x: 0.2 }, { type: 'fire', x: 0.36 }, { type: 'boat', x: 0.9 }, { type: 'palm', x: 0.7 }],
});
// ZR2, ZR3: the battlefield before Lanka, seen from very far away.
definePlace('battlefield', {
  kind: 'outdoor', palette: 'lanka', length: 1,
  sky: { clouds: 0.6 },
  background: [{ type: 'temples', color: '#5a3a3a', height: 220, parallax: 0.06 }, { type: 'hills', color: '#6a4a3a', height: 120, parallax: 0.14 }],
  terrain: { points: [[0, 10], [1, 10]], surfaces: [[0, 1, 'dirt']] },
  items: [{ type: 'flag', x: 0.12 }, { type: 'flag', x: 0.9 }],
});
