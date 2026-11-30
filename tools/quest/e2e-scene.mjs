/**
 * Scene-first missions e2e (docs/quest/mock/SCENE_FIRST.md), Playwright with the pre-installed browsers.
 * Per scene-first mission × EN/AR × widths (VPS=390 by default):
 *  - effective path: one tap to start, every decision right first → 100 XP, readiness 100, Purposeful Launch;
 *  - less effective path: every decision wrong first, every recovery played in the room (a wrong recovery
 *    try first, then the right one), plus a forced classroom moment → 0 XP, readiness 52, Developing Practice;
 *  - the room: the painting fills the screen at every beat; bubbles stay on screen and above the speaker's
 *    face; the decider's ring and the choices are up at each decision, which fits without scrolling;
 *    painted states and live board text per path (C3 solved board, answers on the s9 mini-whiteboards);
 *  - resume: reload at a decision, one tap, back at the same decision; two-tap leave;
 *  - no horizontal scroll, no console errors, no Toki, no answer key in the DOM.
 * Run: node tools/quest/e2e-scene.mjs   (SKIP_BUILD=1 reuses dist/, VPS=390,320 picks widths, SHOTS=1 saves
 * a screenshot of every beat at story speed into tools/quest/shots/scene-*.png, git-ignored)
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
const SHOOT = process.env.SHOTS === '1';
const WIDTHS = (process.env.VPS || '390').split(',').map(Number);
const LANGS = (process.env.LANGS || 'en,ar').split(',');
const HEIGHT = { 320: 568, 360: 740, 375: 812, 390: 844, 412: 915 };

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
  .filter((m) => m.sceneFirst && (!process.env.ONLY || process.env.ONLY.split(',').includes(m.id)));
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

async function newPage(browser, w, h, lang, q) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SHOOT ? 2 : 1, locale: lang === 'ar' ? 'ar-AE' : 'en-US' });
  // a log of what the room showed: painted states, board text, mini-whiteboards, speakers, layout faults
  await ctx.addInitScript(() => {
    const log = { states: [], boards: [], minis: 0, speakers: [], faults: [], paint: [] };
    window.__sf = log;
    const add = (a, v) => { if (v && a[a.length - 1] !== v) a.push(v); };
    setInterval(() => {
      const room = document.querySelector('.sf-room');
      if (!room) return;
      add(log.states, room.getAttribute('data-state'));
      const b = document.querySelector('.sf-board:not(.sf-mini)');
      add(log.boards, b ? b.getAttribute('data-board') : '');
      log.minis = Math.max(log.minis, document.querySelectorAll('.sf-mini').length);
      // the painting always covers the screen (camera clamp)
      const st = document.querySelector('.sf-stage')?.getBoundingClientRect();
      if (st && (st.left > 1 || st.top > 1 || st.right < innerWidth - 1 || st.bottom < innerHeight - 1)) log.paint.push(`${Math.round(st.left)},${Math.round(st.top)},${Math.round(st.right)},${Math.round(st.bottom)}`);
      const bub = document.querySelector('.sf-bubble.is-on');
      if (bub) {
        add(log.speakers, bub.getAttribute('data-who'));
        const r = bub.getBoundingClientRect();
        const ay = Number(bub.getAttribute('data-ay'));
        if (r.left < -1 || r.right > innerWidth + 1 || r.top < 0) log.faults.push('bubble off screen ' + bub.getAttribute('data-who'));
        if (r.bottom > ay + 12) log.faults.push(`bubble over the face of ${bub.getAttribute('data-who')} (${Math.round(r.bottom)} > ${Math.round(ay)})`);
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) log.faults.push('horizontal scroll');
      // never a partial board: at every sample, any board text that shows at all is >= 85% on screen
      const mode = document.querySelector('.sf-app')?.getAttribute('data-mode');
      {
        document.querySelectorAll('.sf-board').forEach((e) => {
          if (Number(getComputedStyle(e).opacity) < 0.05) return;
          const r = e.getBoundingClientRect();
          const iw = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)), ih = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
          if (iw * ih < 0.85 * r.width * r.height) log.faults.push('partial board ' + (e.getAttribute('data-board') ?? e.getAttribute('data-mini')) + ' in ' + document.querySelector('.sf-room')?.getAttribute('data-state') + ' ' + document.querySelector('.sf-stage')?.getAttribute('data-cam') + ' ' + mode);
        });
      }
    }, 60);
  });
  const page = await ctx.newPage();
  lastPage = page;
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const url = BASE + '?mode=quest' + (SHOOT ? '' : '&motion=fast') + q;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); } catch { /* ignore */ } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.qs-campus');
  if (await page.evaluate(() => document.documentElement.lang) !== lang) await page.click('.qs-lang');
  await page.waitForTimeout(150);
  return { page, ctx, errors, url };
}

async function enter(page, id) {
  await page.click(`[data-room="${id}"]`);
  await page.click(`.qs-enter[data-play="${id}"]`);
  await page.waitForSelector('.sf-start');
}

/* ---------------- the doc's mechanics, presented over the scene ---------------- */
async function answer(page, c, right) {
  switch (c.kind) {
    case 'mcq': {
      const id = right ? c.correct : c.all.find((x) => x !== c.correct);
      await page.click(`.sf-choice[data-opt="${id}"]`);
      return;
    }
    case 'order': {
      const target = right ? c.correct : [...c.correct].reverse();
      for (let i = 0; i < target.length; i++) {
        for (let g = 0; g < 6; g++) {
          const cur = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')));
          if (cur.indexOf(target[i]) <= i) break;
          await page.locator(`[data-card="${target[i]}"] .qs-arrow`).first().click();
        }
      }
      break;
    }
    case 'dropdown': {
      const picks = right ? c.correct : [c.all[0].find((x) => x !== c.correct[0]), c.correct[1]];
      for (const k of [0, 1]) {
        if (!(await count(page, `.qs-choices[data-for="${k + 1}"]`))) await page.click(`.qs-slot[data-slot="${k + 1}"]`);
        await page.click(`.qs-choices[data-for="${k + 1}"] .qs-choice[data-choice="${picks[k]}"]`);
      }
      break;
    }
    case 'match': {
      const pairs = { ...c.correct };
      if (!right) { const g = Object.keys(pairs); [pairs[g[0]], pairs[g[1]]] = [pairs[g[1]], pairs[g[0]]]; }
      for (const [g, r] of Object.entries(pairs)) { await page.click(`[data-group="${g}"]`); await page.click(`[data-response="${r}"]`); }
      break;
    }
  }
  await page.click('.sf-decide .qs-confirm');
}

const root = (page) => page.evaluate(() => {
  const a = document.querySelector('.sf-app');
  if (!a) return { mode: 'gone' };
  const bub = document.querySelector('.sf-bubble.is-on');
  const typed = bub ? bub.querySelector('.sf-bubble__typed')?.textContent.length === bub.querySelector('.sf-bubble__ghost')?.textContent.length : true;
  return {
    mode: a.getAttribute('data-mode'), step: a.getAttribute('data-step'), xp: a.getAttribute('data-xp'), readiness: a.getAttribute('data-readiness'), variant: a.getAttribute('data-variant'),
    kind: document.querySelector('.sf-decide')?.getAttribute('data-kind') ?? '', card: document.querySelector('.sf-card[data-card]')?.getAttribute('data-card') ?? '',
    sig: [a.getAttribute('data-mode'), document.querySelector('.sf-room')?.getAttribute('data-state'), bub?.getAttribute('data-who'), bub?.querySelector('.sf-bubble__ghost')?.textContent, document.querySelector('.sf-caption')?.textContent, document.querySelector('.sf-card')?.getAttribute('data-card'), document.querySelector('.sf-board:not(.sf-mini)')?.getAttribute('data-board')].join('|'),
    typed,
  };
});

/** At a decision: the ring is on the decider above the choices, and the choices fit on screen. */
async function decisionLayout(page, tag) {
  await page.waitForTimeout(SHOOT ? 700 : 250);
  const r = await page.evaluate(() => {
    const d = document.querySelector('.sf-decide').getBoundingClientRect();
    const el = document.querySelector('.sf-decide');
    const ring = document.querySelector('.sf-ring')?.getBoundingClientRect();
    const head = document.querySelector('.sf-head')?.textContent ?? '';
    return { fits: el.scrollHeight <= el.clientHeight + 1, top: Math.round(d.top), ringTop: ring ? Math.round(ring.top) : null, head, vh: innerHeight };
  });
  check(r.head.length > 5 && r.fits, `${tag}: the prompt is the headline and the choices fit without scrolling (panel top ${r.top})`);
  check(r.ringTop !== null && r.ringTop >= 0 && r.ringTop < r.top, `${tag}: the decider's ring is up and clear of the choices (ring ${r.ringTop} < ${r.top})`);
  if (r.vh >= 800) check(r.top >= r.vh * 0.4, `${tag}: the top 40% of the scene stays visible above the panel (panel top ${r.top} / ${r.vh})`);
}

/**
 * Plays one run along a plan (plan[i] = right first?). Recovery 'choose': a wrong try first, then the right one;
 * reattempts: wrong once, then right. A branch moment: the effective option.
 */
async function playRun(page, m, plan, tag, opts = {}) {
  await page.click('.sf-play');
  const tried = {};
  let shotN = 0, lastSig = '';
  const decided = new Set();
  for (let guard = 0; guard < 4000; guard++) {
    const s = await root(page);
    if (SHOOT && s.sig !== lastSig && s.typed) {
      // shoot once the camera has settled (and the board has had its moment to appear)
      const cam = () => page.evaluate(() => getComputedStyle(document.querySelector('.sf-stage')).transform + document.querySelectorAll('.sf-board.is-on').length);
      let a = await cam();
      for (let k = 0; k < 14; k++) { await page.waitForTimeout(150); const b = await cam(); if (b === a && k > 1) break; a = b; }
      await page.waitForTimeout(250);
      const s2 = await root(page);
      if (s2.sig === s.sig) { lastSig = s.sig; await page.screenshot({ path: join(SHOTS, `scene-${tag}-${String(++shotN).padStart(2, '0')}-${s.step}-${s.mode}.png`.replace(/ /g, '_')) }); }
      continue;
    }
    if (s.mode === 'results') break;
    if (s.mode === 'decide') {
      const key = s.step + ':' + (tried[s.step] ?? 0);
      if (!decided.has(key)) { decided.add(key); await decisionLayout(page, `${tag} ${s.step}${tried[s.step] ? ' retry' : ''}`); }
      if (opts.reloadAt === s.step && !opts.reloaded) {
        opts.reloaded = true;
        await page.waitForTimeout(600); // the save is debounced
        opts.before = await page.evaluate(() => window.__sf);
        await page.reload({ waitUntil: 'networkidle' });
        await page.click('.qs-continue-run');
        await page.waitForSelector('.sf-start');
        await page.click('.sf-play');
        await page.waitForSelector('.sf-decide', { timeout: 20000 });
        check((await root(page)).step === s.step, `${tag}: after a reload, one tap brings back the same decision (${s.step})`);
        continue;
      }
      const i = Number(s.step.replace(/\D/g, ''));
      if (s.step.startsWith('challenge')) await answer(page, m.challenges[i], plan[i]);
      else if (s.step.startsWith('recovery')) {
        const n = (tried[s.step] = (tried[s.step] ?? 0) + 1);
        const rk = m.recovery[i];
        if (s.kind === 'choose') {
          const v = rk.variants[s.variant] ?? rk;
          await page.click(`.sf-choice[data-opt="${n === 1 ? v.bad : v.good}"]`);
        } else await answer(page, m.challenges[i], n > 1);
      } else if (s.step === 'branch') {
        const b = m.branches.find((x) => x.id === opts.branch);
        await page.click(`.sf-choice[data-opt="${b.options.find((o) => o.effective).id}"]`);
      }
      await page.waitForTimeout(80);
      continue;
    }
    if (s.mode === 'card') { await page.click('.sf-card .sf-go'); await page.waitForTimeout(80); continue; }
    await page.waitForTimeout(SHOOT ? 150 : 60);
  }
  await page.waitForSelector('.sf-end', { timeout: 20000 });
  await page.waitForTimeout(SHOOT ? 1800 : 600);
  const covered = await page.evaluate(() => {
    const b = document.querySelector('.sf-board:not(.sf-mini)')?.getBoundingClientRect(), c = document.querySelector('.sf-end')?.getBoundingClientRect();
    return b && c ? { ok: b.bottom <= c.top && b.top >= 0, why: `board ${Math.round(b.top)}-${Math.round(b.bottom)}, card top ${Math.round(c.top)}` } : { ok: false, why: 'no board' };
  });
  check(covered.ok, `${tag}: the results card sits over the floor and leaves the board answer in view (${covered.why})`);
  if (SHOOT) { await page.screenshot({ path: join(SHOTS, `scene-${tag}-${String(++shotN).padStart(2, '0')}-results.png`.replace(/ /g, '_')) }); }
  const log = await page.evaluate(() => window.__sf);
  // the room's log restarts on a reload: join the two halves
  if (opts.before) for (const k of ['states', 'boards', 'speakers', 'faults', 'paint']) log[k] = [...opts.before[k], ...log[k]];
  if (opts.before) log.minis = Math.max(log.minis, opts.before.minis);
  return log;
}

async function runMission(browser, m, w, lang) {
  const h = HEIGHT[w] ?? 844;
  for (const path of ['effective', 'less']) {
    const tag = `${m.id} ${w} ${lang} ${path}`;
    console.log(`\n[${tag}]`);
    const branch = path === 'less' ? m.branches[1]?.id : 'none';
    const { page, ctx, errors } = await newPage(browser, w, h, lang, `&seed=${path === 'less' ? 17 : 11}&branch=${branch}&at=1`);
    await enter(page, m.id);
    check(await count(page, '.sf-start .sf-play') === 1 && await count(page, '.qs-kinds, .qs-intro') === 0, `${tag}: one tap to start, no intro cards or mechanic tiles`);
    const plan = path === 'effective' ? [true, true, true, true] : [false, false, false, false];
    const log = await playRun(page, m, plan, tag, { branch, reloadAt: path === 'less' ? 'challenge1' : undefined });
    const end = await page.evaluate(() => ({ xp: document.querySelector('.sf-end')?.getAttribute('data-xp'), title: document.querySelector('.sf-end')?.getAttribute('data-title'), ach: document.querySelector('[data-achievement]')?.getAttribute('data-achievement'), readiness: document.querySelector('.sf-app')?.getAttribute('data-readiness') }));
    if (path === 'effective') {
      check(end.xp === '100' && end.title === 'purposeful' && end.ach === '1' && end.readiness === '100', `${tag}: 100 XP, readiness 100, Purposeful Launch, achievement (${JSON.stringify(end)})`);
      for (const s of ['s6-bell-chatter', 's5-board', 's8-think-time', 's9-boards-up', 's10-pair-talk', 's2-sara-asks', 's3-alya-unsure', 's4-alya-oops', 's11-sara-helps-meera']) check(log.states.includes(s), `${tag}: the room plays ${s}`);
      check(log.boards.includes('intention') && log.boards.includes('equation') && log.boards.includes('solution'), `${tag}: the board shows the intention, the equation and the solved equation (${log.boards.filter(Boolean).join(' → ')})`);
      check(log.minis >= 3, `${tag}: answers appear on the raised mini-whiteboards (${log.minis})`);
    } else {
      check(end.xp === '0' && end.title === 'developing' && end.readiness === '52', `${tag}: 0 XP, readiness 52, Developing Practice (${JSON.stringify(end)})`);
      check(log.states.includes('s7-class-lost') && log.states.includes('s3-alya-unsure'), `${tag}: less-effective consequences are played in the room (${log.states.join(' ')})`);
    }
    check(['sara', 'alya', 'dana'].every((w) => log.speakers.includes(w)), `${tag}: characters speak in their own bubbles (${log.speakers.join(', ')})`);
    check(log.faults.length === 0, `${tag}: bubbles on screen and above the speaker's face, no h-scroll` + (log.faults.length ? ': ' + [...new Set(log.faults)].slice(0, 4).join(' | ') : ''));
    check(log.paint.length === 0, `${tag}: the painting covers the screen at every beat` + (log.paint.length ? ': ' + log.paint.slice(0, 3).join(' | ') : ''));
    const clean = await page.evaluate(() => {
      const html = document.querySelector('.sf-app')?.outerHTML ?? '';
      return !/data-(correct|answer|key|right)=|correctOrder|"pairs"/.test(html) && !/toki|توكي/i.test(document.body.innerText + document.title);
    });
    check(clean, `${tag}: no answer key in the DOM, no Toki`);
    check(errors.length === 0, `${tag}: no console errors` + (errors.length ? ': ' + errors[0] : ''));
    if (path === 'effective') {
      // two-tap leave is not needed on the results card: one tap goes back to campus
      await page.click('.qs-tocampus');
      await page.waitForSelector('.qs-campus');
      check(true, `${tag}: back to campus from the results`);
    }
    await ctx.close();
  }
  // two-tap leave mid-mission
  const { page, ctx } = await newPage(browser, w, h, lang, '&seed=5&branch=none');
  await enter(page, m.id);
  await page.click('.sf-play');
  await page.waitForSelector('.sf-decide', { timeout: 20000 });
  await page.click('.sf-back');
  const first = (await count(page, '.sf-toast--leave')) === 1 && (await count(page, '.sf-app')) === 1;
  await page.click('.sf-back');
  await page.waitForSelector('.qs-campus');
  check(first, `${m.id} ${w} ${lang}: Back asks once, the second tap leaves (mission saved)`);
  await ctx.close();
}

await waitUp();
const browser = await chromium.launch();
try {
  if (!KEYS.length) throw new Error('no scene-first mission');
  for (const m of KEYS) for (const w of WIDTHS) for (const lang of LANGS) await runMission(browser, m, w, lang);
} catch (e) {
  failures++;
  console.error(e);
  try { await lastPage?.screenshot({ path: join(SHOTS, 'scene-failure.png') }); } catch { /* ignore */ }
} finally {
  await browser.close();
  stop();
}
console.log(`\nscene e2e: ${failures ? failures + ' failure(s)' : 'all passed'} (${passes} checks, ${KEYS.length} mission(s))`);
process.exit(failures ? 1 : 0);
