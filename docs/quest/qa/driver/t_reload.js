const { open, drive } = require('./lib');
const PTS = { 'mid-intro': '() => QALOG.some(e => e.t === "cap")', 'mid-C1': '() => G.at===0 && document.querySelectorAll("#opts .choice").length===4 && getComputedStyle($("opts")).visibility==="visible"',
  'mid-C2': '() => document.querySelectorAll("#opts .choice[data-id=present]").length>0',
  'mid-C2-2placed': '() => document.querySelectorAll("#opts .choice[data-id=present]").length>0',
  'mid-C3': '() => document.querySelectorAll("#opts .choice[data-id=tq]").length>0',
  'mid-moment': '() => G.at==="moment" && document.querySelectorAll("#opts .choice[data-id=o1]").length>0',
  'mid-C4': '() => document.querySelectorAll(".tok").length===3 && getComputedStyle($("slots")).visibility==="visible"' };
const snap = p => p.evaluate(() => ({ scenes: QALOG.filter(e => e.t === 'scene').map(e => e.d), resume: QALOG.filter(e => e.t === 'resume').map(e => e.d), asks: QALOG.filter(e => e.t === 'ask').map(e => e.d.kicker), says: QALOG.filter(e => e.t === 'say').map(e => e.d.text.slice(0, 30)), caps: QALOG.filter(e => e.t === 'cap').length, xp: G.xp, ready: G.ready, res: G.res, at: G.at, camp: getComputedStyle($('campus')).visibility, askVis: getComputedStyle($('ask')).visibility, optsN: document.querySelectorAll('#opts .choice').length, board: $('board').textContent.slice(0, 80), where: $('where').innerHTML.replace(/class="/g, '').slice(0, 80), lang }));
(async () => {
  const sizes = process.argv[2] === 'small' ? [[360, 640]] : [[390, 844]];
  for (const [w, h] of sizes) for (const lang of ['en', 'ar']) for (const k of Object.keys(PTS)) {
    const p = await open({ w, h, lang, fast: true });
    const reached = await drive(p, PTS[k]);
    if (k === 'mid-C2-2placed') { for (const id of ['present', 'think']) { await p.click(`#opts .choice[data-id="${id}"]`); await p.waitForTimeout(300); } }
    const before = await p.evaluate(() => JSON.parse(localStorage.tq_mock_full_v1 || '{}').run);
    await p.evaluate(() => { location.hash = ''; }); const t0 = Date.now(); await p.reload();
    // normal speed after reload: time to the decision
    let tAsk = null; for (let i = 0; i < 200; i++) { await p.waitForTimeout(100); const v = await p.evaluate(() => getComputedStyle($('ask')).visibility === 'visible' && +getComputedStyle($('ask')).opacity > .8 || getComputedStyle($('campus')).visibility === 'visible'); if (v) { tAsk = Date.now() - t0; break; } }
    await p.waitForTimeout(1500); const s1 = await snap(p);
    // same checks, new tab (sessionStorage gone), localStorage kept
    const q = await open({ w, h, lang, ctx: p.ctx }); await q.waitForTimeout(1200);
    const campusGo = await q.evaluate(() => ({ camp: getComputedStyle($('campus')).visibility, go: document.querySelector('#campus .go').textContent, hi: !!document.querySelector('#campus .hi') }));
    await q.click('#campus .go'); const t1 = Date.now(); let tAsk2 = null; for (let i = 0; i < 200; i++) { await q.waitForTimeout(100); if (await q.evaluate(() => getComputedStyle($('ask')).visibility === 'visible' && +getComputedStyle($('ask')).opacity > .8)) { tAsk2 = Date.now() - t1; break; } }
    await q.waitForTimeout(1200); const s2 = await snap(q);
    console.log(JSON.stringify({ k, w, lang, reached, saved: before && { next: before.next, xp: before.xp, ready: before.ready, res: before.res, c2: before.c2 }, reloadLive: { tAsk, ...s1 }, newTab: { campusGo, tAsk2, ...s2 }, errs: [...p.errs, ...q.errs] }));
    await p.browser.close();
  }
})();
