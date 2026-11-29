# Phone pass (V15), first reading

Headless Chromium at a phone-sized frame (844 x 390 at 3x), CPU slowed 4x, 120 stepped frames each.
This counts script and layout work per frame, not the GPU's painting, so it is an estimate only.

| Shot | ms per frame | JS heap |
|---|---|---|
| 1C, the void and the wall-break | 3.2 | 77 MB |
| 12, ten heads turn | 5.8 | 64 MB |
| L1, the lullaby lane | 5.6 | 86 MB |
| R2A1, the runaway cart | 8.5 | 86 MB |

All four sit under the 16.7 ms a frame that 60 fps needs. The real reading needs a mid-range Android phone:
open the preview with `?debug=1`, play to the room, and read the frame line on the debug bar.
