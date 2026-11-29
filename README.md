# Again Ramayana

A side-on 2D story game built on [Bhava.js](vendor/bhava-js) (MIT, pinned copy in `vendor/`).
Narada freezes time for one held breath, lifts a moment off one thing and lends it to another.

```
npm ci
npm run build     # dist/<page>.html, each a single self-contained file, plus dist/index.html (the preview hub)
npm test          # checks, build, then headless tests with picture comparison
npm run snap      # rewrite the test pictures, only when a change is meant
```

| Folder | What is in it |
|---|---|
| `engine/` | Loop and clocks, screen, input, speech boxes, debug bar: built once |
| `content/` | Places, shots, rooms and lines: per chapter |
| `cast/` | Characters and props (procedural stand-ins until the art arrives) |
| `bake/` | Tools that turn art and recordings into game files |
| `voice/` | Empty until recordings arrive; see `voice/README.md` |
| `tests/` | Test pages, the harness (`run.mjs`) and the approved pictures |
| `tools/` | Checks that fail the build |
| `docs/` | Notes from spikes and stages |

Rules: no `setTimeout` or `setInterval` in game code (use `wait()` and `onFrame()` from `engine/clocks.js`);
every placeholder is tagged on screen in pink so the friends doing art know what to replace; nothing merges into
`main` until its preview is approved.

Every push publishes a preview at `https://chandrashekar-dev-c.github.io/Again_Ramayana/previews/<branch>/`.

Fonts: Kalam and Yatra One, SIL Open Font License.
