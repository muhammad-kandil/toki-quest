// films-rc2.cjs <w> <h> <lang> <outdir> [port] : ending film, end card and next-morning film at real speed (seed 32)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [W, H, LANG, OUT, PORT] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4], process.argv[5], process.argv[6] || '5912'];
fs.mkdirSync(OUT, { recursive: true });
const URL = `http://127.0.0.1:${PORT}/toki-quest/?mode=teacher&seed=32`;
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: LANG === 'ar' ? 'ar-AE' : 'en-US' })).newPage();
  const count = (s) => p.locator(s).count();
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  await p.goto(URL, { waitUntil: 'networkidle' });
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
  await p.goto(URL, { waitUntil: 'networkidle' });
  await p.waitForSelector('.ts-start');
  if ((await p.evaluate(() => document.documentElement.lang)) !== LANG) { await p.click('.ts-start__lang'); await p.waitForTimeout(300); }
  await p.click('.ts-start__new'); await p.waitForSelector('.ts-cine--opening'); await p.click('.ts-cine__skip');
  for (let i = 0; i < 12; i++) {
    await p.waitForSelector('.ts-mission__start, .ts-cine--ending, .ts-adv.is-universe[data-phase="explore"] .t-hot--needs', { timeout: 20000 });
    if (await count('.ts-cine--ending')) break;
    if (await count('.ts-mission__start')) await p.click('.ts-mission__start');
    await p.waitForSelector('.ts-chips');
    for (let g = 0; g < 12; g++) {
      if (await count('.ts-scn__continue')) break;
      const t = (await count('.t-hot--needs:not(.t-hot--object)')) ? '.t-hot--needs:not(.t-hot--object)' : '.t-hot--needs';
      if (!(await count(t))) break;
      await p.locator(t).first().click(); await p.waitForTimeout(300);
      while (await count('.t-clue:not(.is-open)')) await p.locator('.t-clue:not(.is-open)').first().click();
      for (let q = 0; q < 6 && await count('[data-compare]:not(.is-open)'); q++) await p.locator('[data-compare]:not(.is-open)').first().click();
      if (await count('.ts-hint-next')) await p.click('.ts-hint-next');
      if (await count('[data-evidence]')) { for (const el of await p.locator('[data-evidence]').all()) { const f = await el.getAttribute('data-fit'); await el.click(); await p.click(`[data-meaning="${f}"]`); } await p.click('.ts-int-check'); }
      if (await count('.ts-int--buckets')) { const sel = '.ts-tray-cards [data-card]:not([data-fit=""])'; for (let q = 0; q < 12 && await count(sel); q++) { const c = p.locator(sel).first(); const f = await c.getAttribute('data-fit'); await c.click(); await p.click(`[data-place="${f}"]`); } await p.click('.ts-int-check'); }
      if (await count('.ts-int--order')) { const nn = await count('.ts-order__item'); for (let q = 0; q < nn; q++) { const it = await p.locator('.ts-order__item').all(); const fs2 = await Promise.all(it.map((x) => x.getAttribute('data-fit'))); const at = fs2.indexOf(String(q)); if (at !== q) { await it[at].click(); await p.click(`[data-slot="${q}"]`); } } await p.click('.ts-int-check'); }
      if (await count('.ts-int--pattern')) { for (const ch of await p.locator('[data-pattern]').all()) { const id = await ch.getAttribute('data-pattern'); await ch.click(); for (const el of await p.locator(`.ts-cell[data-fit="${id}"]`).all()) await el.click(); } await p.click('.ts-int-check'); }
      await p.locator('.ts-opt:not([disabled])').first().click(); await p.waitForSelector('.ts-result'); await p.click('.ts-adv__back'); await p.waitForTimeout(150);
    }
    if (await count('.ts-scn__continue')) await p.click('.ts-scn__continue');
    await p.waitForTimeout(300);
  }
  await p.waitForSelector('.ts-cine--ending');
  await p.waitForTimeout(1200); await shot('ending-a');
  await p.waitForTimeout(3500); await shot('ending-b');
  await p.waitForTimeout(4000); await shot('ending-c');
  if (await count('.ts-cine--ending .ts-cine__skip')) await p.click('.ts-cine--ending .ts-cine__skip');
  await p.waitForSelector('.ts-endcard'); await p.waitForTimeout(2500); await shot('endcard');
  await p.screenshot({ path: path.join(OUT, 'endcard-full.png'), fullPage: true });
  await p.click('.ts-session__campus'); await p.waitForSelector('.ts-campus');
  await p.click('.t-pin--next'); await p.waitForSelector('.ts-session__start'); await p.click('.ts-session__start');
  await p.waitForSelector('.ts-cine--morning'); await p.waitForTimeout(1500); await shot('morning-a');
  await p.waitForTimeout(3500); await shot('morning-b');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
