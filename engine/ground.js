// Ground (V9): the place's ground curve from Bhava plus our surfaces layer (ledges, steps, roofs as flat pieces),
// a room ceiling and the room edges. Falling drops a thing to the next surface below it; floating stops under the
// surface above or at the ceiling; nothing leaves the room. Figures carry a height offset (engine/height.js).
import { G, gsap, A_ } from './game.js';

export class Ground {
  /** spec: { surfaces: [{ x0, x1, y }] in stage units (y = top of the surface), ceiling (stage y), edges: [x0, x1] } */
  constructor(spec = {}) {
    this.surfaces = spec.surfaces || [];
    this.ceiling = spec.ceiling ?? 30;
    this.edges = spec.edges || [20, G.W - 20];
  }
  ground(x) { return G.world.groundAt(x); }
  /** The first floor at or below y under x: a surface, or the ground. */
  floorBelow(x, y) {
    let best = this.ground(x);
    for (const s of this.surfaces) if (x >= s.x0 && x <= s.x1 && s.y >= y - 1 && s.y < best) best = s.y;
    return best;
  }
  /** The first underside above y over x: a surface's underside, or the room ceiling. */
  roofAbove(x, y) {
    let best = this.ceiling;
    for (const s of this.surfaces) if (x >= s.x0 && x <= s.x1 && s.y < y - 1 && s.y > best) best = s.y + 12;
    return best;
  }
  clampX(x) { return Math.max(this.edges[0], Math.min(this.edges[1], x)); }
  /**
   * Make a thing fall: o = { get: () => y, set: (y) => {}, x, bottom (offset from its y to its lowest point) }
   * Accelerates like a dropped thing and lands with a small settle. Resolves with the landing y.
   */
  fall(o) {
    const y0 = o.get(), floor = this.floorBelow(o.x, y0 + (o.bottom || 0)) - (o.bottom || 0);
    const d = Math.max(0, floor - y0), dur = Math.max(0.15, Math.sqrt(d / 1400));
    const v = { y: y0 };
    return A_(new Promise((r) => gsap.to(v, { y: floor, duration: dur, ease: 'power2.in', onUpdate: () => o.set(v.y), onComplete: () => r(floor) })));
  }
  float(o) {
    const y0 = o.get(), roof = this.roofAbove(o.x, y0 - (o.top || 0)) + (o.top || 0);
    const v = { y: y0 };
    return A_(new Promise((r) => gsap.to(v, { y: roof, duration: Math.max(0.6, (y0 - roof) / 160), ease: 'sine.out', onUpdate: () => o.set(v.y), onComplete: () => r(roof) })));
  }
}
