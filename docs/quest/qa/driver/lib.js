const { chromium } = require('playwright');
exports.open = async (o = {}) => {
  const { w = 390, h = 844, lang = 'en', fast = false, at = '', seed = null, ctx: shared = null, reduced = false } = o;
  const b = shared ? null : await chromium.launch();
  const ctx = shared || await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.route('**/gsap.min.js', r => r.fulfill({ path: '/home/user/toki-quest/node_modules/gsap/dist/gsap.min.js', contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  if (seed) await p.addInitScript(s => { if (!localStorage.getItem('tq_mock_full_v1_seeded')) { localStorage.setItem('tq_mock_full_v1', JSON.stringify(s)); localStorage.setItem('tq_mock_full_v1_seeded', '1'); } }, seed);
  for (const i of (o.init || [])) await p.addInitScript(i);
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/fonts|ERR_FAILED|Failed to load resource/.test(m.text()) && p.errs.push(m.text()));
  const url = `http://localhost:8765/index.html?lang=${lang}${at ? '&at=' + at : ''}${fast ? '#fast' : ''}`;
  await p.goto(url); p.url0 = url; p.browser = b; p.ctx = ctx; return p;
};
exports.vis = (p, sel) => p.locator(sel).first().isVisible().catch(() => false);
// fast drive until predicate (page fn string) true. plan: {c1,c1rec,c2:[..],c3:[..],c3rec,moment,c4:{..}}
exports.drive = async (p, until, plan = {}, max = 900) => {
  const q = { c1rec: [...(plan.c1rec || ['r1'])], c3rec: [...(plan.c3rec || ['q1'])], mo: [...(plan.moment || ['o1'])] };
  for (let i = 0; i < max; i++) {
    if (await p.evaluate(until)) return true;
    const s = await p.evaluate(() => ({ camp: getComputedStyle($('campus')).visibility === 'visible', card: !!document.querySelector('#end button') && getComputedStyle($('end')).visibility === 'visible', hero: getComputedStyle($('hero')).visibility === 'visible', at: G.at, ask: getComputedStyle($('ask')).visibility === 'visible' && +getComputedStyle($('ask')).opacity > .5, k: $('ask').dataset.k || '', opts: [...document.querySelectorAll('#opts .choice')].map(x => x.dataset.id), toks: document.querySelectorAll('.tok').length }));
    if (await p.evaluate(until)) return true;
    const click = sel => p.click(sel, { timeout: 1500 }).catch(() => { });
    if (s.camp) { await click('#campus .go'); await p.waitForTimeout(300); continue; }
    if (s.card) { await click('#end button'); await p.waitForTimeout(250); continue; }
    if (s.hero) { await click('#hero .back'); await p.waitForTimeout(300); continue; }
    if (s.ask && s.opts.length && !s.opts.includes('present') && !s.opts.includes('tq')) {
      const rec = /Recovery|استدراك/.test(s.k); let id;
      if (s.at === 0) id = rec ? q.c1rec.shift() || 'r1' : plan.c1 || 'b'; else if (s.at === 'moment') id = q.mo.shift() || 'o1'; else if (s.at === 2) id = q.c3rec.shift() || 'q1';
      id = id || s.opts[0]; await click(`#opts .choice[data-id="${id}"]`); await p.waitForTimeout(300); continue; }
    if (s.ask && s.opts.includes('present')) { for (const id of plan.c2 || ['present', 'think', 'discuss', 'gaps']) { await click(`#opts .choice[data-id="${id}"]`); await p.waitForTimeout(150); } await click('#opts .go'); await p.waitForTimeout(300); continue; }
    if (s.ask && s.opts.includes('tq')) { const [a, b2] = plan.c3 || ['tq', 'explain']; await click(`#opts .choice[data-id="${a}"]`); await p.waitForTimeout(200); await click(`#opts .choice[data-id="${b2}"]`); await p.waitForTimeout(400); continue; }
    if (s.toks) { const pl = plan.c4 || { inverse: 'pw-prereq', core: 'ncle', stretch: 'pw-enrich' }; await p.waitForTimeout(700);
      for (const g in pl) { await click(`.tok[data-g=${g}] .faces`); await click(`.slot[data-s=${pl[g]}]`); await p.waitForTimeout(150); } await click('#plan'); await p.waitForTimeout(400); continue; }
    await p.mouse.click(20, 400).catch(() => { }); await p.waitForTimeout(100);
  }
  return false;
};
