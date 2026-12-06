// usage: node full.js <good|bad> <en|ar> <w> <h> <outdir> [fast]
const { chromium } = require('playwright');
const [mode, lang, w, h, out, fast] = process.argv.slice(2);
const fs = require('fs'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: true, deviceScaleFactor: 1, ...(fast ? {} : { recordVideo: { dir: out, size: { width: +w, height: +h } } }) });
  const p = await ctx.newPage();
  await p.route('**/gsap.min.js', r => r.fulfill({ path: require('path').resolve(__dirname, '../../../node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts|ERR_FAILED/.test(m.text()) && errs.push(m.text()));
  await p.goto(`http://localhost:8765/index.html?lang=${lang}${process.env.AT ? '&at=' + process.env.AT : ''}${fast ? '#fast' : ''}`);
  let n = 0; const probs = [];
  const audit = () => p.evaluate(() => { const A = app.getBoundingClientRect(), bad = [], on = e => e && getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > .5 && e.offsetWidth > 0;
    const inside = (e, name) => { if (!on(e)) return; const q = e.getBoundingClientRect(); if (q.top < A.top - 1 || q.bottom > A.bottom + 1 || q.left < A.left - 1 || q.right > A.right + 1) bad.push(name + ' clipped ' + [q.left - A.left, q.top - A.top, q.right - A.left, q.bottom - A.top].map(Math.round)); };
    inside($('ask'), 'ask'); inside($('end'), 'card'); inside(document.querySelector('#hero .end'), 'hero card'); inside(document.querySelector('#hero .back'), 'hero back'); if (on($('campus'))) { inside(document.querySelector('#campus .sheet'), 'campus sheet'); inside(document.querySelector('#campus .go'), 'campus go'); } inside($('plan'), 'plan'); inside($('build'), 'build');
    for (const id of ['opts', 'slots']) { const el = $(id); if (!on(el)) continue; const q = el.getBoundingClientRect(), a = $('ask'); if (on(a) && q.top < a.getBoundingClientRect().bottom - 1 && el.scrollHeight <= el.clientHeight + 1) bad.push(id + ' overlaps ask'); if (q.bottom > A.bottom + 1 || q.top < A.top) bad.push(id + ' clipped'); const go = el.querySelector('.go'); if (go && go.getBoundingClientRect().bottom > A.bottom + 1) bad.push(id + ' confirm cut'); if (el.scrollHeight > el.clientHeight + 1) bad.push(id + ' scrolls inside'); }
    if (on(boardEl) && !boardEl.classList.contains('hid') && boardEl.textContent) { const q = boardEl.getBoundingClientRect(), hs = headsOf(R.cur); if (boardEl.scrollHeight > boardEl.clientHeight + 1 || boardEl.scrollWidth > boardEl.clientWidth + 1) bad.push('board text overflows');
      for (const k in hs) { const [x, y] = scr(hs[k][0], hs[k][1]), rad = 38 * V.S; if (x + rad > q.left - A.left && x - rad < q.right - A.left && y + rad > q.top - A.top && y - rad < q.bottom - A.top) bad.push('board touches ' + k + ' in ' + STATES[R.cur]); } }
    const ob = keepClear(), names = CAST.concat((HANDS[R.cur] || []).map((_, i) => 'hand' + i));
    for (const sel of ['#bub', '.tok .tag']) for (const e of document.querySelectorAll(sel)) { if (!on(e) || (sel === '#bub' && !F.bub)) continue; const q = e.getBoundingClientRect(), own = sel === '.tok .tag' ? (GROUPS.find(g => g.id === e.closest('.tok').dataset.g) || { who: [] }).who : [];
      ob.forEach((o, i) => { if (own.includes(names[i])) return; if (q.left - A.left < o[2] - 2 && q.right - A.left > o[0] + 2 && q.top - A.top < o[3] - 2 && q.bottom - A.top > o[1] + 2) bad.push(sel + ' over ' + names[i] + ' in ' + STATES[R.cur]); }); }
    return bad; });
  const shot = async name => { const bad = await audit(); if (bad.length) probs.push(name + ': ' + bad.join('; ')); return p.screenshot({ path: `${out}/${String(n++).padStart(2, '0')}-${name}.png` }); };
  const vis = sel => p.locator(sel).first().isVisible().catch(() => false);
  const until = async (sel, skip = true) => { for (let i = 0; i < 400; i++) { if (await vis(sel)) return; if (skip && fast) await p.mouse.click(w / 2, 40 + 0 * i); await p.waitForTimeout(fast ? 120 : 250); } throw new Error('never saw ' + sel + ' ' + errs.join('|')); };
  const settle = () => p.waitForTimeout(fast ? 450 : 1500);
  const twice = async id => { await until(`#opts .choice[data-id="${id}"]`); await settle(); await p.waitForTimeout(fast ? 300 : 900); await shot('decide-' + id); await p.click(`#opts .choice[data-id="${id}"]`); };
  const cardNext = async name => { await until('#end button'); await p.waitForTimeout(fast ? 300 : 700); await shot('card-' + name); await p.click('#end button'); };
  const mid = async (name, ms) => { await p.waitForTimeout(fast ? ms / 8 : ms); await shot(name); };
  await p.waitForTimeout(600); await shot('start');
  if (!process.env.AT) { await p.click('#campus .go'); await mid('intro-1', 2600); await mid('intro-2', 4200); }
  else await p.click('#campus .go');
  const good = mode === 'good';
  const at = process.env.AT || 'c1', order = ['c1', 'c2', 'c3', 'moment', 'c4', 'results'], from = order.indexOf(at);
  if (from <= 0) {
    await twice(good ? 'b' : 'a'); await mid('c1-play-1', 1500); await mid('c1-play-2', 2500); await mid('c1-play-3', 2500);
    await cardNext('c1'); if (!good) { await twice('r2'); await cardNext('c1-rec-less'); await twice('r1'); await mid('c1-rec-play', 3000); await cardNext('c1-rec'); }
  }
  if (from <= 1) {
    const seq = good ? ['present', 'think', 'discuss', 'gaps'] : ['discuss', 'present', 'gaps', 'think'];
    const doOrder = async s => { await until('#opts .choice[data-id="present"]'); await settle(); await shot('c2-decide'); for (const id of s) { await p.click(`#opts .choice[data-id="${id}"]`); await p.waitForTimeout(fast ? 200 : 900); } await shot('c2-ordered'); await p.click('#opts .go'); };
    await doOrder(seq); await mid('c2-play-1', 3000); await mid('c2-play-2', 6000); await mid('c2-play-3', 6000); await cardNext('c2');
    if (!good) { await doOrder(['present', 'think', 'discuss', 'gaps']); await mid('c2-rec-play', 5000); await cardNext('c2-rec'); }
  }
  if (from <= 2) {
    await until('#opts .choice[data-id="tq"]'); await settle(); await shot('c3-step1'); await p.click(`#opts .choice[data-id="${good ? 'tq' : 'dc'}"]`); await settle(); await shot('c3-step2');
    await p.click(`#opts .choice[data-id="${good ? 'explain' : 'mem'}"]`); await p.waitForTimeout(fast ? 150 : 600); await shot('c3-ready');
    await mid('c3-play-1', 2500); await mid('c3-play-2', 5000); await cardNext('c3');
    if (!good) { await twice('q2'); await cardNext('c3-rec-less'); await twice('q1'); await mid('c3-rec-play', 4000); await cardNext('c3-rec'); }
  }
  if (from <= 3) {
    if (!good) { await twice('o2'); await mid('moment-less', 2000); await cardNext('moment-less'); }
    await twice('o1'); await mid('moment-play-1', 3000); await mid('moment-play-2', 4000); await cardNext('moment');
  }
  if (from <= 4) {
    const drag = async (g, s, name) => { const t = await p.locator(`.tok[data-g=${g}] .faces`).boundingBox(), d = await p.locator(`.slot[data-s=${s}]`).boundingBox();
      await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2); await p.mouse.down(); await p.mouse.move(t.x + 40, t.y + 90, { steps: 8 }); await p.mouse.move(d.x + 130, d.y + 25, { steps: 10 }); if (name) await shot(name); await p.mouse.up(); await p.waitForTimeout(400); };
    await until('.tok[data-g=core] .faces'); await p.waitForTimeout(fast ? 900 : 2600); await shot('c4-decide');
    if (!good) { await drag('inverse', 'pw-enrich', 'c4-drag'); await drag('core', 'ncle'); await drag('stretch', 'pw-prereq'); await shot('c4-full'); await p.click('#plan'); await mid('c4-less-play', 2500); await cardNext('c4-less');
      await until('.slot[data-s=pw-enrich]', false); await p.waitForTimeout(fast ? 900 : 2600); await p.click('.slot[data-s=pw-enrich]'); await p.click('.slot[data-s=pw-prereq]'); await p.waitForTimeout(300); }
    await drag('inverse', 'pw-prereq', good ? 'c4-drag' : null); if (good) { { const t = await p.locator('.tok[data-g=core] .faces').boundingBox(); await p.mouse.click(t.x + t.width / 2, t.y + t.height / 2); } await p.waitForTimeout(200); await shot('c4-selected'); await p.click('.slot[data-s=ncle]'); }
    await drag('stretch', 'pw-enrich'); await shot('c4-full'); await p.click('#plan');
    await mid('c4-play-1', 3000); await mid('c4-play-2', 6000); await mid('c4-play-3', 6000); await cardNext('c4');
  }
  await mid('recap-1', 9000); await mid('recap-2', 9000); await until('#hero button'); await p.waitForTimeout(fast ? 600 : 3200); await shot('results'); await p.click('#hero button'); await p.waitForTimeout(fast ? 500 : 1200); await shot('campus-after');
  console.log(mode, lang, w + 'x' + h, 'errors:', errs, '\n  ' + (probs.join('\n  ') || 'layout ok'));
  await ctx.close(); await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
