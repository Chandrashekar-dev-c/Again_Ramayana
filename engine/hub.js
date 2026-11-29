// Hubs (H*): walk and talk between rooms. Narada walks the street (tap the ground); people who have something to
// say glow softly; tap one and Narada walks over and they talk, in a medium two-shot. One thing in each hub can be
// noticed: Narada stops, says a line, and its moment drops into the deck as a fragment. After enough talks a torn
// card flickers at the far end, pulling the eye right; walking off the right edge leaves the hub.
//   hub({ people: [{ key, who, x, face, lines: [ids] }], notice: { x, y, w, h, line, moment }, open: lineId (said by
//          the first person as the hub opens: the weather line), need: talks before the card shows (default 3),
//          start: x })
// x values are fractions of the place (long places are wider than one screen). ?test=1 visits everyone in turn.
import { G, gsap, wait, A_, svgEl, div, onClear, each } from './game.js';
import { cast, carryVeena } from './scene.js';
import { on as onInput } from './input.js';
import { line, lineInfo } from './lines.js';
import { cue } from './audio.js';
import { TEST } from './clocks.js';
import { nudge } from './camera.js';
import { addFragment, loadProfile } from './profile.js';
import { icon } from './moments.js';

export async function hub(def) {
  const w = G.world, X = (f) => w.X(f);
  await loadProfile();
  const n = cast('narada', X(def.start ?? 0.03), { face: 1 });
  carryVeena(n);
  w.camera('narada');
  const people = def.people.map((p) => {
    const f = cast(p.who, X(p.x), { face: p.face ?? -1, key: p.key });
    const mark = svgEl('circle', { r: 9, class: 'hub-glow' }, G.over);
    return { ...p, f, mark, done: false };
  });
  const mark = (p) => { p.mark.setAttribute('cx', p.f.x); p.mark.setAttribute('cy', (p.f.headPos ? p.f.headPos.y : p.f.y - 180) - 46); p.mark.style.opacity = p.done ? 0 : 0.6 + 0.4 * Math.sin(performance.now() / 300); };
  const marks = each(() => { for (const p of people) mark(p); });
  const noticed = { done: !def.notice };
  let talks = 0, busy = false, card = null, left = false;
  onClear(() => { marks(); people.forEach((p) => p.mark.remove()); card && card.remove(); });

  const walkTo = (x, speed = 170) => A_(n.walkTo(Math.max(X(0.01), Math.min(w.WW - 20, x)), { speed }));
  async function talk(p) {
    busy = true;
    try {
      await walkTo(p.f.x - 110 * (p.f.x > n.x ? 1 : -1));
      n.face(p.f.x > n.x ? 1 : -1); p.f.face(-n.facing);
      for (let k = 0; k < p.lines.length; k++) {
        const id = p.lines[k], who = /^Narada/.test(lineInfoWho(id)) ? n : p.f;
        if (k === p.lines.length - 1) nudge(0.03, 0.5); // a 3% push on the last line
        await line(id, who);
      }
      nudge(0, 0.4);
      n.react('hasya', 0.4); // Narada nods; walk on
      p.done = true; talks++;
      if (talks >= (def.need ?? 3) && !card) showCard();
    } finally { busy = false; }
  }
  async function notice() {
    busy = true;
    try {
      const t = def.notice;
      await walkTo(X(t.x) - 120);
      n.face(1);
      cue('mahati.pluck');
      await line(t.line, n);
      if (t.moment) {
        addFragment(t.moment); // the moment is remembered in the deck
        const g = icon(t.moment, G.over, X(t.x), t.y ?? n.y - 200, 1.6);
        await A_(new Promise((r) => gsap.to(g, { opacity: 0, y: '+=60', duration: 0.9, onComplete: () => { g.remove(); r(); } })));
      }
      noticed.done = true;
    } finally { busy = false; }
  }
  function showCard() {
    card = div('hub-card ui', G.screen.hud, '<i></i>');
    gsap.fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.18, repeat: 5, yoyo: true }); // flickers, pulling the eye right
    cue('chime');
  }
  const offTap = onInput('tap', (p) => {
    if (busy || left) return;
    const x = w.cam.x + p.x * G.W;
    const who = people.find((q) => !q.done && Math.abs(q.f.x - x) < 70);
    if (who) { talk(who).catch((e) => { if (!e.abort) throw e; }); return; }
    if (def.notice && !noticed.done && Math.abs(X(def.notice.x) - x) < 90) { notice().catch((e) => { if (!e.abort) throw e; }); return; }
    walkTo(x).catch(() => {});
  });
  onClear(offTap);
  if (def.open) { const p = people[0]; await line(def.open, p.f); }
  if (TEST) {
    for (const p of people) await talk(p);
    if (def.notice) await notice();
  }
  // leave by walking off the right edge (the card shows the way once enough people have talked)
  await new Promise((res) => { const stop = each(() => { if (n.x >= w.WW - 60 && card) { left = true; stop(); res(); } }); onClear(stop); if (TEST) walkTo(w.WW).catch(() => {}); });
  w.camera(null);
}
const lineInfoWho = (id) => (lineInfo(id) || {}).who || '';
