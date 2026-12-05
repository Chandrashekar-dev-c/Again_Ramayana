# Again Ramayana: Godot proof of concept

Scene 1 (Ayodhya, today) with Narada only, to judge the look and feel of the 2.5D version.
Built with Godot 4.7 (Compatibility renderer, so it runs in phone browsers), GDScript only.

Play: https://chandrashekar-dev-c.github.io/Again_Ramayana/previews/godot-poc/

Controls: arrows or A/D run, Up climbs, Space jumps (hold in the air to float), F freezes, E acts.
On a phone, turn it sideways: left thumb runs, right thumb has JUMP, FREEZE and an action button when needed.

| Path | What it is |
|---|---|
| `scripts/main.gd` | The scene beat by beat, camera, light, backdrops, autoplay test |
| `scripts/player.gd` | Narada's movement and how his model is styled and animated |
| `scripts/level.gd` | Scene 1's layout and set dressing |
| `scripts/ui.gd` | Subtitles, prompts, touch controls |
| `assets/narada.glb` | Narada from Tripo3D |
| `assets/art`, `assets/audio` | Painted backdrop layers and sounds (generated placeholders) |

Every push to `godot-poc` imports the project, plays the scene by itself to catch script errors, takes
screenshots (artifact `poc-logs-and-shots`), exports for the web and publishes the link above.
Locally: open the folder in Godot 4.7, or run `godot --path . -- --autoplay --shots=/tmp/shots`.

Fonts: Kalam and Yatra One, SIL Open Font License.
