// node c2.js <lang> <w> <h> <out>
const { chromium } = require('playwright');
const [lang, w, h, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/gsap.min.js', r => r.fulfill({ path: require('path').resolve(__dirname, '../../../node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto(`http://localhost:8765/index.html?lang=${lang}&at=c2#fast`); await p.waitForTimeout(500); await p.click('#campus .go');
  for (let i = 0; i < 300 && !(await p.locator('#opts .choice[data-id="present"]').isVisible().catch(() => 0)); i++) { await p.mouse.click(w / 2, 30); await p.waitForTimeout(120); }
  await p.waitForTimeout(900);
  const check = () => p.evaluate(() => { const A = app.getBoundingClientRect(), r = e => { const q = e.getBoundingClientRect(); return [q.left - A.left, q.top - A.top, q.right - A.left, q.bottom - A.top].map(Math.round); };
    const bd = r(boardEl), ask = r($('ask')), op = r($('opts')), hs = headsOf(R.cur), bad = [];
    if (boardEl.classList.contains('hid') || getComputedStyle(boardEl).display === 'none') bad.push('board hidden');
    if (bd[1] < ask[3]) bad.push('board under ask'); if (bd[3] > op[1]) bad.push('board under options'); if (bd[0] < 0 || bd[2] > A.width) bad.push('board off screen');
    if (boardEl.scrollHeight > boardEl.clientHeight + 1 || boardEl.scrollWidth > boardEl.clientWidth + 1) bad.push('text overflows board');
    for (const k in hs) { const [x, y] = scr(hs[k][0], hs[k][1]), rad = 40 * V.S; if (x + rad > bd[0] && x - rad < bd[2] && y + rad > bd[1] && y - rad < bd[3]) bad.push('touches ' + k); }
    if (ask[1] < 0) bad.push('ask clipped'); if (op[3] > A.height + 1) bad.push('options clipped'); const last = [...document.querySelectorAll('#opts .choice,#opts .go')].pop().getBoundingClientRect(); if (last.bottom > A.bottom + 1) bad.push('last option cut');
    return { state: STATES[R.cur], font: boardEl.style.fontSize, screenFont: Math.round(parseFloat(boardEl.style.fontSize) * V.S * 10) / 10, board: bd, ask, opts: op, bad }; });
  let i = 0; const res = [];
  for (const id of [null, 'present', 'think', 'discuss', 'gaps']) { if (id) { await p.click(`#opts .choice[data-id="${id}"]`); await p.waitForTimeout(1100); } res.push(await check()); await p.screenshot({ path: `${out}-${i++}.png` }); }
  console.log(lang, w + 'x' + h, JSON.stringify(res.map(r => [r.state, r.font, r.screenFont, r.bad.join(',') || 'ok'])), errs.join('|'));
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
