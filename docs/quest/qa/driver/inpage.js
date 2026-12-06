// injected before page scripts
window.QX = [];
(function () {
  const qx = (t, d) => QX.push({ t, d, ms: Math.round(performance.now()) });
  let lastLower = false, lastRecap = '', lastHero = false, lastCamp = '', lastDoor = false;
  setInterval(() => {
    const g = id => document.getElementById(id); if (!g('app') || typeof getComputedStyle === 'undefined') return;
    const v = id => { const e = g(id); if (!e) return false; const c = getComputedStyle(e); return c.visibility === 'visible' && +c.opacity > .3; };
    const lo = v('lower'); if (lo && !lastLower) qx('lower', g('lower').textContent); lastLower = lo;
    const rc = v('recap') ? g('recap').textContent : ''; if (rc && rc !== lastRecap) qx('recap', rc); if (!rc) lastRecap = ''; else lastRecap = rc;
    const he = v('hero') && g('hero').querySelector('.end'); if (he && !lastHero) qx('hero', ''); lastHero = !!he;
    const ca = v('campus') ? g('campus').innerHTML : ''; if (ca && ca !== lastCamp) qx('campus', g('campus').querySelector('.go') ? g('campus').querySelector('.go').textContent : ''); lastCamp = ca;
    const dr = v('door'); if (dr && !lastDoor) qx('door', ''); lastDoor = dr;
  }, 80);
})();
window.__M = function (c) {
  c = c || {};
  const app = document.getElementById('app'), AR = app.getBoundingClientRect(), R_ = {};
  const norm = s => (s || '').replace(/[⁦-⁩‎‏]/g, '').replace(/\s+/g, ' ').trim().normalize('NFC');
  const vis = e => { if (!e || e.hidden) return false; const cs = getComputedStyle(e); if (cs.visibility !== 'visible') return false; let o = 1, p = e; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.display === 'none') return false; o *= +s.opacity; p = p.parentElement; } const r = e.getBoundingClientRect(); return o > .5 && r.width > 0 && r.height > 0; };
  const rel = e => { const r = e.getBoundingClientRect(); return { l: r.left - AR.left, t: r.top - AR.top, r: r.right - AR.left, b: r.bottom - AR.top, w: r.width, h: r.height }; };
  const nm = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') + (e.dataset && (e.dataset.id || e.dataset.g || e.dataset.s) ? '[' + (e.dataset.id || e.dataset.g || e.dataset.s) + ']' : '');
  // sets
  if (!window.__SETS) {
    const ALEF = new Set(), QUOTE = new Set(), DRAFT = new Set(), TEAM = new Set();
    const leaves = (o, anc) => { if (o && typeof o === 'object') { if (typeof o.en === 'string' && typeof o.ar === 'string') { const d = anc || !!o.draft; for (const l of ['en', 'ar']) { const n = norm(o[l]); (d ? DRAFT : ALEF).add(n); const q = l === 'en' ? /“([^”]+)”/g : /«([^»]+)»/g; let m; while ((m = q.exec(o[l]))) QUOTE.add(norm(m[1])); } } else for (const k in o) leaves(o[k], anc || !!o.draft); } };
    leaves(MATH, false); const team = o => { if (o && typeof o === 'object') { if (typeof o.en === 'string') { TEAM.add(norm(o.en)); TEAM.add(norm(o.ar)); } else for (const k in o) team(o[k]); } };
    team(LN); team(UI); team(TX); team(NAMES); window.__SETS = { ALEF, QUOTE, DRAFT, TEAM };
  }
  const { ALEF, QUOTE, DRAFT, TEAM } = window.__SETS;
  const cls = n => ALEF.has(n) ? 'alef' : QUOTE.has(n) ? 'alef-quote' : DRAFT.has(n) ? 'draft' : TEAM.has(n) ? 'team' : ([...QUOTE].some(q => q.length > 8 && n.includes(q)) ? 'team+quote' : 'unknown');
  // heads
  const out = { lang, dir: getComputedStyle(app).direction, app: [Math.round(AR.width), Math.round(AR.height)], S: V.S, st: STATES[R.cur] };
  const hs = headsOf(R.cur), rad = 40 * V.S, chars = {};
  for (const k in hs) { const [sx, sy] = scr(hs[k][0], hs[k][1]); chars[k] = { x: Math.round(sx), y: Math.round(sy), in: sx > 0 && sx < AR.width && sy > 0 && sy < AR.height }; }
  out.chars = chars; out.rad = Math.round(rad);
  // UI visible list
  const sel = '#bub,#cap,#ask,#ask *,#opts,#opts *,#build,#build *,#end,#end *,#slots,#slots *,#toks .tok,#toks .tok *,#recap,#recap *,#hero .end,#hero .end *,#hero .back,#lower,#lower *,#campus .sheet,#campus .sheet *,#campus .top,#campus .top *,#campus .room.open,#where,#langB,#snd,#home,#tap,#board,#board *,#marks *';
  const ui = [...app.querySelectorAll(sel)].filter(e => vis(e));
  // clip
  out.clip = []; out.ell = []; out.small = [];
  for (const e of ui) { const r = rel(e); if (r.l < -1 || r.t < -1 || r.r > AR.width + 1 || r.b > AR.height + 1) out.clip.push(nm(e) + ' ' + [r.l, r.t, r.r, r.b].map(Math.round).join(',')); const cs = getComputedStyle(e);
    if (cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) out.ell.push('ellipsis ' + nm(e)); if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none') out.ell.push('clamp ' + nm(e) + ' ' + cs.webkitLineClamp);
    if (/hidden|clip|auto|scroll/.test(cs.overflowY + cs.overflowX) && (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) && e.children.length < 6 && !/#opts$|opts\b/.test(nm(e).split('.')[0]) ) out.ell.push('cut ' + nm(e) + ' sh' + e.scrollHeight + '/ch' + e.clientHeight + ' sw' + e.scrollWidth + '/cw' + e.clientWidth); }
  // taps
  for (const b of app.querySelectorAll('button')) { if (!vis(b) || b.disabled) continue; const r = rel(b); if (Math.min(r.w, r.h) < 43.5) out.small.push(nm(b) + ' ' + Math.round(r.w) + 'x' + Math.round(r.h)); }
  // overlap
  const test = [['bub', '#bub', 1], ['cap', '#cap', 1], ['board', '#board', 1], ['build', '#build', 1], ['ask', '#ask', 0], ['end', '#end', 0], ['recap', '#recap', 1], ['hero', '#hero .end', 0], ['lower', '#lower', 1], ['sheet', '#campus .sheet', 0], ['tok', '.tok', 1], ['slot', '.slot', 0], ['choice', '#opts .choice', 0], ['go', '#opts .go,#plan,.undo', 0], ['mark', '.mark', 0]];
  out.ov = [];
  for (const [name, q, body] of test) for (const e of app.querySelectorAll(q)) { if (!vis(e)) continue; const r = rel(e);
    for (const k in chars) { const ch = chars[k]; if (!ch.in) continue; const dx = Math.max(r.l - ch.x, 0, ch.x - r.r), dy = Math.max(r.t - ch.y, 0, ch.y - r.b); const d = Math.hypot(dx, dy);
      if (d < rad * .85) out.ov.push(name + (e.dataset.id || e.dataset.g || e.dataset.s ? '[' + (e.dataset.id || e.dataset.g || e.dataset.s) + ']' : '') + '>face:' + k);
      else if (body) { const bl = ch.x - rad * 1.1, br = ch.x + rad * 1.1, bt = ch.y + rad, bb = ch.y + rad * 3; const w = Math.min(r.r, br) - Math.max(r.l, bl), h = Math.min(r.b, bb) - Math.max(r.t, bt); if (w > 12 && h > 12 && w * h > rad * rad * .5) out.ov.push(name + '>body:' + k); } } }
  out.kc = []; try { const kcs = keepClear(); const hs_ = (HANDS[R.cur] || []).map(r => { const a = scr(r[0], r[1]), b = scr(r[2], r[3]); return [a[0], a[1], b[0], b[1]]; });
    for (const [name, q] of [['bub', '#bub'], ['cap', '#cap'], ['tag', '.tok .tag'], ['build', '#build'], ['lower', '#lower'], ['recap', '#recap'], ['mark', '.mark']]) for (const e of app.querySelectorAll(q)) { if (!vis(e)) continue; const r = rel(e);
      kcs.forEach((k, i) => { if (r.l < k[2] && r.r > k[0] && r.t < k[3] && r.b > k[1]) out.kc.push(name + '>facebox' + i); }); hs_.forEach((k, i) => { if (r.l < k[2] && r.r > k[0] && r.t < k[3] && r.b > k[1]) out.kc.push(name + '>hand' + i); }); } } catch (e) { out.kc.push('keepClear err ' + e.message); }
  out.hands = (HANDS[R.cur] || []).length;
  // text roles
  const items = []; const add = (role, el, text) => { const n = norm(text); if (n) items.push({ role, el: nm(el), t: n, c: cls(n) }); };
  const V_ = id => document.getElementById(id);
  if (vis(V_('bub'))) { add('line', V_('line'), V_('line').textContent); out.who = norm(V_('who').textContent); out.bubClass = V_('bub').className; }
  if (vis(V_('cap'))) add('cap', V_('cap'), V_('cap').textContent);
  const ask = V_('ask'); if (vis(ask)) { const h = ask.querySelector('h2'); h && add('prompt', h, h.textContent); const s = ask.querySelector('.sub'); s && add('sub', s, s.textContent); const d = ask.querySelector('.doc'); d && add('doc' + (vis(d) ? '' : '-closed'), d, d.textContent); const k = ask.querySelector('small'); k && add('kicker', k, k.textContent); }
  for (const e of app.querySelectorAll('#opts .choice span:not(.n)')) if (vis(e.closest('.choice'))) add('option', e, e.textContent);
  for (const e of app.querySelectorAll('.slot .tx')) if (vis(e)) add('option', e, e.textContent);
  for (const e of app.querySelectorAll('.tok .tag span')) if (vis(e.closest('.tok'))) add('option', e, e.textContent);
  for (const e of app.querySelectorAll('#board .row span')) if (vis(e) && e.textContent) add('option', e, e.textContent);
  const end = V_('end'); if (vis(end)) { const p = end.querySelector('p'); if (p) { const cl = p.cloneNode(true); const hi = cl.querySelector('i'); let hint = ''; if (hi) { hint = hi.textContent; hi.remove(); } add('feedback', p, cl.textContent); if (hint) add('hint', p, hint.replace(/^[^:]*:\s*/, '')); } const h3 = end.querySelector('h3'); h3 && add('cardTitle', h3, h3.textContent); out.gain = norm((end.querySelector('.gain') || {}).textContent || ''); out.endBtn = norm((end.querySelector('button') || {}).textContent || ''); out.endClass = end.className; out.endKicker = norm((end.querySelector('small') || {}).textContent || ''); }
  const bb = V_('build'); if (vis(bb)) { out.build = norm(bb.querySelector('span').textContent); const t = norm(MATH.challenges[2].template[lang]); out.buildTemplate = t; }
  const lo = V_('lower'); if (vis(lo)) { add('title', lo.querySelector('b'), lo.querySelector('b').textContent); }
  const he = document.querySelector('#hero .end'); if (vis(he)) { out.hero = { xp: norm(he.querySelector('.big b').textContent), title: norm(he.querySelector('h3').textContent), ready: norm((V_('rr') || {}).textContent || ''), ach: norm(he.querySelector('.ach span').textContent), locked: he.querySelector('.ach').classList.contains('locked'), bar: V_('rbar').style.width }; add('ach', he.querySelector('.ach span'), he.querySelector('.ach span').textContent.replace(/^[^:]*:\s*/, '').replace(/ · .*$/, '')); }
  // recap
  if (vis(V_('recap'))) out.recapText = norm(V_('recap').textContent);
  out.items = items; out.bad = items.filter(i => !['kicker', 'sub'].includes(i.role) && i.c === 'unknown');
  // rtl
  if (lang === 'ar') { out.rtl = { bad: [], digits: [] }; for (const e of ui) { if (e.children.length) continue; const t = e.textContent; if (!t.trim()) continue; const cs = getComputedStyle(e); if (/[؀-ۿ]/.test(t) && cs.direction !== 'rtl') out.rtl.bad.push('dir ' + nm(e)); if (cs.textAlign === 'left' && /[؀-ۿ]/.test(t) && e.getBoundingClientRect().width > 120) out.rtl.bad.push('align-left ' + nm(e)); }
    const txt = items.map(i => i.t).join(' '); out.rtl.digits = [/[0-9]/.test(txt) ? 'W' : '', /[٠-٩]/.test(txt) ? 'A' : ''].join(''); const bd = V_('board'); if (vis(bd)) { const sp = bd.querySelector('span'); out.rtl.boardDir = sp ? getComputedStyle(sp).direction + '/' + getComputedStyle(sp).unicodeBidi : ''; out.rtl.boardTxt = norm(bd.textContent).slice(0, 40); } }
  // speaker camera
  const who = c.who || (c.focus && c.focus[0]); out.cover = [];
  const watch = c.who ? [c.who] : (c.focus || []);
  for (const wn of watch) { const ch = chars[wn]; if (!ch) continue; const reg = { in: ch.in && ch.x > rad * .4 && ch.x < AR.width - rad * .4 && ch.y > rad * .4 && ch.y < AR.height - rad * .4 }; out['cam_' + wn] = reg.in;
    for (const [name, q] of [['bub', '#bub'], ['ask', '#ask'], ['choice', '#opts .choice'], ['cap', '#cap'], ['end', '#end'], ['build', '#build'], ['recap', '#recap'], ['lower', '#lower'], ['tok', '.tok'], ['slot', '.slot'], ['sheet', '#campus .sheet'], ['hero', '#hero .end'], ['board', '#board']]) for (const e of app.querySelectorAll(q)) { if (!vis(e)) continue; const r = rel(e); const dx = Math.max(r.l - ch.x, 0, ch.x - r.r), dy = Math.max(r.t - ch.y, 0, ch.y - r.b); if (Math.hypot(dx, dy) < rad * .6) out.cover.push(wn + ' under ' + name); } }
  out.G = { xp: G.xp, ready: G.ready, res: G.res.slice(), at: G.at };
  out.scene = A_scene();
  function A_scene() { try { return (0, eval)('A.scene'); } catch (e) { return null; } }
  return out;
};
