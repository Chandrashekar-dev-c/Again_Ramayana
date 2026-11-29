# F2: Bhava spike notes

Five questions the architecture plan rests on. Each is a case on the spike page (`dist/spike.html?case=...`) and
a test in `tests/run.mjs`. Results below are from headless Chromium at 960x540 (desktop); the phone readings
come in the phone pass (V15).

| Question | Answer | How |
|---|---|---|
| Freeze with Narada live and figure tweens paused | **Yes.** `stage.pause()` alone does not stop a `walkTo` (Ravana walked 100 px in 0.8 s). Pausing the stage *and* every gsap tween of each world figure holds him to 0.0 px while Narada walks on his own Stage. Thaw resumes the walk. | `engine/clocks.js` `freezeWorld()` |
| A height offset on a Figure | **Yes, through the public API.** Bhava snaps outdoor feet to the ground each frame, then emits `world:update`. Setting `f.y = groundAt(x) - lift` in that hook holds a per-figure lift (136 px tested), with 0.2 px worst frame jerk and the other figures still snapped. | `engine/height.js` |
| Mouth shapes from code | **Yes, with no audio.** Bhava's acting add-on calls `fig._lip()` every frame; setting `fig._talk` from a baked loudness track opens and shuts the mouth. So lip sync from loudness tracks works with or without voice files. | spike case `mouth` |
| Rendering while the world clock is frozen | **Yes.** The world holds (clock and walker unchanged) while the camera drifts 4% and Narada walks 341 px. | spike case `frozen-render` |
| Painted memory per place | **Desktop estimate: one outdoor place 24 MB, with the next place prebaked 38 MB, against a 512 MB budget.** Bake memory scales with screen pixels, so a phone at dpr 1.5 will be higher; the plan's 100 to 130 MB per 3-screen place is still the number to check on a real phone. | spike case `memory` |

Notes for the builders:
- `fig._lip` and `fig._talk` are underscore fields, not documented API. They are pinned with Bhava in `vendor/`; if
  Bhava is updated, the `mouth` test catches a change.
- The freeze tint (desaturated world) is part of V7, not the spike.
