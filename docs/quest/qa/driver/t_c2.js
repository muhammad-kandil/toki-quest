const { open } = require('./lib'); const fs = require('fs');
const SEED = { runs: 0, best: 0, last: null, run: { next: 'c2', xp: 25, ready: 55, res: ['ok', null, null, null] }, tried: {} };
async function runOrder(w, h, lang, order, tag) {
  const p = await open({ w, h, lang, seed: SEED }); await p.waitForTimeout(1200);
  await p.click('#campus .go'); await p.waitForSelector('#opts .choice[data-id=present]', { timeout: 20000 }); await p.waitForTimeout(1800);
  for (const id of order) { await p.click(`#opts .choice[data-id="${id}"]`); await p.waitForTimeout(800); }
  await p.waitForTimeout(600);
  // (d) gap board->shayla
  const gap = await p.evaluate(() => { const A = app.getBoundingClientRect(), b = $('board').getBoundingClientRect(), rows = [...document.querySelectorAll('#board .row')], last = rows.filter(r => r.classList.contains('in')).pop(), lr = last && last.getBoundingClientRect(); const sp = last && last.querySelector('span'); let textBottom = null; if (sp) { const rg = document.createRange(); rg.selectNodeContents(sp); const rr = rg.getBoundingClientRect(); textBottom = rr.bottom - A.top; } const hs = headsOf(R.cur), [sx, sy] = scr(hs.alya[0], hs.alya[1]); return { S: V.S, st: STATES[R.cur], boardBottom: Math.round(b.bottom - A.top), lastRowBottom: lr && Math.round(lr.bottom - A.top), lastTextBottom: textBottom && Math.round(textBottom), alyaHeadY: Math.round(sy), shaylaTopApprox: Math.round(sy - 40 * V.S), gapRow: lr && Math.round(sy - 40 * V.S - (lr.bottom - A.top)), gapText: textBottom && Math.round(sy - 40 * V.S - textBottom) }; });
  const kick = await p.evaluate(() => $('ask').querySelector('small').textContent);
  await p.screenshot({ path: `${__dirname}/shots/_c2gap-${tag}-${lang}-${w}.jpg`, type: 'jpeg', quality: 85 });
  const t0 = await p.evaluate(() => performance.now()); await p.evaluate(() => { window.__n = QALOG.length; });
  await p.click('#opts .go');
  let card = null; const t1 = Date.now();
  for (let i = 0; i < 400 && !card; i++) { await p.waitForTimeout(100); card = await p.evaluate(() => QALOG.slice(window.__n).find(e => e.t === 'card')); }
  const ev = await p.evaluate(() => QALOG.slice(window.__n).filter(e => ['pose', 'cap', 'say', 'card'].includes(e.t)).map(e => ({ t: e.t, ms: e.ms, d: e.t === 'pose' ? e.d : e.t === 'cap' ? e.d : e.t === 'say' ? e.d.who + ': ' + e.d.text : e.d.title + ' | ' + e.d.text })));
  const base = ev[0] ? ev[0].ms : 0; const dur = card ? (card.ms - base) / 1000 : null;
  const hint = await p.evaluate(() => { const i = document.querySelector('#end p i'); return i ? i.textContent : null; });
  const minis = await p.evaluate(() => [...document.querySelectorAll('.mini')].filter(e => +getComputedStyle(e).opacity > .5).length);
  await p.waitForTimeout(1500); await p.screenshot({ path: `${__dirname}/shots/_c2card-${tag}-${lang}-${w}.jpg`, type: 'jpeg', quality: 85 });
  const r = { tag, w, lang, order: order.join('>'), kick, gap, seconds: dur, poses: ev.filter(e => e.t === 'pose').map(e => e.d), events: ev.map(e => `${((e.ms - base) / 1000).toFixed(1)}s ${e.t} ${String(e.d).slice(0, 70)}`), cardHint: hint, miniVisible: minis };
  await p.browser.close(); return r;
}
(async () => {
  const out = [];
  for (const [w, h] of [[390, 844], [360, 640]]) for (const lang of ['en', 'ar']) {
    out.push(await runOrder(w, h, lang, ['present', 'think', 'discuss', 'gaps'], 'right'));
    out.push(await runOrder(w, h, lang, ['discuss', 'present', 'gaps', 'think'], 'wrong'));
  }
  fs.writeFileSync(__dirname + '/out_c2.json', JSON.stringify(out, null, 1));
  for (const r of out) console.log(r.tag, r.w, r.lang, 'kick:', r.kick, 'secs', r.seconds, 'gap', JSON.stringify(r.gap), '\n  poses', r.poses.join(' > '), '\n  hint', r.cardHint, 'minis', r.miniVisible);
})();
