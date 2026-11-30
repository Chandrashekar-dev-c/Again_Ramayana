// Dev mode: a switch in Settings for testing the game without the address bar. When it is on, every chapter is open
// in the Chapters list, nothing is locked, S skips the current shot, and the pause menu gets buttons to jump to any
// chapter or shot. Off by default; ?debug=1 turns it on for one visit as before.
import { DEBUG } from './debug.js';

export const dev = { on: false };
/** Is dev mode on (the Settings switch, or ?debug=1)? */
export const isDev = () => DEBUG || dev.on;
