// node beats.js <plan> <lang> <w> <h>
const fs = require('fs'); const { open } = require('./lib');
const [PLAN, lang, W, H] = process.argv.slice(2); const w = +W, h = +H;
const INIT = fs.readFileSync(__dirname + '/inpage.js', 'utf8');
const dir = `${__dirname}/shots/${PLAN}/${lang}-${w}`; fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(`${__dirname}/out`, { recursive: true });
const OKP = { inverse: 'pw-prereq', core: 'ncle', stretch: 'pw-enrich' };
const SEED = (next, xp, ready, res) => ({ runs: 0, best: 0, last: null, run: { next, xp, ready, res }, tried: {} });
const SEEDS = { c1: SEED('c1', 0, 40, [null, null, null, null]), c2: SEED('c2', 25, 55, ['ok', null, null, null]), c3: SEED('c3', 50, 70, ['ok', 'ok', null, null]), moment: SEED('moment', 75, 85, ['ok', 'ok', 'ok', null]), c4: SEED('c4', 75, 85, ['ok', 'ok', 'ok', null]), c4_50: SEED('c4', 50, 73, ['ok', 'ok', 'less', null]) };
const PLANS = {
  E: { c1: ['b'], c2: [['present', 'think', 'discuss', 'gaps']], c3: [['tq', 'explain']], mo: ['o1'], c4: [OKP], strips: 1, replay: 1, outcomes: ['ok', 'ok', 'ok', 'ok'] },
  W: { c1: ['a'], c1r: ['r2', 'r1'], c2: [['discuss', 'present', 'gaps', 'think'], ['present', 'think', 'discuss', 'gaps']], c3: [['dc', 'mem']], c3r: ['q2', 'q1'], mo: ['o2', 'o1'], c4: [{ inverse: 'pw-enrich', core: 'ncle', stretch: 'pw-prereq' }, OKP], strips: 1, replay: 1, outcomes: ['less', 'less', 'less', 'less'] },
  V1: { seed: 'c1', c1: ['c'], c1r: ['r1'], cards: 2, outcomes: ['less'] },
  V2: { seed: 'c1', c1: ['d'], c1r: ['r1'], cards: 2, outcomes: ['less'] },
  V3: { seed: 'c2', c2: [['think', 'present', 'undo', 'undo', 'drag:present', 'think', 'discuss', 'gaps'], ['present', 'think', 'discuss', 'gaps']], cards: 2, outcomes: ['less'], misc: 1 },
  V4: { seed: 'c3', c3: [['ip', 'more']], c3explore: 1, c3r: ['q1'], cards: 2, outcomes: ['less'] },
  V5: { seed: 'c3', c3: [['tq', 'mem']], c3r: ['q1'], cards: 2, outcomes: ['less'] },
  V7: { seed: 'c4', c4nine: 1, c4: [{ inverse: 'pw-prereq', core: 'pw-enrich', stretch: 'ncle' }, OKP], cards: 2, outcomes: ['less'] },
  Rc1: { seed: 'c1', stopAsk: 1 }, Rc2: { seed: 'c2', stopAsk: 1 }, Rc3: { seed: 'c3', stopAsk: 1 }, Rmo: { seed: 'moment', stopAsk: 1 },
  R75: { seed: 'c4', c4: [{ inverse: 'pw-enrich', core: 'ncle', stretch: 'pw-prereq' }, OKP], outcomes: ['ok', 'ok', 'ok', 'less'], stopCampus: 1 },
  R50: { seed: 'c4_50', c4: [{ inverse: 'pw-enrich', core: 'ncle', stretch: 'pw-prereq' }, OKP], outcomes: ['ok', 'ok', 'less', 'less'], stopCampus: 1 },
};
const P = PLANS[PLAN]; const Q = { c1: [...(P.c1 || [])], c1r: [...(P.c1r || ['r1'])], c2: [...(P.c2 || [])], c3: [...(P.c3 || [])], c3r: [...(P.c3r || ['q1'])], mo: [...(P.mo || ['o1'])], c4: [...(P.c4 || [])] };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const p = await open({ w, h, lang, init: [INIT], seed: P.seed ? SEEDS[P.seed] : null });
  const beats = [], seen = new Set(), pnote = []; let idx = 0, xi = 0, seq = 0, cards = 0, lastEv = Date.now(), stop = false, prevState = null, cuesAll = [];
  const exp = { xp: P.seed ? SEEDS[P.seed].run.xp : 0, ready: P.seed ? SEEDS[P.seed].run.ready : 40, first: {} }; (P.seed ? SEEDS[P.seed].run.res : []).forEach((r, i) => r && (exp.first[i] = r));
  const evalP = (f, a) => p.evaluate(f, a);
  const mark = async () => { idx = await evalP(() => QALOG.length); xi = await evalP(() => QX.length); };
  const settle = ms => sleep(ms);
  let cur = null, curCues = [];
  async function lagWait(e, target, isX) { for (let i = 0; i < 200; i++) { const lag = await evalP(([ms, x]) => (x ? performance.now() : performance.now() - T0) - ms, [e.ms, !!isX]); if (lag >= target) return lag; await sleep(Math.min(100, target - lag)); } return null; }
  async function snap(id, desc, ctx = {}) {
    const file = `${id}.jpg`; await p.screenshot({ path: `${dir}/${file}`, type: 'jpeg', quality: 82 });
    const m = await evalP(c => __M(c), ctx); const b = { id, desc, file, m, cues: [], ctx }; beats.push(b); cur = b; return b;
  }
  const bid = name => `${PLAN}-${String(seq).padStart(3, '0')}-${name}`;
  const tapSkip = async () => { await p.mouse.click(w / 2, Math.round(h * .5)).catch(() => { }); };
  async function goneAdv(sel, ms = 4000) { const t = Date.now(); while (Date.now() - t < ms) { const o = await evalP(s => { const e = document.querySelector(s); if (!e) return 0; const c = getComputedStyle(e); return c.visibility === 'hidden' ? 0 : +c.opacity; }, sel); if (o < .3) return Date.now() - t; await sleep(40); } return null; }
  async function advanced(n0, ms = 4000) { const t = Date.now(); while (Date.now() - t < ms) { const n = await evalP(() => QALOG.length + QX.length); if (n > n0) return Date.now() - t; await sleep(40); } return null; }
  async function typed(text) { for (let i = 0; i < 200; i++) { const t = await evalP(() => document.getElementById('line').textContent); if (t.replace(/[⁦-⁩]/g, '').replace(/\s+/g, ' ').trim() === text.replace(/[⁦-⁩]/g, '').replace(/\s+/g, ' ').trim()) return true; await sleep(50); } return false; }
  const visible = sel => p.locator(sel).first().isVisible().catch(() => false);
  async function strip(id) { const A = await evalP(() => { const r = document.getElementById('app').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }); for (let k = 0; k < 3; k++) { await p.screenshot({ path: `${dir}/${id}-f${k}.jpg`, type: 'jpeg', quality: 55, clip: A }); await sleep(100); } }
  const cardExpect = (at, ok, d) => { const e = { gain: null }; if (at === 'moment') return { gain: false, xp: exp.xp }; const firstDone = at in exp.first; if (!firstDone) { exp.first[at] = ok ? 'ok' : 'less'; const r0 = exp.ready; if (ok) exp.xp = Math.min(100, exp.xp + 25); exp.ready += ok ? 15 : 3; return { gain: { xp: ok ? 25 : 0, r0, r1: exp.ready }, xp: exp.xp }; } return { gain: null, xp: exp.xp }; };

  async function decide(ev) {
    const k = ev.d.kicker || ''; for (let i = 0; i < 60; i++) { const r = await evalP(() => getComputedStyle(document.getElementById('opts')).visibility === 'visible' && +getComputedStyle(document.getElementById('ask')).opacity > .5 && document.querySelectorAll('#opts .choice').length > 0 || document.querySelectorAll('.tok').length === 3); if (r) break; await sleep(100); } await sleep(300); const rec = /Recovery|استدراك/.test(k); const at = await evalP(() => G.at); const sub = await evalP(() => ({ opts: (getComputedStyle(document.getElementById('opts')).visibility === 'visible' && +getComputedStyle(document.getElementById('ask')).opacity > .5 ? [...document.querySelectorAll('#opts .choice')].map(x => x.dataset.id) : []), toks: document.querySelectorAll('.tok').length }));
    const act = async (sel) => { await mark(); const bx = await p.locator(sel).first().boundingBox(); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); };
    if (!sub.opts.length && sub.toks !== 3) { seq--; return; }
    if (P.replayNow) { await settle(1800); await snap(bid('decide-replay-c1'), 'replay: C1 decision with tried moves marked', { focus: ['sara', 'alya'] }); const seen = await evalP(() => [...document.querySelectorAll('#opts .choice')].map(x => x.dataset.id + ':' + x.classList.contains('seen'))); beats[beats.length - 1].seenMarks = seen; stop = true; return; }
    if (P.stopAsk) { await settle(1800); await snap(bid('decide-resume-' + at), `resume lands on decision (${at})`, { focus: ['sara'] }); stop = true; return; }
    if (sub.toks === 3 || at === 3 && !sub.opts.length) return c4(ev, rec);
    if (sub.opts.includes('present') || sub.opts.includes('discuss')) return c2(ev, rec);
    if (sub.opts.includes('tq') || at === 2 && !rec && sub.opts.includes('ip')) return c3(ev);
    // simple choice: C1, recoveries, moment
    await settle(1700); const nm = at === 'moment' ? 'moment' : rec ? 'rec-' + (at === 0 ? 'c1' : 'c3') : 'c1';
    await snap(bid('decide-' + nm), `${nm} decision (options ${sub.opts.join('/')})`, { focus: ['sara', 'alya'] });
    const id = at === 0 && !rec ? Q.c1.shift() : at === 0 ? Q.c1r.shift() : at === 'moment' ? Q.mo.shift() : Q.c3r.shift();
    seq++; await act(`#opts .choice[data-id="${id}"]`);
  }
  async function c2(ev, rec) {
    await settle(1800); await snap(bid(rec ? 'decide-c2-retry' : 'decide-c2'), `C2 order screen${rec ? ' (retry)' : ''}`, { focus: ['sara', 'alya'] });
    const ops = Q.c2.shift(); let n = 0;
    for (const o of ops) { n++;
      if (o === 'undo') { await p.click('#opts .undo'); await sleep(700); if (P.misc) { seq++; await snap(bid('c2-undo'), `after Undo (step ${n})`, { focus: ['sara', 'alya'] }); } continue; }
      if (o.startsWith('drag:')) { const id = o.slice(5); const bx = await p.locator(`#opts .choice[data-id="${id}"]`).boundingBox(); const bd = await p.locator('#board').boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.mouse.move(bx.x + 30, bx.y - 60, { steps: 6 }); await p.mouse.move(bd.x + bd.width / 2, bd.y + bd.height / 2, { steps: 10 }); if (P.misc) { seq++; await snap(bid('c2-drag'), 'dragging a step onto the board', { focus: ['sara'] }); } await p.mouse.up(); await sleep(800); continue; }
      await p.click(`#opts .choice[data-id="${o}"]`); await sleep(900);
      if (n <= 2 || P.misc && n === 3) { seq++; await snap(bid('c2-placed-' + n), `after placing step ${n}`, { focus: ['sara', 'alya'] }); } }
    await sleep(500); seq++; await snap(bid('c2-ordered'), 'four steps placed, Run the lesson visible', { focus: ['sara', 'alya'] });
    if (P.misc && !rec) { // lang + sound toggles mid-decision
      const before = await evalP(() => ({ rows: document.querySelectorAll('#board .row.in').length, l: lang })); const sb = await evalP(() => A.on);
      await p.click('#langB'); await sleep(900); const after = await evalP(() => ({ rows: document.querySelectorAll('#board .row.in').length, l: lang, dir: app.dir, ask: $('ask').textContent.slice(0, 40) })); await p.click('#langB'); await sleep(700);
      await p.click('#snd'); await sleep(200); const s2 = await evalP(() => ({ on: A.on, ls: localStorage.tq_mock_sound, p: $('snd').getAttribute('aria-pressed') })); await p.click('#snd'); await sleep(200);
      pnote.push({ langToggleMidC2: { before, after }, sound: { before: sb, after: s2 } }); }
    seq++; await mark(); await p.click('#opts .go');
  }
  async function c3(ev) {
    await settle(1800); await snap(bid('decide-c3-step1'), 'C3 choose Ms. Sara\'s words (slot 1 phrases)', { focus: ['sara', 'alya'] });
    const [a, b] = Q.c3.shift();
    if (P.c3explore) { for (const id of ['tq', 'dc']) { await p.click(`#opts .choice[data-id="${id}"]`); await sleep(500); await p.click('.gap[data-i="0"]'); await sleep(500); seq++; await snap(bid('c3-repick-' + id), `slot 1 phrase "${id}" tried, then reopened`, { focus: ['sara', 'alya'] }); } }
    await p.click(`#opts .choice[data-id="${a}"]`); await sleep(900); seq++; await snap(bid('c3-step2-' + a), `slot 1 = ${a}, now slot 2 (students)`, { focus: ['sara', 'alya', 'dana'] });
    await mark(); await p.click(`#opts .choice[data-id="${b}"]`); await sleep(450); seq++; const bt = await snap(bid('c3-ready'), `both phrases chosen: ${a}+${b}, sentence assembled`, { focus: ['sara', 'alya'] });
  }
  async function c4(ev, rec) {
    await settle(2800); await snap(bid(rec ? 'decide-c4-retry' : 'decide-c4'), `C4 match screen${rec ? ' (retry)' : ''}`, { focus: ['sara', 'alya'] });
    const tapTok = async g => { const bx = await p.locator(`.tok[data-g=${g}] .faces`).boundingBox(); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await sleep(250); };
    const tapSlot = async s => { await p.click(`.slot[data-s=${s}]`); await sleep(350); };
    if (P.c4nine && !rec) { for (const g of ['inverse', 'core', 'stretch']) { await tapTok(g); seq++; await snap(bid('c4-sel-' + g), `${g} group selected`, { focus: ['sara'] }); for (const s of ['pw-prereq', 'ncle', 'pw-enrich']) { if (s !== 'pw-prereq') await tapTok(g); await tapSlot(s); seq++; await snap(bid(`c4-${g}-${s}`), `${g} placed on ${s}`, { focus: ['sara'] }); await tapSlot(s); } } }
    const pl = Q.c4.shift();
    for (const g in pl) { const cur = await evalP(() => ({ ...Match.at })); if (cur[g] === pl[g]) continue; if (cur[g]) { await tapSlot(cur[g]); } await tapTok(g); await tapSlot(pl[g]); }
    // clear slots that would hold a different group
    await sleep(500); seq++; await snap(bid('c4-full'), 'three groups placed, That\'s the plan visible', { focus: ['sara'] });
    seq++; await mark(); await p.click('#plan');
  }
  // ---- main loop
  await sleep(900);
  for (let guard = 0; guard < 4000 && !stop; guard++) {
    const { q, x } = await evalP(([i, j]) => ({ q: QALOG.slice(i), x: QX.slice(j) }), [idx, xi]); idx += q.length; xi += x.length;
    if (q.length || x.length) lastEv = Date.now();
    const prim = [];
    for (const e of q) { if (['sfx', 'vox', 'scene'].includes(e.t)) { const c = e.t + ':' + (typeof e.d === 'string' ? e.d : JSON.stringify(e.d)); curCues.push(c); cuesAll.push(c); if (cur) cur.cues.push(c); } else if (e.t === 'pose') { if (P.strips && PLAN === 'E' && lang === 'en' && w === 390 && prevState !== e.d) { const s = prevState; prevState = e.d; if (s != null) { seq += 0; await strip(`${PLAN}-pose${String(beats.length).padStart(3, '0')}-${(s + '__' + e.d).replace(/[^a-z0-9_-]/gi, '')}`); } } else prevState = e.d; } else prim.push({ ...e, src: 'q' }); }
    for (const e of x) prim.push({ ...e, src: 'x' });
    if (!prim.length) { if (Date.now() - lastEv > 12000) { const vis = await evalP(() => ({ ask: getComputedStyle($('ask')).visibility, camp: getComputedStyle($('campus')).visibility, hero: getComputedStyle($('hero')).visibility })); if (vis.ask !== 'visible' && vis.camp !== 'visible' && vis.hero !== 'visible') { beats.push({ id: bid('HANG'), desc: 'no event for 12 s without a decision', hang: true, cues: [] }); await tapSkip(); } lastEv = Date.now(); } await sleep(50); continue; }
    // handle each primary; only the last say/cap is still on screen
    for (let pi = 0; pi < prim.length && !stop; pi++) { const e = prim[pi]; const later = prim.slice(pi + 1).some(z => ['say', 'cap', 'card', 'ask'].includes(z.t)); seq++; const curCuesBefore = curCues.length; curCues = [];
      const key = `${e.t}|${JSON.stringify(e.d).slice(0, 160)}|${e.d && e.d.state || ''}`; const missed = later && ['say', 'cap'].includes(e.t);
      if (e.t === 'say') { const d = e.d; const dup = seen.has(key) && P.dedupe; seen.add(key); if (missed) { beats.push({ id: bid('say-' + d.who), desc: `${d.who}: ${d.text}`, missed: true, ev: d, cues: [] }); continue; }
        const ok = await typed(d.text); await sleep(250); const lag0 = await lagWait(e, 1500 + d.text.length * 26); const n0 = await evalP(() => QALOG.length + QX.length);
        const b = await snap(bid('say-' + d.who + (d.kind === 'thought' ? '-thought' : '')), `${d.who} ${d.kind}: ${d.text}`, { who: d.who, text: d.text }); b.ev = d; b.typedOk = ok; b.cuesLead = [...cuesAll.slice(-8)];
        const t0 = Date.now(); await tapSkip(); b.adv = await goneAdv('#bub', 4500); b.ms = Date.now() - t0; }
      else if (e.t === 'cap') { if (missed) { beats.push({ id: bid('cap'), desc: 'caption ' + e.d, missed: true, cues: [] }); continue; } const lag0 = await lagWait(e, 1200); const n0 = await evalP(() => QALOG.length + QX.length); const b = await snap(bid('cap'), 'caption: ' + e.d, { focus: ['sara'] }); b.ev = e.d; const t0 = Date.now(); await tapSkip(); b.adv = await goneAdv('#cap', 4500); b.ms = Date.now() - t0; }
      else if (e.t === 'card') { cards++; const d = e.d; const at = await evalP(() => G.at); const ex = cardExpect(at, d.ok, d);
        for (let i = 0; i < 60; i++) { if (await visible('#end button')) break; await sleep(100); } await lagWait(e, 2200);
        const b = await snap(bid('card' + (d.ok ? '-ok' : '-less')), `result card (${at}): ${d.title}`, { focus: ['sara', 'alya'] }); b.ev = d; b.exp = { at, ...ex, ready: exp.ready };
        const n0 = await evalP(() => QALOG.length + QX.length); await mark(); await p.click('#end button'); b.adv = await goneAdv('#end', 5000);
        if (P.cards && cards >= P.cards) stop = true; }
      else if (e.t === 'ask') { await decide(e); }
      else if (e.src === 'x') { if (e.t === 'lower') { await lagWait(e, 800, 1); await snap(bid('lower'), 'challenge title lower third', { focus: ['sara'] }); }
        else if (e.t === 'recap') { await lagWait(e, 900, 1); const b = await snap(bid('recap'), 'recap: ' + e.d.slice(0, 80), { focus: ['sara'] }); const n0 = await evalP(() => QALOG.length + QX.length); await tapSkip(); b.adv = await advanced(n0, 4000); }
        else if (e.t === 'hero') { await sleep(3600); const b = await snap(bid('results'), 'results hero', { focus: ['sara'] }); b.exp = { xp: exp.xp, ready: exp.ready }; await p.click('#hero .back'); }
        else if (e.t === 'campus') { if (Date.now() - (global.cc || 0) < 6000 || (beats.length && /campus/.test(beats[beats.length - 1].id) && Date.now() - (global.ct || 0) < 6000)) { seq--; continue; } global.ct = Date.now(); await sleep(1200); const label = e.d; const gotRun = await evalP(() => ({ hi: !!document.querySelector('#campus .hi'), run: !!SAVE.run, last: SAVE.last && SAVE.last.xp })); const b = await snap(bid('campus'), `campus (button "${label}", ${gotRun.hi ? 'greeting after run xp ' + gotRun.last : gotRun.run ? 'resume' : 'first visit'})`, { focus: [] }); b.campus = gotRun;
          const afterResults = beats.some(z => /results/.test(z.id)); if (P.stopCampus && afterResults) { stop = true; break; } if (afterResults && !P.replay) { stop = true; break; } if (afterResults && P.replay) P.replayNow = 1;
          await mark(); global.cc = Date.now(); await p.click('#campus .go', { timeout: 3000 }).catch(() => { }); }
        else if (e.t === 'door') { await sleep(1000); await snap(bid('corridor'), 'corridor door shot', { focus: [] }); } }
      else if (e.t === 'resume') { beats.push({ id: bid('resume'), desc: 'QALOG resume event: ' + e.d, cues: [] }); }
      else if (e.t === 'xx') {}
      if (P.replayNow && e.t === 'ask' && !stop) {}
    }
  }
  fs.writeFileSync(`${__dirname}/out/${PLAN}-${lang}-${w}.json`, JSON.stringify({ plan: PLAN, lang, w, h, beats, pnote, errs: p.errs, cuesAll: cuesAll.length, qalogTail: await evalP(() => QALOG.filter(e => e.t === 'resume' || e.t === 'scene').map(e => e.t + ':' + e.d)) }, null, 1));
  console.log('done', PLAN, lang, w, 'beats', beats.length, 'errs', p.errs.length); await p.browser.close();
})().catch(e => { console.error('FAIL', PLAN, lang, w, e.stack.slice(0, 600)); process.exit(1); });
