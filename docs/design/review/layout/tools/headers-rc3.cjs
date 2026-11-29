// headers-rc3.cjs <titles.json> <outdir> [port] : every scenario title in the live hub header,
// at 320/360/390/412 × EN/AR. Writes headers.json (lines, clipped, overlap with the bell / back) + a few shots.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [TITLES, OUT, PORT] = [process.argv[2], process.argv[3], process.argv[4] || '5913'];
const titles = JSON.parse(fs.readFileSync(TITLES, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const URL = `http://127.0.0.1:${PORT}/toki-quest/?mode=teacher&seed=32`;
(async () => {
  const b = await chromium.launch();
  const res = [];
  for (const [w, h] of [[320, 568], [360, 740], [390, 844], [412, 915]]) for (const lang of ['en', 'ar']) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    await p.goto(URL, { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
    await p.goto(URL, { waitUntil: 'networkidle' });
    await p.waitForSelector('.ts-start');
    if ((await p.evaluate(() => document.documentElement.lang)) !== lang) { await p.click('.ts-start__lang'); await p.waitForTimeout(300); }
    await p.click('.ts-start__new'); await p.waitForSelector('.ts-cine--opening'); await p.click('.ts-cine__skip');
    await p.waitForSelector('.ts-adv.is-universe[data-phase="explore"]'); await p.waitForTimeout(800);
    let worst = null;
    for (const [en, ar] of titles) {
      const t = lang === 'en' ? en : ar;
      const r = await p.evaluate((t) => {
        const el = document.querySelector('.ts-adv__title'); el.textContent = t;
        const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight);
        const tr = el.getBoundingClientRect();
        const box = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
        const clock = box('.ts-adv__clock'), back = box('.ts-adv__back') || box('.ts-leave');
        const hit = (a) => a && tr.left < a.right - 1 && a.left < tr.right - 1 && tr.top < a.bottom - 1 && a.top < tr.bottom - 1;
        const eb = document.querySelector('.ts-adv__heading .t-eyebrow');
        return { lines: Math.round(tr.height / lh), clipped: el.scrollHeight > el.clientHeight + lh * 0.5 || el.scrollWidth > el.clientWidth + 1,
          hitsClock: hit(clock), hitsBack: hit(back), eyebrow: eb ? eb.textContent : '', eyebrowCut: eb ? eb.scrollWidth > eb.clientWidth + 1 : false,
          clockLabel: (document.querySelector('.ts-adv__clock') || {}).innerText || '', fs: cs.fontSize };
      }, t);
      res.push({ w, lang, t, ...r });
      if (!worst || r.lines > worst.lines || r.clipped) worst = { t, ...r };
    }
    // screenshot with the longest title
    await p.evaluate((t) => { document.querySelector('.ts-adv__title').textContent = t; }, worst.t);
    await p.screenshot({ path: path.join(OUT, `hdr-${w}-${lang}.png`), clip: { x: 0, y: 0, width: w, height: 170 } });
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'headers.json'), JSON.stringify(res, null, 1));
  const bad = res.filter((r) => r.clipped || r.lines > 2 || r.hitsClock || r.hitsBack || r.eyebrowCut);
  console.log('checked', res.length, 'bad', bad.length);
  for (const r of bad) console.log(JSON.stringify(r));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
