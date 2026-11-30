// Places shipped as image files (prototype, ?bakedFiles=1). Bhava paints every place into a few image layers
// (sky and far backgrounds, terrain, the back layer behind the cast, the front layer, swaying trees) the first time
// it is shown. tools/bake-places.mjs saves those layers as WebP files at one or more resolutions (k = image pixels
// per world unit; the world is 1138 x 640 units), and this loads them instead of painting. A place with no files,
// or files made for a different world shape, is painted as before. Characters are not touched: they stay live SVG.

/** The world option files(place, world) -> Promise<baked | null>, reading <base>manifest.json once. */
export function bakedFiles(base = 'baked/') {
  const man = fetch(base + 'manifest.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return (place, w) => man.then(async (m) => {
    const sets = m && place.name && m.places[place.name];
    if (!sets || Math.abs(m.W - w.W) > 3 || m.H !== w.H) return null; // a 16:9 frame is 1137 or 1138 units wide, by rounding
    // the smallest set sharp enough for the screen (world.K is screen pixels per unit), else the biggest there is
    const ks = Object.keys(sets).map(Number).sort((a, b) => a - b), want = w.K * (m.zoom || 1);
    const k = ks.find((x) => x >= want * 0.98) ?? ks[ks.length - 1];
    const rec = sets[k];
    const meta = await (await fetch(base + rec.meta)).json();
    const bms = await Promise.all(meta.files.map((f) => fetch(base + f).then((r) => r.blob()).then((b) => createImageBitmap(b))));
    const L = (l) => ({ ...l, c: null, tiles: l.tiles.map(({ ci, ...t }) => ({ ...t, c: bms[ci] })) });
    const A = meta.A;
    return { fromFiles: place.name, k, P: meta.P, openX: meta.openX, puddles: meta.puddles, fireflies: meta.fireflies, bk: meta.bk, geo: meta.geo,
      A: { bgs: A.bgs.map(L), ter: L(A.ter), back: L(A.back), front: L(A.front), sway: A.sway.map(({ ci, ...s }) => ({ ...s, c: bms[ci] })) } };
  }).catch(() => null);
}

function plain(v, seen = new Map()) {
  if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
  if (seen.has(v)) return seen.get(v);
  if (Array.isArray(v)) { const a = []; seen.set(v, a); for (const x of v) a.push(plain(x, seen)); return a; }
  const o = {}; seen.set(v, o);
  for (const k in v) { const x = v[k]; if (typeof x !== 'function') o[k] = plain(x, seen); }
  return o;
}

/** For the bake tool: the world's current bake as { meta, images: [base64 WebP] } (meta.files filled in by the tool). */
export async function serializeBaked(baked, quality = 0.86) {
  const A = baked.A, cans = [], at = (c) => { if (!c) return -1; cans.push(c); return cans.length - 1; };
  const layer = (L) => { const { g, c, tiles, c0, ...rest } = L; return { ...plain(rest), tiles: tiles.map((t) => ({ ...plain({ ...t, c: null }), ci: at(t.c) })) }; };
  const meta = {
    P: baked.P, openX: baked.openX, puddles: baked.puddles, fireflies: baked.fireflies, bk: baked.bk, geo: plain(baked.geo),
    A: { bgs: A.bgs.map(layer), ter: layer(A.ter), back: layer(A.back), front: layer(A.front), sway: A.sway.map((s) => ({ ...plain({ ...s, c: null }), ci: at(s.c && s.c.c ? s.c.c : s.c) })) },
  };
  // copy every layer now, before the first await: the world frees a place's canvases when it moves on
  const copies = cans.map((c) => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o; });
  const images = await Promise.all(copies.map(async (c) => {
    const b = await new Promise((res) => c.toBlob(res, 'image/webp', quality));
    const u8 = new Uint8Array(await b.arrayBuffer()); let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
    return { b64: btoa(s), w: c.width, h: c.height };
  }));
  return { meta, images };
}
