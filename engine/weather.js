// Weather (M4). The look of each city in each age comes from Bhava's World weather (clear, cloudy, rain, storm, snow,
// fog, heat), which a freeze stops with the world. Each chapter also has one room where weather itself is borrowable:
// those pieces are game objects that carry moments, so they freeze, lift and lend like any prop, and each gives only
// a moment it would really carry (rain: falling; wind: force; the sun: heat; a cloud: floating and cool).
// Borrowable rain is capped at 60 drops, all drawn as one path. Decorative weather scales with quality (M13).
import { G, svgEl, each, onClear, clamp } from './game.js';
import { clocks } from './clocks.js';
import { quality } from './quality.js';

/** Per city, per age. Placeholder table until the atlas (Stage 4) brings the real one. */
export const CITY_WEATHER = {
  ayodhya: { treta: 'clear', dvapara: 'cloudy', kali: 'heat' },
  lanka: { treta: 'storm', dvapara: 'rain', kali: 'fog' },
  kishkindha: { treta: 'rain', dvapara: 'clear', kali: 'heat' },
  panchavati: { treta: 'clear', dvapara: 'fog', kali: 'rain' },
};
export function weatherFor(city, age = 'treta') { return CITY_WEATHER[city]?.[age] || 'clear'; }
export function setCityWeather(city, age, o = {}) {
  let k = weatherFor(city, age);
  if (quality.level === 'low' && (k === 'storm' || k === 'rain')) k = 'cloudy'; // decorative rain is the first thing a slow phone drops
  G.world.setWeather(k, o);
  return k;
}

/**
 * Borrowable rain over [x0, x1] (stage units). Returns its Thing. While it carries falling, the drops fall; lift the
 * falling and they hang where they are; lend it floating and they rise.
 */
export function rain(room, { x0, x1, count = 60, top = 40 } = {}) {
  const n = Math.min(60, count), g = svgEl('g', { class: 'w-rain' }, G.over), p = svgEl('path', {}, g);
  const drops = Array.from({ length: n }, (_, i) => ({ x: x0 + ((i * 7919) % 997) / 997 * (x1 - x0), y: top + ((i * 4801) % 991) / 991 * 400 }));
  for (const q of drops) { q.fTop = room.ground.floorBelow(q.x, top); q.floor = room.ground.floorBelow(q.x, q.y); } // the ground doesn't move: measure each drop's floor once
  const t = room.thing({ id: 'rain', name: 'the rain', x: (x0 + x1) / 2, y: top + 120, w: (x1 - x0) / 2, h: 160, sky: true, moments: [{ tag: 'falling' }],
    on: { floating: () => { t.rising = true; }, falling: () => { t.rising = false; } } });
  const stop = each((dt) => {
    if (clocks.frozen) return;
    const falls = t.moments.some((m) => m.tag === 'falling'), v = t.rising ? -260 : falls ? 620 : 0;
    let d = '';
    for (const q of drops) {
      q.y += v * dt;
      if (q.y > q.floor) { q.y = top; q.floor = q.fTop; } else if (q.y < top - 40) { q.y = q.fTop - 10; q.floor = q.fTop; }
      d += `M${q.x.toFixed(0)},${q.y.toFixed(0)}v${falls || t.rising ? 14 : 5}`;
    }
    p.setAttribute('d', d);
  });
  onClear(() => { stop(); g.remove(); });
  return t;
}
/** Borrowable wind: carries force, drawn as a few streaks blowing one way. */
export function wind(room, { x, y = 160, dir = 1 } = {}) {
  const g = svgEl('g', { class: 'w-wind' }, G.over);
  const lines = [0, 1, 2, 3].map((i) => svgEl('path', { d: `M0,${i * 22} q40,-10 80,0 t80,0` }, g));
  const t = room.thing({ id: 'wind', name: 'the wind', x, y, w: 160, h: 90, sky: true, dir, moments: [{ tag: 'force' }] });
  let k = 0;
  const stop = each((dt) => {
    const on = t.moments.some((m) => m.tag === 'force');
    if (!clocks.frozen) k = (k + dt * (on ? 220 : 0)) % 200;
    g.setAttribute('transform', `translate(${t.cx - 80 + dir * (k - 100)},${t.cy - 30})`);
    g.style.opacity = on ? 0.8 : 0.15;
    lines.forEach((l, i) => l.setAttribute('opacity', clamp(1 - Math.abs(k - 100) / 100 + i * 0.05, 0, 1)));
  });
  onClear(() => { stop(); g.remove(); });
  return t;
}
/** The sun (heat) and a cloud (floating, cool): sky things, reachable from anywhere. */
export function sun(room, { x, y = 90 } = {}) {
  const el = svgEl('g', { class: 'w-sun' }, G.under);
  svgEl('circle', { cx: 0, cy: -40, r: 34 }, el);
  return room.thing({ id: 'sun', name: 'the sun', x, y, w: 80, h: 80, sky: true, el, moments: [{ tag: 'heat' }] });
}
export function cloud(room, { x, y = 120, id = 'cloud' } = {}) {
  const el = svgEl('g', { class: 'w-cloud' }, G.under);
  for (const [cx, cy, r] of [[-40, -30, 26], [0, -44, 34], [40, -30, 26], [0, -22, 30]]) svgEl('circle', { cx, cy, r }, el);
  return room.thing({ id, name: 'the cloud', x, y, w: 130, h: 70, sky: true, el, moments: [{ tag: 'floating' }, { tag: 'cool' }] });
}
