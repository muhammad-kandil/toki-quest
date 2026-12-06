/* Scene engine of the full mock: canvas room (masked pose cross-fades + living character patches + window light),
   GSAP camera, speech bubbles that follow heads, board writing, real sounds. Everything is in image px (896x1200). */
'use strict';
const $ = id => document.getElementById(id);
const app = $('app'), stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d');
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPEED = location.hash === '#fast' ? 8 : 1;           // #fast: for automated playthroughs
gsap.globalTimeline.timeScale(SPEED);
const W = 896, H = 1200;
let lang = 'en';
/* in Arabic an equation stays left-to-right (isolated), so "x + 5 = 12" never reads "12 = 5 + x" */
const iso = s => s.replace(/[x0-9][x0-9+=\-−\s]*[x0-9]/g, m => /[=+x]/.test(m) ? '⁦' + m + '⁩' : m);
const T = l => l == null ? '' : typeof l === 'string' ? l : lang === 'ar' ? iso(l.ar) : l.en;

/* ---------- geometry (src/quest/scene/states.ts) ---------- */
const B0 = { sara: [305, 535], alya: [492, 665], dana: [220, 718], meera: [88, 685], shaikha: [668, 695] };
const HEADS = {
  0: {}, 1: { alya: [490, 670], dana: [222, 720], shaikha: [668, 690] }, 2: { sara: [325, 545], alya: [490, 670] },
  3: { sara: [320, 555], alya: [488, 670] }, 4: { sara: [318, 545], alya: [482, 670] }, 5: { sara: [312, 555], alya: [495, 670] },
  6: { sara: [325, 545], alya: [490, 670], dana: [220, 720], meera: [85, 685], shaikha: [665, 695] },
  7: { sara: [318, 545], alya: [488, 670], dana: [222, 715], meera: [80, 685], shaikha: [665, 695] },
  8: { sara: [318, 545], alya: [478, 670], dana: [230, 715], meera: [85, 685], shaikha: [668, 685] },
  9: { sara: [318, 540], alya: [490, 670], dana: [225, 720], meera: [92, 700], shaikha: [668, 700] },
  10: { sara: [420, 565], alya: [512, 680], dana: [225, 720], meera: [85, 685], shaikha: [655, 700] },
  11: { sara: [398, 620], alya: [512, 695], dana: [222, 715], meera: [85, 685], shaikha: [665, 705] },
};
const BOARD = [436, 552, 178, 58];
const BOARDS = { 5: { r: [428, 522, 186, 92], lit: 1 }, 9: { r: null }, 10: { r: [478, 530, 136, 60] }, 11: { r: [462, 535, 150, 60] } };
const MINIS = [[447, 557, 78, 57, '17'], [66, 582, 62, 54, '7'], [585, 609, 60, 40, 'x = 7'], [767, 610, 52, 36, '7']];
/* frames are data: STATES (content.js, found by build.py) names every painting; MOTION (motion.js) gives the new frames'
   heads and the list of frames per motion */
const FID = {}; Object.keys(STATES).forEach(n => FID[STATES[n]] = +n);
const fid = x => typeof x === 'number' ? x : FID[x];
const headsOf = n => Object.assign({}, B0, HEADS[n], MOTION.frames[STATES[n]]);
const boardOf = n => BOARDS[n] || { r: BOARD };
const NAMES = { sara: { en: 'Ms. Sara', ar: 'المعلمة سارة' }, alya: { en: 'Alya', ar: 'علياء' }, dana: { en: 'Dana', ar: 'دانة' }, meera: { en: 'Meera', ar: 'ميرة' }, shaikha: { en: 'Shaikha', ar: 'شيخة' } };
const CAST = Object.keys(B0);

/* ---------- the room: s0 + one masked overlay per pose ---------- */
const base = new Image(); base.src = 'img/s0.jpg';
const OV = {}; Object.keys(STATES).forEach(n => { if (+n) { OV[n] = new Image(); OV[n].src = 'ov/s' + n + '.webp'; } });
const ready = Promise.all([base].concat(Object.values(OV)).map(im => im.decode ? im.decode().catch(() => { }) : new Promise(r => { im.onload = im.onerror = r; })));
const comp = document.createElement('canvas'); comp.width = W; comp.height = H; const cctx = comp.getContext('2d');
const R = { cur: 0, prev: 0, mix: 1, ox: 0, oy: 0, dirty: true };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function compose() {
  cctx.globalAlpha = 1; cctx.drawImage(base, 0, 0, W, H);
  if (R.mix < 1 && OV[R.prev]) { cctx.globalAlpha = 1 - sm(.4, 1, R.mix); cctx.drawImage(OV[R.prev], 0, 0, W, H); }
  if (OV[R.cur]) { cctx.globalAlpha = sm(0, .75, R.mix); cctx.drawImage(OV[R.cur], R.ox * (1 - R.mix), R.oy * (1 - R.mix), W, H); }
  cctx.globalAlpha = 1; R.dirty = false;
}
/** Change pose: a masked cross-fade; `from` slides the incoming pose in from an offset (small poses only). */
function pose(n, o) {
  o = o || {}; n = fid(n); if (n == null || n === R.cur) return Promise.resolve();
  R.prev = R.cur; R.cur = n; R.ox = (o.from && o.from[0]) || 0; R.oy = (o.from && o.from[1]) || 0; layBoard();
  const dur = REDUCE ? 0 : (o.dur == null ? .5 : o.dur);
  if (!dur) { R.mix = 1; R.dirty = true; return Promise.resolve(); }
  R.mix = 0; return new Promise(r => gsap.to(R, { mix: 1, duration: dur, ease: o.ease || 'power1.inOut', overwrite: true, onComplete: r, onInterrupt: r }));
}
/** Play a motion from MOTION.moves: each step is a frame (cross-fade), optional footsteps, camera move and hold. */
async function play(name) {
  for (const st of (MOTION.moves[name] || [])) { if (fid(st.f) == null) continue;
    if (st.cam) cam(st.cam, st.camDur || 1.3); if (st.steps) walkBob(st.steps);
    await pose(st.f, { dur: st.dur == null ? .5 : st.dur, from: st.from }); if (st.hold) await wait(st.hold); }
}
function headNow(c) { const a = headsOf(R.prev)[c], b = headsOf(R.cur)[c], t = sm(0, 1, R.mix); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

/* ---------- living patches: each character's head and shoulders, redrawn with a little motion ---------- */
const PW = 184, PH = 272, PY = 190;     // patch size; PY = head centre to the pivot (the waist)
const pc = document.createElement('canvas'); pc.width = PW; pc.height = PH; const pctx = pc.getContext('2d');
const feather = document.createElement('canvas'); feather.width = PW; feather.height = PH;
(() => { const f = feather.getContext('2d'); f.scale(1, PH / PW); const g = f.createRadialGradient(PW / 2, PW / 2, PW * .3, PW / 2, PW / 2, PW / 2); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = g; f.fillRect(0, 0, PW, PW); })();
const LIFE = {}; CAST.forEach((c, i) => LIFE[c] = { ph: i * 1.7, per: 3.3 + i * .41, talk: 0, hop: 0, dx: 0, tilt: 0, look: 0 });
function drawPatch(c, t) {
  const h = headNow(c), a = LIFE[c], k = sm(.6, 1, R.mix);
  const br = Math.sin(t * 6.283 / a.per + a.ph), sway = Math.sin(t * 6.283 / (a.per * 2.3) + a.ph * 2);
  const rot = ((sway * .75 + br * .2) * k + a.tilt + a.look + a.talk * Math.sin(t * 12.5) * 1.1) * Math.PI / 180;
  const dy = -a.hop - a.talk * Math.abs(Math.sin(t * 8.5)) * 2.2;
  const sx = Math.round(h[0] - PW / 2), sy = Math.round(h[1] - 72), py = 72 + PY;
  pctx.globalCompositeOperation = 'copy'; pctx.drawImage(comp, sx, sy, PW, PH, 0, 0, PW, PH);
  pctx.globalCompositeOperation = 'destination-in'; pctx.drawImage(feather, 0, 0);
  ctx.save(); ctx.translate(sx + PW / 2 + a.dx, sy + py + dy); ctx.rotate(rot); ctx.scale(1, 1 + (br * .009 + .009) * k); ctx.drawImage(pc, -PW / 2, -py); ctx.restore();
}
/** A visible gesture: hop (got it!), shake (confused), tilt (thinking), nod. */
const SIG = { alya: 'hop', dana: 'slow', shaikha: 'lean', meera: 'shy', sara: 'nod' };   // one signature reaction per girl
function gesture(c, kind) {
  if (REDUCE) return; const a = LIFE[c]; if (kind === 'sig') kind = SIG[c];
  if (kind === 'slow') return gsap.timeline().to(a, { hop: -5, duration: .45, ease: 'sine.inOut' }).to(a, { hop: 0, duration: .6, ease: 'sine.inOut' });
  if (kind === 'lean') return gsap.timeline().to(a, { tilt: -4.2, hop: 3, duration: .3, ease: 'back.out(2)' }).to(a, { tilt: 0, hop: 0, duration: .8, ease: 'power1.inOut' }, '+=.8');
  if (kind === 'shy') return gsap.timeline().to(a, { tilt: 2, hop: -3, duration: .4, ease: 'sine.out' }).to(a, { tilt: 0, hop: 0, duration: .7, ease: 'sine.inOut' }, '+=.5');
  if (kind === 'hop') gsap.timeline().to(a, { hop: 11, duration: .16, ease: 'power2.out' }).to(a, { hop: 0, duration: .5, ease: 'bounce.out' });
  else if (kind === 'shake') gsap.timeline().to(a, { dx: -3.5, duration: .08 }).to(a, { dx: 3.5, duration: .12, repeat: 3, yoyo: true }).to(a, { dx: 0, duration: .1 });
  else if (kind === 'tilt') gsap.timeline().to(a, { tilt: 2.6, duration: .35, ease: 'power2.out' }).to(a, { tilt: 0, duration: .9, ease: 'power1.inOut' }, '+=.7');
  else gsap.timeline().to(a, { hop: -3, duration: .14 }).to(a, { hop: 0, duration: .2 }).to(a, { hop: -3, duration: .14 }).to(a, { hop: 0, duration: .25 });
}
/* window light and dust */
const MOTES = Array.from({ length: 26 }, (_, i) => ({ x: 40 + Math.random() * 520, y: 380 + Math.random() * 700, v: .1 + Math.random() * .18, ph: i, r: .8 + Math.random() * 1.5 }));
const beam = document.createElement('canvas'); beam.width = 56; beam.height = 75;
(() => { const g = beam.getContext('2d'), k = 56 / W, gr = g.createLinearGradient(0, 380 * k, 560 * k, 1150 * k); gr.addColorStop(0, 'rgba(255,234,186,1)'); gr.addColorStop(1, 'rgba(255,234,186,0)'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(0, 320 * k); g.lineTo(118 * k, 318 * k); g.lineTo(760 * k, H * k); g.lineTo(150 * k, H * k); g.lineTo(0, 800 * k); g.fill(); })();
function drawLight(t, dt) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = .1 + .045 * Math.sin(t * .5); ctx.drawImage(beam, Math.sin(t * .23) * 22 - 8, 0, W + 16, H);
  ctx.fillStyle = '#fff1cc';
  for (const m of MOTES) { m.y -= m.v * dt * 60 * .35; m.x += Math.sin(t * .6 + m.ph) * .12; if (m.y < 360) { m.y = 1100; m.x = 40 + Math.random() * 520; }
    ctx.globalAlpha = .16 + .22 * (.5 + .5 * Math.sin(t * 1.3 + m.ph * 2.1)); ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill(); }
  ctx.restore();
}

/* ---------- camera ---------- */
const P = { wide: [445, 680, 1.25, .42], teach: [458, 590, 1.42, .4], board: [470, 590, 1.5, .4], left: [250, 690, 1.3, .45], right: [600, 690, 1.3, .45] };
const C = { tx: 0, ty: 0, S: 1, free: false, bob: 0, push: 0 }, V = { tx: 0, ty: 0, S: 1, vw: 1, vh: 1 };
let camReq = 'wide';
function camTarget(c) {
  const vw = app.clientWidth, vh = app.clientHeight, s = Math.max(vw / W, vh / H);
  if (c.fit) { const S = vw / (c.fit[1] - c.fit[0]); return { tx: -c.fit[0] * S, ty: c.y - c.at * S, S, free: true }; }
  let p = c; const Hd = headsOf(R.cur);
  if (typeof c === 'string') p = P[c] || (c.includes('+') ? (() => { const [a, b] = c.split('+'); return [(Hd[a][0] + Hd[b][0]) / 2, (Hd[a][1] + Hd[b][1]) / 2 + 40, 1.35]; })() : [Hd[c][0], Hd[c][1] + 28, 1.5]);
  const S = s * Math.min(1.55, p[2]); let tx = vw / 2 - p[0] * S, ty = vh * (p[3] == null ? .42 : p[3]) - p[1] * S;
  tx = Math.min(0, Math.max(vw - W * S, tx)); ty = Math.min(0, Math.max(vh - H * S, ty)); return { tx, ty, S, free: false };
}
function cam(c, dur, ease) {
  camReq = c; const t = camTarget(c); C.free = t.free; app.classList.toggle('letter', t.free);
  if (REDUCE || dur === 0) { gsap.killTweensOf(C, 'tx,ty,S'); C.tx = t.tx; C.ty = t.ty; C.S = t.S; return Promise.resolve(); }
  return new Promise(r => gsap.to(C, { tx: t.tx, ty: t.ty, S: t.S, duration: dur || 1.3, ease: ease || 'power2.inOut', overwrite: 'auto', onComplete: r, onInterrupt: r }));
}
const scr = (x, y) => [V.tx + x * V.S, V.ty + y * V.S];
addEventListener('resize', () => cam(camReq, 0));

/* ---------- followers: bubble, ring, marks, board visibility ---------- */
const F = { bub: null, ring: null, marks: [], hooks: [] };
const bubEl = $('bub'), boardEl = $('board');
gsap.set(bubEl, { xPercent: -50, yPercent: -100 });
function frame(t, dtms) {
  const dt = Math.min(.05, dtms / 1000);
  if (R.mix < 1 || R.dirty) compose();
  ctx.drawImage(comp, 0, 0);
  if (!REDUCE) { for (const c of CAST) drawPatch(c, t); drawLight(t, dt); }
  // camera: the tweened target plus a slow handheld drift
  const vw = app.clientWidth, vh = app.clientHeight, dr = REDUCE ? 0 : 1;
  let S = C.S * (1 + .03 * C.push) * (1 + dr * .006 * (1 + Math.sin(t * .37))), tx = C.tx + dr * Math.sin(t * .31) * 3 - (S - C.S) * W / 2, ty = C.ty + dr * Math.cos(t * .27) * 2 + C.bob - (S - C.S) * H / 2;
  if (W * S >= vw) tx = Math.min(0, Math.max(vw - W * S, tx));
  if (H * S >= vh && !C.free) ty = Math.min(0, Math.max(vh - H * S, ty));
  V.tx = tx; V.ty = ty; V.S = S; V.vw = vw; V.vh = vh;
  stage.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${S.toFixed(4)})`;
  if (C.free) { $('lbT').style.height = (Math.max(0, ty) + 70) + 'px'; $('lbB').style.height = (Math.max(0, vh - (ty + H * S)) + 90) + 'px'; }
  let bubRect = null;
  if (F.bub) { const h = headNow(F.bub.who), [x, y] = scr(h[0] + F.bub.dx, h[1] - 50), w = F.bub.w, hh = F.bub.h;
    const bx = Math.min(vw - w / 2 - 8, Math.max(w / 2 + 8, x)), by = Math.max(hh + 58, y);
    gsap.set(bubEl, { x: bx, y: by }); bubEl.style.setProperty('--tail', Math.min(88, Math.max(12, 50 + (x - bx) / w * 100)) + '%'); bubRect = [bx - w / 2, by - hh, w, hh]; }
  drawFocus();
  for (const m of F.marks) { const h = headNow(m.who), [x, y] = scr(h[0] + 36, h[1] - 54); gsap.set(m.el, { x, y }); }
  const b = boardOf(R.cur).r;
  if (b) { const [x, y] = scr(b[0], b[1]), w = b[2] * S, hh = b[3] * S;
    const out = x < 2 || x + w > vw - 2 || y < 0 || y + hh > vh, hit = bubRect && x < bubRect[0] + bubRect[2] && x + w > bubRect[0] && y < bubRect[1] + bubRect[3] && y + hh > bubRect[1];
    boardEl.classList.toggle('hid', !!(out || hit)); }
  for (const h of F.hooks) h(t);
}
ready.then(() => { compose(); cam('wide', 0); gsap.ticker.add(frame); });

/* ---------- board and mini-whiteboards (the game writes; the paintings are blank) ---------- */
let boardSpec = null;
let writing = false;
function layBoard() {
  const b = boardOf(R.cur);
  if (!b.r) { boardEl.style.display = 'none'; } else { boardEl.style.display = ''; Object.assign(boardEl.style, { left: b.r[0] + 'px', top: b.r[1] + 'px', width: b.r[2] + 'px', height: b.r[3] + 'px' }); boardEl.classList.toggle('lit', !!b.lit); }
  if (boardSpec && boardSpec.text && !writing) drawBoard(false);
  document.querySelectorAll('.mini').forEach(m => { if (R.cur !== 9) gsap.to(m, { opacity: 0, duration: .2 }); });
}
/** spec: null | {eq:'x + 5 = 12', ok} | {text:L, ticks}. write: the text is written on, left to right, with the marker. */
function board(spec, write) { boardSpec = spec; return drawBoard(write); }
function drawBoard(write) {
  const s = boardSpec, lit = boardEl.classList.contains('lit');
  if (!s) { gsap.to(boardEl, { opacity: 0, duration: .3 }); return Promise.resolve(); }
  const html = s.eq ? `<span class="${s.ok ? 'ok' : ''}">${s.eq}${s.ok ? ' ✓' : ''}</span>` : `<span>${T(s.text)}</span>${s.ticks ? '<span class="ticks ok">' + '✓'.repeat(s.ticks) + '</span>' : ''}`;
  boardEl.innerHTML = html; boardEl.classList.toggle('ar', !s.eq && lang === 'ar'); boardEl.style.fontSize = s.eq ? '25px' : lit ? '19px' : '14px'; boardEl.style.whiteSpace = s.eq ? 'nowrap' : 'normal';
  gsap.killTweensOf(boardEl); gsap.set(boardEl, { opacity: 1, clipPath: 'none' });
  if (!write || REDUCE) return gsap.fromTo(boardEl, { opacity: 0 }, { opacity: 1, duration: .35 }).then(() => { });
  const rtl = !s.eq && lang === 'ar', dur = Math.max(.8, boardEl.textContent.length * .06);
  if (s.motion) gsap.delayedCall(dur * .45, () => play(s.motion));
  sfx('squeak', .5); if (dur > 1.4) setTimeout(() => sfx('squeak', .4, 1.1), 900 / SPEED);
  writing = true;
  return new Promise(r => { const done = () => { writing = false; r(); }; gsap.fromTo(boardEl, { clipPath: rtl ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: dur, ease: 'none', onComplete: done, onInterrupt: done }); });
}
const minisEl = $('minis');
MINIS.forEach(m => { const d = document.createElement('div'); d.className = 'mini'; d.textContent = m[4]; Object.assign(d.style, { left: m[0] + 'px', top: m[1] + 'px', width: m[2] + 'px', height: m[3] + 'px', fontSize: Math.min(26, m[3] * .5) + 'px' }); minisEl.appendChild(d); });
function minis() { gsap.fromTo('.mini', { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2.5)', stagger: .22 }); }

/* ---------- time, speech, reactions ---------- */
let skipFn = null;
const wait = ms => new Promise(r => { const done = () => { clearTimeout(t); if (skipFn === done) skipFn = null; r(); }; const t = setTimeout(done, (REDUCE ? Math.min(ms, 350) : ms) / SPEED); skipFn = done; });
app.addEventListener('click', e => { if (e.target.closest('button')) return; skipFn && skipFn(); });
const VOICE = { alya: 1.5, dana: 1, meera: 1.19, shaikha: 1.335 };
async function say(who, l, kind, dx) {
  const text = T(l), L = $('line'), thought = kind === 'thought', hs = headsOf(R.cur);
  if (!REDUCE) { CAST.forEach(c => { if (c !== who) gsap.to(LIFE[c], { look: thought ? 0 : Math.sign(hs[who][0] - hs[c][0]) * 1.6, duration: .5, ease: 'power2.out' }); });
    gsap.timeline({ overwrite: false }).to(C, { push: 0, duration: .35, ease: 'sine.inOut', overwrite: 'auto' }).to(C, { push: 1, duration: 1.2 + text.length * .05, ease: 'sine.out' }); }
  bubEl.className = 'bubble ' + (who === 'sara' ? 't' : 's') + (thought ? ' thought' : ''); $('who').textContent = T(NAMES[who]);
  L.textContent = text; F.bub = { who, dx: dx || 0, w: bubEl.offsetWidth, h: bubEl.offsetHeight }; L.textContent = '';
  gsap.fromTo(bubEl, { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .32, ease: 'back.out(2)', transformOrigin: '50% 100%' });
  if (who === 'sara') { sfx('saraNote', .16, 1); setTimeout(() => sfx('saraNote', .12, 1.25), 170 / SPEED); } else sfx('classNote', .2, VOICE[who] || 1);
  if (!thought) gsap.to(LIFE[who], { talk: 1, duration: .2 });
  if (REDUCE || SPEED > 1) L.textContent = text;
  else await new Promise(r => { let i = 0; const iv = setInterval(() => { L.textContent = text.slice(0, ++i); if (i >= text.length) { clearInterval(iv); if (skipFn === fin) skipFn = null; r(); } }, 26); const fin = () => { clearInterval(iv); L.textContent = text; r(); }; skipFn = fin; });
  gsap.to(LIFE[who], { talk: 0, duration: .4 });
  await wait(850 + text.length * 26);
  CAST.forEach(c => gsap.to(LIFE[c], { look: 0, duration: .6 }));
  await gsap.to(bubEl, { opacity: 0, scale: .9, duration: .18 }); F.bub = null;
}
function react(who, mark, kind) {
  gesture(who, kind || (mark === '?' ? 'shake' : 'sig')); if (!mark) return;
  const el = document.createElement('div'); el.className = 'mark'; el.textContent = mark; $('marks').appendChild(el); const m = { who, el }; F.marks.push(m);
  gsap.timeline({ onComplete: () => { el.remove(); F.marks.splice(F.marks.indexOf(m), 1); } })
    .fromTo(el, { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(3)' }).to(el, { opacity: 0, yPercent: -40, duration: .35 }, '+=1');
}
const capEl = $('cap');
function cap(l) { if (!l) return gsap.to(capEl, { opacity: 0, duration: .3 }); capEl.textContent = T(l); gsap.fromTo(capEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .45 }); }
/** Focus: the room blurs and darkens and only the decider stays sharp (replaces the old ring). Reduced motion: a cut. */
const fcv = $('focus'), fctx = fcv.getContext('2d'), ftmp = document.createElement('canvas'); ftmp.width = 112; ftmp.height = 150; const ftx = ftmp.getContext('2d');
const FO = { a: 0 };
function ring(target, d) { gsap.killTweensOf(FO);
  if (!target) { F.ring = null; return REDUCE ? (FO.a = 0) : gsap.to(FO, { a: 0, duration: .35 }); }
  F.ring = typeof target === 'string' ? { who: target, d } : { pt: target, d };
  if (REDUCE) FO.a = 1; else { gsap.to(FO, { a: 1, duration: .6, ease: 'power2.out' }); gsap.to(C, { push: 1, duration: .9, ease: 'sine.out', overwrite: 'auto' }); } }
function drawFocus() {
  fcv.style.opacity = FO.a; if (FO.a <= 0 || !F.ring) return;
  const p = F.ring.who ? headNow(F.ring.who) : F.ring.pt, body = !!F.ring.who, rx = (F.ring.d || (body ? 230 : 120)) / 4, ry = body ? rx * 1.9 : rx, cx = p[0] / 2, cy = (p[1] + (body ? 95 : 0)) / 2;
  ftx.drawImage(cv, 0, 0, 112, 150); fctx.globalCompositeOperation = 'source-over'; fctx.imageSmoothingQuality = 'high'; fctx.drawImage(ftmp, 0, 0, 448, 600);
  fctx.fillStyle = 'rgba(22,12,48,.42)'; fctx.fillRect(0, 0, 448, 600);
  fctx.globalCompositeOperation = 'destination-out'; fctx.save(); fctx.translate(cx, cy); fctx.scale(1, ry / rx);
  const g = fctx.createRadialGradient(0, 0, rx * .55, 0, 0, rx * 1.25); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fctx.fillStyle = g; fctx.fillRect(-rx * 1.3, -rx * 1.3, rx * 2.6, rx * 2.6); fctx.restore();
}
/** Ms. Sara walks: the camera follows with a step bob and the footsteps play. */
function walkBob(steps) { if (REDUCE) return; sfx('steps', .55); gsap.to(C, { bob: -4, duration: .17, yoyo: true, repeat: steps * 2 - 1, ease: 'sine.inOut', onComplete: () => { C.bob = 0; } }); }

/* ---------- sound: the repo's CC0 files, decoded by WebAudio after the first tap ---------- */
const A = { ctx: null, buf: {}, master: null, loops: {}, on: true };
function decode(k) { const bin = atob(AUDIO[k]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Promise(r => { try { A.ctx.decodeAudioData(u.buffer, b => { A.buf[k] = b; r(); }, () => r()); } catch (e) { r(); } }); }
async function audioInit() {
  try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); A.master = A.ctx.createGain(); A.master.connect(A.ctx.destination); A.ctx.resume && A.ctx.resume();
    await decode('bell'); A.all = Promise.all(Object.keys(AUDIO).filter(k => k !== 'bell').map(decode)); } catch (e) { A.ctx = null; }
}
function sfx(k, vol, rate) { if (!A.ctx || !A.buf[k]) return; try { const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = A.buf[k]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 1 : vol; s.connect(g).connect(A.master); s.start(); } catch (e) { } }
function loop(k, vol, fade) { if (!A.ctx) return; (A.all || Promise.resolve()).then(() => { if (!A.buf[k]) return; let l = A.loops[k];
  if (!l) { const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = A.buf[k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(A.master); s.start(); l = A.loops[k] = g; }
  l.gain.cancelScheduledValues(A.ctx.currentTime); l.gain.setTargetAtTime(vol, A.ctx.currentTime, (fade || 1) / 3); }); }
function soundOn(on) { A.on = on; if (A.master) A.master.gain.setTargetAtTime(on ? 1 : 0, A.ctx.currentTime, .05); }

/* ---------- vector motion in code (GSAP on inline SVG): bursts, ripples, confetti, the gold wash. Characters stay painted. ---------- */
const NS = 'http://www.w3.org/2000/svg';
function svgAt(x, y) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'fx'); s.setAttribute('width', 1); s.setAttribute('height', 1); s.style.transform = `translate(${x}px,${y}px)`; app.appendChild(s); return s; }
const mk = (svg, tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
const at = el => { const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2]; };
/** Rays and a ring from a point: XP, badge, a landed drop. */
function burst(x, y, o) { if (REDUCE) return; o = o || {}; const s = svgAt(x, y), n = o.n || 9, R0 = o.r || 16, R1 = o.R || 44, col = o.color || '#f2b632';
  const ring = mk(s, 'circle', { r: R0, fill: 'none', stroke: col, 'stroke-width': 3 }), rays = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3; rays.push(mk(s, 'line', { x1: Math.cos(a) * R0, y1: Math.sin(a) * R0, x2: Math.cos(a) * (R0 + 2), y2: Math.sin(a) * (R0 + 2), stroke: i % 2 ? col : (o.color2 || '#5b2d90'), 'stroke-width': 3, 'stroke-linecap': 'round' })); }
  gsap.timeline({ onComplete: () => s.remove() }).to(ring, { attr: { r: R1 }, opacity: 0, duration: .55, ease: 'power2.out' }, 0)
    .to(rays, { attr: { x2: i => Math.cos(i / n * 6.283 + .3) * R1, y2: i => Math.sin(i / n * 6.283 + .3) * R1 }, duration: .28, ease: 'power2.out' }, 0)
    .to(rays, { attr: { x1: i => Math.cos(i / n * 6.283 + .3) * R1, y1: i => Math.sin(i / n * 6.283 + .3) * R1 }, opacity: 0, duration: .32, ease: 'power2.in' }, .24); }
/** Button feedback: a soft ripple where the finger lands. */
app.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || REDUCE) return; const a = app.getBoundingClientRect(), s = svgAt(e.clientX - a.left, e.clientY - a.top), c = mk(s, 'circle', { r: 6, fill: 'none', stroke: 'rgba(242,182,50,.9)', 'stroke-width': 2.5 });
  gsap.to(c, { attr: { r: 30, 'stroke-width': .5 }, opacity: 0, duration: .45, ease: 'power2.out', onComplete: () => s.remove() }); });
/** Results celebration: vector confetti in the two brand colours. */
function confetti() { if (REDUCE) return; const s = svgAt(0, 0), vw = app.clientWidth, vh = app.clientHeight, cols = ['#f2b632', '#5b2d90', '#ffd978', '#2aa79b', '#fff'];
  const bits = []; for (let i = 0; i < 46; i++) { const c = i % 3 ? mk(s, 'rect', { width: 7, height: 11, rx: 2, fill: cols[i % 5] }) : mk(s, 'circle', { r: 4, fill: cols[i % 5] }); gsap.set(c, { x: vw * (.1 + .8 * Math.random()), y: -20 - Math.random() * 120, rotation: Math.random() * 360 }); bits.push(c); }
  gsap.to(bits, { y: () => vh * (.5 + Math.random() * .5), x: '+=' + 0, rotation: () => '+=' + (200 + Math.random() * 500), duration: () => 1.6 + Math.random() * 1.4, ease: 'power1.in', stagger: .02 });
  gsap.to(bits, { x: () => '+=' + (Math.random() * 80 - 40), duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: 1 });
  gsap.to(s, { opacity: 0, duration: .6, delay: 2.6, onComplete: () => s.remove() }); }
/** The one accent: gold spreads from a character on a pay-off, then settles. */
function wash(who) { const w = $('wash'), h = headNow(who), p = scr(h[0], h[1] + 30); w.style.setProperty('--x', p[0] + 'px'); w.style.setProperty('--y', p[1] + 'px'); gsap.killTweensOf(w);
  if (REDUCE) { gsap.set(w, { '--r': '160%', opacity: .5 }); return gsap.to(w, { opacity: 0, duration: .1, delay: 1.5 }); }
  gsap.timeline().set(w, { '--r': '0%', opacity: 1 }).to(w, { '--r': '170%', duration: 1.5, ease: 'power2.out' }).to(w, { opacity: 0, duration: 2.2, ease: 'sine.inOut' }, '-=.2'); }
