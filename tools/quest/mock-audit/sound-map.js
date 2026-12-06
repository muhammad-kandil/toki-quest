const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts|ERR_FAILED/.test(m.text()) && errs.push(m.text()));
  await p.route('**/gsap.min.js', r => r.fulfill({ path: require('path').resolve(__dirname, '../../../node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' })); await p.route('**/fonts.googleapis.com/**', r => r.abort());
  const st = l => p.evaluate(l => ({ at: l, scene: A.scene, music: A.bed.music && A.bed.music.k, amb: A.bed.amb && A.bed.amb.k, lv: A.ctx && [A.bus.music.gain.value, A.bus.amb.gain.value, A.bus.sfx.gain.value].map(v => +v.toFixed(2)), master: A.master && +A.master.gain.value.toFixed(2), state: A.ctx && A.ctx.state, bufs: Object.keys(A.buf).length, loop: A.bed.music && [A.bed.music.s.loopStart, +A.bed.music.s.loopEnd.toFixed(2)], vox: A.vox.length }), l);
  const log = async l => console.log(JSON.stringify(await st(l)));
  await p.goto('http://localhost:8765/index.html?at=c3'); await p.waitForTimeout(500); await p.mouse.click(195, 300); await p.waitForTimeout(2500); await log('campus after first tap');
  await p.click('#campus .go'); await p.waitForTimeout(1500); await log('corridor'); await p.waitForTimeout(4500); await log('class');
  for (let i = 0; i < 200 && !(await p.locator('#opts .choice[data-id="tq"]').isVisible().catch(() => 0)); i++) { await p.mouse.click(195, 30); await p.waitForTimeout(150); }
  await p.waitForTimeout(1500); await log('decision'); await p.click('#opts .choice[data-id="tq"]'); await p.waitForTimeout(700); await p.click('#opts .choice[data-id="explain"]'); await p.waitForTimeout(1300); await log('after line (class answers)');
  for (let i = 0; i < 300 && !(await p.locator('#end button').isVisible().catch(() => 0)); i++) { const s = await p.evaluate(() => A.scene); if (s === 'payoff') { await p.waitForTimeout(400); await log('payoff'); break; } await p.mouse.click(195, 30); await p.waitForTimeout(120); }
  await p.waitForTimeout(4000); await log('payoff +4s');
  await p.click('#snd').catch(() => {}); await p.waitForTimeout(400); const m = await p.evaluate(() => ({ master: +A.master.gain.value.toFixed(2), pressed: $('snd').getAttribute('aria-pressed'), stored: localStorage.getItem('tq_mock_sound') })); console.log('mute', JSON.stringify(m), 'errors', errs);
  await b.close(); })();
