/**
 * Alef Classroom Quest e2e (Playwright, the pre-installed browsers).
 * Every available mission × EN/AR × 320/390/412:
 *  - an effective path (all four right: 100 XP, readiness 100, Purposeful Launch, achievement),
 *  - a less effective path (all four wrong first: every recovery played, one wrong recovery try first;
 *    0 XP, readiness 52, Developing Practice), with a forced classroom moment (branch event),
 *  - a mixed path at 320/412 (3 right: 75 XP → Purposeful Launch),
 *  - resume: reload mid-mission and Continue at the same step, same option order,
 *  - drag paths (order cards, match lines) at 390,
 *  - layout: no horizontal scroll, targets ≥ 44 px, no Toki anywhere, no answer key in the DOM,
 *  - meta: notebook, Term Pass claims, shop buy + equip, reduced motion,
 *  - layout review quest1: Confirm / Enter / Start on screen without scrolling on every challenge and
 *    recovery (also at 360×740 and 375×812), match tiles never crop a shared scene, the plate camera
 *    keeps moving through a beat (and is still under reduced motion).
 * Run: node tools/quest/e2e.mjs   (SKIP_BUILD=1 to reuse dist/, ONLY=math to limit missions, VPS=390 to limit widths)
 * Screenshots: tools/quest/shots/ (git-ignored).
 */
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHOTS = join(ROOT, 'tools/quest/shots');
mkdirSync(SHOTS, { recursive: true });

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
const KEYS = JSON.parse(/KEYS(.*)/.exec(execSync('npx vite-node tools/quest/dump-keys.ts', { cwd: ROOT, encoding: 'utf8' }))[1])
  // scene-first missions play in the room (tools/quest/e2e-scene.mjs); this suite drives the sheet missions
  .filter((m) => !m.sceneFirst && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id)));
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'pipe', detached: true });
let serverOut = '';
server.stdout.on('data', (d) => { serverOut += d; });
server.stderr.on('data', (d) => { serverOut += d; });
const stop = () => { try { process.kill(-server.pid, 'SIGTERM'); } catch { try { server.kill('SIGTERM'); } catch { /* ignore */ } } };
process.on('exit', stop);
async function waitUp() {
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error('preview exited: ' + serverOut);
    if (/Local:/.test(serverOut)) { try { const r = await fetch(BASE); if (r.ok) return; } catch { /* not yet */ } }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('preview did not start: ' + serverOut);
}

let failures = 0, passes = 0, lastPage = null;
const check = (ok, msg) => { if (ok) { passes++; console.log('  ok   ' + msg); } else { failures++; console.log('  FAIL ' + msg); } };
const count = (page, sel) => page.locator(sel).count();

/* ---------------- page-level checks ---------------- */
const noToki = (page) => page.evaluate(() => {
  const urls = [...document.images].map((i) => i.getAttribute('src') || '');
  return !/toki|توكي/i.test(document.body.innerText + ' ' + document.title) && urls.every((u) => !/toki(?!-quest)/i.test(u));
});
/** The answer key never reaches the DOM: no correctness attributes or words on options. */
const noKeyInDom = (page) => page.evaluate(() => {
  const html = document.querySelector('.qs-mission')?.outerHTML ?? '';
  return !/data-(correct|answer|key|right)=|correctOrder|"pairs"/.test(html);
});
const layoutOk = (page) => page.evaluate(() => {
  const noScroll = document.documentElement.scrollWidth <= window.innerWidth + 1;
  const small = [...document.querySelectorAll('.quest-app button, .quest-app [role="option"]')].filter((e) => {
    const r = e.getBoundingClientRect(); if (!r.width || !e.offsetParent) return false;
    return r.height < 43.5 || r.width < 43.5;
  }).map((e) => e.className + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
  return { noScroll, small };
});
/** Q-01 (layout review quest1): the primary is inside the viewport without scrolling (sticky Confirm bar). */
const primaryInView = (page, sel = '.qs-confirm') => page.waitForTimeout(250).then(() => page.evaluate((s) => {
  const e = document.querySelector(s);
  if (!e) return { ok: true, why: 'none' };
  const r = e.getBoundingClientRect();
  return { ok: r.top >= 0 && r.bottom <= window.innerHeight + 0.5, why: `${s} ${Math.round(r.top)}–${Math.round(r.bottom)} / ${window.innerHeight}` };
}, sel));
/** QA quest2 m-7: Tab through the sheet; no focused control is hidden under the sticky Confirm bar or the HUD. */
async function tabFocusCheck(page, tag) {
  await page.focus('.qs-leave');
  const bad = [];
  let seen = 0;
  for (let k = 0; k < 40; k++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(120);
    const r = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || !a.closest('.qs-mission')) return { done: true };
      if (a.closest('.qs-confirm-bar, .qs-hud, .qs-picker')) return { ok: true };
      const b = a.getBoundingClientRect();
      if (!b.width || !b.height) return { ok: true };
      const bar = document.querySelector('.qs-confirm-bar')?.getBoundingClientRect();
      const hud = document.querySelector('.qs-hud')?.getBoundingClientRect();
      const ok = (!bar || b.bottom <= bar.top + 1) && (!hud || b.top >= hud.bottom - 1) && b.top >= 0 && b.bottom <= window.innerHeight;
      return { ok, why: (a.getAttribute('data-card') || a.getAttribute('data-group') || a.getAttribute('data-response') || a.className).slice(0, 30) + ` ${Math.round(b.top)}–${Math.round(b.bottom)} bar ${bar ? Math.round(bar.top) : '-'}` };
    });
    if (r.done) break;
    seen++;
    if (!r.ok) bad.push(r.why);
  }
  check(seen > 2 && bad.length === 0, `${tag}: Tab focus is never hidden under the Confirm bar or the HUD (${seen} stops)` + (bad.length ? ': ' + bad.slice(0, 3).join(' | ') : ''));
  await page.evaluate(() => window.scrollTo(0, 0));
}
/** Q-02: match tiles never use crops of a shared scene. */
const noSceneFaces = (page) => page.evaluate(() => [...document.querySelectorAll('.qs-mg .qs-faces span')].every((s) => !/art\/scenes\//.test(getComputedStyle(s).backgroundImage + (s.getAttribute('style') || ''))));

/* ---------------- drivers ---------------- */
async function answer(page, c, right, opts = {}) {
  await page.waitForSelector('.qs-confirm', { timeout: 15000 });
  switch (c.kind) {
    case 'mcq': {
      const enabled = await page.locator('.qs-int--mcq .qs-opt:not([disabled])').evaluateAll((els) => els.map((e) => e.getAttribute('data-opt')));
      const id = right ? c.correct : enabled.find((x) => x !== c.correct);
      await page.click(`.qs-int--mcq .qs-opt[data-opt="${id}"]`);
      break;
    }
    case 'order': {
      const target = opts.target ?? (right ? c.correct : [...c.correct].reverse());
      if (opts.drag) await dragOrder(page);
      for (let i = 0; i < target.length; i++) {
        for (let g = 0; g < 6; g++) {
          const cur = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')));
          const at = cur.indexOf(target[i]);
          if (at <= i) break;
          await page.locator(`[data-card="${target[i]}"] .qs-arrow`).first().click();
        }
      }
      break;
    }
    case 'dropdown': {
      const picks = right ? c.correct : [c.all[0].find((x) => x !== c.correct[0]), c.correct[1]];
      if (opts.drag) {
        // QA m-3: focus moves into the picker and Escape closes it
        await page.click('.qs-slot[data-slot="1"]');
        await page.waitForSelector('.qs-choices[data-for="1"]');
        const inside = await page.evaluate(() => !!document.activeElement?.closest('.qs-picker'));
        await page.keyboard.press('Escape');
        await page.waitForTimeout(100);
        check(inside && (await count(page, '.qs-picker')) === 0, 'drop-down picker: focus moves in on open, Escape closes it');
      }
      for (const k of [0, 1]) {
        if (!(await count(page, `.qs-choices[data-for="${k + 1}"]`))) await page.click(`.qs-slot[data-slot="${k + 1}"]`);
        await page.click(`.qs-choices[data-for="${k + 1}"] .qs-choice[data-choice="${picks[k]}"]`);
      }
      break;
    }
    case 'match': {
      const pairs = { ...c.correct };
      if (!right) { const g = Object.keys(pairs); [pairs[g[0]], pairs[g[1]]] = [pairs[g[1]], pairs[g[0]]]; }
      const entries = Object.entries(pairs);
      for (let k = 0; k < entries.length; k++) {
        const [g, r] = entries[k];
        if (opts.drag && k === 0) await dragMatch(page, g, r);
        else { await page.click(`[data-group="${g}"]`); await page.click(`[data-response="${r}"]`); }
      }
      break;
    }
  }
  await page.click('.qs-confirm');
}

async function dragOrder(page) {
  const first = page.locator('[data-card]').first();
  const id = await first.getAttribute('data-card');
  // grab the card by its text (the ▲▼ buttons sit at the end edge, which is the left in RTL)
  const b = await first.locator('.qs-oc__tx').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  for (let k = 1; k <= 10; k++) await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + k * 9);
  await page.mouse.up();
  const after = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')));
  check(after[0] !== id, 'order: dragging a card down moves it (lift, tilt, snap)');
}
async function dragMatch(page, g, r) {
  // bring both ends on screen first (the sheet starts lower under a scene room)
  await page.evaluate(([g, r]) => {
    const a = document.querySelector(`[data-group="${g}"]`).getBoundingClientRect(), b = document.querySelector(`[data-response="${r}"]`).getBoundingClientRect();
    window.scrollBy(0, (Math.min(a.top, b.top) + Math.max(a.bottom, b.bottom)) / 2 - window.innerHeight * 0.45);
  }, [g, r]);
  await page.waitForTimeout(100);
  const a =await page.locator(`[data-group="${g}"]`).boundingBox();
  const b = await page.locator(`[data-response="${r}"]`).boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + a.width / 2 + ((b.x + b.width / 2) - (a.x + a.width / 2)) * k / 8, a.y + a.height / 2 + ((b.y + b.height / 2) - (a.y + a.height / 2)) * k / 8);
  await page.mouse.up();
  check(await count(page, `[data-group="${g}"].is-paired`) === 1 && await count(page, '.qs-line') >= 1, 'match: dragging a line from a group to a response pairs them');
}

/** Campus: tap the classroom's door sign, then "Enter <teacher>'s classroom". */
async function enter(page, id) {
  await page.click(`[data-room="${id}"]`);
  const iv = await primaryInView(page, '.qs-enter');
  check(iv.ok, `campus: "Enter … classroom" is on screen (${iv.why})`);
  await page.click(`.qs-enter[data-play="${id}"]`);
}

async function cont(page) { await page.waitForSelector('.qs-continue', { timeout: 15000 }); await page.click('.qs-continue'); }

/** From the intro to the results along a plan: plan[i] = true (right first) | false (wrong first). */
async function playMission(page, m, plan, { tag, drag = false, shots = false, branch } = {}) {
  await page.waitForSelector('.qs-panel--intro');
  check(await count(page, '.qs-stage .qs-layer') >= 4, `${tag}: the scene has depth layers (camera + parallax)`);
  const iv0 = await primaryInView(page, '.qs-panel--intro .qs-next');
  check(iv0.ok, `${tag}: intro Next is on screen (${iv0.why})`);
  while (await count(page, '.qs-next')) await page.click('.qs-next');
  const iv1 = await primaryInView(page, '.qs-start');
  check(iv1.ok, `${tag}: intro Start mission is on screen (${iv1.why})`);
  await page.click('.qs-start');
  let branchSeen = false;
  const orders = [];
  for (let i = 0; i < 4; i++) {
    const c = m.challenges[i];
    await page.waitForSelector(`.qs-mission[data-step="challenge${i}"]`);
    await page.waitForSelector('.qs-confirm', { timeout: 15000 });
    const iv = await primaryInView(page);
    check(iv.ok, `${tag}: C${i + 1} Confirm is on screen without scrolling (${iv.why})`);
    if (c.kind === 'match') check(await noSceneFaces(page), `${tag}: C4 group tiles use cast medallions, never scene crops`);
    if (i === 0 || i === 2) {
      // scene states: Maths plays one painted room (s0 → s1 at C3, a masked crossfade on Alya); others keep stand-in plates
      const st = await page.evaluate(() => {
        const ps = document.querySelectorAll('.qs-layer--back .qs-plate');
        const p = ps[ps.length - 1];
        return { state: p?.getAttribute('data-state') ?? '', src: p?.getAttribute('src') ?? '', glow: !!document.querySelector('.qs-glow'), masked: window.__qsMasked ?? 0, board: document.querySelector('.qs-bd')?.getAttribute('data-board') ?? '' };
      });
      if (m.id === 'math') {
        if (i === 0) check(st.state === 's0-base' && /quest\/art\/scenes\/math\//.test(st.src), `${tag}: Maths C1 is the base scene state (${st.state})`);
        else check(st.state === 's4-alya-oops' && st.glow && st.masked >= 3 && st.board === 'equation', `${tag}: Maths C3 hero: s1 → s2 → s3 → s4 by masked crossfades, a glow, the equation live on the board (${JSON.stringify(st)})`);
      } else if (i === 0) check(/\/art\/scenes\/L\d+\.jpg/.test(st.src) && !st.state, `${tag}: no scene states yet: the stand-in plate is used`);
    }
    if ((page.viewportSize()?.width ?? 999) <= 360 && (c.kind === 'order' || c.kind === 'match')) await tabFocusCheck(page, `${tag} C${i + 1}`);
    if (c.kind === 'mcq') orders.push((await page.locator('.qs-opt').evaluateAll((els) => els.map((e) => e.getAttribute('data-opt')))).join(''));
    if (shots) await page.screenshot({ path: join(SHOTS, `${tag}-c${i + 1}-ask.png`.replace(/ /g, '_')) });
    check(await noKeyInDom(page), `${tag}: C${i + 1} no answer key in the DOM`);
    // at 390: drag the order cards and a match line; on the drop-downs, the picker's keyboard behaviour
    await answer(page, c, plan[i], { drag: drag && c.kind !== 'mcq' });
    await page.waitForSelector('.qs-consequence');
    const good = await page.locator('.qs-consequence').getAttribute('data-correct');
    check(good === (plan[i] ? '1' : '0'), `${tag}: C${i + 1} ${c.kind} graded ${plan[i] ? 'effective' : 'less effective'}`);
    check(await page.locator('.qs-stage').getAttribute('data-light') === (plan[i] ? 'warm' : 'cool'), `${tag}: C${i + 1} consequence lighting (${plan[i] ? 'warm' : 'cool'})`);
    if (shots) await page.screenshot({ path: join(SHOTS, `${tag}-c${i + 1}-consequence.png`.replace(/ /g, '_')) });
    await cont(page);
    if (!plan[i]) {
      await page.waitForSelector('.qs-panel--recovery');
      check(await count(page, '.qs-bubble') >= 1, `${tag}: C${i + 1} recovery opens on a student voicing the confusion`);
      while (await count(page, '.qs-panel--recovery .qs-next')) await page.click('.qs-panel--recovery .qs-next');
      const xpBefore = await page.locator('.qs-mission').getAttribute('data-xp');
      // one miss first (a nudge, never the answer; the full hint only after a second miss), then the effective move
      const task = await page.locator('.qs-panel--recovery').getAttribute('data-task');
      if (task === 'choose') {
        const variant = await page.locator('.qs-panel--recovery').getAttribute('data-variant');
        const k = variant ? m.recovery[i].variants[variant] : m.recovery[i];
        await page.click(`.qs-int--recovery .qs-opt[data-opt="${k.bad}"]`);
        await page.waitForSelector('.qs-nudge[data-hint="nudge"]');
        check(await count(page, '.qs-hint[data-hint="full"]') === 0, `${tag}: C${i + 1} recovery decision: a nudge first, no spelled-out hint yet`);
        await page.click(`.qs-int--recovery .qs-opt[data-opt="${k.good}"]`);
      } else {
        await page.waitForSelector('.qs-confirm', { timeout: 15000 });
        const rv = await primaryInView(page);
        check(rv.ok, `${tag}: C${i + 1} recovery Confirm is on screen (${rv.why})`);
        if (c.kind === 'order') {
          // QA M-1: a near miss (last two swapped) stays on screen with exactly those two cards flagged
          const near = [...c.correct.slice(0, -2), c.correct[c.correct.length - 1], c.correct[c.correct.length - 2]];
          await answer(page, c, false, { target: near });
          await page.waitForSelector('.qs-nudge[data-hint="nudge"]');
          const shown = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')));
          const flagged = await page.locator('[data-card].is-flagged').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')));
          check(shown.join() === near.join() && flagged.sort().join() === near.slice(-2).sort().join(),
            `${tag}: C${i + 1} near miss: the submitted order stays and only the misplaced cards are flagged (${flagged.join(',')})`);
        } else await answer(page, c, false);
        await page.waitForSelector('.qs-nudge[data-hint="nudge"]');
        const rv2 = await primaryInView(page);
        check(rv2.ok, `${tag}: C${i + 1} recovery Confirm stays on screen after the nudge (${rv2.why})`);
        check((await count(page, '.is-flagged')) >= 1 && (await count(page, '.qs-hint[data-hint="full"]')) === 0, `${tag}: C${i + 1} recovery flags what still needs a look (nudge, no full hint yet)`);
        if (i === 1) {
          await answer(page, c, false);
          await page.waitForSelector('.qs-hint[data-hint="full"]');
          check(true, `${tag}: C${i + 1} the spelled-out hint appears after a second miss`);
        }
        await answer(page, c, true);
      }
      await page.waitForSelector('[data-recovered="1"]');
      check(await page.locator('.qs-mission').getAttribute('data-xp') === xpBefore, `${tag}: C${i + 1} recovery adds no XP`);
      if (shots && i === 0) await page.screenshot({ path: join(SHOTS, `${tag}-recovered.png`.replace(/ /g, '_')) });
      await cont(page);
    }
    if (await count(page, '.qs-panel--branch')) {
      branchSeen = true;
      check(i === 1 || i === 2, `${tag}: the classroom moment plays between C2 and C4 (after C${i + 1})`);
      if (shots) await page.screenshot({ path: join(SHOTS, `${tag}-branch.png`.replace(/ /g, '_')) });
      while (await count(page, '.qs-panel--branch .qs-next')) await page.click('.qs-panel--branch .qs-next');
      if (await count(page, '.qs-panel--branch .qs-opt')) await page.locator('.qs-panel--branch .qs-opt').first().click();
      await cont(page);
    }
  }
  await page.waitForSelector('.qs-results');
  if (branch) check(branchSeen, `${tag}: forced classroom moment ${branch} played`);
  return { branchSeen, orders };
}

async function newPage(browser, w, h, lang, q = '') {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: lang === 'ar' ? 'ar-AE' : 'en-US' });
  await ctx.addInitScript(() => {
    window.__tokiHaptics = [];
    // count masked scene-state transitions (a plate that appears with a .mask.png mask)
    window.__qsMasked = 0;
    const seen = new WeakSet();
    new MutationObserver(() => {
      document.querySelectorAll('.qs-plate.is-masked').forEach((e) => {
        if (seen.has(e)) return;
        seen.add(e);
        if (/\.mask\.png/.test(e.getAttribute('style') || '')) window.__qsMasked++;
      });
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  });
  const page = await ctx.newPage();
  lastPage = page;
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const url = BASE + '?mode=quest&motion=fast' + q;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); } catch { /* ignore */ } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.qs-campus');
  if (await page.evaluate(() => document.documentElement.lang) !== lang) await page.click('.qs-lang');
  await page.waitForTimeout(150);
  return { page, ctx, errors, url };
}

async function runMission(browser, m, w, h, lang) {
  const tag = `${m.id} ${w} ${lang}`;
  console.log(`\n[${tag}]`);
  const wide = w === 390;
  /* ---- effective path ---- */
  {
    const { page, ctx, errors } = await newPage(browser, w, h, lang, '&seed=11&branch=none');
    const [hl, dir] = await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir]);
    check(hl === lang && dir === (lang === 'ar' ? 'rtl' : 'ltr'), `${tag}: html lang/dir ${hl}/${dir}`);
    check(await noToki(page), `${tag}: campus has no Toki`);
    const lc = await layoutOk(page);
    check(lc.noScroll && lc.small.length === 0, `${tag}: campus layout (no h-scroll, targets ≥44)` + (lc.small.length ? ' ' + lc.small.slice(0, 4).join(', ') : ''));
    if (wide) await page.screenshot({ path: join(SHOTS, `${m.id}-${w}-${lang}-campus.png`) });
    await enter(page, m.id);
    await playMission(page, m, [true, true, true, true], { tag: tag + ' effective', drag: wide, shots: wide });
    const r = await page.evaluate(() => ({ xp: document.querySelector('.qs-results').getAttribute('data-xp'), title: document.querySelector('.qs-results').getAttribute('data-title'), ready: document.querySelector('.qs-mission').getAttribute('data-readiness'), ach: document.querySelector('.qs-ach').getAttribute('data-achievement') }));
    check(r.xp === '100' && r.ready === '100' && r.title === 'purposeful' && r.ach === '1', `${tag}: effective path → 100 XP, readiness 100, Purposeful Launch, achievement (${JSON.stringify(r)})`);
    check(await count(page, '.qs-summary li.is-good') === 4, `${tag}: per-challenge summary (4 effective)`);
    check(await count(page, '.qs-replay') === 1 && await count(page, '.qs-teaser') === 1, `${tag}: Replay + Next teaser`);
    const hp = await page.evaluate(() => window.__tokiHaptics.slice());
    check(hp.includes('decide') && hp.includes('success'), `${tag}: Telegram haptics on commits and rewards`);
    const rl = await layoutOk(page);
    check(rl.noScroll && rl.small.length === 0, `${tag}: results layout` + (rl.small.length ? ' ' + rl.small.slice(0, 4).join(', ') : ''));
    check(await noToki(page), `${tag}: mission has no Toki`);
    if (wide) await page.screenshot({ path: join(SHOTS, `${m.id}-${w}-${lang}-results.png`), fullPage: true });
    await page.click('.qs-tocampus');
    await page.waitForSelector('.qs-campus');
    check(await count(page, `[data-room="${m.id}"] [data-ach="1"]`) === 1, `${tag}: campus shows the subject achievement and progress`);
    // meta: notebook, pass, shop
    await page.click('.qs-door--book'); await page.waitForSelector('.qs-notebook');
    check(await count(page, `.qs-run[data-run="${m.id}"]`) === 1, `${tag}: the run is in the notebook`);
    await page.click('.qs-back'); await page.click('.qs-door--pass'); await page.waitForSelector('.qs-pass');
    const reached = await count(page, '.qs-stage-row.is-reached');
    check(reached >= 2, `${tag}: Term Pass moved on firsts (${reached} stages)`);
    await page.locator('.qs-claim').first().click();
    check(await count(page, '.qs-stage-row .qs-chip') >= 1, `${tag}: a pass stage is claimed`);
    if (wide && lang === 'en') {
      await page.click('.qs-back'); await page.click('.qs-door--notes'); await page.waitForSelector('.qs-shop');
      await page.locator('[data-item="pu-replay"] .qs-buy').click();
      await page.locator('[data-item="decor-plant"] .qs-buy').click();
      await page.locator('[data-item="decor-plant"] .qs-equip').click();
      check(await count(page, '[data-item="decor-plant"] .qs-chip') === 1, `${tag}: shop: buy and use decor with thank-you notes`);
    }
    check(errors.length === 0, `${tag}: no console/page errors` + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    await ctx.close();
  }
  /* ---- less effective path: every recovery, forced classroom moment ---- */
  {
    const b = m.branches[0].id;
    const { page, ctx, errors } = await newPage(browser, w, h, lang, `&seed=12&branch=${b}&at=2`);
    await enter(page, m.id);
    await playMission(page, m, [false, false, false, false], { tag: tag + ' less effective', shots: wide, branch: b });
    const r = await page.evaluate(() => ({ xp: document.querySelector('.qs-results').getAttribute('data-xp'), title: document.querySelector('.qs-results').getAttribute('data-title'), ready: document.querySelector('.qs-mission').getAttribute('data-readiness') }));
    check(r.xp === '0' && r.ready === '52' && r.title === 'developing', `${tag}: less effective path → 0 XP, readiness 52, Developing Practice (${JSON.stringify(r)})`);
    check(await count(page, '.qs-summary__xp em') === 4, `${tag}: summary marks the four recoveries`);
    check(errors.length === 0, `${tag}: no errors (less effective)` + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    await ctx.close();
  }
  /* ---- mixed path + resume (320 / 412) ---- */
  if (!wide) {
    const { page, ctx, errors, url } = await newPage(browser, w, h, lang, '&seed=13&branch=none');
    await enter(page, m.id);
    await page.waitForSelector('.qs-panel--intro');
    while (await count(page, '.qs-next')) await page.click('.qs-next');
    await page.click('.qs-start');
    await page.waitForSelector('.qs-mission[data-step="challenge0"]');
    // QA m-2: browser / Android / Telegram Back asks first, like the HUD ‹
    await page.evaluate(() => window.history.back());
    await page.waitForSelector('.qs-toast', { timeout: 5000 }).catch(() => {});
    check(await count(page, '.qs-toast') === 1 && await count(page, '.qs-mission') === 1, `${tag}: Back in a mission asks first (two-tap), it doesn't leave at once`);
    await answer(page, m.challenges[0], true);
    await cont(page);
    await page.waitForSelector('.qs-mission[data-step="challenge1"] .qs-confirm');
    const before = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')).join());
    const lc = await layoutOk(page);
    check(lc.noScroll && lc.small.length === 0, `${tag}: challenge layout (no h-scroll, targets ≥44)` + (lc.small.length ? ' ' + lc.small.slice(0, 4).join(', ') : ''));
    await page.waitForTimeout(600); // the save is debounced
    const bare = url.replace(/&seed=\d+/, '');
    await page.goto(bare, { waitUntil: 'networkidle' });
    await page.waitForSelector('.qs-continue-run');
    check(await page.evaluate(() => window.localStorage.getItem('toki:mode')) !== 'quest', `${tag}: the quest mode is never remembered (the bare bot link stays coach)`);
    // QA M-2: another room over a saved run asks first; the saved run's room says Continue and resumes it
    const other = ['science', 'english', 'math', 'arabic', 'social', 'islamic'].find((id) => id !== m.id);
    await page.click(`[data-room="${other}"]`);
    await page.click(`.qs-enter[data-play="${other}"]`);
    check(await count(page, '.qs-campus') === 1 && await count(page, '.qs-enter.is-armed') === 1, `${tag}: starting another room over a saved run needs a second tap`);
    await page.click(`[data-room="${m.id}"]`);
    check(await count(page, `.qs-enter[data-continue="${m.id}"]`) === 1, `${tag}: the saved run's room primary is Continue`);
    await page.click(`.qs-enter[data-continue="${m.id}"]`);
    await page.waitForSelector('.qs-mission[data-step="challenge1"] .qs-confirm');
    const after = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')).join());
    check(before === after && (await page.locator('.qs-mission').getAttribute('data-xp')) === '25', `${tag}: resume at the same challenge, same card order, XP kept`);
    for (const [i, ok] of [[1, false], [2, true], [3, true]]) {
      await page.waitForSelector(`.qs-mission[data-step="challenge${i}"] .qs-confirm`);
      await answer(page, m.challenges[i], ok);
      await cont(page);
      if (!ok) {
        await page.waitForSelector('.qs-panel--recovery');
        while (await count(page, '.qs-panel--recovery .qs-next')) await page.click('.qs-panel--recovery .qs-next');
        if (await page.locator('.qs-panel--recovery').getAttribute('data-task') === 'reattempt') {
          // QA m-1: one miss, reload, Continue → back at the task with the nudge, the same arrangement and its flags
          await answer(page, m.challenges[i], false);
          await page.waitForSelector('.qs-nudge[data-hint="nudge"]');
          const missed = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')).join());
          await page.waitForTimeout(600);
          await page.goto(bare, { waitUntil: 'networkidle' });
          await page.click('.qs-continue-run');
          await page.waitForSelector('.qs-panel--recovery[data-sub="task"] .qs-confirm');
          const kept = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')).join());
          check(await count(page, '.qs-nudge[data-hint="nudge"]') === 1 && kept === missed && await count(page, '.is-flagged') >= 1,
            `${tag}: after a reload mid-recovery the help level, the arrangement and its flags come back`);
        }
        await answer(page, m.challenges[i], true);
        await cont(page);
      }
    }
    await page.waitForSelector('.qs-results');
    const r = await page.evaluate(() => ({ xp: document.querySelector('.qs-results').getAttribute('data-xp'), title: document.querySelector('.qs-results').getAttribute('data-title'), ready: document.querySelector('.qs-mission').getAttribute('data-readiness') }));
    check(r.xp === '75' && r.ready === String(40 + 45 + 3) && r.title === 'purposeful', `${tag}: 3 of 4 → 75 XP is a Purposeful Launch (${JSON.stringify(r)})`);
    if (lang === 'ar') await page.screenshot({ path: join(SHOTS, `${m.id}-${w}-ar-results.png`), fullPage: true });
    check(errors.length === 0, `${tag}: no errors (mixed + resume)` + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    await ctx.close();
  }
}

/** Seeded shuffle across runs: the right option is not always in one place; reduced motion works. */
async function shuffleAndMotion(browser, m) {
  console.log(`\n[${m.id} shuffle + reduced motion]`);
  const firsts = new Set();
  for (const seed of [21, 22, 23, 24, 25, 26]) {
    const { page, ctx } = await newPage(browser, 390, 844, 'en', `&seed=${seed}&branch=none`);
    await enter(page, m.id);
    await page.waitForSelector('.qs-panel--intro');
    while (await count(page, '.qs-next')) await page.click('.qs-next');
    await page.click('.qs-start');
    await page.waitForSelector('.qs-opt');
    const ids = await page.locator('.qs-opt').evaluateAll((els) => els.map((e) => e.getAttribute('data-opt')));
    firsts.add(ids.indexOf(m.challenges[0].correct));
    await ctx.close();
  }
  check(firsts.size >= 2, `options are shuffled per run (right option seen at positions ${[...firsts].join(', ')})`);
  // Q-03: the room never freezes (camera push / drift on the plate) and is still under reduced motion
  const sample = (p) => p.evaluate(() => document.querySelector('.qs-layer--back')?.getAttribute('style') ?? '');
  for (const reduced of [false, true]) {
    const { page, ctx } = await newPage(browser, 390, 844, 'en', '&seed=32&branch=none');
    if (reduced) { await page.click('.qs-settings'); await page.click('.qs-motion'); await page.click('.qs-back'); }
    await enter(page, m.id);
    await page.waitForSelector('.qs-panel--intro');
    while (await count(page, '.qs-next')) await page.click('.qs-next');
    await page.click('.qs-start');
    await page.waitForSelector('.qs-confirm');
    await page.waitForTimeout(400);
    const frames = [];
    for (let k = 0; k < 4; k++) { frames.push(await sample(page)); await page.waitForTimeout(300); }
    const moving = frames.every((f, k) => k === 0 || f !== frames[k - 1]);
    check(reduced ? new Set(frames).size === 1 : moving, reduced ? 'reduced motion: the plate camera is still' : 'the plate camera keeps moving through the beat (no frozen stretch)');
    await ctx.close();
  }
  const { page, ctx } = await newPage(browser, 390, 844, 'en', '&seed=31&branch=none');
  await page.click('.qs-settings'); await page.click('.qs-motion');
  check(await page.evaluate(() => document.documentElement.classList.contains('qs-reduce')), 'reduced motion switches on');
  await page.click('.qs-back');
  await enter(page, m.id);
  await playMission(page, m, [true, false, true, true], { tag: 'reduced motion' });
  check(await page.locator('.qs-results').getAttribute('data-xp') === '75', 'reduced motion: the mission plays through with stills');
  await ctx.close();
}

/** VPS=390 limits the viewport sweep to the listed widths (quick runs); unset runs them all. */
const vps = (list) => (process.env.VPS ? list.filter(([w]) => process.env.VPS.split(',').includes(String(w))) : list);

await waitUp();
const browser = await chromium.launch();
try {
  for (const m of KEYS) {
    for (const [w, h] of vps([[390, 844], [320, 568], [412, 915]])) for (const lang of ['en', 'ar']) await runMission(browser, m, w, h, lang);
    // Q-01: the common Android / iPhone heights: every challenge and recovery keeps Confirm on screen
    for (const [w, h] of vps([[360, 740], [375, 812]])) for (const lang of ['en', 'ar']) {
      const tag = `${m.id} ${w}x${h} ${lang}`;
      console.log(`\n[${tag} confirm on screen]`);
      const { page, ctx, errors } = await newPage(browser, w, h, lang, `&seed=14&branch=${m.branches[0].id}&at=1`);
      await enter(page, m.id);
      await playMission(page, m, [false, false, false, false], { tag });
      const lc = await layoutOk(page);
      check(lc.noScroll && errors.length === 0, `${tag}: no h-scroll, no errors` + (errors.length ? ': ' + errors[0] : ''));
      await ctx.close();
    }
  }
  if (KEYS.length) await shuffleAndMotion(browser, KEYS[0]);
} catch (e) {
  failures++;
  console.error(e);
  try { await lastPage?.screenshot({ path: join(SHOTS, 'failure.png') }); } catch { /* ignore */ }
} finally {
  await browser.close();
  stop();
}
console.log(`\nquest e2e: ${failures ? failures + ' failure(s)' : 'all passed'} (${passes} checks, ${KEYS.length} mission(s))`);
process.exit(failures ? 1 : 0);
