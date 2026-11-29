/**
 * Teacher game e2e (classroom universe): build, `vite preview` on a free
 * port, then at 390×844 in EN and AR:
 *   start screen (prototype copy, toolkit 0/13) → campus (5 places, no
 *   energy) → accessibility settings → opening cinematic (EN plays through
 *   at ?filmspeed and hands over to L01 without a card; AR uses reduced
 *   motion: stills, then Skip) → a seeded session (every scenario: hotspots,
 *   investigation / interaction, choice) → ending cinematic (first that
 *   applies in END-B, END-D, END-C, END-A order) → end card → notebook,
 *   toolkit, Term Pass → session 2 from the persisted students (pause,
 *   reload, resume) → its end card → Replay this session (same seed).
 * Same seed in both languages ⇒ the same path (determinism).
 * Fails on any console error / page error. Also checks ?mode=coach.
 * Screenshots → tools/teacher/shots/ (git-ignored).
 *
 *   node tools/teacher/e2e.mjs            (builds first)
 *   SKIP_BUILD=1 node tools/teacher/e2e.mjs
 */
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHOTS = join(ROOT, 'tools/teacher/shots');
mkdirSync(SHOTS, { recursive: true });
const SEED = Number(process.env.SEED || 32); // L01 → L04 → R04 → F05 → F03 → E02 → E05 (budgetDelta, endsOn)

/** A port nobody is listening on (never reuse another checkout's preview). */
async function freePort() {
  const { createServer } = await import('node:net');
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => { const p = srv.address().port; srv.close(() => resolve(p)); });
  });
}
const PORT = Number(process.env.PORT) || (await freePort());
const BASE = `http://127.0.0.1:${PORT}/toki-quest/`;

if (!process.env.SKIP_BUILD) execSync('npx vite build', { cwd: ROOT, stdio: 'inherit' });
/** Every scenario title [en, ar] (R3-02: all titles in the header at every width). */
const TITLES = JSON.parse(/TITLES(.*)/.exec(execSync('npx vite-node tools/teacher/dump-titles.ts', { cwd: ROOT, encoding: 'utf8' }))[1]);
// Own process group, so stopping kills vite too (not just npx).
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'pipe', detached: true });
let serverOut = '';
server.stdout.on('data', (d) => { serverOut += d; });
server.stderr.on('data', (d) => { serverOut += d; });
const stop = () => { try { process.kill(-server.pid, 'SIGTERM'); } catch { try { server.kill('SIGTERM'); } catch { /* ignore */ } } };
process.on('exit', stop);

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error('preview exited: ' + serverOut);
    if (/Local:/.test(serverOut)) {
      try { const r = await fetch(BASE); if (r.ok) return; } catch { /* not yet */ }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('preview did not start: ' + serverOut);
}

const shotTypes = new Set();
let lastPage = null;
/** M-2: how many encounters showed their options out of data order. */
const shuffledSeen = { n: 0, total: 0 };
let failures = 0;
/** Elements whose content is cut off (scrollHeight beyond the box). */
const clipped = (page, sel) => page.locator(sel).evaluateAll((els) => els.filter((e) => e.offsetParent && e.scrollHeight > e.clientHeight + 1).length);
const once = new Set();
const check = (ok, msg) => { if (!ok) { failures++; console.error('  FAIL ' + msg); } else console.log('  ok   ' + msg); };
const count = (page, sel) => page.locator(sel).count();

/** Complete whatever interaction the open event has (uses data-* test hooks). */
async function solve(page, seen) {
  // investigate: clue cards
  const hadClues = await count(page, '.ts-clues .t-clue');
  if (hadClues && !once.has('clue-closed')) { once.add('clue-closed'); check(await clipped(page, '.ts-clues .t-clue, .ts-clues .t-clue__back') === 0, 'clue cards (closed) show all their text'); }
  while (await count(page, '.t-clue:not(.is-open)')) { await page.locator('.t-clue:not(.is-open)').first().click(); await page.waitForTimeout(80); seen.add('investigate'); }
  if (hadClues && !once.has('clue-open')) { once.add('clue-open'); await page.waitForTimeout(350); check(await clipped(page, '.ts-clues .t-clue, .ts-clues .t-clue__face') === 0, 'evidence cards (open) show all their text'); }
  // compare
  for (let i = 0; i < 6 && await count(page, '[data-compare]:not(.is-open)'); i++) { await page.locator('[data-compare]:not(.is-open)').first().click(); seen.add('compare'); }
  // hint
  if (await count(page, '.ts-hint-next')) { await page.click('.ts-hint-next'); seen.add('hint'); }
  // match
  if (await count(page, '[data-evidence]')) {
    for (const el of await page.locator('[data-evidence]').all()) {
      const fit = await el.getAttribute('data-fit');
      await el.click();
      await page.click(`[data-meaning="${fit}"]`);
    }
    await page.click('.ts-int-check'); seen.add('match');
  }
  // sort / plan (plan: distractor evidence, data-fit="", stays in the tray)
  if (await count(page, '.ts-int--buckets')) {
    const sel = '.ts-tray-cards [data-card]:not([data-fit=""])';
    for (let i = 0; i < 12 && await count(page, sel); i++) {
      const card = page.locator(sel).first();
      const fit = await card.getAttribute('data-fit');
      await card.click();
      await page.click(`[data-place="${fit}"]`);
    }
    seen.add((await count(page, '.ts-int--plan')) ? 'plan' : 'sort');
    await page.click('.ts-int-check');
  }
  // order: tap an item, tap its position
  if (await count(page, '.ts-int--order')) {
    const n = await count(page, '.ts-order__item');
    for (let i = 0; i < n; i++) {
      const items = await page.locator('.ts-order__item').all();
      const fits = await Promise.all(items.map((x) => x.getAttribute('data-fit')));
      const at = fits.indexOf(String(i));
      if (at !== i) { await items[at].click(); await page.click(`[data-slot="${i}"]`); }
    }
    await page.click('.ts-int-check'); seen.add('order');
  }
  // pattern
  if (await count(page, '.ts-int--pattern')) {
    for (const chip of await page.locator('[data-pattern]').all()) {
      const id = await chip.getAttribute('data-pattern');
      await chip.click();
      for (const el of await page.locator(`.ts-cell[data-fit="${id}"]`).all()) await el.click();
    }
    await page.click('.ts-int-check'); seen.add('pattern');
  }
}

/**
 * Play one scenario: pulsing hotspots (students first; in the L01 hub the
 * objects are optional, so "Continue the lesson" appears once the students
 * are done), first offered choice each time, then "Continue the lesson".
 */
async function playScenario(page, seen) {
  lastPage = page;
  if (await count(page, '.ts-mission__start')) await page.click('.ts-mission__start');
  await page.waitForSelector('.ts-chips');
  for (let guard = 0; guard < 12; guard++) {
    if (await count(page, '.ts-scn__continue')) break;
    const student = '.t-hot--needs:not(.t-hot--object)';
    const target = (await count(page, student)) ? student : (await page.locator('.t-hot--needs:visible').count()) ? '.t-hot--needs:visible' : '.ps-obj.is-new';
    if (!(await count(page, target))) break;
    await page.locator(target).first().click();
    await page.waitForTimeout(200);
    // one screenshot per interaction type, as it opens
    for (const t of ['compare', 'hint', 'match', 'buckets', 'order', 'pattern']) {
      if (!shotTypes.has(t) && await count(page, `.ts-int--${t}`)) {
        shotTypes.add(t);
        await page.locator(`.ts-int--${t}`).scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(SHOTS, `int-${t}.png`) });
      }
    }
    await solve(page, seen);
    const idx = await page.locator('.ts-opt:not([disabled])').evaluateAll((els) => els.map((e) => +e.getAttribute('data-choice')));
    if (idx.some((v, i) => i > 0 && v < idx[i - 1])) shuffledSeen.n++;
    shuffledSeen.total++;
    const opt = page.locator(`.ts-opt:not([disabled])[data-choice="${Math.min(...idx)}"]`);
    await opt.click();
    await page.waitForSelector('.ts-result');
    if (!once.has('moment')) {
      once.add('moment');
      check(await count(page, '.ts-scene .ts-moment') === 1 && await count(page, '.ts-after-moment .ts-result') === 1 && await count(page, '.ts-scene .ts-cls__kid.is-react, .ts-scene .ts-moment[data-moment]') >= 1, 'the class reacts first: an in-scene moment (bubble + pose) before the outcome text');
    }
    if (!once.has('aha') && await count(page, '.ts-aha')) {
      once.add('aha');
      check(await count(page, '.ts-aha .ts-aha__title') === 1, 'tool discovery: a full-width "aha" card');
    }
    await page.click('.ts-adv__back');
    await page.waitForTimeout(150);
  }
  await page.click('.ts-scn__continue');
  await page.waitForTimeout(300);
}

/** Students' notes as data: id -> "understanding,confidence,participation,readiness". */
const studentVars = (page) => page.locator('[data-student]').evaluateAll((els) => Object.fromEntries(els.map((e) => [e.getAttribute('data-student'), e.getAttribute('data-vars')])));

const READY = '.ts-mission__start, .ts-cine--ending, .ts-adv.is-universe[data-phase="explore"] .t-hot--needs, .ts-adv.is-universe[data-phase="explore"] .ps-obj.is-new';

/** Play scenarios until the ending cinematic; returns how many were played. */
async function playToEnding(page, seen, each) {
  let n = 0;
  for (let i = 0; i < 12; i++) {
    await page.waitForSelector(READY);
    if (await count(page, '.ts-cine--ending')) break;
    if (each) await each(i);
    await playScenario(page, seen);
    n++;
  }
  await page.waitForSelector('.ts-cine--ending');
  return n;
}

/**
 * The ending cinematic: the first ending that applies, checked in the order
 * END-B, END-D, END-C, END-A; Skip (or let it play) → the end card.
 * Returns the path, ending and students from the end card.
 */
async function closeSession(page, { skip = true, shotName } = {}) {
  const film = page.locator('.ts-cine--ending');
  const [order, eligible, played] = await Promise.all(['data-order', 'data-eligible', 'data-ending'].map((a) => film.getAttribute(a)));
  check(order === 'END-B,END-D,END-C,END-A', `ending checks in order ${order}`);
  check(played === eligible.split(',')[0], `plays the first that applies: ${played} (eligible ${eligible})`);
  check(await count(page, '.ts-cine--ending .ts-cine__skip') === 1 && await count(page, '.ts-cine--ending .ts-cine__line') >= 1, 'ending: Skip + subtitle');
  if (shotName) await shotName();
  if (skip) await page.click('.ts-cine--ending .ts-cine__skip');
  await page.waitForSelector('.ts-endcard', { timeout: 20000 });
  check(await count(page, '.ts-endcard .ts-end__new') === 1 && await count(page, '.ts-endcard .ts-end__replay') === 1, 'end card: Play a new session / Replay this session');
  check(await count(page, '.ts-endcard .ts-endcard__carries') === 1 && await count(page, '.ts-endcard .ps-stats .ts-endcard__xp') === 1 && await count(page, '.ts-endcard__tools') === 1, 'end card: what carries forward, XP, tools discovered');
  // premium end card (mock 08): the ending plate as a header band, the seal on the seam, stats in one card
  const stats = await page.evaluate(() => {
    const c = document.querySelector('.ts-endcard');
    const band = document.querySelector('.ps-endband .ps__img'), seal = c.querySelector('.ps-seal');
    const read = c.querySelector('[data-read] b'), tools = c.querySelector('[data-tools]');
    const bb = document.querySelector('.ps-endband').getBoundingClientRect(), sb = seal.getBoundingClientRect(), cb = c.getBoundingClientRect();
    // the seal sits on the seam: it reaches up out of the paper card into the painted band
    return { band: !!band && /scenes\//.test(getComputedStyle(band).backgroundImage), seam: sb.top < cb.top && sb.bottom > cb.top && sb.top < bb.bottom, read: read && read.textContent, tools: tools && tools.getAttribute('data-tools') };
  });
  check(stats.band && stats.seam, 'end card: painted header band with the seal on the seam');
  check(/^[1-3]\/3$/.test(stats.read || '') && stats.tools !== null, `end card stats: XP, students read (${stats.read}), tools found (${stats.tools})`);
  await page.waitForSelector('.ts-closing__actions');
  const xpText = await page.locator('.ts-endcard .ts-endcard__xp').innerText();
  check(/\+[1-9]\d*/.test(xpText.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))), `end card XP for the session: ${xpText}`);
  if (played === 'END-D' && eligible.split(',').includes('END-C')) {
    check(await count(page, '.ts-endcard__also[data-also="END-C"]') === 1, 'END-C offered after END-D (peer help held)');
    await page.click('.ts-end__also');
    await page.waitForSelector('.ts-cine--ending[data-ending="END-C"]');
    await page.click('.ts-cine__skip');
    await page.waitForSelector('.ts-endcard');
    check(true, 'END-C cinematic plays on request, back to the end card');
  }
  const path = await page.locator('.ts-closing .ts-path__chip').evaluateAll((els) => els.map((e) => e.getAttribute('data-code')));
  check(path[path.length - 1] === 'E05', `E05 Tomorrow's Plan is the last scenario (${path[path.length - 1]})`);
  const ending = await page.locator('.ts-closing [data-ending]').first().getAttribute('data-ending');
  const vars = await studentVars(page);
  console.log(`       path ${path.join(' -> ')} -> ${ending}`);
  await page.waitForTimeout(400);
  return { path, ending, vars };
}

async function run(lang) {
  console.log(`\n[${lang}]`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: lang === 'ar' ? 'ar-AE' : 'en-US' });
  await ctx.addInitScript(() => { window.__tokiTrack = []; window.__tokiHaptics = []; });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  const shot = (n) => page.screenshot({ path: join(SHOTS, `${lang}-${n}.png`) });

  const url = BASE + `?mode=teacher&seed=${SEED}&filmspeed=8`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); } catch { /* ignore */ } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  const cur = await page.evaluate(() => document.documentElement.lang);
  if (cur === lang) { await page.click('.ts-start__lang'); await page.waitForTimeout(150); } // toggle away and back
  await page.click('.ts-start__lang');
  await page.waitForTimeout(200);
  const [hl, dir] = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir]);
  check(hl === lang && dir === (lang === 'ar' ? 'rtl' : 'ltr'), `html lang/dir = ${hl}/${dir}`);
  // start screen (prototype)
  check(await count(page, '.ts-start__continue') === 1 && await count(page, '.ts-start__new') === 1 && await count(page, '.ts-start__seed summary') === 1, 'start: Continue / Start a new lesson / QA seed');
  check(await count(page, '.ts-kit__item') === 0 && await count(page, '.ps-start__title') === 1 && await count(page, '.ps-start__title em') === 1, 'start (mock 01): one serif title, amber italic last word, no toolkit grid');
  check(/(^|\s)0 /.test(await page.locator('.ts-start__across').innerText()), 'start: across all sessions starts at 0 XP');
  check(await count(page, '.ps-start__art .ps .ps__img') === 1, 'start: full-bleed painted plate');
  check(await noToki(page), 'start: no Toki anywhere');
  const [cbg, nbox, cbox] = await Promise.all([page.locator('.ts-start__continue').evaluate((el) => getComputedStyle(el).backgroundImage), page.locator('.ts-start__new').boundingBox(), page.locator('.ts-start__continue').boundingBox()]);
  check(/gradient/.test(cbg) && cbox.height >= 44 && nbox.height >= 44, 'start: paper primary + glass secondary, both ≥44 px');
  await shot('00-start');
  await page.click('.ts-start__menu');
  await page.waitForSelector('.ts-campus');
  await page.waitForTimeout(300);
  check(await count(page, '.t-pin') === 5, 'campus: classroom, staff room, library, community, shop');
  check(await count(page, '.ts-energy, .t-meter--pips') === 0, 'no energy system');
  const classLine = await page.locator('.ts-teacher__meta').first().innerText();
  check(/Science|العلوم/.test(classLine) && !/Math|رياضيات/.test(classLine), `campus class line from content: ${classLine}`);
  check(await count(page, '.ps-campus .ts-map__art[src*="art/"]') === 1 && await count(page, '.ps-campus .ps-sheet .ps-sheet__enter') === 1, 'campus: painted map, bottom sheet with one primary');
  check(await noToki(page) && await noTokiText(page), 'campus: no Toki anywhere (art or text)');
  await shot('01-campus');

  // Accessibility settings
  await page.click('.ts-settings-btn');
  await page.click('.ts-open-a11y');
  await page.waitForSelector('.ts-switch');
  await page.click('[data-setting="largeText"]');
  check(await count(page, '.teacher-app.ts-large-text') === 1, 'larger text applies');
  await page.click('[data-setting="largeText"]');
  await page.click('[data-setting="reducedMotion"]');
  check(await count(page, '.teacher-app.ts-reduce-motion') === 1, 'reduced motion applies');
  if (lang === 'en') await page.click('[data-setting="reducedMotion"]'); // AR keeps it: the cinematics become stills
  await shot('02-a11y');
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');

  // Notebook before any session: the students' starting notes
  await page.click('[data-loc="library"]');
  await page.waitForSelector('[data-student]');
  const s0 = await studentVars(page);
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');

  // Session 1: the opening cinematic hands over to L01 (no card) -> seeded session -> ending cinematic -> end card
  await page.click('.t-pin--next');
  await page.waitForSelector('.ts-cine--opening');
  check(await count(page, '.ts-cine__timeline li') === 5, 'opening: timeline of 5 beats');
  const total = await page.locator('.ts-cine__timeline').getAttribute('data-total');
  check(total === '40', `opening runtime ${total} s`);
  check(await count(page, '.ts-cine__stage .ps') === 1 && await count(page, '.ts-cine__line') >= 1, 'opening: painted plate + subtitles');
  const box = await page.locator('.ts-cine__stage').boundingBox();
  check(box.width >= 389 && box.height >= 0.95 * 844, `opening film is full bleed (${Math.round(box.width)}×${Math.round(box.height)})`);
  const skipBox = await page.locator('.ts-cine__skip').boundingBox();
  check(skipBox.y < 120 && skipBox.height >= 44, 'Skip is a glass pill at the top (≥44 px)');
  const subBox = await page.locator('.ts-cine__line').last().boundingBox();
  check(subBox.y > 0.6 * 844, 'subtitles sit on the film scrim at the bottom');
  if (lang === 'en') {
    // plays through: Skip on every frame, then OPEN-05 becomes the playable L01 (no card, no cut)
    const beats = [];
    for (let k = 0; k < 60 && await count(page, '.ts-cine--opening'); k++) {
      const b = await page.locator('.ts-cine--opening').getAttribute('data-beat').catch(() => null);
      if (b && beats[beats.length - 1] !== b) {
        beats.push(b);
        check(await count(page, '.ts-cine--opening .ts-cine__skip') === 1, `Skip on ${b}`);
        if (b === 'OPEN-03') {
          check(await page.locator('.ts-cine--opening').getAttribute('data-seconds') === '10', 'OPEN-03 runs 4 + 3 + 3 s');
          await page.waitForTimeout(700); // second line (4 s / filmspeed)
          check(await count(page, '.ts-cine__line') >= 2, 'OPEN-03: lines appear one at a time');
        }
        if (b === 'OPEN-03' || b === 'OPEN-04') await shot('03-' + b.toLowerCase());
      }
      await page.waitForTimeout(150);
    }
    check(beats.join(',') === 'OPEN-01,OPEN-02,OPEN-03,OPEN-04,OPEN-05', 'opening beats in order: ' + beats.join(','));
  } else {
    // reduced motion: every beat is a still (no camera animation, no bubble pop)
    check(await count(page, '.ts-cine--opening.is-still') === 1, 'reduced motion: opening plays as stills');
    const anim = await page.locator('.ts-cine .ps__img').first().evaluate((el) => getComputedStyle(el).animationName);
    check(anim === 'none', `reduced motion: no camera move (${anim})`);
    await shot('03-opening-still');
    await page.click('.ts-cine--opening .ts-cine__skip');
  }
  await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
  check(await count(page, '.ts-mission__start') === 0, 'opening hands over to L01 without a card');
  check(await count(page, '.ts-scene .t-hot--object') === 1, 'L01 hub: three students and one (rotating) object');
  check(await count(page, '.ts-scene .ps .ps__img') === 1 && await count(page, '.ts-cls__svg') === 0, 'L01 is the painted plate (premium)');
  check(await noToki(page), 'hub: no Toki anywhere');
  const sbox = await page.locator('.ts-scene').boundingBox();
  check(sbox.width >= 389 && sbox.height / 844 >= 0.5 && sbox.height / 844 <= 0.62, `hub scene is edge to edge, the top 55–60% (${Math.round(sbox.height)} px)`);
  check(await count(page, '.ps-panel .ps-row[data-row]') === 3, 'cue rows with portraits under the scene (three students)');
  await shot('04-l01');
  // hotspot labels never overlap each other at 390 px
  const boxes = await sceneLabels(page);
  const hits = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    if (a.l < b.r - 1 && b.l < a.r - 1 && a.t0 < b.b - 1 && b.t0 < a.b - 1) hits.push(a.t + '/' + b.t);
  }
  check(boxes.length === 4 && hits.length === 0, `L01 labels clear of each other (${boxes.map((b) => b.t).join(', ')})${hits.length ? ': ' + hits.join(', ') : ''}`);
  const sceneBox = await page.locator('.ts-scene').boundingBox();
  const tags = await tagPlacement(page);
  check(tags.every((k) => k.ok), 'name tags sit above the heads (or below the chin under the HUD), never on the faces' + tags.filter((k) => !k.ok).map((k) => ' ' + k.id).join(''));
  check(boxes.every((b) => b.l >= sceneBox.x - 1 && b.r <= sceneBox.x + sceneBox.width + 1 && b.t0 >= sceneBox.y - 1 && b.b <= sceneBox.y + sceneBox.height + 1), 'L01 labels inside the scene');
  const seen = new Set();
  const n1 = await playToEnding(page, seen, async (i) => {
    if (i === 1) await shot('05-scenario-card');
  });
  check(n1 >= 4 && n1 <= 10, `session 1: played ${n1} scenarios (4-10)`);
  const one = await closeSession(page, { skip: lang === 'ar', shotName: () => shot('07-ending') });
  check(one.path[0] === 'L01', 'session starts at the L01 hub');
  check(one.path.length === n1, 'closing path lists every scenario played');
  check(Object.keys(one.vars).length === 3, 'students shown as story notes');
  check(JSON.stringify(one.vars) !== JSON.stringify(s0), `students changed in session 1 (${JSON.stringify(s0)} -> ${JSON.stringify(one.vars)})`);
  await shot('08-closing');
  await page.click('.ts-session__campus');
  await page.waitForSelector('.ts-campus');

  // Notebook, toolkit, Term Pass
  await page.click('[data-loc="library"]');
  await page.waitForSelector('.ts-page[data-session="1"]');
  check(true, 'notebook lists session 1');
  await shot('09-notebook');
  await page.click('.ts-back');
  await page.click('[data-loc="staffroom"]');
  await page.waitForSelector('.t-tool');
  const hb = await page.evaluate(() => { const b = document.querySelector('.ts-sub .ts-back').getBoundingClientRect(); const t = document.querySelector('.ts-sub .ts-sub__title').getBoundingClientRect(); return { bl: b.left, br: b.right, tl: t.left, tr: t.right }; });
  check(lang === 'ar' ? hb.bl >= hb.tr + 4 : hb.br + 4 <= hb.tl, 'toolkit: back button clear of the title');
  const chev = await page.locator('.ts-sub .ts-chev').evaluate((el) => getComputedStyle(el).transform);
  check(lang === 'ar' ? /^matrix\(-1/.test(chev) : (chev === 'none' || /^matrix\(1,/.test(chev)), `back chevron points ${lang === 'ar' ? 'right (RTL)' : 'left'}`);
  check(await count(page, '.t-tool:not(.t-tool--unfound)') >= 1, 'NCLE tools discovered in the session');
  check(await count(page, '.ts-status[data-status]') >= 1, 'tool status chip shown');
  const toolCards = await page.locator('.t-tool:not(.t-tool--unfound)').evaluateAll((els) => els.map((e) => ({ chips: e.querySelectorAll('.ts-status').length, ph: e.querySelectorAll('.t-chip--placeholder:not(.ts-status)').length, monday: (e.querySelector('.t-tool__monday') || {}).textContent || '' })));
  check(toolCards.length >= 1 && toolCards.every((c) => c.chips === 1 && c.ph === 0), 'one status chip per tool card');
  check(toolCards.every((c) => !/monday[^]*monday/i.test(c.monday) && (c.monday.match(/الاثنين/g) || []).length <= 1), '"Try it Monday" shown once per card');
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');
  check(/(^|[^0-9])[1-9][0-9]*\/[0-9]+/.test(await page.locator('.ts-pass-btn').innerText()), 'Term Pass moved on the session (meaningful firsts)');
  // L-08: the community shows the finished session as a topic (no dead screen)
  await page.click('[data-loc="community"]');
  await page.waitForSelector('.ts-community');
  check(await count(page, '.ts-community [data-topic="session-1"]') === 1 && await count(page, '.ts-community [data-empty]') === 0, 'community: the finished session is a topic (L-08)');
  check(await count(page, '.ts-community textarea, .ts-community .ts-comm__share, .ts-community button') >= 2, 'community: share text and action present');
  await shot('09b-community');
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');

  // Reload: students persist (not reset to the start)
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  await page.click('.ts-start__menu');
  await page.waitForSelector('.ts-campus');
  await page.click('[data-loc="library"]');
  await page.waitForSelector('[data-student]');
  check(JSON.stringify(await studentVars(page)) === JSON.stringify(one.vars), 'after a reload the notebook shows the students as session 1 left them');
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');

  // Session 2 starts from the persisted students; pause after the hub, reload, resume, play to its ending
  await page.click('.t-pin--next');
  await page.waitForSelector('.ts-session__start');
  check(await count(page, '.ts-cine--opening') === 0, 'the opening plays only before the first session');
  await page.click('.ts-session__start');
  await page.waitForSelector('.ts-cine--morning');
  await page.waitForTimeout(300);
  const saved = await page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /teacher[:_]universe[:_]v1$/.test(k)) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
    }
    return null;
  });
  const savedVars = saved && Object.fromEntries(Object.entries(saved.students).map(([id, v]) => [id, [v.understanding, v.confidence, v.participation, v.readiness].join(',')]));
  check(!!saved && saved.session === 2 && saved.history.length === 1, 'saved universe: session 2, one session in history');
  check(JSON.stringify(savedVars) === JSON.stringify(one.vars), 'session 2 starts from the students session 1 left');
  // QA M2: leave mid-event and come back to the exact place (Back, then a reload)
  // DECISIONS: sessions after the first open on a "Next morning" beat (plan on the board, a student highlighted), then the hub in play
  await page.waitForSelector('.ts-cine--morning');
  const morning = await page.evaluate(() => {
    const m = document.querySelector('.ts-cine--morning');
    const hl = m.getAttribute('data-highlight');
    return { hl, plan: !!m.querySelector('.ps-plan[data-plan]'), lit: hl ? !!m.querySelector(`[data-film-tag="${hl}"]`) && !!m.querySelector('.ps__breath') : true, line: (m.querySelector('.ts-cine__line') || {}).textContent || '', skip: !!m.querySelector('.ts-cine__skip') };
  });
  check(morning.plan && morning.lit && morning.line.length > 10 && morning.skip, `next morning: yesterday's plan on the board, ${morning.hl || 'no student'} highlighted, a narrator line, Skip`);
  check(await count(page, '.ts-cine--opening') === 0, 'no opening film after the first session');
  await page.click('.ts-cine--morning .ts-cine__stage'); // tap to advance
  await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
  check(await count(page, '.ts-mission__start') === 0, 'the hub opens in play (no Start playing card)');
  await page.locator('[data-target="ahmed"]').click();
  await page.waitForSelector('.ts-clues .t-clue');
  await page.locator('.ts-clues .t-clue:not(.is-open)').first().click();
  await page.waitForTimeout(300);
  await page.click('.ts-leave');
  await page.waitForTimeout(150);
  check(await count(page, '.ts-adv') === 1 && /Back|رجوع/.test(await page.locator('.t-toast').innerText().catch(() => '')), 'Back mid-lesson asks first ("Your place is saved")');
  await page.click('.ts-leave');
  await page.waitForSelector('.ts-campus');
  const backAt = async (how) => {
    await page.click('.t-pin--next');
    await page.waitForSelector('.ts-session__resume');
    await page.click('.ts-session__resume');
    await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
    await page.waitForTimeout(200);
    check(await count(page, '.ts-clues .t-clue.is-open') === 1 && await count(page, '.ts-clues .t-clue') >= 2, `resumed at the exact step after ${how} (Ahmed's event open, 1 clue revealed)`);
  };
  await backAt('Back');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  await page.click('.ts-start__menu');
  await page.waitForSelector('.ts-campus');
  await backAt('a reload');
  await solve(page, seen);
  await page.locator('.ts-opt:not([disabled])').evaluateAll((els) => els.sort((x, y) => +x.getAttribute('data-choice') - +y.getAttribute('data-choice'))[0].click());
  await page.waitForSelector('.ts-result');
  await page.click('.ts-adv__back');
  await playScenario(page, seen);
  await page.waitForSelector('.ts-mission__start');
  await page.click('.ts-leave');
  await page.waitForSelector('.ts-campus');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  await page.click('.ts-start__menu');
  await page.waitForSelector('.ts-campus');
  await page.click('.t-pin--next');
  await page.waitForSelector('.ts-session__resume');
  await page.click('.ts-session__resume');
  await page.waitForSelector('.ts-mission__start');
  check(true, 'resumed session 2 at its next moment after a reload');
  const n2 = 1 + (await playToEnding(page, seen));
  check(n2 >= 4 && n2 <= 10, `session 2: played ${n2} scenarios (4-10)`);
  const two = await closeSession(page);
  check(two.path.length === n2 && two.path[0] === 'L01', 'session 2 path recorded from the hub');
  await shot('10-closing-2');
  // Replay this session: a new play on the same seed, straight into the hub
  await page.click('.ts-end__replay');
  await page.waitForSelector('.ts-cine--morning');
  await page.click('.ts-cine--morning .ts-cine__skip');
  await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
  const rs = await page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /teacher[:_]universe[:_]v1$/.test(k)) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
    }
    return null;
  });
  check(!!rs && rs.inSession && rs.history.length === 2 && rs.seed === rs.history[1].seed, 'Replay this session: same seed as session 2');
  await leaveLesson(page);
  await page.waitForSelector('.ts-campus');
  await page.click('[data-loc="library"]');
  await page.waitForSelector('.ts-page[data-session="2"]');
  check(await count(page, '.ts-page[data-session]') === 2, 'notebook lists both sessions');
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');
  check(seen.size >= 3, 'interactions used: ' + [...seen].join(', '));

  const hx = await page.evaluate(() => window.__tokiHaptics || []);
  check(['tap', 'decide', 'success'].every((k) => hx.includes(k)), `haptics: selection on taps, impact on decisions, success on tools / endings (${[...new Set(hx)].join(', ')})`);
  // the analytics queue persists across the reload (no PROGRESS_URL here, so nothing is sent)
  const events = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('toki:teacher:events') || '[]').map((e) => e.name); } catch { return []; } });
  for (const n of ['game_open', 'language_change', 'accessibility_setting_change', 'scenario_enter', 'hotspot_tap', 'evidence_reveal', 'choice_commit', 'tool_discovered', 'scenario_complete', 'ending_reached', 'replay_started', 'resume_success']) {
    check(events.includes(n), 'analytics: ' + n);
  }
  check(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  return `${one.path.join('>')}>${one.ending} | ${two.path.join('>')}>${two.ending}`;
}

/** A second seed whose path covers the remaining interaction types (hint, match, order). */
async function coverage(seed, expect) {
  console.log(`\n[interactions · seed ${seed}]`);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + `?mode=teacher&seed=${seed}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); } catch { /* ignore */ } });
  await page.goto(BASE + `?mode=teacher&seed=${seed}`, { waitUntil: 'networkidle' });
  await page.click('.ts-start__new');
  await page.waitForSelector('.ts-cine--opening');
  await page.click('.ts-cine__skip');
  const seen = new Set();
  await playToEnding(page, seen);
  await page.screenshot({ path: join(SHOTS, `qa-ending-${seed}.png`) });
  const qa = await closeSession(page);
  if (expect.trigger) check(qa.path.join('>').includes('F01>R05'), 'F01 triggers R05 Quiet Confidence (not in any pool)');
  for (const t of expect.types) check(seen.has(t), `interaction played: ${t} (seed ${seed})`);
  check(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
}

/** Leave a lesson in play: Back asks once ("your place is saved"), the second press leaves. */
async function leaveLesson(page) {
  await page.click('.ts-leave');
  await page.waitForTimeout(150);
  if (!(await count(page, '.ts-campus'))) await page.click('.ts-leave');
  await page.waitForSelector('.ts-campus');
}

/** R2-05: no "Toki" in the teacher game's visible text or tab title. */
const noTokiText = (page) => page.evaluate(() => !/toki|توكي/i.test(document.body.innerText + ' ' + document.title));
/** No Toki in the teacher game: no image or background that names him. */
const noToki = (page) => page.evaluate(() => {
  const urls = [...document.images].map((i) => i.getAttribute('src') || '');
  for (const e of document.querySelectorAll('*')) { const b = getComputedStyle(e).backgroundImage; if (b && b !== 'none') urls.push(b); }
  return urls.every((u) => !/toki(?!-quest)|mascot/i.test(u));
});
/**
 * Premium tags point at their student: the stem within ±10 px of the figure's centre and under its pill
 * (the pill is centred on the figure unless it is clamped to the edge or slid off a neighbour), and the
 * pill above the head (below the chin when the HUD is above it).
 */
const tagPlacement = (page) => page.evaluate(() => [...document.querySelectorAll('.ts-scene .ps-tag[data-target]')].map((t) => {
  const pill = t.querySelector('.ps-tag__pill').getBoundingClientRect();
  const stem = t.querySelector('.ps-tag__stem').getBoundingClientRect();
  const scene = document.querySelector('.ts-scene').getBoundingClientRect();
  const fx = +t.getAttribute('data-fx') + scene.left, hy = +t.getAttribute('data-hy') + scene.top;
  const sc = (stem.left + stem.right) / 2;
  const below = t.classList.contains('is-below');
  const place = t.getAttribute('data-place');
  const hx = +t.getAttribute('data-hx') + scene.left;
  const side = place === 'side-l' || place === 'side-r';
  // beside the head: centred at head.y - 8 (±6), ending 10 px short of the head (±4)
  const sideOk = side && Math.abs((pill.top + pill.bottom) / 2 - (hy - 8)) <= 6 && (place === 'side-l' ? Math.abs(pill.right - (hx - 10)) <= 4 : Math.abs(pill.left - (hx + 10)) <= 4);
  const dotOk = place === 'dot' && Math.abs((pill.left + pill.right) / 2 - hx) <= 4 && Math.abs((pill.top + pill.bottom) / 2 - hy) <= 4 && t.getBoundingClientRect().height >= 44;
  return { id: t.getAttribute('data-target'), place, fx: Math.round(fx - scene.left), inFrame: fx >= scene.left + 24 && fx <= scene.right - 24,
    ok: place === 'dot' ? dotOk : side ? sideOk : Math.abs(sc - fx) <= 10 && sc > pill.left + 8 && sc < pill.right - 8 && (below ? pill.top >= hy : pill.bottom <= hy + 1) };
}));
/** R4-02: no tag pill touches the header (title + eyebrow, back, bell). */
const tagsOnHeader = (page) => page.evaluate(() => {
  const hb = ['.ts-adv__heading', '.ts-leave', '.ts-adv__clock'].map((s) => document.querySelector(s)).filter(Boolean).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
  return [...document.querySelectorAll('.ts-scene .ps-tag[data-target]')].filter((t) => {
    const b = t.querySelector('.ps-tag__pill').getBoundingClientRect();
    return hb.some((h) => b.left < h.right && h.left < b.right && b.top < h.bottom && h.top < b.bottom);
  }).map((t) => t.getAttribute('data-target') + ':' + t.getAttribute('data-place'));
});
/** R4-02: every scenario title in the header; the tags re-place around it; none touches it. */
async function tagsClearAllTitles(page, tag, lang) {
  const bad = [];
  const keep = await page.locator('.ts-adv__title').textContent();
  for (const [en, ar] of TITLES) {
    await page.evaluate((t) => { document.querySelector('.ts-adv__title').textContent = t; }, lang === 'ar' ? ar : en);
    await page.waitForTimeout(120);
    const hits = await tagsOnHeader(page);
    if (hits.length) bad.push(`${lang === 'ar' ? ar : en} (${hits.join(', ')})`);
  }
  await page.evaluate((t) => { document.querySelector('.ts-adv__title').textContent = t; }, keep);
  check(bad.length === 0, `${tag}: with each of the ${TITLES.length} titles, no name tag touches the header (R4-02)` + (bad.length ? ': ' + bad.join(' | ') : ''));
}
/** R4-02 sweep on a short phone: hub with every title, tags clear the header. */
async function headerSweep(w, h, lang) {
  const tag = `${w}×${h} ${lang}`;
  console.log(`\n[header sweep ${tag}]`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: lang === 'ar' ? 'ar-AE' : 'en-US' });
  const page = await ctx.newPage();
  lastPage = page;
  const url = BASE + '?mode=teacher&seed=6&filmspeed=8';
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); } catch { /* ignore */ } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  if (await page.evaluate(() => document.documentElement.lang) !== lang) { await page.click('.ts-start__lang'); await page.waitForTimeout(150); }
  await page.click('.ts-start__new');
  await page.waitForSelector('.ts-cine--opening');
  await page.click('.ts-cine__skip');
  await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
  await page.waitForTimeout(300);
  const kids = await tagPlacement(page);
  check(kids.every((k) => k.ok), `${tag}: tags placed (${kids.map((k) => k.id + ':' + k.place).join(' ')})`);
  check((await tagsOnHeads(page)).length === 0, `${tag}: no tag on another student's head`);
  await tagsClearAllTitles(page, tag, lang);
  await page.screenshot({ path: join(SHOTS, `sweep-${w}x${h}-${lang}.png`) });
  await browser.close();
}
/** R3-01: no tag's pill covers another tagged student's head (22 px circle). */
const tagsOnHeads = (page) => page.evaluate(() => {
  const scene = document.querySelector('.ts-scene').getBoundingClientRect();
  const tags = [...document.querySelectorAll('.ts-scene .ps-tag[data-target]')];
  const heads = tags.map((t) => ({ id: t.getAttribute('data-target'), x: +t.getAttribute('data-hx') + scene.left, y: +t.getAttribute('data-hy') + scene.top }));
  const hits = [];
  for (const t of tags) {
    const b = t.querySelector('.ps-tag__pill').getBoundingClientRect();
    for (const h of heads) {
      if (h.id === t.getAttribute('data-target')) continue;
      const cx = Math.max(b.left, Math.min(h.x, b.right)), cy = Math.max(b.top, Math.min(h.y, b.bottom));
      if ((cx - h.x) ** 2 + (cy - h.y) ** 2 < 22 * 22) hits.push(t.getAttribute('data-target') + '→' + h.id);
    }
  }
  return hits;
});
/** Visible name labels in the scene (students' tags and object rings). */
const sceneLabels = (page) => page.locator('.ts-scene .ps-tag__pill, .ts-scene .ps-ring__in').evaluateAll((els) => els
  .filter((e) => e.offsetParent && getComputedStyle(e).display !== 'none')
  .map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent, id: e.getAttribute('data-label'), l: r.left, r: r.right, t0: r.top, b: r.bottom }; }));
const overlaps = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t0 < b.b - 1 && b.t0 < a.b - 1;
async function saveEdit(page, fn) {
  await page.evaluate((src) => {
    const f = new Function('s', src);
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /teacher[:_]v1$/.test(k)) { const v = JSON.parse(localStorage.getItem(k)); f(v); localStorage.setItem(k, JSON.stringify(v)); }
    }
  }, fn);
}

/**
 * Layout pass (docs/design/review/layout): L-01 … L-08 at 320×568, 390×844,
 * 412×915 in EN and AR. Seed 6 (L01 → L05 sort). Fresh save each time.
 */
async function layout(w, h, lang) {
  const tag = `${w} ${lang}`;
  console.log(`\n[layout ${w}×${h} ${lang}]`);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: lang === 'ar' ? 'ar-AE' : 'en-US' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const shot = (n) => page.screenshot({ path: join(SHOTS, `layout-${w}-${lang}-${n}.png`) });
  const url = BASE + '?mode=teacher&seed=6&filmspeed=8';
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); } catch { /* ignore */ } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  if (await page.evaluate(() => document.documentElement.lang) !== lang) { await page.click('.ts-start__lang'); await page.waitForTimeout(150); }
  // R3-02 (Layla's headers-rc3 logic): every scenario title in the live header, ≤2 lines, nothing cut,
  // clear of the bell pill and the back button, eyebrow on one line
  const allTitlesFit = async () => {
    const res = await page.evaluate(([titles, ar]) => {
      const el = document.querySelector('.ts-adv__title'); const keep = el.textContent; const bad = [];
      const box = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
      for (const [en, a] of titles) {
        el.textContent = ar ? a : en;
        const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight), tr = el.getBoundingClientRect();
        const hit = (b) => b && tr.left < b.right - 1 && b.left < tr.right - 1 && tr.top < b.bottom - 1 && b.top < tr.bottom - 1;
        const eb = document.querySelector('.ts-adv__heading .t-eyebrow');
        const lines = Math.round(tr.height / lh);
        if (lines > 2 || el.scrollHeight > el.clientHeight + lh * 0.5 || el.scrollWidth > el.clientWidth + 1 || hit(box('.ts-adv__clock')) || hit(box('.ts-leave')) || (eb && eb.scrollWidth > eb.clientWidth + 1)) bad.push(el.textContent);
      }
      el.textContent = keep;
      return bad;
    }, [TITLES, lang === 'ar']);
    check(res.length === 0, `${tag}: all ${TITLES.length} scenario titles fit the header (≤2 lines, not cut, clear of bell / back) (R3-02)` + (res.length ? ': ' + res.join(' | ') : ''));
  };
  const headerFits = async (where) => {
    const r = await page.evaluate(() => {
      const t = document.querySelector('.ts-adv__title'), e = document.querySelector('.ts-adv__heading .t-eyebrow');
      const lh = parseFloat(getComputedStyle(t).lineHeight);
      const cut = (el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).textOverflow === 'ellipsis';
      const bell = document.querySelector('.ts-bell__label');
      const tb = t.getBoundingClientRect(), say = document.querySelector('.ps-say');
      const sb = say && say.getBoundingClientRect();
      return { lines: Math.round(tb.height / lh), cut: cut(t) || cut(e) || t.scrollHeight > t.clientHeight + lh * 0.5,
        bell: !bell || getComputedStyle(bell).display !== 'none', sayClear: !sb || sb.top >= tb.bottom - 1 || sb.bottom <= tb.top + 1 };
    });
    check(r.lines <= 2 && !r.cut, `${tag}: ${where} header: title in ≤2 lines, nothing cut with an ellipsis (R2-04)`);
    check(r.bell, `${tag}: ${where} header: the bell pill keeps its label (m-B)`);
    check(r.sayClear, `${tag}: ${where} header: the quote bubble clears the title (m-B)`);
  };
  const noHScroll = async (where) => check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${tag}: no horizontal scroll (${where})`);

  // L-06 start: one title; the primary CTA above the fold
  const cta = await page.locator('.ts-start__continue').boundingBox();
  const cta2 = await page.locator('.ts-start__new').boundingBox();
  check(cta.y + cta.height <= h - 16 && cta2.y + cta2.height <= h - 16, `${tag}: both start buttons above the fold (bottoms ${Math.round(cta.y + cta.height)}, ${Math.round(cta2.y + cta2.height)} ≤ ${h - 16}) (R2-01)`);
  check(await noTokiText(page), `${tag}: no "Toki" text on the start screen (R2-05)`);
  check(await count(page, '.ts-start h1') === 1, `${tag}: start title shown once (L-06)`);
  await noHScroll('start');
  await shot('start');

  // L-07 campus HUD (also with Larger text) + L-08 designed empty community
  await page.click('.ts-start__menu');
  await page.waitForSelector('.ts-campus');
  const hud = async (label) => {
    const r = await page.evaluate(() => {
      const box = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
      const me = box('.ps-campus__me'), gear = box('.ts-settings-btn'), pass = box('.ts-pass-btn') || gear, kit = box('.ts-toolkit-btn'), bottom = box('.ts-hud-bottom');
      const els = [...document.querySelectorAll('.ps-pin .ps-pin__pill')];
      const pins = els.map((e) => e.getBoundingClientRect());
      const hits = [];
      for (let i = 0; i < pins.length; i++) for (let j = i + 1; j < pins.length; j++) { const a = pins[i], b = pins[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) hits.push(els[i].parentElement.getAttribute('data-loc') + '/' + els[j].parentElement.getAttribute('data-loc')); }
      const sheetTop = bottom.top, topBar = Math.max(me.bottom, gear.bottom);
      const pinsIn = pins.every((p) => p.top >= topBar - 1 && p.bottom <= sheetTop + 1 && p.left >= -1 && p.right <= window.innerWidth + 1);
      return { me, gear, pass, kit, bottom, hits, pinsIn, rtl: document.documentElement.dir === 'rtl' };
    });
    const meClear = r.rtl ? r.me.left >= Math.max(r.gear.right, r.pass.right) - 0.5 : r.me.right <= Math.min(r.gear.left, r.pass.left) + 0.5;
    check(meClear, `${tag}${label}: teacher card clear of the round buttons (L-07)`);
    check(r.hits.length === 0 && r.pinsIn, `${tag}${label}: campus pins clear of each other, the HUD and the sheet` + (r.hits.length ? ` (${r.hits.join(', ')})` : '') + (r.pinsIn ? '' : ' (a pin outside the band)'));
    check(r.kit.height <= 50, `${tag}${label}: toolkit pill on one line (${Math.round(r.kit.height)} px) (L-07)`);
    check(r.bottom.bottom <= h + 1, `${tag}${label}: campus bottom cards on screen (${Math.round(r.bottom.bottom)} ≤ ${h}) (L-07)`);
  };
  await hud('');
  const links = await page.evaluate(() => [...document.querySelectorAll('.ps-sheet__btn')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
  check(links.length === 0, `${tag}: campus quick links fit (Toolkit / Library / Store)` + (links.length ? ': ' + links.join(', ') : ''));
  check(/Toolkit|الأدوات/.test(await page.locator('.ts-toolkit-btn').innerText()) && /\d/.test(await page.locator('.ts-toolkit-btn').getAttribute('aria-label')), `${tag}: the toolkit link says "Toolkit"; the count is in its label`);
  await noHScroll('campus');
  await shot('campus');
  await page.click('.ts-settings-btn');
  await page.click('.ts-open-a11y');
  await page.click('[data-setting="largeText"]');
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');
  await hud(' (Larger text)');
  await shot('campus-large');
  await page.click('.ts-settings-btn');
  await page.click('.ts-open-a11y');
  await page.click('[data-setting="largeText"]');
  await page.click('.ts-back');
  await page.waitForSelector('.ts-campus');
  await page.click('[data-loc="community"]');
  await page.waitForSelector('.ts-community');
  check(await count(page, '.ts-comm-empty .ts-cls__svg') === 1 && await count(page, '.ts-comm-empty .ts-comm-empty__back') === 1, `${tag}: community empty state is designed (scene, sentence, back) (L-08)`);
  await page.click('.ts-comm-empty__back');
  await page.waitForSelector('.ts-campus');

  // a new lesson on seed 6: L01 hub
  await page.click('.t-pin--next');
  await page.waitForSelector('.ts-cine--opening');
  await page.click('.ts-cine__skip');
  await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
  await page.waitForTimeout(300);
  // L-01: discs above heads, labels centred under each figure, nothing overlaps
  const kids = await tagPlacement(page);
  const onHeads = await tagsOnHeads(page);
  check(onHeads.length === 0, `${tag}: no name tag covers another student's head (R3-01)` + (onHeads.length ? ' ' + onHeads.join(', ') : '') + ' [' + kids.map((k) => k.id + ':' + k.place).join(' ') + ']');
  await allTitlesFit();
  // Omar rc3: on short phones the objects are reached through the chips under the rows: tappable, ≥44 px, not covered
  const chips = await page.evaluate(() => [...document.querySelectorAll('.ps-obj[data-obj]')].map((e) => {
    e.scrollIntoView({ block: 'center' });
    const r = e.getBoundingClientRect();
    const top = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    return { id: e.getAttribute('data-obj'), ok: r.height >= 44 && r.width >= 44 && !!top && (top === e || e.contains(top)) };
  }));
  await page.evaluate(() => window.scrollTo(0, 0));
  check(chips.length >= 1 && chips.every((c) => c.ok), `${tag}: object chips (${chips.map((c) => c.id).join(', ')}) are tappable, ≥44 px`);
  if (h <= 640) await tagsClearAllTitles(page, tag, lang);
  else check((await tagsOnHeader(page)).length === 0, `${tag}: no name tag touches the header (R4-02)`);
  check(kids.every((k) => k.inFrame), `${tag}: every tagged student is inside the frame, figure x in [24, W-24] (R2-02)` + kids.filter((k) => !k.inFrame).map((k) => ` ${k.id} ${k.fx}`).join(''));
  check(h > 640 || await count(page, '.ts-scene .ps-ring:visible') === 0, `${tag}: short phone: the object ring lives in the panel only (R2-02)`);
  check(await noTokiText(page), `${tag}: no "Toki" text on the hub (R2-05)`);
  const hubThought = await page.locator('.ps-thought').textContent();
  check(kids.length === 3 && kids.every((k) => k.ok), `${tag}: each name tag centred on its student (±10 px), above the head (L-01)` + kids.filter((k) => !k.ok).map((k) => ' ' + k.id).join(''));
  const hot = await page.evaluate(() => [...document.querySelectorAll('.ts-scene .t-hot')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length);
  check(hot === 0, `${tag}: scene tap targets ≥44 px`);
  const underHud = await page.evaluate(() => {
    const top = Math.max(...[...document.querySelectorAll('.ts-adv__heading, .ts-adv__back')].map((e) => e.getBoundingClientRect().bottom));
    return [...document.querySelectorAll('.ts-scene .ps-tag__pill, .ts-scene .ps-ring__in')].filter((e) => e.offsetParent && e.getBoundingClientRect().top < top - 1).length;
  });
  check(underHud === 0, `${tag}: scene tags never under the title / back HUD`);
  const labels = await sceneLabels(page);
  const hits = [];
  for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) if (overlaps(labels[i], labels[j])) hits.push(labels[i].t + '/' + labels[j].t);
  check(labels.length === (h > 640 ? 4 : 3) && hits.length === 0, `${tag}: scene tags and the object ring clear of each other (L-01)${hits.length ? ': ' + hits.join(', ') : ''}`);
  const sc = await page.locator('.ts-scene').boundingBox();
  const outside = labels.filter((b) => !(b.l >= sc.x - 1 && b.r <= sc.x + sc.width + 1 && b.t0 >= sc.y - 1 && b.b <= sc.y + sc.height + 1));
  check(outside.length === 0, `${tag}: scene labels inside the scene (L-01)` + outside.map((b) => ` ${b.t} [${Math.round(b.l)},${Math.round(b.t0)}–${Math.round(b.r)},${Math.round(b.b)}] in [${Math.round(sc.x)},${Math.round(sc.y)}–${Math.round(sc.x + sc.width)},${Math.round(sc.y + sc.height)}]`).join(''));
  // L-02: title up to two lines, never clipped mid-word with an ellipsis; eyebrow on one line
  const head = await page.evaluate(() => {
    const t = document.querySelector('.ts-adv__title'), e = document.querySelector('.ts-adv__heading .t-eyebrow');
    const lh = parseFloat(getComputedStyle(t).lineHeight);
    // a clamped-away line would add a whole line height; a few px is glyph ink, not lost text
    return { lines: Math.round(t.getBoundingClientRect().height / lh), clipped: t.scrollHeight > t.clientHeight + lh * 0.5, eyebrowLines: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)) };
  });
  check(!head.clipped && head.lines <= 2, `${tag}: scenario title fits (${head.lines} line(s)) (L-02)`);
  check(head.eyebrowLines === 1, `${tag}: session eyebrow on one line (L-02)`);
  await headerFits('L01');
  await shot('l01');
  // L-03: open a student with clue cards
  await page.locator('[data-target="ahmed"]').click();
  await page.waitForSelector('.ts-clues');
  await page.evaluate(() => window.scrollTo(0, 0));
  await headerFits('L01 Ahmed');
  const clueCheck = async (state) => {
    const r = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.ts-clues > .t-clue')];
      const tops = cards.map((c) => c.getBoundingClientRect().top);
      const stacked = cards.length > 1 && Math.abs(cards[0].getBoundingClientRect().left - cards[1].getBoundingClientRect().left) < 2;
      const over = [...document.querySelectorAll('.ts-clues .t-clue__label, .ts-clues .t-clue__text, .ts-clues .t-clue__hint, .ts-clues .t-clue')]
        // clipped = cut by an overflow box (ink overflow of visible text is not clipping)
        .filter((e) => e.offsetParent && getComputedStyle(e).overflow !== 'visible' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1))
        .map((e) => `${e.className.split(' ')[0]} ${e.scrollWidth}x${e.scrollHeight}/${e.clientWidth}x${e.clientHeight}`);
      const spill = cards.some((c) => { const cr = c.getBoundingClientRect(); return [...c.querySelectorAll('.t-clue__label')].some((l) => { if (!l.offsetParent) return false; const lr = l.getBoundingClientRect(); return lr.left < cr.left - 1 || lr.right > cr.right + 1; }); });
      return { aligned: stacked || Math.max(...tops) - Math.min(...tops) <= 1, over, spill };
    });
    check(r.aligned, `${tag}: evidence card tops aligned (${state}) (L-03)`);
    check(r.over.length === 0 && !r.spill, `${tag}: evidence card text fits inside the cards (${state}) (L-03)` + (r.over.length ? ' ' + r.over.join(', ') : ''));
  };
  await clueCheck('closed');
  check(await count(page, '.ts-opt:not([disabled])') === 0, `${tag}: choices locked before any evidence`);
  await page.locator('.ts-clues .t-clue:not(.is-open)').first().click();
  await page.waitForTimeout(250);
  check(await count(page, '.ts-opt:not([disabled])') >= 1, `${tag}: choices unlock after the first clue (detective play)`);
  check(await count(page, '.ts-profile [data-profile]') === 1, `${tag}: the day's evidence profile is named on the student card`);
  while (await count(page, '.ts-clues .t-clue:not(.is-open)')) { await page.locator('.ts-clues .t-clue:not(.is-open)').first().click(); await page.waitForTimeout(60); }
  await page.waitForTimeout(350);
  await clueCheck('open');
  await shot('evidence');
  // finish the hub, then L05 (sort) for L-04
  await page.locator('.ts-opt:not([disabled])').evaluateAll((els) => els.sort((x, y) => +x.getAttribute('data-choice') - +y.getAttribute('data-choice'))[0].click());
  await page.waitForSelector('.ts-result');
  await page.click('.ts-adv__back');
  const seen = new Set();
  await playScenario(page, seen); // the rest of the hub
  await page.waitForSelector('.ts-mission__start');
  // QA M1: the XP toast is on screen and styled
  const toast = await page.waitForSelector('.t-toast', { timeout: 3000 }).then(() => page.evaluate(() => {
    const e = document.querySelector('.t-toast'); const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return { inView: r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth, bg: cs.backgroundColor };
  })).catch(() => null);
  check(!!toast && toast.inView && toast.bg !== 'rgba(0, 0, 0, 0)' && toast.bg !== 'transparent', `${tag}: toast visible and styled (QA M1)` + (toast ? ` ${toast.bg}` : ' (none)'));
  await page.click('.ts-mission__start');
  await page.waitForSelector('.ts-chips');
  // R2-03: this scenario's own thought, and amber "Look" only where a look is needed
  const panel = await page.evaluate(() => ({
    thought: (document.querySelector('.ps-thought') || {}).textContent || '',
    amber: document.querySelectorAll('.ps-row .ps-pill:not(.is-done)').length,
    needs: document.querySelectorAll('.ps-row.is-new').length,
    quiet: [...document.querySelectorAll('.ps-row.is-quiet')].every((r) => !r.querySelector('.ps-pill') && Math.abs(parseFloat(getComputedStyle(r).opacity) - 0.72) < 0.01),
  }));
  check(panel.thought && panel.thought !== hubThought, `${tag}: Mariam's thought comes from this scenario (R2-03)`);
  check(panel.amber === panel.needs && panel.quiet, `${tag}: amber Look only on the student who needs it, quiet rows have no pill (R2-03)`);
  await headerFits('L05');
  check((await tagsOnHeader(page)).length === 0, `${tag}: L05: no name tag touches the header (R4-02)`);
  await page.locator('.t-hot--needs:visible, .ps-obj.is-new').first().click();
  await page.waitForSelector('.ts-int--buckets');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  await headerFits('L05 task');
  const sortCheck = async (state) => {
    const r = await page.evaluate(() => {
      const bins = [...document.querySelectorAll('.ts-bucket')].map((b) => b.getBoundingClientRect());
      const cards = [...document.querySelectorAll('.ts-int--buckets .t-practice')].filter((e) => e.offsetParent);
      const over = cards.filter((e) => e.scrollWidth > e.clientWidth + 1).length;
      const words = cards.filter((e) => { const r = e.getBoundingClientRect(); return [...e.querySelectorAll('*')].some((c) => { const cr = c.getBoundingClientRect(); return cr.width && (cr.left < r.left - 1 || cr.right > r.right + 1); }); }).length;
      const cols = new Set(bins.map((b) => Math.round(b.left))).size;
      return { n: bins.length, cols, minW: Math.min(...bins.map((b) => b.width)), over, words, wide: window.innerWidth };
    });
    if (r.wide < 480) check(r.cols <= 2 && r.minW >= 110, `${tag}: sort buckets in a 2-column grid (${r.cols} cols, min ${Math.round(r.minW)} px) (L-04)`);
    check(r.over === 0 && r.words === 0, `${tag}: sort cards' text inside the cards (${state}) (L-04)`);
  };
  await sortCheck('tray');
  await shot('sort');
  const fitCard = page.locator('.ts-tray-cards [data-card]:not([data-fit=""])').first();
  const fit = await fitCard.getAttribute('data-fit');
  await fitCard.click();
  await page.click(`[data-place="${fit}"]`);
  await sortCheck('placed');
  await leaveLesson(page);
  await page.waitForSelector('.ts-campus');

  // L-05: Term Pass with claimable rewards
  await saveEdit(page, 's.pass = Object.assign({}, s.pass, { stage: 8 });');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  await page.click('.ts-start__menu');
  await page.waitForSelector('.ts-campus');
  await page.click('.ts-pass-btn');
  await page.waitForSelector('.t-pass-card');
  const pass = await page.evaluate(() => [...document.querySelectorAll('.t-pass-card')].filter((c) => c.offsetParent).map((c) => {
    const claim = c.querySelector('.t-pass-claim');
    const kids = [...c.querySelectorAll('.t-pass-card__title, .ts-pass-kind, .t-pass-card__art')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
    const cr = claim && claim.getBoundingClientRect();
    return { claim: !!claim, clipped: c.scrollHeight > c.clientHeight + 1, overlap: !!cr && kids.some((k) => k.bottom > cr.top + 0.5 && k.top < cr.bottom) };
  }));
  check(pass.some((p) => p.claim), `${tag}: Term Pass has claimable cards in this state`);
  check(pass.every((p) => !p.clipped), `${tag}: Term Pass cards grow with their text (L-05)`);
  check(pass.every((p) => !p.overlap), `${tag}: Claim never covers a card's text (L-05)`);
  check(await noTokiText(page), `${tag}: no "Toki" text on the Term Pass (R2-05)`);
  check(await page.evaluate(() => [...document.querySelectorAll('.t-pass-claim')].every((e) => e.getBoundingClientRect().height >= 44)), `${tag}: Claim ≥44 px (m-D)`);
  await noHScroll('term pass');
  await shot('termpass');
  check(errors.length === 0, `${tag}: no page errors` + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
}

async function coach() {
  console.log('\n[coach mode]');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + '?mode=coach', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  check(await count(page, '.title-screen__cta') === 1, 'coach title screen opens');
  check(await count(page, '.teacher-app') === 0, 'teacher app not mounted in coach mode');
  await page.goto(BASE + '?mode=teacher', { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  check(true, '?mode=teacher returns to the teacher game');
  check(errors.length === 0, 'no page errors in coach mode');
  await browser.close();
}

try {
  await waitUp();
  if (!process.env.LAYOUT_ONLY) {
    const en = process.env.SKIP_EN ? null : await run('en');
    if (process.env.ONLY_EN) throw new Error('ONLY_EN: stop after the EN run');
    const ar = await run('ar');
    console.log('');
    check(en === ar, `same seed → same path in EN and AR (${en})`);
    // arc 1/2/1 + E05, one random per session: two seeds cover the rest
    await coverage(6, { types: ['sort', 'hint', 'order', 'match'] }); // L01 → L05 → F04 → F05 → E01 → E05
    await coverage(37, { types: ['sort', 'pattern', 'hint'], trigger: true }); // L01 → L05 → F01 → R05 → F04 → E03 → E05
  }
  for (const [w, h] of [[320, 568], [360, 740], [375, 812], [390, 844], [412, 915]]) for (const lang of ['en', 'ar']) await layout(w, h, lang);
  for (const lang of ['en', 'ar']) await headerSweep(360, 640, lang);
  check(shuffledSeen.total < 10 || shuffledSeen.n / shuffledSeen.total > 0.3, `options are shuffled per encounter: ${shuffledSeen.n} of ${shuffledSeen.total} encounters out of data order (M-2)`);
  await coach();
} catch (e) {
  failures++;
  console.error(e);
  try { if (lastPage) await lastPage.screenshot({ path: join(SHOTS, 'failure.png') }); } catch { /* ignore */ }
} finally {
  stop();
}
console.log(failures ? `\nteacher e2e: ${failures} failure(s)` : '\nteacher e2e: all passed');
process.exit(failures ? 1 : 0);
