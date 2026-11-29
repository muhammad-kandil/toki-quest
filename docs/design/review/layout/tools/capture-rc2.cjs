// Layout review rc2 capture: node capture-rc2.cjs <w> <h> <lang> <seed> <outdir> [port]
// Plays a full session from a clean save, then session 2 (next-morning film),
// every campus sub-screen before and after, and a late save (Term Pass, store).
// Writes <outdir>/NN-name.png and report.json (audit per shot).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [W, H, LANG, SEED, OUT, PORT] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4], Number(process.argv[5]), process.argv[6], process.argv[7] || '5912'];
const BASE = `http://127.0.0.1:${PORT}/toki-quest/`;
fs.mkdirSync(OUT, { recursive: true });
const tag = `${W}-${LANG}-s${SEED}`;
const report = {};
const log = (...a) => console.log(`[${tag}]`, ...a);

async function audit(page) {
  return page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight;
    const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
    const desc = (e) => (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : e.tagName.toLowerCase()) + ' "' + (e.innerText || e.textContent || '').trim().slice(0, 40).replace(/\s+/g, ' ') + '"';
    const rect = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
    const out = { hscroll: document.documentElement.scrollWidth > vw + 1 ? document.documentElement.scrollWidth : 0, docH: document.documentElement.scrollHeight, clipped: [], offscreen: [], small: [], overlaps: [], primaries: [] };
    const all = [...document.querySelectorAll('.teacher-app *')].filter(vis);
    for (const e of all) {
      const cs = getComputedStyle(e);
      const txt = (e.innerText || '').trim();
      if (txt && (cs.overflow !== 'visible' || cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none')) {
        const lh = parseFloat(cs.lineHeight) || 16;
        if ((e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') || (e.scrollHeight > e.clientHeight + lh * 0.5 && cs.overflowY !== 'auto' && cs.overflowY !== 'scroll'))
          out.clipped.push({ d: desc(e), r: rect(e), sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight });
      }
      const r = e.getBoundingClientRect();
      if (txt && e.children.length === 0 && (r.left < -1 || r.right > vw + 1)) {
        let p = e.parentElement, inScroll = false;
        while (p) { const pc = getComputedStyle(p); if (pc.overflowX === 'auto' || pc.overflowX === 'scroll' || pc.overflowX === 'hidden') { inScroll = true; break; } p = p.parentElement; }
        if (!inScroll) out.offscreen.push({ d: desc(e), r: rect(e) });
      }
      if (e.matches('button, a, [role=button], summary, input') && (r.width < 43.5 || r.height < 43.5)) out.small.push({ d: desc(e), wh: [Math.round(r.width), Math.round(r.height)] });
    }
    for (const b of document.querySelectorAll('.teacher-app .t-btn:not(.t-btn--ghost):not(.t-btn--choice), .teacher-app .ps-btn-paper, .teacher-app .ps-btn')) if (vis(b)) out.primaries.push({ d: desc(b), r: rect(b), below: b.getBoundingClientRect().bottom + scrollY > vh });
    const labs = [...document.querySelectorAll('.teacher-app button, .teacher-app .ps-tag__pill, .teacher-app .ps-ring__in, .teacher-app .ps-pin__pill, .teacher-app .t-chip, .teacher-app h1, .teacher-app h2, .teacher-app h3, .teacher-app .ts-cine__line')].filter(vis);
    for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
      const a = labs[i], b = labs[j];
      if (a.contains(b) || b.contains(a)) continue;
      const A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
      const ix = Math.min(A.right, B.right) - Math.max(A.left, B.left), iy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      if (ix > 2 && iy > 2) out.overlaps.push({ a: desc(a), b: desc(b), area: Math.round(ix * iy) });
    }
    return out;
  });
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: LANG === 'ar' ? 'ar-AE' : 'en-US' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const count = (s) => page.locator(s).count();
  let n = 0;
  const shot = async (name, full = false) => {
    const f = `${String(n++).padStart(2, '0')}-${name}`;
    await page.waitForTimeout(300);
    try { await page.screenshot({ path: path.join(OUT, f + '.png'), fullPage: full }); report[f] = await audit(page); } catch (e) { log('shot fail', name, e.message); }
  };
  const toCampus = async () => { await page.click('.ts-back'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(300); };
  const subs = async (suffix) => {
    for (const loc of ['library', 'staffroom', 'community', 'shop']) {
      try {
        await page.click(`[data-loc="${loc}"]`); await page.waitForTimeout(600); await shot(`${loc}-${suffix}`); await shot(`${loc}-${suffix}-full`, true);
        if (await count('.ts-back')) await toCampus(); else if (await count('.ts-comm-empty__back')) { await page.click('.ts-comm-empty__back'); await page.waitForSelector('.ts-campus'); }
      } catch (e) { log(loc, e.message); }
    }
    try { await page.click('.ts-pass-btn'); await page.waitForTimeout(600); await shot(`pass-${suffix}`); await shot(`pass-${suffix}-full`, true); await toCampus(); } catch (e) { log('pass', e.message); }
  };
  const url = BASE + `?mode=teacher&seed=${SEED}&filmspeed=4`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  if ((await page.evaluate(() => document.documentElement.lang)) !== LANG) { await page.click('.ts-start__lang'); await page.waitForTimeout(300); }
  await page.waitForTimeout(800);
  await shot('start');
  await shot('start-full', true);
  report.startCta = await page.evaluate(() => { const r = document.querySelector('.ts-start__continue').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), innerHeight]; });
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(900);
  await shot('campus-0');
  await shot('campus-0-full', true);
  await page.click('.ts-settings-btn'); await page.waitForTimeout(400); await shot('settings');
  await page.click('.ts-open-a11y'); await page.waitForSelector('.ts-switch'); await shot('a11y', true);
  await toCampus();
  await subs('0');

  // opening film
  await page.click('.t-pin--next');
  await page.waitForSelector('.ts-cine--opening');
  const beats = new Set();
  for (let k = 0; k < 160 && await count('.ts-cine--opening'); k++) {
    const b = await page.locator('.ts-cine--opening').getAttribute('data-beat').catch(() => null);
    if (b && !beats.has(b)) { beats.add(b); await page.waitForTimeout(1000); await shot('film-' + b.toLowerCase()); }
    await page.waitForTimeout(150);
  }
  await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
  await page.waitForTimeout(1200);
  await shot('hub-l01');
  await shot('hub-l01-full', true);
  report.tags = await page.evaluate(() => {
    const scene = document.querySelector('.ts-scene').getBoundingClientRect();
    const r = (x) => x && [Math.round(x.left), Math.round(x.top), Math.round(x.width), Math.round(x.height)];
    return { scene: r(scene), tags: [...document.querySelectorAll('.ts-scene .ps-tag[data-target]')].map((t) => ({ id: t.getAttribute('data-target'), fx: +t.getAttribute('data-fx'), hy: +t.getAttribute('data-hy'), pill: r(t.querySelector('.ps-tag__pill').getBoundingClientRect()), below: t.classList.contains('is-below') })), rings: [...document.querySelectorAll('.ts-scene .ps-ring__in')].map((e) => r(e.getBoundingClientRect())) };
  });

  const types = new Set();
  let scen = 0, aha = false;
  for (let i = 0; i < 12; i++) {
    await page.waitForSelector('.ts-mission__start, .ts-cine--ending, .ts-adv.is-universe[data-phase="explore"] .t-hot--needs', { timeout: 20000 });
    if (await count('.ts-cine--ending')) break;
    scen++;
    if (await count('.ts-mission__start')) { await shot(`s${scen}-card`); await page.click('.ts-mission__start'); }
    await page.waitForSelector('.ts-chips'); await page.waitForTimeout(700);
    if (scen > 1) await shot(`s${scen}-scene`);
    let ev = 0;
    for (let guard = 0; guard < 12; guard++) {
      if (await count('.ts-scn__continue')) break;
      const student = '.t-hot--needs:not(.t-hot--object)';
      const target = (await count(student)) ? student : '.t-hot--needs';
      if (!(await count(target))) break;
      // short phones: the object ring lives in the panel row only (rc3), so tap the row
      const hot = page.locator(target).first();
      if (await hot.isVisible()) await hot.click();
      else { const id = await hot.getAttribute('data-target'); await page.locator(`[data-obj="${id}"], [data-row="${id}"]`).first().click(); }
      ev++;
      await page.waitForTimeout(900);
      let t = 'event';
      for (const x of ['compare', 'hint', 'match', 'buckets', 'order', 'pattern', 'plan']) if (await count(`.ts-int--${x}`)) t = x === 'buckets' ? ((await count('.ts-int--plan')) ? 'plan' : 'sort') : x;
      if (t === 'event' && await count('.ts-clues .t-clue')) t = 'investigate';
      const first = !types.has(t); types.add(t);
      if (first) { await shot(`s${scen}e${ev}-${t}`); await shot(`s${scen}e${ev}-${t}-full`, true); }
      while (await count('.t-clue:not(.is-open)')) { await page.locator('.t-clue:not(.is-open)').first().click(); await page.waitForTimeout(120); }
      for (let q = 0; q < 6 && await count('[data-compare]:not(.is-open)'); q++) await page.locator('[data-compare]:not(.is-open)').first().click();
      if (await count('.ts-hint-next')) await page.click('.ts-hint-next');
      if (await count('[data-evidence]')) {
        let first2 = true;
        for (const el of await page.locator('[data-evidence]').all()) { const fit = await el.getAttribute('data-fit'); await el.click(); if (first2 && first) await shot(`s${scen}e${ev}-match-selected`); first2 = false; await page.click(`[data-meaning="${fit}"]`); }
        await page.click('.ts-int-check');
      }
      if (await count('.ts-int--buckets')) {
        const sel = '.ts-tray-cards [data-card]:not([data-fit=""])';
        let k2 = 0;
        for (let q = 0; q < 12 && await count(sel); q++) { const card = page.locator(sel).first(); const fit = await card.getAttribute('data-fit'); await card.click(); if (k2++ === 0 && first) await shot(`s${scen}e${ev}-${t}-selected`); await page.click(`[data-place="${fit}"]`); }
        if (first) await shot(`s${scen}e${ev}-${t}-filled`, true);
        await page.click('.ts-int-check');
      }
      if (await count('.ts-int--order')) {
        const nn = await count('.ts-order__item');
        for (let q = 0; q < nn; q++) { const items = await page.locator('.ts-order__item').all(); const fits = await Promise.all(items.map((x) => x.getAttribute('data-fit'))); const at = fits.indexOf(String(q)); if (at !== q) { await items[at].click(); await page.click(`[data-slot="${q}"]`); } }
        await page.click('.ts-int-check');
      }
      if (await count('.ts-int--pattern')) {
        for (const chip of await page.locator('[data-pattern]').all()) { const id = await chip.getAttribute('data-pattern'); await chip.click(); for (const el of await page.locator(`.ts-cell[data-fit="${id}"]`).all()) await el.click(); }
        await page.click('.ts-int-check');
      }
      await page.waitForTimeout(500);
      if (first) await shot(`s${scen}e${ev}-${t}-solved`);
      await page.locator('.ts-opt:not([disabled])').first().scrollIntoViewIfNeeded();
      if (scen === 1 && ev === 1) await shot(`s${scen}e${ev}-choices`);
      await page.locator('.ts-opt:not([disabled])').first().click();
      await page.waitForSelector('.ts-result'); await page.waitForTimeout(1800);
      if (!aha && await count('.ts-aha')) { aha = true; await page.evaluate(() => scrollTo(0, 0)); await shot(`s${scen}e${ev}-aha`); await page.locator('.ts-aha').scrollIntoViewIfNeeded(); await shot(`s${scen}e${ev}-aha-card`); await shot(`s${scen}e${ev}-aha-full`, true); }
      else if (scen <= 2 && ev === 1) { await shot(`s${scen}e${ev}-consequence`); await shot(`s${scen}e${ev}-consequence-full`, true); }
      await page.evaluate(() => scrollTo(0, 0));
      await page.click('.ts-adv__back');
      await page.waitForTimeout(400);
    }
    if (await count('.ts-scn__continue')) { if (scen === 1) await shot(`s${scen}-done`); await page.click('.ts-scn__continue'); }
    await page.waitForTimeout(500);
  }
  await page.waitForSelector('.ts-cine--ending');
  await page.waitForTimeout(1500);
  await shot('ending-film');
  await page.waitForTimeout(1500);
  if (await count('.ts-cine--ending')) await shot('ending-film-2');
  if (await count('.ts-cine--ending .ts-cine__skip')) await page.click('.ts-cine--ending .ts-cine__skip');
  await page.waitForSelector('.ts-endcard'); await page.waitForTimeout(2200);
  await shot('endcard');
  await shot('endcard-full', true);
  await page.click('.ts-session__campus'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(900);
  await shot('campus-1');
  await subs('1');
  // session 2: the next-morning film
  try {
    await page.click('.t-pin--next');
    await page.waitForSelector('.ts-session__start'); await shot('session2-card');
    await page.click('.ts-session__start');
    await page.waitForSelector('.ts-cine--morning'); await page.waitForTimeout(1500);
    await shot('morning-film');
    await page.waitForTimeout(1500); if (await count('.ts-cine--morning')) await shot('morning-film-2');
    if (await count('.ts-cine--morning .ts-cine__skip')) await page.click('.ts-cine--morning .ts-cine__skip');
    await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]'); await page.waitForTimeout(1000);
    await shot('hub-session2');
    await page.click('.ts-leave'); await page.waitForTimeout(200); if (!(await count('.ts-campus'))) await page.click('.ts-leave');
    await page.waitForSelector('.ts-campus');
  } catch (e) { log('session2', e.message); }
  // late save
  await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => /teacher[:_]v1$/.test(x) && !x.includes('universe'));
    const s = JSON.parse(localStorage.getItem(k));
    s.playerName = s.playerName || 'Mariam Al Hashimi';
    s.pass = Object.assign({}, s.pass, { stage: 8 });
    s.notes = 24;
    localStorage.setItem(k, JSON.stringify(s));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start'); await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(900);
  await shot('campus-late');
  try { await page.click('[data-loc="shop"]'); await page.waitForTimeout(600); await shot('shop-late'); await shot('shop-late-full', true); await toCampus(); } catch (e) { log('shop', e.message); }
  try { await page.click('.ts-pass-btn'); await page.waitForTimeout(600); await shot('pass-late'); await shot('pass-late-full', true); await toCampus(); } catch (e) { log('pass', e.message); }
  report.errors = errors;
  report.types = [...types];
  report.beats = [...beats];
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  log('done types', [...types].join(','), 'aha', aha, 'errors', errors.length);
  await browser.close();
})().catch((e) => { report.fatal = String(e.stack); fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1)); console.error(tag, e); process.exit(1); });
