/**
 * Matrix run: viewport × language × reduced motion, one seeded full session
 * per cell (start → campus → settings → a11y → opening (watch or skip) → L01
 * hub, every hotspot → scenarios → ending (watch or skip) → end card → Replay
 * or Play new → campus sub-screens), auditing every screen.
 *   node docs/qa/harness/matrix.mjs [cellFilter]
 * Writes $SHOTS/matrix.json.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pw, VIEWPORTS, SHOTS, watch, audit, count, solve, solvePuzzle, READY, freshTeacher, setLang, universeSave } from './lib.mjs';

const RANDOM = (process.env.RANDOM_SEEDS || '').split(',').filter(Boolean).map(Number);
const SEEDS = [6, 32, ...RANDOM];
const cells = [];
let k = 0;
for (const vp of Object.keys(VIEWPORTS)) for (const lang of ['en', 'ar']) for (const rm of [false, true]) {
  cells.push({ id: `${vp}-${lang}-${rm ? 'rm' : 'mo'}`, vp, lang, rm, seed: SEEDS[k % SEEDS.length], watchOpening: k % 2 === 0, watchEnding: k % 3 === 0, endAction: k % 2 ? 'new' : 'replay' });
  k++;
}
const filter = process.argv[2];
const todo = cells.filter((c) => !filter || c.id.includes(filter));

async function hubAll(page, seen, cell, rec, snap) {
  // L01: tap every hotspot (students and objects), not only the pulsing ones
  if (await count(page, '.ts-mission__start')) await page.click('.ts-mission__start');
  await page.waitForSelector('.ts-chips');
  const ids = await page.locator('.ts-scene .t-hot').evaluateAll((els) => els.map((e) => e.getAttribute('data-target')));
  rec.hubHotspots = ids.length;
  rec.hubNoLabel = await page.locator('.ts-scene .t-hot').evaluateAll((els) => els.filter((e) => !(e.getAttribute('aria-label') || '').trim()).length);
  await snap('l01-hub');
  for (const id of ids) {
    const h = page.locator(`.ts-scene .t-hot[data-target="${id}"]`);
    if (!(await h.count())) { rec.notes.push(`hub hotspot ${id} vanished`); continue; }
    await h.click();
    await page.waitForTimeout(150);
    await solve(page, seen);
    const opts = page.locator('.ts-opt:not([disabled])');
    if (await count(page, '.ts-puzzle')) { await snap('puzzle', true); rec.puzzle = await solvePuzzle(page); seen.add('puzzle'); }
    if (await opts.count()) {
      await opts.first().click();
      await page.waitForSelector('.ts-puzzle, .ts-result', { timeout: 8000 });
      if (await count(page, '.ts-puzzle')) { await page.waitForTimeout(300); await snap('puzzle', true); rec.puzzle = await solvePuzzle(page); seen.add('puzzle'); }
      await page.waitForSelector('.ts-result', { timeout: 8000 });
    }
    if (await count(page, '.ts-adv__back')) await page.click('.ts-adv__back');
    await page.waitForTimeout(120);
    rec.hubTapped.push(id);
  }
  // follow-ups: a hotspot that still pulses after its first look (second event on the same student)
  for (let g = 0; g < 8 && !(await count(page, '.ts-scn__continue')) && await count(page, '.t-hot--needs'); g++) {
    const t = await page.locator('.t-hot--needs').first().getAttribute('data-target');
    rec.hubFollowUps.push(t);
    await page.locator('.t-hot--needs').first().click();
    await page.waitForTimeout(150);
    await solve(page, seen);
    const o = page.locator('.ts-opt:not([disabled])');
    if (await o.count()) { await o.first().click(); await page.waitForSelector('.ts-puzzle, .ts-result', { timeout: 8000 }); if (await count(page, '.ts-puzzle')) { await page.waitForTimeout(300); await solvePuzzle(page); } }
    if (await count(page, '.ts-adv__back')) await page.click('.ts-adv__back');
    await page.waitForTimeout(120);
  }
  await page.waitForSelector('.ts-scn__continue', { timeout: 5000 });
  await page.click('.ts-scn__continue');
  await page.waitForTimeout(250);
}

async function runCell(cell) {
  const browser = await pw.chromium.launch();
  const V = VIEWPORTS[cell.vp];
  const ctx = await browser.newContext({ viewport: V.viewport, deviceScaleFactor: V.deviceScaleFactor, isMobile: V.isMobile, hasTouch: V.hasTouch, locale: cell.lang === 'ar' ? 'ar-AE' : 'en-US', reducedMotion: cell.rm ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const log = watch(page);
  const rec = { ...cell, audits: {}, notes: [], hubTapped: [], hubFollowUps: [], seen: [], path: [], ending: null, ok: true };
  const contrast = cell.vp === 'i12';
  const snap = async (name, full = false) => {
    rec.audits[name] = await audit(page, { contrast });
    await page.screenshot({ path: join(SHOTS, `${cell.id}-${name}.png`), fullPage: full });
  };
  try {
    await freshTeacher(page, `seed=${cell.seed}&filmspeed=8`);
    await setLang(page, cell.lang);
    rec.dir = await page.evaluate(() => document.documentElement.dir);
    await snap('start', true);
    await page.click('.ts-start__menu');
    await page.waitForSelector('.ts-campus'); await page.waitForTimeout(300);
    await snap('campus');
    await page.click('.ts-settings-btn'); await page.waitForTimeout(250);
    await snap('settings');
    await page.click('.ts-open-a11y'); await page.waitForSelector('.ts-switch');
    await page.click('[data-setting="largeText"]'); await page.waitForTimeout(150);
    await snap('a11y-large', true);
    rec.audits['a11y-large'].largeOn = await count(page, '.teacher-app.ts-large-text');
    await page.click('[data-setting="largeText"]');
    await snap('a11y');
    await page.click('.ts-back'); await page.waitForSelector('.ts-campus');

    // opening
    await page.click('.t-pin--next');
    await page.waitForSelector('.ts-cine--opening');
    rec.openingStill = await count(page, '.ts-cine--opening.is-still');
    await snap('opening');
    if (cell.watchOpening) {
      const beats = [];
      for (let i = 0; i < 80 && await count(page, '.ts-cine--opening'); i++) {
        const b = await page.locator('.ts-cine--opening').getAttribute('data-beat').catch(() => null);
        if (b && beats[beats.length - 1] !== b) { beats.push(b); if (b === 'OPEN-03' || b === 'OPEN-04') await snap(b.toLowerCase()); }
        await page.waitForTimeout(120);
      }
      rec.openingBeats = beats;
    } else await page.click('.ts-cine--opening .ts-cine__skip');
    await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]', { timeout: 15000 });

    // session
    const seen = new Set();
    const auditedTypes = new Set();
    const onOpen = async (t) => { if (!auditedTypes.has(t)) { auditedTypes.add(t); await snap('int-' + t); } };
    await hubAll(page, seen, cell, rec, snap);
    let n = 1;
    for (let i = 0; i < 14; i++) {
      await page.waitForSelector(READY, { timeout: 15000 });
      if (await count(page, '.ts-cine--ending')) break;
      if (i === 0) await snap('scenario-card');
      const { playScenario } = await import('./lib.mjs');
      await playScenario(page, seen, { onOpen });
      n++;
    }
    await page.waitForSelector('.ts-cine--ending');
    rec.scenarios = n;
    rec.seen = [...seen];
    rec.ending = await page.locator('.ts-cine--ending').getAttribute('data-ending');
    rec.endingStill = await count(page, '.ts-cine--ending.is-still');
    await snap('ending');
    if (!cell.watchEnding && await count(page, '.ts-cine--ending .ts-cine__skip')) await page.click('.ts-cine--ending .ts-cine__skip').catch(() => {});
    await page.waitForSelector('.ts-endcard', { timeout: 20000 });
    await page.waitForTimeout(300);
    await snap('endcard', true);
    rec.path = await page.locator('.ts-closing .ts-path__chip').evaluateAll((els) => els.map((e) => e.getAttribute('data-code')));
    rec.xp = await page.locator('.ts-endcard .t-xp').innerText();
    const before = await universeSave(page);
    await page.click(cell.endAction === 'new' ? '.ts-end__new' : '.ts-end__replay');
    await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]', { timeout: 10000 });
    const after = await universeSave(page);
    rec.endAction = { action: cell.endAction, inSession: after.inSession, session: after.session, sameSeed: after.seed === before.history[before.history.length - 1].seed };
    await page.click('.ts-leave');
    await page.waitForSelector('.ts-campus');

    // campus sub-screens
    for (const [name, sel, wait] of [['toolkit', '[data-loc="staffroom"]', '.ts-sub'], ['notebook', '[data-loc="library"]', '.ts-sub'], ['community', '[data-loc="community"]', '.ts-sub'], ['shop', '[data-loc="shop"]', '.ts-sub'], ['pass', '.ts-pass-btn', '.ts-sub']]) {
      await page.click(sel);
      await page.waitForSelector(wait, { timeout: 5000 }).catch(() => rec.notes.push(`${name}: no .ts-sub`));
      await page.waitForTimeout(250);
      await snap(name, true);
      await page.click('.ts-back');
      await page.waitForSelector('.ts-campus');
    }
  } catch (e) {
    rec.ok = false;
    rec.error = String(e).slice(0, 1500);
    await page.screenshot({ path: join(SHOTS, `${cell.id}-FAIL.png`) }).catch(() => {});
  }
  rec.console = log;
  await browser.close();
  console.log(`${rec.ok ? 'ok  ' : 'FAIL'} ${cell.id} seed ${cell.seed} ${rec.path.join('>')} ${rec.ending || ''} ${rec.error || ''} err=${log.errors.length} warn=${log.warnings.length} failed=${log.failed.length}`);
  return rec;
}

const results = [];
const W = Number(process.env.WORKERS || 4);
const queue = [...todo];
await Promise.all(Array.from({ length: W }, async () => { while (queue.length) results.push(await runCell(queue.shift())); }));
results.sort((a, b) => a.id.localeCompare(b.id));
writeFileSync(join(SHOTS, `matrix${filter ? '-' + filter : ''}.json`), JSON.stringify({ seeds: SEEDS, results }, null, 1));
