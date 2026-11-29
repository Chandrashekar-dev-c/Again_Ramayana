// The cast sheet (P2): every character on its body base, four at a time (the figure budget), cycling through the
// feelings and the turn, so each new character can be approved before it goes into a chapter. The state under each
// name comes from cast/bases.js APPROVAL: approved, waiting (for your look) or stand-in.
// ?chapter=2A shows one chapter's cast; ?test=1 steps through every page.
import '../cast/cast.js';
import './places.js';
import * as Bhava from 'bhava-js';
import { definePlace } from 'bhava-js/world';
import { boot, landscapeReady } from '../engine/boot.js';
import { G, wait, div, onClear } from '../engine/game.js';
import { makeScene, cast, setPlace, clearScene } from '../engine/scene.js';
import { TEST } from '../engine/clocks.js';
import { CHARACTERS_BY_CHAPTER, APPROVAL, ANIMALS_ON_SHEET } from '../cast/bases.js';

definePlace('sheet-paper', {
  kind: 'outdoor', palette: 'ashram', length: 1,
  sky: { clouds: 0.1 },
  background: [{ type: 'hills', color: '#d8cdb8', height: 120, parallax: 0.1 }],
  terrain: { points: [[0, 0], [1, 0]], surfaces: [[0, 1, 'sand']] },
});

const s = await boot({ world: false });
await landscapeReady(s.game);
makeScene(s, { place: 'sheet-paper', time: 11 });
await setPlace('sheet-paper', { time: 11 });

const want = new URLSearchParams(location.search).get('chapter');
const people = Object.entries(CHARACTERS_BY_CHAPTER).filter(([c]) => !want || c === want).flatMap(([c, list]) => list.map((p) => ({ ...p, chapter: c })));
const pages = [];
for (let i = 0; i < people.length; i += 4) pages.push(people.slice(i, i + 4));
pages.push(ANIMALS_ON_SHEET.slice(0, 3).map((id) => ({ id, animal: true })), ANIMALS_ON_SHEET.slice(3).map((id) => ({ id, animal: true })));

const panel = div('lab-panel sheet-panel ui', s.game, '<b>Cast sheet</b> <button data-a="prev">◀</button> <span class="pg"></span> <button data-a="next">▶</button>');
const labels = div('sheet-labels ui', s.game);
const FEEL = ['hasya', 'shanta', 'karuna', 'raudra', 'adbhuta', 'bhayanaka', 'garva', 'vrida'];
let page = 0, figs = [], run = 0;
async function show(k) {
  page = (k + pages.length) % pages.length; const my = ++run;
  G.world.clearCast();
  for (const f of figs) if (f instanceof Bhava.Animal) f.destroy();
  figs = []; labels.innerHTML = '';
  panel.querySelector('.pg').textContent = `${page + 1} / ${pages.length}`;
  const row = pages[page];
  row.forEach((p, i) => {
    const fx = (i + 0.5) / row.length;
    let f;
    if (p.animal) { f = new Bhava.Animal(G.stage, p.id, { x: G.W * fx, y: G.world.groundAt(G.W * fx) }); }
    else f = cast(p.id, fx, { face: 1 });
    figs.push(f);
    const st = p.animal ? 'Bhava rig' : APPROVAL[p.id] || 'waiting';
    div('sheet-label ' + st.replace(/\W/g, ''), labels, `<b>${p.name || p.id}</b><small>${p.animal ? 'animal' : p.base + ' base'} · ${st === 'waiting' ? 'waiting for your look' : st}</small>`).style.left = fx * 100 + '%';
  });
  // cycle feelings and the turn, so the sheet shows every face and angle
  for (let t = 0; my === run; t++) {
    for (const f of figs) if (f.feel) { f.feel(FEEL[t % FEEL.length], 0.9); if (f.turnTo) f.turnTo([0, 0.5][Math.floor(t / 2) % 2]); }
    await wait(TEST ? 0.3 : 1.6, 'wall');
    if (TEST && t >= 2) break;
  }
}
panel.addEventListener('click', (e) => { const a = e.target.dataset.a; if (a === 'next') show(page + 1); if (a === 'prev') show(page - 1); });
onClear(() => panel.remove());
if (TEST) {
  window.__sheet = { pages: pages.length, people: people.length, done: false };
  for (let k = 0; k < pages.length; k++) await show(k);
  window.__sheet.done = true;
} else show(0);
