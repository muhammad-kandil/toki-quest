const { open } = require('./lib');
const SEED = id => ({ runs: 0, best: 0, last: null, run: { next: id, xp: 25, ready: 55, res: ['ok', null, null, null] }, tried: {} });
(async () => {
  for (const [w, h] of [[390, 844], [360, 640]]) for (const lang of ['en', 'ar']) {
    const p = await open({ w, h, lang, seed: SEED('c2') }); await p.waitForTimeout(1200);
    const camp = await p.evaluate(() => { const e = document.querySelector('#campus .top p'), c = getComputedStyle(e); return { fs: c.fontSize, color: c.color, shadow: c.textShadow, h1: getComputedStyle(document.querySelector('#campus h1')).fontSize }; });
    await p.click('#campus .go'); await p.waitForSelector('#opts .choice[data-id=present]'); await p.waitForTimeout(1500);
    for (const id of ['present', 'think', 'discuss', 'gaps']) { await p.click(`#opts .choice[data-id="${id}"]`); await p.waitForTimeout(500); }
    const board = await p.evaluate(() => { const sp = document.querySelector('#board .row span'); return { fs: getComputedStyle(sp).fontSize, rows: document.querySelectorAll('#board .row').length }; });
    await p.click('#opts .go'); await p.waitForTimeout(500);
    // wait to C2 end -> C3 -> not needed; test C4 tags via seed c4 in new page
    const q = await open({ w, h, lang, seed: SEED('c4') }); await q.waitForTimeout(1200); await q.click('#campus .go'); await q.waitForSelector('.tok', { timeout: 20000 }); await q.waitForTimeout(3000);
    const tags = await q.evaluate(() => [...document.querySelectorAll('.tok .tag')].map(t => ({ b: getComputedStyle(t.querySelector('b')).fontSize, s: getComputedStyle(t.querySelector('span')).fontSize, w: Math.round(t.getBoundingClientRect().width), h: Math.round(t.getBoundingClientRect().height) })));
    const lw = await q.evaluate(() => getComputedStyle(document.querySelector('#ask small')).fontSize + ' / sub ' + getComputedStyle(document.querySelector('#ask .sub')).fontSize + ' / choice ' + getComputedStyle(document.querySelector('.slot .tx')).fontSize);
    console.log(w, lang, JSON.stringify({ camp, board, tags, ask: lw }));
    await p.browser.close(); await q.browser.close();
  }
})();
