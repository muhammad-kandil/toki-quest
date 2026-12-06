const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await ctx.route('**/gsap.min.js', r => r.fulfill({ path: require('path').resolve(__dirname, '../../../node_modules/gsap/dist/gsap.min.js'), contentType: 'application/javascript' })); await ctx.route('**/fonts.googleapis.com/**', r => r.abort());
  const vis = s => p.locator(s).first().isVisible().catch(() => false);
  const until = async (s, tap = true) => { for (let i = 0; i < 500; i++) { if (await vis(s)) return; if (tap) await p.mouse.click(195, 30); await p.waitForTimeout(150); } throw new Error('never ' + s); };
  let n = 0; const shot = name => p.screenshot({ path: `fx/${String(n++).padStart(2, '0')}-${name}.png` });
  await p.goto('http://localhost:8765/index.html#fast'); await p.waitForTimeout(500); await p.click('#campus .go');
  await until('#opts .choice[data-id="b"]'); await p.waitForTimeout(600);
  // reload mid C1
  let t = Date.now(); await p.reload(); await until('#opts .choice[data-id="b"]', false); console.log('C1 resume ms', Date.now() - t, 'campus visible', await vis('#campus .go'), 'door', await vis('#door'), JSON.stringify(await p.evaluate(() => QALOG.filter(e => e.t === 'resume' || e.t === 'scene').map(e => e.t + ':' + e.d))));
  await p.waitForTimeout(500); await shot('c1-resumed'); await p.click('#opts .choice[data-id="b"]'); await until('#end button'); await p.click('#end button');
  await until('#opts .choice[data-id="discuss"]'); await p.waitForTimeout(500); await p.click('#opts .choice[data-id="discuss"]'); await p.waitForTimeout(400); await p.click('#opts .choice[data-id="present"]'); await p.waitForTimeout(500);
  await p.goto('http://localhost:8765/index.html'); t = Date.now(); await until('#opts .choice[data-id="gaps"]', false); console.log('C2 resume ms (real speed)', Date.now() - t, 'steps kept', await p.evaluate(() => boardEl.textContent.slice(0, 60)), 'G', JSON.stringify(await p.evaluate(() => [G.xp, G.ready, G.res])));
  await p.waitForTimeout(1200); await shot('c2-resumed');
  await p.click('#opts .choice[data-id="gaps"]'); await p.waitForTimeout(900); await p.click('#opts .choice[data-id="think"]'); await p.waitForTimeout(1200); await shot('c2-four');
  const gap = await p.evaluate(() => { const rows = [...boardEl.querySelectorAll('.row span')]; const last = Math.max(...rows.map(r => r.getBoundingClientRect().bottom)); const a = headsOf(R.cur).alya, y = scr(a[0], a[1] - 42)[1] + app.getBoundingClientRect().top; return [Math.round(last), Math.round(y), Math.round(y - last)]; }); console.log('last text bottom, shayla top (est), gap', gap);
  t = Date.now(); await p.click('#opts .go'); for (let i = 0; i < 12; i++) { await p.waitForTimeout(1500); await shot('bad-' + i); if (await vis('#end button')) break; }
  for (let i = 0; i < 60 && !(await vis('#end button')); i++) await p.waitForTimeout(500);
  console.log('wrong order play-out ms', Date.now() - t, 'poses', JSON.stringify(await p.evaluate(() => QALOG.filter(e => e.t === 'pose' || e.t === 'cap').slice(-16).map(e => (e.d + '').slice(0, 28)))));
  await p.waitForTimeout(800); await shot('bad-card'); console.log('less card text:', (await p.locator('#end').innerText()).replace(/\n/g, ' | '));
  await p.click('#end button'); await until('#opts .choice[data-id="present"]', false); await p.waitForTimeout(800); await shot('retry'); console.log('retry kicker:', await p.locator('#ask small').innerText());
  console.log('errors', errs); await b.close(); })().catch(e => { console.error('FAIL', e.message); process.exit(1); });
