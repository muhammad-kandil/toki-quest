// tags-rc5.cjs <titles.json> <outdir> [port] : with each of the 22 scenario titles injected into the hub header,
// at 7 viewports × EN/AR: tag mode per student, pill vs header box (+0), vs other heads (r 22), vs other pills,
// scene edge; dot tags centred on the head with a ≥44 px hit area; title lines / clipping. Writes tags.json + shots.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [TITLES, OUT, PORT] = [process.argv[2], process.argv[3], process.argv[4] || '5915'];
const titles = JSON.parse(fs.readFileSync(TITLES, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const VPS = [[320, 568], [360, 640], [360, 740], [375, 667], [375, 812], [390, 844], [412, 915]];
(async () => {
  const b = await chromium.launch();
  const all = [];
  for (const [w, h] of VPS) for (const lang of ['en', 'ar']) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    const URL = `http://127.0.0.1:${PORT}/toki-quest/?mode=teacher&seed=32`;
    await p.goto(URL, { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
    await p.goto(URL, { waitUntil: 'networkidle' });
    await p.waitForSelector('.ts-start');
    if ((await p.evaluate(() => document.documentElement.lang)) !== lang) { await p.click('.ts-start__lang'); await p.waitForTimeout(300); }
    await p.click('.ts-start__new'); await p.waitForSelector('.ts-cine--opening'); await p.click('.ts-cine__skip');
    await p.waitForSelector('.ts-adv.is-universe[data-phase="explore"]'); await p.waitForTimeout(1200);
    let longest = null;
    for (const [en, ar] of titles) {
      const t = lang === 'en' ? en : ar;
      await p.evaluate((t) => { document.querySelector('.ts-adv__title').textContent = t; }, t);
      await p.waitForTimeout(350); // ResizeObserver / MutationObserver re-measure
      const r = await p.evaluate(() => {
        const sc = document.querySelector('.ts-scene').getBoundingClientRect();
        const el = document.querySelector('.ts-adv__title'); const lh = parseFloat(getComputedStyle(el).lineHeight);
        const boxes = [...document.querySelectorAll('.ts-adv__heading, .ts-adv__back, .ts-leave, .ts-adv__clock')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
        const ov = (a, c) => a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5;
        const tags = [...document.querySelectorAll('.ts-scene .ps-tag[data-target]')].map((tg) => {
          const pill = tg.querySelector('.ps-tag__pill').getBoundingClientRect(); const hit = tg.getBoundingClientRect();
          const mode = ['is-dot', 'is-side-l', 'is-side-r', 'is-below'].find((c) => tg.classList.contains(c)) || 'above';
          return { id: tg.getAttribute('data-target'), mode, pill, hit, hx: +tg.getAttribute('data-hx') || null, hy: +tg.getAttribute('data-hy') + sc.top, fx: +tg.getAttribute('data-fx') + sc.left };
        });
        const issues = [];
        for (const a of tags) {
          if (boxes.some((bx) => ov(a.pill, bx))) issues.push(a.id + ' on header');
          if (a.pill.left < sc.left - 1 || a.pill.right > sc.right + 1 || a.pill.top < sc.top - 1 || a.pill.bottom > sc.bottom + 1) issues.push(a.id + ' outside scene');
          if (a.mode === 'is-dot' && (a.hit.width < 44 || a.hit.height < 44)) issues.push(a.id + ' dot hit < 44');
          for (const c of tags) if (c !== a) {
            const cx = c.fx, cy = c.hy;
            const dx = Math.max(a.pill.left - cx, 0, cx - a.pill.right), dy = Math.max(a.pill.top - cy, 0, cy - a.pill.bottom);
            if (dx * dx + dy * dy < 22 * 22) issues.push(`${a.id} on ${c.id} head`);
            if (c.id > a.id && ov(a.pill, c.pill)) issues.push(`${a.id}/${c.id} pills overlap`);
          }
        }
        const omar = tags.find((x) => x.id === 'omar');
        const dotOk = omar && omar.mode === 'is-dot' ? Math.abs((omar.pill.left + omar.pill.right) / 2 - omar.fx) <= 10 && Math.abs((omar.pill.top + omar.pill.bottom) / 2 - omar.hy) <= 10 : null;
        return { lines: Math.round(el.getBoundingClientRect().height / lh), clipped: el.scrollHeight > el.clientHeight + lh * 0.5, modes: tags.map((x) => x.id + ':' + x.mode).join(' '), issues, dotOk };
      });
      all.push({ w, h, lang, t, ...r });
      if (!longest || r.lines > longest.lines) longest = { t, lines: r.lines };
    }
    await p.evaluate((t) => { document.querySelector('.ts-adv__title').textContent = t; }, longest.t);
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(OUT, `tags-${w}x${h}-${lang}.png`), clip: { x: 0, y: 0, width: w, height: Math.min(h, 520) } });
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'tags.json'), JSON.stringify(all, null, 1));
  const bad = all.filter((r) => r.issues.length || r.clipped || r.lines > 2 || r.dotOk === false);
  console.log('checked', all.length, 'bad', bad.length);
  for (const r of bad.slice(0, 40)) console.log(r.w + 'x' + r.h, r.lang, r.t, r.lines, r.clipped, r.issues.join(';'), r.dotOk);
  const modes = {};
  for (const r of all) { const k = `${r.w}x${r.h} ${r.lang}`; (modes[k] = modes[k] || new Set()).add(r.modes); }
  for (const [k, v] of Object.entries(modes)) console.log(k, [...v].join(' || '));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
