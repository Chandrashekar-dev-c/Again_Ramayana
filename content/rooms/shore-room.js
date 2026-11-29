// Shared bits for Chapter 9's rooms: where the water is, and the rising tide that fails a room.
import { G } from '../../engine/game.js';
export const X = (f) => f * G.W;
export const gy = (x) => G.world.groundAt(x);
/** The water's surface at x (the ground, where there is no water). */
export const wy = (x) => (G.world.waterY && G.world.waterY(x) != null ? G.world.waterY(x) : gy(x));
