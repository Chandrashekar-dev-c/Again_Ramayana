# Voice recordings go here (empty on purpose)

No voice files are in the repo yet. The game runs without them: every line is silent, keeps its timing from the
script, and the mouths follow a loudness track only if one exists.

When recordings arrive, drop them in as `voice/<blend>/<line-id>.m4a` (AAC, mono, 64 kbps) with the baked
loudness track beside each one as `<line-id>.loud.json`. `<blend>` is `en`, `hi-en` or `kn-en`. No code change is
needed. A friend's voice goes in only with their written OK, because this repo is public.
