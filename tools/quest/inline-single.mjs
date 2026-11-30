/**
 * Folds the single-file build (vite.single.config.ts → dist-single/) into ONE html file:
 *  - style.css inlined in <style>,
 *  - app.js inlined as a classic <script> at the end of <body> (the artifact sandbox blocks module scripts),
 *  - the pictures the Quest preview shows (campus map, Maths scene states) embedded as data URIs in
 *    window.__QUEST_ART, which the app reads before falling back to public/ URLs.
 * Output: dist-single/quest-preview.html (git-ignored). Run via `npm run build:preview-single`.
 */
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'dist-single');
const PUB = join(ROOT, 'public');

let html = readFileSync(join(OUT, 'index.html'), 'utf8');
const js = readFileSync(join(OUT, 'app.js'), 'utf8');
const css = readFileSync(join(OUT, 'style.css'), 'utf8');

// the pictures: the campus map and every Maths scene state (masks are not used by the scene-first room)
const art = { 'art/map/background.jpg': join(PUB, 'art/map/background.jpg') };
const scenes = 'quest/art/scenes/math';
for (const f of readdirSync(join(PUB, scenes))) if (/^s\d+-.*\.jpg$/.test(f)) art[`${scenes}/${f}`] = join(PUB, scenes, f);
const embedded = Object.fromEntries(Object.entries(art).map(([k, p]) => [k, 'data:image/jpeg;base64,' + readFileSync(p).toString('base64')]));

const safeJs = js.replace(/<\/script/gi, '<\\/script');
html = html
  .replace(/\s*<script type="module"[^>]*src="\.\/app\.js"[^>]*><\/script>/, '')
  .replace(/\s*<link rel="stylesheet"[^>]*href="\.\/style\.css"[^>]*>/, '')
  .replace(/<link rel="icon"[^>]*>\s*/, '')
  .replace('</head>', () => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>\n<script>window.__QUEST_ART=${JSON.stringify(embedded)};</script>\n</head>`)
  .replace(/<\/body>/, () => `<script>${safeJs}</script>\n</body>`);

if (/type="module"/.test(html)) throw new Error('a module script is left in the page');
const file = join(OUT, 'quest-preview.html');
writeFileSync(file, html);
console.log(`${file} ${(statSync(file).size / 1048576).toFixed(1)} MB (${Object.keys(embedded).length} pictures embedded)`);
