// Explore mode (Stage 4: E1 to E4). Narada walks a city freely, in any age he can reach.
//   E1 atlas and streaming: the city is a row of places (content/atlas.js); walking off an edge cuts (a whip) to the
//      neighbour; up to two places ahead in the walking direction are painted ahead while he walks
//   E2 free walking: tap to walk there; hold to run toward the held side, until you let go; the camera follows
//   E3 people: residents glow while they have something to say; tap one and they talk, as in a hub. Who has talked
//      is saved, per city, place and age (quests, errands and choices come later)
//   E4 time travel: the Ages button opens Mahati's dial; pick an age and the street changes in place
// explore({ city, age, at, x, onLeave }) resolves when the player leaves (the Leave button).
// ?test=1 plays itself: talks to everyone in the first place, walks right into the next, travels to the next age.
import { G, gsap, wait, A_, svgEl, div, onClear, each } from './game.js';
import { cast, carryVeena, setPlace, prebake, clearScene } from './scene.js';
import { on as onInput, input } from './input.js';
import { line, lineInfo } from './lines.js';
import { TEST, clocks } from './clocks.js';
import { nudge } from './camera.js';
import { P, loadProfile, saveProfile } from './profile.js';
import { pickAge, AGES, AGE_NAMES } from './yuga.js';
import { placeholderTag } from './boot.js';
import { UNLOCKS, owned } from './unlocks.js';

const RUN = 340, WALK = 170;

export async function explore({ city, cityId, age = 'treta', at, x = 0.06, open, testPlan = null }) {
  await loadProfile();
  const E = (P.explore ||= { talked: {} });
  const ages = open || Object.keys(city.ages).filter((a) => !UNLOCKS['age:' + a] || owned('age:' + a)); // ages are on the unlock list too (K1)
  let i = Math.max(0, city.places.findIndex((p) => p.key === (at || city.start)));
  let dirIn = 1, leaving = null; // leaving: the cut into the next view ('whip' between places, 'flash' between ages)
  const bar = div('explore-bar ui', G.screen.hud, '<button data-a="ages">Ages</button><button data-a="leave">Leave</button>');
  const where = div('explore-where', G.screen.hud);
  let wantAge = null, wantLeave = false;
  bar.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'ages') wantAge = true; else wantLeave = true; };

  try {
  for (;;) {
    const here = city.places[i], A = city.ages[age];
    await setPlace(here.place, { time: A.time, weather: A.weather, cut: leaving });
    leaving = null;
    E.city = cityId; E.age = age; E.at = here.key; saveProfile();
    // paint ahead: up to two places in the direction he came in walking
    for (const k of [1, 2]) { const nb = city.places[i + dirIn * k]; if (nb) prebake(nb.place); }
    const out = await walkPlace(here, A, x);
    if (out === 'leave') return;
    if (out === 'age') {
      const to = await pickAge(age, ages, { test: testPlan && testPlan.age });
      if (to) { age = to; leaving = 'flash'; } // the street changes in place, under a flash
      const nx = G.world.figs.narada; x = nx ? nx.x / G.world.WW : 0.5;
      continue;
    }
    dirIn = out; i += out; x = out > 0 ? 0.02 : 0.97; leaving = 'whip';
  }
  } finally { bar.remove(); where.remove(); }

  /** One place: walk, talk, until he walks off an edge (returns -1 or 1), or a button is pressed. */
  async function walkPlace(here, A, x0) {
    const w = G.world, X = (f) => w.X(f);
    const n = cast('narada', X(x0), { face: dirIn }); carryVeena(n);
    w.camera('narada');
    where.textContent = `${city.name} · ${here.name} · ${AGE_NAMES[age]}`;
    gsap.fromTo(where, { opacity: 0 }, { opacity: 1, duration: 0.5, yoyo: true, repeat: 1, repeatDelay: 1.6 });
    if (A.note) { const t = placeholderTag(G.screen.hud, A.note, 0.02, 0.86); onClear(() => t.remove()); }
    const key = (p) => `${cityId}/${here.key}/${age}/${p.key}`;
    const people = ((here.people || {})[age] || []).map((p) => {
      const f = cast(p.who, X(p.x), { face: p.face ?? -1, key: p.key });
      const mark = svgEl('circle', { r: 9, class: 'hub-glow' }, G.over);
      return { ...p, f, mark, done: !!E.talked[key(p)] };
    });
    const marks = each(() => { for (const p of people) { p.mark.setAttribute('cx', p.f.x); p.mark.setAttribute('cy', (p.f.headPos ? p.f.headPos.y : p.f.y - 180) - 46); p.mark.style.opacity = p.done ? 0 : 0.6 + 0.4 * Math.sin(clocks.story * 3.3); } });
    let busy = false, running = 0, result = null;
    const offs = [marks, () => people.forEach((p) => p.mark.remove())];
    const walkTo = (tx, speed = WALK) => A_(n.walkTo(Math.max(-40, Math.min(w.WW + 40, tx)), { speed }));
    async function talk(p) {
      busy = true;
      try {
        await walkTo(p.f.x - 110 * (p.f.x > n.x ? 1 : -1));
        n.face(p.f.x > n.x ? 1 : -1); p.f.face(-n.facing);
        for (let k = 0; k < p.lines.length; k++) {
          const id = p.lines[k];
          if (k === p.lines.length - 1) nudge(0.03, 0.5);
          await line(id, /^Narada/.test((lineInfo(id) || {}).who || '') ? n : p.f);
        }
        nudge(0, 0.4); n.react('hasya', 0.4);
        p.done = true; E.talked[key(p)] = 1; saveProfile();
      } finally { busy = false; }
    }
    offs.push(onInput('tap', (pt) => {
      if (busy) return;
      const tx = w.cam.x + pt.x * G.W;
      const who = people.find((q) => !q.done && Math.abs(q.f.x - tx) < 70);
      if (who) { talk(who).catch((e) => { if (!e.abort) throw e; }); return; }
      walkTo(tx).catch(() => {});
    }));
    offs.push(onInput('hold', (pt) => { if (busy) return; running = pt.x < 0.5 ? -1 : 1; n.face(running); walkTo(running > 0 ? w.WW + 40 : -40, RUN).catch(() => {}); }));
    offs.push(onInput('holdend', () => { if (running) { running = 0; n.walkTo(n.x, { speed: WALK }).catch(() => {}); } }));
    onClear(() => offs.forEach((f) => f()));
    const done = new Promise((res) => {
      const stop = each(() => {
        if (wantLeave) { wantLeave = false; result = 'leave'; }
        else if (wantAge && !busy) { wantAge = false; result = 'age'; }
        else if (!busy && n.x >= w.WW - 8 && city.places[i + 1]) result = 1;
        else if (!busy && n.x <= 8 && city.places[i - 1]) result = -1;
        if (result !== null) { stop(); res(result); }
      });
      onClear(stop);
    });
    if (TEST && testPlan) { // the test walks the plan: talk to everyone here, then take the next step
      for (const p of people) if (!p.done) await talk(p);
      const step = testPlan.steps.shift();
      if (step === 'age') wantAge = true; else if (step === 'leave') wantLeave = true; else if (step) walkTo(step > 0 ? w.WW + 40 : -40, RUN).catch(() => {});
    }
    const r = await done;
    offs.forEach((f) => f()); offs.length = 0;
    void input; void wait; void AGES; void clearScene;
    return r;
  }
}
