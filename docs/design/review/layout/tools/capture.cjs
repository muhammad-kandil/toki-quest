// Layout review capture: node capture.cjs <w> <h> <lang> <seed> <outdir>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [W, H, LANG, SEED, OUT] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4], Number(process.argv[5]), process.argv[6]];
const BASE = 'http://127.0.0.1:5911/toki-quest/';
fs.mkdirSync(OUT, { recursive: true });
const tag = `${W}-${LANG}-s${SEED}`;
const report = {};
const log = (...a) => console.log(`[${tag}]`, ...a);

async function audit(page) {
  return page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight;
    const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05; };
    const desc = (e) => (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : e.tagName.toLowerCase()) + ' "' + (e.innerText || e.textContent || '').trim().slice(0, 50).replace(/\s+/g, ' ') + '"';
    const rect = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
    const out = { hscroll: document.documentElement.scrollWidth > vw + 1 ? document.documentElement.scrollWidth : 0, docH: document.documentElement.scrollHeight, clipped: [], offscreen: [], small: [], overlaps: [], fonts: {} };
    const all = [...document.querySelectorAll('.teacher-app *')].filter(vis);
    for (const e of all) {
      const cs = getComputedStyle(e);
      const txt = (e.innerText || '').trim();
      if (txt && (cs.overflow !== 'visible' || cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none')) {
        if ((e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') || (e.scrollHeight > e.clientHeight + 1 && cs.overflowY !== 'auto' && cs.overflowY !== 'scroll'))
          out.clipped.push({ d: desc(e), r: rect(e), sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight });
      }
      const r = e.getBoundingClientRect();
      if (txt && e.children.length === 0 && (r.left < -1 || r.right > vw + 1)) {
        // ignore if inside a horizontal scroller
        let p = e.parentElement, inScroll = false;
        while (p) { const pc = getComputedStyle(p); if (pc.overflowX === 'auto' || pc.overflowX === 'scroll' || pc.overflowX === 'hidden') { inScroll = true; break; } p = p.parentElement; }
        if (!inScroll) out.offscreen.push({ d: desc(e), r: rect(e) });
      }
      if (e.matches('button, a, [role=button], summary, input') && (r.width < 43.5 || r.height < 43.5)) out.small.push({ d: desc(e), r: rect(e), wh: [Math.round(r.width), Math.round(r.height)] });
      if (txt && e.children.length === 0) { const k = cs.fontSize + '/' + cs.fontWeight + '/' + cs.fontFamily.split(',')[0]; out.fonts[k] = (out.fonts[k] || 0) + 1; }
    }
    const labs = [...document.querySelectorAll('.teacher-app button, .teacher-app .t-hot__name, .teacher-app .t-pin__label, .teacher-app .t-chip, .teacher-app h1, .teacher-app h2, .teacher-app h3, .teacher-app .ts-cine__line, .teacher-app .ts-bubble')].filter(vis);
    for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
      const a = labs[i], b = labs[j];
      if (a.contains(b) || b.contains(a)) continue;
      const A = a.getBoundingClientRect(), B = b.getBoundingClientRect();
      const ix = Math.min(A.right, B.right) - Math.max(A.left, B.left), iy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      if (ix > 2 && iy > 2) out.overlaps.push({ a: desc(a), b: desc(b), ra: rect(a), rb: rect(b), area: Math.round(ix * iy) });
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
    await page.waitForTimeout(250);
    try { await page.screenshot({ path: path.join(OUT, f + '.png'), fullPage: full }); report[f] = await audit(page); } catch (e) { log('shot fail', name, e.message); }
  };
  const url = BASE + `?mode=teacher&seed=${SEED}&filmspeed=4`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  if ((await page.evaluate(() => document.documentElement.lang)) !== LANG) { await page.click('.ts-start__lang'); await page.waitForTimeout(300); }
  await shot('start');
  await shot('start-full', true);
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(600);
  await shot('campus-0');
  await page.click('.ts-settings-btn'); await page.waitForTimeout(300); await shot('settings');
  await page.click('.ts-open-a11y'); await page.waitForSelector('.ts-switch'); await shot('a11y', true);
  await page.click('.ts-back'); await page.waitForSelector('.ts-campus');
  for (const loc of ['library', 'staffroom', 'community', 'shop']) {
    try { await page.click(`[data-loc="${loc}"]`); await page.waitForTimeout(400); await shot(loc + '-0', true); await page.click('.ts-back'); await page.waitForSelector('.ts-campus'); } catch (e) { log(loc, e.message); }
  }
  try { await page.click('.ts-pass-btn'); await page.waitForTimeout(400); await shot('pass-0', true); await page.click('.ts-back'); await page.waitForSelector('.ts-campus'); } catch (e) { log('pass', e.message); }

  // opening film
  await page.click('.t-pin--next');
  await page.waitForSelector('.ts-cine--opening');
  const beats = new Set();
  for (let k = 0; k < 120 && await count('.ts-cine--opening'); k++) {
    const b = await page.locator('.ts-cine--opening').getAttribute('data-beat').catch(() => null);
    if (b && !beats.has(b)) { beats.add(b); await page.waitForTimeout(900); await shot('film-' + b.toLowerCase()); }
    await page.waitForTimeout(150);
  }
  await page.waitForSelector('.ts-adv.is-universe[data-phase="explore"]');
  await page.waitForTimeout(800);
  await shot('hub-l01');
  await shot('hub-l01-full', true);
  report.markers = await page.evaluate(() => {
    const scene = document.querySelector('.ts-scene').getBoundingClientRect();
    return [...document.querySelectorAll('.ts-scene .t-hot')].map((h) => {
      const ring = h.querySelector('.t-hot__ring')?.getBoundingClientRect(); const nm = h.querySelector('.t-hot__name')?.getBoundingClientRect();
      const id = h.getAttribute('data-target'); const fig = document.querySelector(`.ts-scene [data-fig="${id}"] .ts-cls__skin`)?.getBoundingClientRect();
      const r = (x) => x && [Math.round(x.left), Math.round(x.top), Math.round(x.width), Math.round(x.height)];
      return { id, text: h.querySelector('.t-hot__name')?.textContent, ring: r(ring), name: r(nm), face: r(fig), ringText: h.querySelector('.t-hot__ring')?.textContent };
    }).concat([{ scene: [Math.round(scene.left), Math.round(scene.top), Math.round(scene.width), Math.round(scene.height)] }]);
  });
  // figures positions for ambiguity
  report.figs = await page.evaluate(() => [...document.querySelectorAll('.ts-scene [data-fig]')].map((f) => { const r = f.getBoundingClientRect(); return { id: f.getAttribute('data-fig'), r: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }; }));

  const types = new Set();
  let scen = 0;
  for (let i = 0; i < 12; i++) {
    await page.waitForSelector('.ts-mission__start, .ts-cine--ending, .ts-adv.is-universe[data-phase="explore"] .t-hot--needs', { timeout: 15000 });
    if (await count('.ts-cine--ending')) break;
    scen++;
    if (await count('.ts-mission__start')) { await shot(`s${scen}-card`); await page.click('.ts-mission__start'); }
    await page.waitForSelector('.ts-chips'); await page.waitForTimeout(500);
    await shot(`s${scen}-scene`);
    let ev = 0;
    for (let guard = 0; guard < 12; guard++) {
      if (await count('.ts-scn__continue')) break;
      const student = '.t-hot--needs:not(.t-hot--object)';
      const target = (await count(student)) ? student : '.t-hot--needs';
      if (!(await count(target))) break;
      await page.locator(target).first().click(); ev++;
      await page.waitForTimeout(500);
      let t = 'event';
      for (const x of ['compare', 'hint', 'match', 'buckets', 'order', 'pattern', 'plan']) if (await count(`.ts-int--${x}`)) t = x === 'buckets' ? ((await count('.ts-int--plan')) ? 'plan' : 'sort') : x;
      if (t === 'event' && await count('.ts-clues .t-clue')) t = 'investigate';
      const first = !types.has(t); types.add(t);
      await shot(`s${scen}e${ev}-${t}`, false);
      if (first) await shot(`s${scen}e${ev}-${t}-full`, true);
      // solve
      while (await count('.t-clue:not(.is-open)')) { await page.locator('.t-clue:not(.is-open)').first().click(); await page.waitForTimeout(80); }
      for (let q = 0; q < 6 && await count('[data-compare]:not(.is-open)'); q++) await page.locator('[data-compare]:not(.is-open)').first().click();
      if (await count('.ts-hint-next')) await page.click('.ts-hint-next');
      if (await count('[data-evidence]')) {
        let first2 = true;
        for (const el of await page.locator('[data-evidence]').all()) { const fit = await el.getAttribute('data-fit'); await el.click(); if (first2 && first) { await shot(`s${scen}e${ev}-match-selected`); } first2 = false; await page.click(`[data-meaning="${fit}"]`); }
        if (first) await shot(`s${scen}e${ev}-match-filled`, true);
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
        if (first) await shot(`s${scen}e${ev}-order-filled`, true);
        await page.click('.ts-int-check');
      }
      if (await count('.ts-int--pattern')) {
        for (const chip of await page.locator('[data-pattern]').all()) { const id = await chip.getAttribute('data-pattern'); await chip.click(); for (const el of await page.locator(`.ts-cell[data-fit="${id}"]`).all()) await el.click(); }
        if (first) await shot(`s${scen}e${ev}-pattern-filled`, true);
        await page.click('.ts-int-check');
      }
      await page.waitForTimeout(400);
      if (first) await shot(`s${scen}e${ev}-${t}-solved`, true);
      await page.locator('.ts-opt:not([disabled])').first().scrollIntoViewIfNeeded();
      if (first) await shot(`s${scen}e${ev}-choices`);
      await page.locator('.ts-opt:not([disabled])').first().click();
      await page.waitForSelector('.ts-result'); await page.waitForTimeout(700);
      await shot(`s${scen}e${ev}-result`);
      if (first || ev === 1) await shot(`s${scen}e${ev}-result-full`, true);
      await page.click('.ts-adv__back');
      await page.waitForTimeout(300);
    }
    if (await count('.ts-scn__continue')) { await shot(`s${scen}-done`); await page.click('.ts-scn__continue'); }
    await page.waitForTimeout(400);
  }
  await page.waitForSelector('.ts-cine--ending');
  await page.waitForTimeout(1200);
  await shot('ending-film');
  await page.waitForTimeout(1200);
  if (await count('.ts-cine--ending')) await shot('ending-film-2');
  if (await count('.ts-cine--ending .ts-cine__skip')) await page.click('.ts-cine--ending .ts-cine__skip');
  await page.waitForSelector('.ts-endcard'); await page.waitForTimeout(1500);
  await shot('endcard');
  await shot('endcard-full', true);
  await page.click('.ts-session__campus'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(600);
  await shot('campus-1');
  for (const loc of ['library', 'staffroom', 'community', 'shop']) {
    try { await page.click(`[data-loc="${loc}"]`); await page.waitForTimeout(400); await shot(loc + '-1', true); await page.click('.ts-back'); await page.waitForSelector('.ts-campus'); } catch (e) { log(loc, e.message); }
  }
  // late-game state: rich save
  await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => x.endsWith('teacher:v1') && !x.includes('universe'));
    const s = JSON.parse(localStorage.getItem(k));
    s.playerName = s.playerName || 'Mariam Al Hashimi';
    s.pass = { stage: 6, claimed: ['tp1-plant', 'tp1-story', 'tp2-notes', 'tp2-planner', 'tp3-wall', 'tp3-resource', 'tp4-notes', 'tp4-spotlight'], sharedFor: [], replayedFor: [] };
    s.notes = 24;
    localStorage.setItem(k, JSON.stringify(s));
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start'); await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(600);
  await shot('campus-late');
  try { await page.click('[data-loc="shop"]'); await page.waitForTimeout(400); await shot('shop-late', true); await page.click('.ts-back'); await page.waitForSelector('.ts-campus'); } catch (e) { log('shop', e.message); }
  try {
    await page.click('.ts-pass-btn'); await page.waitForTimeout(400); await shot('pass-late', true);
    if (await count('.ts-pass-cert')) { await page.click('.ts-pass-cert'); await page.waitForTimeout(1500); }
    else { const b = page.locator('.ts-pass-end .t-btn'); if (await b.count()) await b.first().click(); await page.waitForTimeout(800); }
    await shot('certificate'); await shot('certificate-full', true);
  } catch (e) { log('pass/cert', e.message); }
  report.errors = errors;
  report.types = [...types];
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  log('done types', [...types].join(','), 'errors', errors.length);
  await browser.close();
})().catch((e) => { report.fatal = String(e.stack); fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1)); console.error(tag, e); process.exit(1); });
