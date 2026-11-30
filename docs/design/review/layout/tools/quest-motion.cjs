// Motion capture for the quest build: node quest-motion.cjs <keys.json> <outdir> [port] [extraQuery]
// Records a 390×844 video (real motion speed) of Maths EN: intro beats → C1 (wrong) → less-effective consequence →
// recovery → C2 → effective consequence, and logs per-beat timings + frame-time samples (rAF deltas).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [KEYS, OUT, PORT, EXTRA] = [process.argv[2], process.argv[3], process.argv[4] || '5916', process.argv[5] || ''];
const m = JSON.parse(fs.readFileSync(KEYS, 'utf8')).find((x) => x.id === 'math');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference', viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, recordVideo: { dir: OUT, size: { width: 390, height: 844 } } });
  const p = await ctx.newPage();
  const log = [];
  const t0 = Date.now();
  const mark = (s) => { log.push(`${((Date.now() - t0) / 1000).toFixed(2)}s ${s}`); };
  const url = `http://127.0.0.1:${PORT}/toki-quest/?mode=quest&seed=12&branch=none${EXTRA}`;
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => { localStorage.clear(); });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.waitForSelector('.qs-campus'); mark('campus');
  // frame-time sampler
  await p.evaluate(() => { window.__ft = []; let last = performance.now(); const f = (t) => { window.__ft.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.waitForTimeout(1500);
  await p.click('[data-room="math"]'); await p.waitForTimeout(600); await p.click('.qs-enter[data-play="math"]'); mark('enter');
  await p.waitForSelector('.qs-panel--intro'); await p.waitForTimeout(4500); mark('intro beat 1 settled');
  while (await p.locator('.qs-next').count()) { await p.click('.qs-next'); mark('intro next'); await p.waitForTimeout(3000); }
  await p.click('.qs-start'); mark('start');
  await p.waitForSelector('.qs-confirm', { timeout: 20000 }); mark('C1 sheet ready');
  await p.waitForTimeout(1500);
  const c1 = m.challenges[0];
  const en = await p.locator('.qs-int--mcq .qs-opt:not([disabled])').evaluateAll((els) => els.map((e) => e.getAttribute('data-opt')));
  await p.click(`.qs-int--mcq .qs-opt[data-opt="${en.find((x) => x !== c1.correct)}"]`); await p.waitForTimeout(800);
  await p.click('.qs-confirm'); mark('C1 confirm (less)');
  await p.waitForSelector('.qs-consequence'); mark('consequence shown');
  await p.waitForTimeout(4000);
  await p.click('.qs-continue'); mark('to recovery');
  await p.waitForSelector('.qs-panel--recovery'); await p.waitForTimeout(3500);
  while (await p.locator('.qs-panel--recovery .qs-next').count()) { await p.click('.qs-panel--recovery .qs-next'); await p.waitForTimeout(1500); }
  const k = m.recovery[0];
  await p.click(`.qs-int--recovery .qs-opt[data-opt="${k.good}"]`); mark('recovery good');
  await p.waitForSelector('[data-recovered="1"]'); await p.waitForTimeout(2500);
  await p.click('.qs-continue'); mark('to C2');
  await p.waitForSelector('.qs-mission[data-step="challenge1"] .qs-confirm', { timeout: 20000 }); mark('C2 ready'); await p.waitForTimeout(2000);
  // drag a card slowly (lift/tilt/snap)
  const first = p.locator('[data-card]').first(); const bb = await first.locator('.qs-oc__tx').boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); mark('drag down');
  for (let i = 1; i <= 30; i++) { await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2 + i * 4); await p.waitForTimeout(30); }
  await p.waitForTimeout(500); await p.mouse.up(); mark('drag up'); await p.waitForTimeout(1200);
  const c2 = m.challenges[1];
  for (let i = 0; i < 4; i++) for (let g = 0; g < 6; g++) { const cur = await p.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card'))); if (cur.indexOf(c2.correct[i]) <= i) break; await p.locator(`[data-card="${c2.correct[i]}"] .qs-arrow`).first().click(); await p.waitForTimeout(350); }
  await p.click('.qs-confirm'); mark('C2 confirm (effective)');
  await p.waitForSelector('.qs-consequence'); await p.waitForTimeout(4500); mark('effective settled');
  const ft = await p.evaluate(() => { const a = window.__ft.slice(5); a.sort((x, y) => x - y); const pct = (q) => a[Math.floor(a.length * q)]; return { n: a.length, p50: pct(0.5), p95: pct(0.95), p99: pct(0.99), long: a.filter((x) => x > 50).length }; });
  log.push('frame times (headless, software raster: indicative only) ' + JSON.stringify(ft));
  // rig layer present?
  log.push('rig nodes: ' + JSON.stringify(await p.evaluate(() => ({ puppets: document.querySelectorAll('[data-puppet], .qs-puppet').length, layers: document.querySelectorAll('.qs-stage .qs-layer').length, gsap: !!window.gsap }))));
  await ctx.close(); await b.close();
  fs.writeFileSync(path.join(OUT, 'timeline.txt'), log.join('\n') + '\n');
  console.log(log.join('\n'));
})();
