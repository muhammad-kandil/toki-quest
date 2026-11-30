/**
 * Scene-state masks (Kandil 2026-11-30: one painted classroom, edited per beat).
 * Every state in public/quest/art/scenes/<subject>/ is a Gemini edit of that folder's base
 * (s0-*.jpg), so between two states only a character changes. For each state this writes:
 *   <state>.mask.png  RGBA, alpha = where it differs from the base: |diff| over a threshold,
 *                     dilated ~12 px, feathered ~16 px
 * and src/quest/art/scenes.gen.ts with each state's mask, the changed region's bounding box
 * (0..1 of the image) and the changed share. At runtime a transition A → B crossfades only
 * mask(A) ∪ mask(B), so the room stays still and the character moves.
 * Run: node tools/quest/scene-masks.mjs        (--check: fail if the generated file is stale)
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const jpeg = require('jpeg-js');
const { PNG } = require('pngjs');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCENES = join(ROOT, 'public/quest/art/scenes');
const OUT = join(ROOT, 'src/quest/art/scenes.gen.ts');
const THRESHOLD = 30; // max channel difference (0..255) that counts as a change (JPEG noise stays under it)
const DILATE = 12;
const FEATHER = 16;
const MIN_BLOB = 0.00002; // ignore specks: a pixel needs company (see `speckle`)

const decode = (f) => jpeg.decode(readFileSync(f), { useTArray: true, formatAsRGBA: true });

/** Sliding-window max (dilation) along one axis, radius r. */
function maxPass(src, w, h, r, horizontal) {
  const out = new Float32Array(w * h);
  const n = horizontal ? w : h, lines = horizontal ? h : w;
  for (let l = 0; l < lines; l++) {
    const at = (i) => (horizontal ? l * w + i : i * w + l);
    // van Herk / Gil-Werman would be O(n); r is small, a running window is fine here
    let best = 0, bestAt = -1;
    for (let i = 0; i < n; i++) {
      const lo = i - r, hi = Math.min(n - 1, i + r);
      if (bestAt < lo) { best = 0; bestAt = -1; for (let j = Math.max(0, lo); j <= hi; j++) if (src[at(j)] >= best) { best = src[at(j)]; bestAt = j; } }
      else if (src[at(hi)] >= best) { best = src[at(hi)]; bestAt = hi; }
      out[at(i)] = best;
    }
  }
  return out;
}
/** Box blur along one axis (three passes ≈ Gaussian), radius r. */
function boxPass(src, w, h, r, horizontal) {
  const out = new Float32Array(w * h);
  const n = horizontal ? w : h, lines = horizontal ? h : w, k = 2 * r + 1;
  for (let l = 0; l < lines; l++) {
    const at = (i) => (horizontal ? l * w + i : i * w + l);
    let sum = 0;
    for (let j = -r; j <= r; j++) sum += src[at(Math.min(n - 1, Math.max(0, j)))];
    for (let i = 0; i < n; i++) {
      out[at(i)] = sum / k;
      sum += src[at(Math.min(n - 1, i + r + 1))] - src[at(Math.max(0, i - r))];
    }
  }
  return out;
}
/** Drop isolated changed pixels (JPEG ringing): keep a pixel only if ≥ 4 of its 3×3 neighbours changed too. */
function speckle(m, w, h) {
  const out = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!m[i]) continue;
    let c = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c += m[i + dy * w + dx];
    if (c >= 5) out[i] = 1;
  }
  return out;
}

function maskFor(base, img) {
  const { width: w, height: h } = base;
  if (img.width !== w || img.height !== h) throw new Error('state and base sizes differ');
  let m = new Float32Array(w * h);
  for (let i = 0, p = 0; i < w * h; i++, p += 4) {
    const d = Math.max(Math.abs(base.data[p] - img.data[p]), Math.abs(base.data[p + 1] - img.data[p + 1]), Math.abs(base.data[p + 2] - img.data[p + 2]));
    if (d > THRESHOLD) m[i] = 1;
  }
  m = speckle(m, w, h);
  let changed = 0;
  for (let i = 0; i < m.length; i++) changed += m[i];
  m = maxPass(maxPass(m, w, h, DILATE, true), w, h, DILATE, false);
  const focus = largestBlob(m, w, h);
  const r = Math.round(FEATHER / 3);
  for (let pass = 0; pass < 3; pass++) m = boxPass(boxPass(m, w, h, r, true), w, h, r, false);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x] > 0.1) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const png = new PNG({ width: w, height: h });
  for (let i = 0, p = 0; i < w * h; i++, p += 4) { png.data[p] = 255; png.data[p + 1] = 255; png.data[p + 2] = 255; png.data[p + 3] = Math.round(Math.min(1, m[i]) * 255); }
  const box = x1 < 0 ? null : [x0 / w, y0 / h, (x1 - x0 + 1) / w, (y1 - y0 + 1) / h].map((v) => Math.round(v * 10000) / 10000);
  return { png: PNG.sync.write(png, { colorType: 6 }), box, focus, changed: Math.round((changed / (w * h)) * 100000) / 1000 };
}

/**
 * The main changed region: the largest connected blob of the dilated mask. Gemini edits also drift a
 * few pixels elsewhere (another face); the full mask covers those so the swap stays seamless, but the
 * camera, glow and speech bubble aim at this box.
 */
function largestBlob(m, w, h) {
  const seen = new Uint8Array(w * h);
  let best = null, bestN = 0;
  const stack = new Int32Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || m[s] < 0.5) continue;
    let top = 0, n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
    stack[top++] = s; seen[s] = 1;
    while (top) {
      const i = stack[--top], x = i % w, y = (i / w) | 0;
      n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
      for (const j of nb) if (j >= 0 && !seen[j] && m[j] >= 0.5) { seen[j] = 1; stack[top++] = j; }
    }
    if (n > bestN) { bestN = n; best = [x0 / w, y0 / h, (x1 - x0 + 1) / w, (y1 - y0 + 1) / h]; }
  }
  return best && best.map((v) => Math.round(v * 10000) / 10000);
}

const check = process.argv.includes('--check');
const gen = {};
for (const subject of existsSync(SCENES) ? readdirSync(SCENES).filter((d) => statSync(join(SCENES, d)).isDirectory()).sort() : []) {
  const dir = join(SCENES, subject);
  const files = readdirSync(dir).filter((f) => /^s\d+-[\w-]+\.jpg$/.test(f)).sort((a, b) => Number(a.match(/^s(\d+)/)[1]) - Number(b.match(/^s(\d+)/)[1]));
  const baseFile = files.find((f) => /^s0-/.test(f));
  if (!baseFile) { console.log(`skip ${subject}: no s0-*.jpg base`); continue; }
  const base = decode(join(dir, baseFile));
  const states = {};
  for (const f of files) {
    const id = f.replace(/\.jpg$/, '');
    if (f === baseFile) { states[id] = { mask: null, box: null, focus: null, changed: 0 }; continue; }
    const { png, box, focus, changed } = maskFor(base, decode(join(dir, f)));
    const maskName = `${id}.mask.png`;
    if (!check) writeFileSync(join(dir, maskName), png);
    else if (!existsSync(join(dir, maskName))) { console.error(`missing ${subject}/${maskName}`); process.exit(1); }
    states[id] = { mask: maskName, box, focus, changed };
    console.log(`${subject}/${id}: ${changed}% changed, focus ${JSON.stringify(focus)}, all ${JSON.stringify(box)}`);
  }
  gen[subject] = { base: baseFile.replace(/\.jpg$/, ''), w: base.width, h: base.height, states };
}
const src = `// Generated by tools/quest/scene-masks.mjs: do not edit. Scene states per subject (public/quest/art/scenes/<subject>/).
// box = all changes against the base, focus = the largest changed blob (the character), [x, y, w, h] as fractions of the image; changed = % of pixels.
export interface SceneStateInfo { mask: string | null; box: [number, number, number, number] | null; focus: [number, number, number, number] | null; changed: number }
export interface SceneFolder { base: string; w: number; h: number; states: Record<string, SceneStateInfo> }
export const SCENE_STATES: Record<string, SceneFolder> = ${JSON.stringify(gen, null, 2)};
`;
if (check) {
  const cur = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (cur !== src) { console.error('src/quest/art/scenes.gen.ts is stale: run node tools/quest/scene-masks.mjs'); process.exit(1); }
  console.log('scene states OK');
} else {
  writeFileSync(OUT, src);
  console.log('wrote src/quest/art/scenes.gen.ts');
}
