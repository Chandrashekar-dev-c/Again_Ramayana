// The deck of card fragments in a room (U12, M2): bottom left, the fragments fan out, each with its moment icon.
// Drag one onto anything in the room, outside a freeze: it plays at once and the fragment is spent.
import { G, div, gsap, onClear } from './game.js';
import { P, spendFragment } from './profile.js';
import { icon } from './moments.js';

const SVG = (tag) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-16 -16 32 32'); icon(tag, s); return s; };

export function deck(room) {
  const box = div('deck ui', G.screen.hud);
  onClear(() => box.remove());
  const draw = () => {
    box.innerHTML = '';
    P.fragments.forEach((tag, i) => {
      const c = div('frag', box); c.style.setProperty('--i', i); c.title = tag; c.appendChild(SVG(tag));
      c.onpointerdown = (e) => grab(e, i, tag, c);
    });
  };
  function grab(e, i, tag, chip) {
    e.stopPropagation(); e.preventDefault();
    if (room.frozen || room.busy) return;
    const ghost = div('frag ghost', G.screen.game); ghost.appendChild(SVG(tag));
    const g = G.screen.game.getBoundingClientRect();
    const at = (ev) => ({ x: (ev.clientX - g.left) / g.width, y: (ev.clientY - g.top) / g.height });
    const move = (ev) => { const p = at(ev); ghost.style.left = p.x * 100 + '%'; ghost.style.top = p.y * 100 + '%'; };
    move(e); chip.style.opacity = 0.3;
    let over = false;
    const off = () => { if (over) return false; over = true; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); return true; };
    const cancel = () => { if (!off()) return; ghost.remove(); chip.style.opacity = ''; draw(); }; // a call, a swipe home, a lost touch: the card goes back
    onClear(cancel); // the scene ending mid-drag never leaves a ghost card on screen
    const up = (ev) => {
      if (!off()) return;
      const s = room.toStage(at(ev));
      const t = room.thingAt(s.x, s.y);
      if (t && !t.gold) {
        spendFragment(i);
        gsap.to(ghost, { scale: 0, opacity: 0, duration: 0.4, onComplete: () => ghost.remove() }); // it dissolves
        room.lendFragment(t, tag);
      } else { ghost.remove(); }
      draw();
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
  }
  draw();
  return { draw, el: box };
}
