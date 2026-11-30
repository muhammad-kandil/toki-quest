// Layout review, quest build: node quest-capture.cjs <w> <h> <en|ar> <mission> <keys.json> <outdir> [port]
// Plays an effective path (seed 11, no branch) and a less-effective path (seed 12, forced branch b1 after C2),
// screenshots every screen (campus, intro beats, C1–C4 ask, consequences, recovery scene/task/nudge/done,
// branch event, results; notebook / Term Pass / shop for the maths run) and audits each shot.
// Drivers follow tools/quest/e2e.mjs. Writes <outdir>/NN-name.png + report.json.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [W, H, LANG, MID, KEYS, OUT, PORT] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4], process.argv[5], process.argv[6], process.argv[7], process.argv[8] || '5916'];
const m = JSON.parse(fs.readFileSync(KEYS, 'utf8')).find((x) => x.id === MID);
fs.mkdirSync(OUT, { recursive: true });
const BASE = `http://127.0.0.1:${PORT}/toki-quest/`;
const report = { shots: {} };

const audit = (page) => page.evaluate(() => {
  const vw = innerWidth, vh = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
  const desc = (e) => (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : e.tagName.toLowerCase()) + ' "' + (e.innerText || e.textContent || '').trim().slice(0, 40).replace(/\s+/g, ' ') + '"';
  const out = { hscroll: document.documentElement.scrollWidth > vw + 1 ? document.documentElement.scrollWidth : 0, clipped: [], offscreen: [], small: [], overlaps: [], primaryBelow: [] };
  const root = document.querySelector('.quest-app') || document.body;
  for (const e of root.querySelectorAll('*')) {
    if (!vis(e)) continue;
    const cs = getComputedStyle(e), txt = (e.innerText || '').trim(), r = e.getBoundingClientRect();
    if (txt && (cs.overflow !== 'visible' || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none')) {
      const lh = parseFloat(cs.lineHeight) || 16;
      if ((e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') || (e.scrollHeight > e.clientHeight + lh * 0.5 && cs.overflowY !== 'auto' && cs.overflowY !== 'scroll')) out.clipped.push(desc(e) + ` ${e.scrollWidth}x${e.scrollHeight}/${e.clientWidth}x${e.clientHeight}`);
    }
    if (txt && e.children.length === 0 && (r.left < -1 || r.right > vw + 1)) {
      let p = e.parentElement, inScroll = false;
      while (p) { const pc = getComputedStyle(p); if (pc.overflowX !== 'visible') { inScroll = true; break; } p = p.parentElement; }
      if (!inScroll) out.offscreen.push(desc(e));
    }
    if (e.matches('button, [role=button], [role=option], select, a') && (r.width < 43.5 || r.height < 43.5)) out.small.push(desc(e) + ` ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  for (const b of root.querySelectorAll('.qs-confirm, .qs-continue, .qs-start, .qs-enter, .qs-next')) if (vis(b)) { const r = b.getBoundingClientRect(); if (r.bottom > vh + 1) out.primaryBelow.push(desc(b) + ` bottom ${Math.round(r.bottom)}`); }
  const labs = [...root.querySelectorAll('button, h1, h2, h3, p, .qs-bubble, .qs-hud, .qs-sheet, .qs-card')].filter(vis);
  for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
    const a = labs[i], b = labs[j]; if (a.contains(b) || b.contains(a)) continue;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
    const ix = Math.min(A.right, B.right) - Math.max(A.left, B.left), iy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
    if (ix > 3 && iy > 3 && ix * iy > 60) out.overlaps.push(desc(a) + ' X ' + desc(b) + ' ' + Math.round(ix * iy));
  }
  return out;
});

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  let n = 0;
  async function session(q, fn) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: LANG === 'ar' ? 'ar-AE' : 'en-US' });
    await ctx.addInitScript(() => { window.__tokiHaptics = []; });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (x) => { if (x.type() === 'error') errors.push(x.text()); });
    const url = BASE + '?mode=quest&motion=fast' + q;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => { try { localStorage.clear(); } catch { /* */ } });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForSelector('.qs-campus');
    if (await page.evaluate(() => document.documentElement.lang) !== LANG) await page.click('.qs-lang');
    await page.waitForTimeout(300);
    try { await fn(page); } catch (e) { report.fatal = (report.fatal || '') + String(e).slice(0, 400) + '\n'; await page.screenshot({ path: path.join(OUT, `zz-fail-${n++}.png`) }).catch(() => {}); }
    await ctx.close();
  }
  const count = (page, s) => page.locator(s).count();
  const shot = async (page, name, full = false) => {
    await page.waitForTimeout(450);
    const f = `${String(n++).padStart(2, '0')}-${name}`;
    await page.screenshot({ path: path.join(OUT, f + '.png'), fullPage: full });
    if (!full) report.shots[f] = await audit(page);
  };
  async function answer(page, c, right) {
    await page.waitForSelector('.qs-confirm', { timeout: 15000 });
    if (c.kind === 'mcq') { const en = await page.locator('.qs-int--mcq .qs-opt:not([disabled])').evaluateAll((els) => els.map((e) => e.getAttribute('data-opt'))); await page.click(`.qs-int--mcq .qs-opt[data-opt="${right ? c.correct : en.find((x) => x !== c.correct)}"]`); }
    if (c.kind === 'order') { const t = right ? c.correct : [...c.correct].reverse(); for (let i = 0; i < t.length; i++) for (let g = 0; g < 6; g++) { const cur = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card'))); if (cur.indexOf(t[i]) <= i) break; await page.locator(`[data-card="${t[i]}"] .qs-arrow`).first().click(); } }
    if (c.kind === 'dropdown') { const p = right ? c.correct : [c.all[0].find((x) => x !== c.correct[0]), c.correct[1]]; for (const k of [0, 1]) { if (!(await count(page, `.qs-choices[data-for="${k + 1}"]`))) await page.click(`.qs-slot[data-slot="${k + 1}"]`); await page.click(`.qs-choices[data-for="${k + 1}"] .qs-choice[data-choice="${p[k]}"]`); } }
    if (c.kind === 'match') { const pr = { ...c.correct }; if (!right) { const g = Object.keys(pr); [pr[g[0]], pr[g[1]]] = [pr[g[1]], pr[g[0]]]; } for (const [g, r] of Object.entries(pr)) { await page.click(`[data-group="${g}"]`); await page.click(`[data-response="${r}"]`); } }
  }
  const cont = async (page) => { await page.waitForSelector('.qs-continue', { timeout: 15000 }); await page.click('.qs-continue'); };
  async function intro(page, tag) {
    await page.click(`[data-room="${MID}"]`); await page.waitForTimeout(300);
    if (tag === 'eff') await shot(page, 'campus-selected');
    await page.click(`.qs-enter[data-play="${MID}"]`);
    await page.waitForSelector('.qs-panel--intro');
    let b = 0;
    if (tag === 'eff') await shot(page, 'intro-1');
    while (await count(page, '.qs-next')) { await page.click('.qs-next'); b++; if (tag === 'eff' && !(await count(page, '.qs-next'))) await shot(page, 'intro-last'); }
    await page.click('.qs-start');
  }

  // ---- effective path
  await session('&seed=11&branch=none', async (page) => {
    await shot(page, 'campus');
    await intro(page, 'eff');
    for (let i = 0; i < 4; i++) {
      const c = m.challenges[i];
      await page.waitForSelector(`.qs-mission[data-step="challenge${i}"]`);
      await page.waitForSelector('.qs-confirm', { timeout: 15000 });
      await shot(page, `c${i + 1}-${c.kind}-ask`);
      if (c.kind === 'dropdown') { await page.click('.qs-slot[data-slot="1"]').catch(() => {}); await shot(page, `c${i + 1}-picker`); await page.keyboard.press('Escape').catch(() => {}); }
      await answer(page, c, true);
      await shot(page, `c${i + 1}-${c.kind}-answered`);
      await page.evaluate(() => { const s = document.querySelector('.qs-sheet, .qs-panel'); if (s) s.scrollTop = s.scrollHeight; });
      await page.click('.qs-confirm');
      await page.waitForSelector('.qs-consequence');
      await shot(page, `c${i + 1}-effective`);
      await cont(page);
    }
    await page.waitForSelector('.qs-results'); await page.waitForTimeout(1200);
    await shot(page, 'results'); await shot(page, 'results-full', true);
    if (MID === 'math') {
      await page.click('.qs-tocampus'); await page.waitForSelector('.qs-campus'); await shot(page, 'campus-after');
      await page.click('.qs-door--book'); await page.waitForSelector('.qs-notebook'); await shot(page, 'notebook'); await shot(page, 'notebook-full', true);
      await page.click('.qs-back'); await page.click('.qs-door--pass'); await page.waitForSelector('.qs-pass'); await shot(page, 'pass'); await shot(page, 'pass-full', true);
      await page.click('.qs-back'); await page.click('.qs-door--notes'); await page.waitForSelector('.qs-shop'); await shot(page, 'shop'); await shot(page, 'shop-full', true);
      await page.click('.qs-back'); await page.click('.qs-settings').catch(() => {}); await shot(page, 'settings');
    }
  });
  // ---- less effective path with every recovery and a forced branch
  await session(`&seed=12&branch=${m.branches[0].id}&at=2`, async (page) => {
    await intro(page, 'less');
    for (let i = 0; i < 4; i++) {
      const c = m.challenges[i];
      await page.waitForSelector(`.qs-mission[data-step="challenge${i}"] .qs-confirm`, { timeout: 15000 });
      await answer(page, c, false);
      await page.click('.qs-confirm');
      await page.waitForSelector('.qs-consequence');
      await shot(page, `c${i + 1}-less`);
      await cont(page);
      await page.waitForSelector('.qs-panel--recovery');
      await shot(page, `rec${i + 1}-scene`);
      while (await count(page, '.qs-panel--recovery .qs-next')) await page.click('.qs-panel--recovery .qs-next');
      await shot(page, `rec${i + 1}-task`);
      const task = await page.locator('.qs-panel--recovery').getAttribute('data-task');
      if (task === 'choose') {
        const variant = await page.locator('.qs-panel--recovery').getAttribute('data-variant');
        const k = variant ? m.recovery[i].variants[variant] : m.recovery[i];
        await page.click(`.qs-int--recovery .qs-opt[data-opt="${k.bad}"]`);
        await page.waitForSelector('.qs-nudge'); if (i < 3) await shot(page, `rec${i + 1}-nudge`);
        await page.click(`.qs-int--recovery .qs-opt[data-opt="${k.good}"]`);
      } else {
        await answer(page, c, false); await page.click('.qs-confirm');
        await page.waitForSelector('.qs-nudge'); await shot(page, `rec${i + 1}-nudge`);
        await answer(page, c, true); await page.click('.qs-confirm');
      }
      await page.waitForSelector('[data-recovered="1"]');
      await shot(page, `rec${i + 1}-done`);
      await cont(page);
      if (await count(page, '.qs-panel--branch')) {
        await shot(page, 'branch-1');
        while (await count(page, '.qs-panel--branch .qs-next')) await page.click('.qs-panel--branch .qs-next');
        await shot(page, 'branch-choice');
        if (await count(page, '.qs-panel--branch .qs-opt')) { await page.locator('.qs-panel--branch .qs-opt').first().click(); await shot(page, 'branch-after'); }
        await cont(page);
      }
    }
    await page.waitForSelector('.qs-results'); await page.waitForTimeout(1200);
    await shot(page, 'results-less'); await shot(page, 'results-less-full', true);
  });
  report.errors = errors;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  console.log(`[${W} ${LANG} ${MID}] shots ${n} errors ${errors.length}${report.fatal ? ' FATAL ' + report.fatal.slice(0, 160) : ''}`);
  await browser.close();
})();
