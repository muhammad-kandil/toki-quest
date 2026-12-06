const fs = require('fs'); const D = __dirname + '/out';
const NAMES = (() => { const s = fs.readFileSync('/home/user/toki-quest/docs/quest/mock/full/engine.js', 'utf8'); const m = /const NAMES = (\{.*\});/.exec(s); return eval('(' + m[1] + ')'); })();
const files = fs.readdirSync(D).filter(f => f.endsWith('.json')); const R = {};
for (const f of files) { const j = JSON.parse(fs.readFileSync(D + '/' + f)); const cfg = `${j.lang}${j.w}`;
  for (const b of j.beats) { const o = R[b.id] || (R[b.id] = { id: b.id, plan: j.plan, cfg: {} }); o.cfg[cfg] = b; if (j.lang === 'en' && !o.desc || (j.lang === 'en' && j.w === 390)) o.desc = b.desc; } }
const SAYCUE = ['sfx:saraNote', 'sfx:classNote'];
function checks(id, o) { const res = { 7: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 8: [], 9: [], 10: [], 11: [], 12: [] }; const cfgs = Object.keys(o.cfg).sort();
  if (o.rush) return res;
  for (const c of cfgs) { const b = o.cfg[c], m = b.m; if (b.hang) { res[9].push(c + ' HANG'); continue; } if (b.missed) { res[9].push(c + ' missed(not on screen when sampled)'); continue; } if (!m) continue;
    if (m.ov.length || (m.kc && m.kc.length)) res[1].push(c + ' ' + [...new Set([...m.ov, ...(m.kc || []).map(x => 'KC:' + x)])].join(',')); if (m.clip.length) res[2].push(c + ' ' + m.clip.join(';')); if (m.ell.length) res[3].push(c + ' ' + m.ell.join(';'));
    if (m.bad.length) res[4].push(c + ' ' + m.bad.map(x => x.role + ':' + x.t.slice(0, 40)).join(';'));
    if (b.ev && b.ev.who) { const exp = NAMES[b.ev.who][c.slice(0, 2)]; if (m.who !== exp.replace(/[⁦-⁩]/g, '')) res[5].push(`${c} named "${m.who}" expected "${exp}"`); if (!m['cam_' + b.ev.who]) res[6].push(c + ' speaker head not in view'); if (m.cover && m.cover.length) res[6].push(c + ' ' + m.cover.join(',')); }
    else if (m.cover && m.cover.length) res[6].push(c + ' ' + m.cover.join(','));
    { const subj = (b.ev && b.ev.who) || (/-recap|decide|lower/.test(id) ? 'sara' : null); const ch = subj && m.chars[subj]; if (ch && m.rad && /say|recap|decide/.test(id) && (ch.x < m.rad * 0.8 || ch.x > m.app[0] - m.rad * 0.8 || ch.y < m.rad)) res[6].push(`${c} ${subj} cut by screen edge (head x=${ch.x}, app ${m.app[0]}, r=${m.rad})`); }
    if (m.small.length) res[8].push(c + ' ' + m.small.join(','));
    if (['say', 'cap'].includes(id.split('-')[2]) || /card/.test(id) || /recap/.test(id)) { if (b.adv == null && b.adv !== undefined) res[9].push(c + ' tap did not advance'); }
    if (b.exp && b.ev) { const d = b.ev, e = b.exp; if (d.xp !== e.xp) res[10].push(`${c} card xp ${d.xp} expected ${e.xp}`); if (e.gain === null && d.gain) res[10].push(c + ' unexpected gain ' + JSON.stringify(d.gain)); if (e.gain && (!d.gain || d.gain.xp !== e.gain.xp || d.gain.r1 !== e.gain.r1 || d.gain.r0 !== e.gain.r0)) res[10].push(`${c} gain ${JSON.stringify(d.gain)} expected ${JSON.stringify(e.gain)}`); if (m.G.xp !== e.xp || m.G.ready !== e.ready) res[10].push(`${c} G ${m.G.xp}/${m.G.ready} expected ${e.xp}/${e.ready}`); }
    if (m.hero && b.exp) { const good = b.exp.xp >= 75; const T = { en: good ? 'Purposeful Launch' : 'Developing Practice', ar: good ? 'انطلاقة هادفة' : 'ممارسة قيد التطوّر' }[c.slice(0, 2)]; if (m.hero.title !== T) res[10].push(`${c} title "${m.hero.title}" expected "${T}"`); if (m.hero.xp !== String(b.exp.xp)) res[10].push(`${c} hero xp ${m.hero.xp} expected ${b.exp.xp}`); if (m.hero.ready !== b.exp.ready + '%') res[10].push(`${c} hero readiness ${m.hero.ready} expected ${b.exp.ready}%`); }
    // cues
    const cues = [...(b.cues || []), ...(b.cuesLead || [])]; const t = id.split('-')[2]; let need = null;
    if (t === 'say') need = SAYCUE; else if (/card-ok/.test(id)) need = ['sfx:tap', 'sfx:chime']; else if (/card-less/.test(id)) need = ['sfx:soft']; else if (t === 'results' || t === 'campus' || t === 'corridor' || t === 'decide') { const want = { results: 'results', campus: 'campus', corridor: 'corridor', decide: 'decision' }[t]; if (m.scene !== want && !cues.includes('scene:' + want)) res[11].push(`${c} scene is ${m.scene}, expected ${want}`); }
    b._cues = cues; if (need && !need.some(n => cues.includes(n)) ) res[11].push(c + ' no ' + need.join('/') + ' (cues: ' + cues.slice(0, 5).join(',') + ')');
    if (m.lang === 'ar') { if (m.dir !== 'rtl') res[12].push(c + ' dir=' + m.dir); if (m.rtl.bad.length) res[12].push(c + ' ' + m.rtl.bad.join(';')); if (m.rtl.digits.length > 1) res[12].push(c + ' mixed numerals'); } }
  { const sts = cfgs.map(c => o.cfg[c].m && o.cfg[c].m.st), caps = cfgs.map(c => o.cfg[c].m && o.cfg[c].m.items.some(i => i.role === 'cap')); if (new Set(sts).size > 1) res[7].push('TIMING: paintings differ between variants ' + cfgs.map((c, i) => c + '=' + sts[i]).join(' ')); if (new Set(caps).size > 1) res[7].push('TIMING: caption in only some variants ' + cfgs.map((c, i) => c + '=' + caps[i]).join(' ')); }
  return res; }
// rush (unseen) detection
for (const o of Object.values(R)) o.rush = Object.values(o.cfg).every(b => b.m && b.ev && b.ev.who && !b.m.who);
const out = Object.values(R).sort((a, b) => a.id.localeCompare(b.id)).map(o => ({ id: o.id, desc: o.desc, cfgs: Object.keys(o.cfg).sort(), rush: o.rush, res: checks(o.id, o), cues: Object.values(o.cfg).map(b => b._cues).find(x => x) || [] }));
fs.writeFileSync(__dirname + '/analysis.json', JSON.stringify(out, null, 1));
for (const o of out) { const f = Object.entries(o.res).filter(([k, v]) => v.length); console.log(o.id, '|', (o.desc || '').slice(0, 50), '|', o.cfgs.length + 'cfg', '|', f.map(([k, v]) => k + ':' + v.length).join(' ') || 'clean'); }
