/* Scene engine of the full mock: canvas room (masked pose cross-fades + living character patches + window light),
   GSAP camera, speech bubbles that follow heads, board writing, real sounds. Everything is in image px (896x1200). */
'use strict';
const $ = id => document.getElementById(id);
const app = $('app'), stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d');
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE_SPEED = location.hash === '#fast' ? 8 : 1; let SPEED = BASE_SPEED;
/** rush: on a resume the lead-in to the saved decision is skipped at high speed, silently and unseen */
function rush(on) { SPEED = on ? 40 : BASE_SPEED; gsap.globalTimeline.timeScale(SPEED); document.getElementById('app').classList.toggle('rush', on); }           // #fast: for automated playthroughs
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
const BOARDS = { 1: { r: [452, 552, 162, 58] }, 5: { r: [428, 522, 186, 92], lit: 1 }, 9: { r: null }, 10: { r: [478, 530, 136, 60] }, 11: { r: [462, 535, 150, 60] } };
const MINIS = [[447, 557, 78, 57, '17'], [66, 582, 62, 54, '7'], [585, 609, 60, 40, 'x = 7'], [767, 610, 52, 36, '7']];
/* frames are data: STATES (content.js, found by build.py) names every painting; MOTION (motion.js) gives the new frames'
   heads and the list of frames per motion */
const FID = {}; Object.keys(STATES).forEach(n => FID[STATES[n]] = +n);
const fid = x => typeof x === 'number' ? x : FID[x];
const headsOf = n => Object.assign({}, B0, HEADS[n], MOTION.frames[STATES[n]]);
const boardOf = n => BOARDS[n] || { r: BOARD };
/* raised hands and held-up whiteboards per painting (painting px: x0, y0, x1, y1): bubbles and tags keep off these as well as every face */
const HANDS = { 1: [[410, 566, 448, 628]], 9: [[428, 544, 540, 626], [572, 598, 654, 656]], 17: [[612, 584, 668, 650]] };
function askBottom() { const a = $('ask'); return a.style.visibility === 'visible' ? a.offsetTop + a.offsetHeight + 4 : 0; }
function keepClear() { const o = [], S = V.S; for (const c of CAST) { const h = headNow(c), p = scr(h[0], h[1]); o.push([p[0] - 38 * S, p[1] - 48 * S, p[0] + 38 * S, p[1] + 42 * S]); }
  for (const r of (HANDS[R.cur] || [])) { const a = scr(r[0], r[1]), b = scr(r[2], r[3]); o.push([a[0], a[1], b[0], b[1]]); } return o; }
/* everything the game writes sits inside the painted blackboard: the state's own rect, or the rect a spec asks for (the C2 list) when the state has a board in view */
const LIST = [426, 517, 190, 97];   // bottom edge stays 12 px clear of Alya's shayla in every frame used while ordering
const brect = () => { const b = boardOf(R.cur).r; return b && boardSpec && boardSpec.r || b; };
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
/* QA log: every line, question, card, pose and sound cue is recorded so a tester can assert on beats nobody can hear */
window.QALOG = []; const T0 = performance.now(); function qa(t, d) { QALOG.push({ t, d, ms: Math.round(performance.now() - T0) }); if (QALOG.length > 4000) QALOG.shift(); }
/** Change pose: a masked cross-fade; `from` slides the incoming pose in from an offset (small poses only). */
function pose(n, o) {
  o = o || {}; n = fid(n); if (n == null || n === R.cur) return Promise.resolve();
  R.prev = R.cur; R.cur = n; R.ox = (o.from && o.from[0]) || 0; R.oy = (o.from && o.from[1]) || 0; layBoard();
  const dur = REDUCE ? 0 : (o.dur == null ? .5 : o.dur); qa('pose', STATES[n]);
  if (!dur) { R.mix = 1; R.dirty = true; return Promise.resolve(); }
  /* never two Ms. Saras: when she changes place between frames the frames cannot blend, so cut under a short blur (the caller moves the camera) */
  { const a = headsOf(R.prev).sara, b = headsOf(n).sara; if (o.cut || Math.hypot(a[0] - b[0], a[1] - b[1]) > 16) { const cur = R.cur; R.cur = R.prev; R.mix = 1; R.dirty = true;   // keep showing the old frame until the cut
      return new Promise(r => { const fin = () => { gsap.set(cv, { clearProps: 'filter' }); r(); }; gsap.timeline({ onComplete: fin, onInterrupt: fin }).to(cv, { filter: 'blur(6px)', duration: .13, ease: 'power1.in' })
        .add(() => { R.prev = cur; R.cur = cur; R.mix = 1; R.dirty = true; layBoard(); }).to(cv, { filter: 'blur(0px)', duration: .17, ease: 'power1.out' }).to({}, { duration: Math.max(0, dur - .3) }); }); } }
  R.mix = 0; return new Promise(r => gsap.to(R, { mix: 1, duration: dur, ease: o.ease || 'power1.inOut', overwrite: true, onComplete: r, onInterrupt: r }));
}
/** Play a motion from MOTION.moves: each step is a frame (cross-fade), optional footsteps, camera move and hold. */
async function play(name) {
  for (const st of (MOTION.moves[name] || [])) { if (fid(st.f) == null) continue;
    if (st.steps) walkBob(st.steps); const done = pose(st.f, { dur: st.dur == null ? .6 : st.dur, from: st.from, ease: 'sine.inOut', cut: st.steps > 0 });
    if (st.cam) cam(st.cam, st.camDur || (st.dur || .6) + .3, 'sine.inOut');   // after pose(): the target is her head in the NEW frame
    await done; if (st.hold) await wait(st.hold); }
}
function headNow(c) { const a = headsOf(R.prev)[c], b = headsOf(R.cur)[c], t = sm(0, 1, R.mix); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

/* ---------- living patches: each character's head and shoulders, redrawn with a little motion ---------- */
const PW = 184, PH = 272, PY = 190;     // patch size; PY = head centre to the pivot (the waist)
const pc = document.createElement('canvas'); pc.width = PW; pc.height = PH; const pctx = pc.getContext('2d');
const feather = document.createElement('canvas'); feather.width = PW; feather.height = PH;
(() => { const f = feather.getContext('2d'); f.scale(1, PH / PW); const g = f.createRadialGradient(PW / 2, PW / 2, PW * .3, PW / 2, PW / 2, PW / 2); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = g; f.fillRect(0, 0, PW, PW); })();
let BREATH = ['sara', 'alya'];
const LIFE = {}; CAST.forEach((c, i) => LIFE[c] = { ph: i * 1.7, per: 3.3 + i * .41, talk: 0, hop: 0, dx: 0, tilt: 0, look: 0 });
function drawPatch(c, t) {
  const h = headNow(c), a = LIFE[c], k = sm(.6, 1, R.mix);
  const br = BREATH.includes(c) ? .004 * (1 - Math.cos(IT * 6.283 / a.per + a.ph)) * k : 0;   // idle: breathing only, two figures at most
  const rot = (a.tilt + a.look + a.talk * Math.sin(t * 12.5) * 1.1) * Math.PI / 180;
  const dy = -a.hop - a.talk * Math.abs(Math.sin(t * 8.5)) * 2.2;
  const sx = Math.round(h[0] - PW / 2), sy = Math.round(h[1] - 72), py = 72 + PY;
  pctx.globalCompositeOperation = 'copy'; pctx.drawImage(comp, sx, sy, PW, PH, 0, 0, PW, PH);
  pctx.globalCompositeOperation = 'destination-in'; pctx.drawImage(feather, 0, 0);
  ctx.save(); ctx.translate(sx + PW / 2 + a.dx, sy + py + dy); ctx.rotate(rot); ctx.scale(1, 1 + br); ctx.drawImage(pc, -PW / 2, -py); ctx.restore();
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
(() => { const g = beam.getContext('2d'), gr = g.createRadialGradient(2, 30, 0, 2, 30, 46); gr.addColorStop(0, 'rgba(255,238,196,1)'); gr.addColorStop(1, 'rgba(255,238,196,0)'); g.fillStyle = gr; g.fillRect(0, 0, 56, 75); })();
function drawLight(dt) {
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = .25 + .05 * (1 - Math.cos(IT * 6.283 / 16)); ctx.drawImage(beam, 0, 0, W, H);   // .25 to .35 over 8 s and back
  ctx.globalCompositeOperation = 'lighter'; const t = IT;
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
  let S = s * Math.min(1.55, p[2]);
  if (typeof c === 'string' && !P[c]) { const xs = c.split('+').map(n => Hd[n][0]), span = Math.max(...xs) - Math.min(...xs) + 190; S = Math.max(s, Math.min(S, vw / span)); p = [(Math.max(...xs) + Math.min(...xs)) / 2, p[1], p[2], p[3]]; }   // head and shoulders of everyone named
  let tx = vw / 2 - p[0] * S, ty = vh * (p[3] == null ? .42 : p[3]) - p[1] * S;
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
let IT = 0;   // idle clock: only runs between cross-fades
function frame(t, dtms) {
  const dt = Math.min(.05, dtms / 1000), idle = !REDUCE && R.mix >= 1; if (idle) IT += dt;
  if (R.mix < 1 || R.dirty) compose();
  ctx.drawImage(comp, 0, 0);
  if (!REDUCE) { for (const c of CAST) drawPatch(c, t); drawLight(idle ? dt : 0); }
  // camera: the tweened target plus a slow handheld drift
  const vw = app.clientWidth, vh = app.clientHeight, dr = REDUCE ? 0 : 1;
  /* idle drift: 1.00 to 1.03 over 14 s and back, at most 1.5% translate, clamped below */
  let S = C.S * (1 + .03 * C.push) * (1 + dr * .015 * (1 - Math.cos(IT * 6.283 / 28))), tx = C.tx + dr * Math.sin(IT * .19) * vw * .012 - (S - C.S) * W / 2, ty = C.ty + dr * Math.cos(IT * .15) * vh * .008 + C.bob - (S - C.S) * H / 2;
  if (W * S >= vw) tx = Math.min(0, Math.max(vw - W * S, tx));
  if (H * S >= vh && !C.free) ty = Math.min(0, Math.max(vh - H * S, ty));
  V.tx = tx; V.ty = ty; V.S = S; V.vw = vw; V.vh = vh;
  stage.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${S.toFixed(4)})`;
  if (C.free) { $('lbT').style.height = (Math.max(0, ty) + 70) + 'px'; $('lbB').style.height = (Math.max(0, vh - (ty + H * S)) + 90) + 'px'; }
  let bubRect = null;
  if (F.bub) { const h = headNow(F.bub.who), [x, y] = scr(h[0] + F.bub.dx, h[1] - 50), w = F.bub.w, hh = F.bub.h, top = hh + 10;
    /* a bubble never covers a face, a raised hand or a held-up whiteboard: keep the last clear spot; if it stops being clear, take the nearest clear one */
    const obs = keepClear().concat([[0, 0, 64, 62]], app.classList.contains('play') ? [] : [[0, 0, vw, Math.max(58, askBottom())]]), clampX = v => Math.min(vw - w / 2 - 8, Math.max(w / 2 + 8, v)), hit = (bx, by) => obs.some(o => bx - w / 2 < o[2] && bx + w / 2 > o[0] && by - hh < o[3] && by > o[1]);
    let o = F.bub.off || [0, 0], bx = clampX(x + o[0]), by = Math.max(top, y + o[1]);
    if (hit(bx, by)) { let best = null; for (let dy = 0; dy >= -260; dy -= 12) for (const dx of [0, -40, 40, -80, 80, -120, 120, -170, 170]) { const cx = clampX(x + dx), cy = y + dy; if (cy < top || hit(cx, cy)) continue; const cost = Math.abs(cx - x) * 1.3 + Math.abs(dy); if (!best || cost < best[2]) best = [dx, dy, cost]; }
      if (best) { o = F.bub.off = [best[0], best[1]]; bx = clampX(x + o[0]); by = Math.max(top, y + o[1]); } }
    gsap.set(bubEl, { x: bx, y: by }); bubEl.style.setProperty('--tail', Math.min(88, Math.max(12, 50 + (x - bx) / w * 100)) + '%'); bubRect = [bx - w / 2, by - hh, w, hh]; }
  drawFocus();
  for (const m of F.marks) { const h = headNow(m.who), [x, y] = scr(h[0] + 36, h[1] - 54); gsap.set(m.el, { x, y }); }
  const b = brect();
  if (b) { const [x, y] = scr(b[0], b[1]), w = b[2] * S, hh = b[3] * S;
    const out = x < 2 || x + w > vw - 2 || y < 0 || y + hh > vh, hit = bubRect && x < bubRect[0] + bubRect[2] && x + w > bubRect[0] && y < bubRect[1] + bubRect[3] && y + hh > bubRect[1];
    let cov = false; const A = app.getBoundingClientRect(); for (const e of document.querySelectorAll('#build,.tok .tag')) { if (!e.offsetWidth || getComputedStyle(e).visibility !== 'visible' || +getComputedStyle(e).opacity < .3) continue; const q = e.getBoundingClientRect(); if (x < q.right - A.left && x + w > q.left - A.left && y < q.bottom - A.top && y + hh > q.top - A.top) cov = true; }
    boardEl.classList.toggle('hid', !!(out || hit || cov)); }
  for (const h of F.hooks) h(t);
}
ready.then(() => { compose(); cam('wide', 0); gsap.ticker.add(frame); });

/* ---------- board and mini-whiteboards (the game writes; the paintings are blank) ---------- */
let boardSpec = null;
let writing = false;
function layBoard() {
  const b = boardOf(R.cur), r = brect();
  if (!r) { boardEl.style.display = 'none'; } else { boardEl.style.display = ''; Object.assign(boardEl.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); boardEl.classList.toggle('lit', !!b.lit); }
  if (boardSpec && boardSpec.text && !writing) drawBoard(false);
  document.querySelectorAll('.mini').forEach(m => { if (R.cur !== 9) gsap.to(m, { opacity: 0, duration: .2 }); });
}
/** spec: null | {eq:'x + 5 = 12', ok} | {text:L, ticks}. write: the text is written on, left to right, with the marker. */
function board(spec, write) { boardSpec = spec; layRect(); return drawBoard(write); }
function layRect() { const r = brect(); if (r) Object.assign(boardEl.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); }
/** the text never leaves the painted board: shrink it until it fits the rect */
function fitBoard(max) { let f = max; boardEl.style.fontSize = f + 'px'; while (f > 6 && (boardEl.scrollHeight > boardEl.clientHeight + 1 || boardEl.scrollWidth > boardEl.clientWidth + 1)) { f -= .5; boardEl.style.fontSize = f + 'px'; } }
function drawBoard(write) {
  const s = boardSpec, lit = boardEl.classList.contains('lit');
  if (!s) { gsap.to(boardEl, { opacity: 0, duration: .3 }); return Promise.resolve(); }
  const html = s.eq ? `<span class="${s.ok ? 'ok' : ''}">${s.eq}${s.ok ? ' ✓' : ''}</span>` : `<span>${T(s.text)}</span>${s.ticks ? '<span class="ticks ok">' + '✓'.repeat(s.ticks) + '</span>' : ''}`;
  boardEl.classList.toggle('list', !!s.steps); boardEl.classList.toggle('ar', !s.eq && lang === 'ar'); boardEl.style.whiteSpace = s.eq ? 'nowrap' : 'normal';
  if (s.steps) { boardEl.innerHTML = s.steps.map((l, i) => `<div class="row ${l ? 'in' : ''}"><b>${i + 1}</b><span>${l ? T(l) : ''}</span></div>`).join(''); fitBoard(13); gsap.killTweensOf(boardEl); gsap.set(boardEl, { opacity: 1, clipPath: 'none' }); return Promise.resolve(); }
  boardEl.innerHTML = html; fitBoard(s.eq ? 25 : lit ? 19 : 14);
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
const tapEl = $('tap');
const wait = ms => new Promise(r => { const chev = ms >= 700 && setTimeout(() => tapEl.classList.add('on'), 200 / SPEED); const done = () => { clearTimeout(t); clearTimeout(chev); tapEl.classList.remove('on'); if (skipFn === done) skipFn = null; r(); }; const t = setTimeout(done, (REDUCE ? Math.min(ms, 350) : ms) / SPEED); skipFn = done; });
app.addEventListener('click', e => { if (e.target.closest('button')) return; skipFn && skipFn(); });
const VOICE = { alya: 1.5, dana: 1, meera: 1.19, shaikha: 1.335 };
async function say(who, l, kind, dx) {
  const text = T(l), L = $('line'), thought = kind === 'thought', hs = headsOf(R.cur); qa('say', { who, text, kind: kind || 'say', state: STATES[R.cur] });
  if (!REDUCE) { CAST.forEach(c => { if (c !== who) gsap.to(LIFE[c], { look: thought ? 0 : Math.sign(hs[who][0] - hs[c][0]) * 1.6, duration: .5, ease: 'power2.out' }); });
    BREATH = who === 'sara' ? ['sara', 'alya'] : [who, 'sara'];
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
function cap(l) { if (l) qa('cap', T(l)); if (!l) return gsap.to(capEl, { opacity: 0, duration: .3 }); capEl.textContent = T(l); gsap.fromTo(capEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .45 }); }
/** Focus: the room blurs and darkens and only the decider stays sharp (replaces the old ring). Reduced motion: a cut. */
const fcv = $('focus'), fctx = fcv.getContext('2d'), ftmp = document.createElement('canvas'); ftmp.width = 224; ftmp.height = 300; const ftx = ftmp.getContext('2d');
const FO = { a: 0 };
function ring(target, d) { gsap.killTweensOf(FO);
  if (!target) { F.ring = null; return REDUCE ? (FO.a = 0) : gsap.to(FO, { a: 0, duration: .35 }); }
  F.ring = typeof target === 'string' ? { who: target, d } : { pt: target, d };
  if (REDUCE) FO.a = 1; else { gsap.to(FO, { a: 1, duration: .6, ease: 'power2.out' }); gsap.to(C, { push: 1, duration: .9, ease: 'sine.out', overwrite: 'auto' }); } }
function drawFocus() {
  fcv.style.opacity = FO.a; if (FO.a <= 0 || !F.ring) return;
  const p = F.ring.who ? headNow(F.ring.who) : F.ring.pt, body = !!F.ring.who, rx = (F.ring.d || (body ? 330 : 120)) / 4, ry = body ? rx * 1.9 : rx, cx = p[0] / 2, cy = (p[1] + (body ? 95 : 0)) / 2;
  ftx.drawImage(cv, 0, 0, 224, 300); fctx.globalCompositeOperation = 'source-over'; fctx.imageSmoothingQuality = 'high'; fctx.drawImage(ftmp, 0, 0, 448, 600);
  fctx.fillStyle = 'rgba(22,12,48,.16)'; fctx.fillRect(0, 0, 448, 600);
  fctx.globalCompositeOperation = 'destination-out'; fctx.save(); fctx.translate(cx, cy); fctx.scale(1, ry / rx);
  const g = fctx.createRadialGradient(0, 0, rx * .55, 0, 0, rx * 1.25); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); fctx.fillStyle = g; fctx.fillRect(-rx * 1.3, -rx * 1.3, rx * 2.6, rx * 2.6); fctx.restore();
}
/** Ms. Sara walks: the camera follows with a step bob and the footsteps play. */
function walkBob(steps) { if (REDUCE) return; sfx('steps', .55); gsap.to(C, { bob: -4, duration: .17, yoyo: true, repeat: steps * 2 - 1, ease: 'sine.inOut', onComplete: () => { C.bob = 0; } }); }

/* ---------- sound (audio decision, docs/quest/M1_VISION.md): no spoken dialogue; wordless reactions; a music and ambience map.
   Sound never gates progress: nothing awaits it, every reaction is under 1.2 s and a tap cuts it. ---------- */
const LV = { music: .18, amb: .10, sfx: .5 }, XF = { cross: 1.2, in: 1.5, out: .8 };
const SCENES = { campus: { music: 'map' }, corridor: { amb: 'corridor' }, class: { amb: 'classbed', music: 'thoughtful' }, decision: { amb: 'classbed', music: 'serious' },
  payoff: { amb: 'classbed', music: 'warm', sting: 'win' }, results: { music: 'title', sting: 'world' } };
let soundPref = true; try { soundPref = localStorage.getItem('tq_mock_sound') !== 'off'; } catch (e) { }
const A = { ctx: null, buf: {}, master: null, bus: {}, bed: { music: null, amb: null }, want: {}, scene: null, vox: [], on: soundPref, hush: null };
function decodeB64(k, b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Promise(r => { try { A.ctx.decodeAudioData(u.buffer, b => { A.buf[k] = b; r(); }, () => r()); } catch (e) { r(); } }); }
const decode = k => decodeB64(k, AUDIO[k]);
async function audioInit() {
  if (A.ctx) return;
  try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); A.master = A.ctx.createGain(); A.master.gain.value = A.on ? 1 : 0; A.master.connect(A.ctx.destination);
    for (const k in LV) { A.bus[k] = A.ctx.createGain(); A.bus[k].gain.value = LV[k]; A.bus[k].connect(A.master); }
    A.ctx.resume && A.ctx.resume(); hush();
    await decode('bell'); A.all = Promise.all(Object.keys(AUDIO).filter(k => k !== 'bell').map(decode));
    /* beds and music arrive after the first tap; whatever the scene wants starts when its file is decoded */
    window.bedsReady = () => Object.keys(BEDS).forEach(k => decodeB64(k, BEDS[k]).then(() => { for (const b of ['music', 'amb']) if (A.want[b] === k) bed(b, k); }));
    if (window.BEDS) bedsReady(); else { const sc = document.createElement('script'); sc.src = 'music.js'; sc.async = true; document.head.appendChild(sc); }
  } catch (e) { A.ctx = null; }
}
/* iPhones on silent mute WebAudio unless a media element is playing: a silent looping clip unlocks it */
function hush() { try { if (!A.hush) { A.hush = new Audio('data:audio/mpeg;base64,' + AUDIO.silence); A.hush.loop = true; A.hush.setAttribute('playsinline', ''); A.hush.volume = .01; }
  const p = A.on && !document.hidden ? A.hush.play() : A.hush.pause(); p && p.catch && p.catch(() => { }); } catch (e) { } }
function sfx(k, vol, rate) { if (SPEED > BASE_SPEED) return null; qa('sfx', k); if (!A.ctx || !A.buf[k]) return null; try { const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = A.buf[k]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 1 : vol; s.connect(g).connect(A.bus.sfx); s.start(); return { s, g }; } catch (e) { return null; } }
/** A voiced reaction: wordless, at most 1.2 s, plays over the motion, cut by the next tap. */
function vox(k, vol, rate) { qa('vox', k); const v = sfx(k, vol, rate); if (!v) return; const t = A.ctx.currentTime; v.g.gain.setValueAtTime(vol == null ? 1 : vol, t + 1.05); v.g.gain.linearRampToValueAtTime(0, t + 1.2); v.s.stop(t + 1.22); A.vox.push(v); v.s.onended = () => { A.vox = A.vox.filter(x => x !== v); }; }
function cutVox() { if (!A.ctx) return; const t = A.ctx.currentTime; for (const v of A.vox) { try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .02); v.s.stop(t + .12); } catch (e) { } } A.vox = []; }
document.addEventListener('pointerdown', cutVox, true);
/** The school bell: the first 1.4 s of the recording only (the full file is a continuous ring that reads as an alarm). */
function bell(vol) { const v = sfx('bell', vol); if (!v) return; const t = A.ctx.currentTime; v.g.gain.setValueAtTime(vol, t + .9); v.g.gain.linearRampToValueAtTime(0, t + 1.4); v.s.stop(t + 1.45); }
/** One looping bed per bus (music, amb): cross-fade 1.2 s between scenes, 1.5 s in from silence, 0.8 s out. */
function bed(b, k) { A.want[b] = k; if (!A.ctx) return; const cur = A.bed[b], t = A.ctx.currentTime; if (cur && cur.k === k) return; if (k && !A.buf[k]) k = null;
  if (cur) { const d = k ? XF.cross : XF.out; cur.g.gain.cancelScheduledValues(t); cur.g.gain.setValueAtTime(cur.g.gain.value, t); cur.g.gain.linearRampToValueAtTime(0, t + d); try { cur.s.stop(t + d + .05); } catch (e) { } A.bed[b] = null; }
  if (!k) return; const s = A.ctx.createBufferSource(), g = A.ctx.createGain(), L = window.LOOPS && LOOPS[k]; s.buffer = A.buf[k]; s.loop = true;
  if (L && L.loopStart + L.period <= s.buffer.duration) { s.loopStart = L.loopStart; s.loopEnd = L.loopStart + L.period; }
  const d = cur ? XF.cross : XF.in, at = t + (A.stingUntil > t && b === 'music' ? A.stingUntil - t : 0); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + d); s.connect(g).connect(A.bus[b]); s.start(at); A.bed[b] = { k, s, g }; }
/** The audio map: which music and ambience a place or beat has. A stinger plays first, then its music. */
function scene(name) { if (A.scene === name) return; A.scene = name; qa('scene', name); const sc = SCENES[name] || {};
  if (sc.sting && A.ctx && A.buf[sc.sting]) { bed('music', null); A.bed.music = null; sfx(sc.sting, 1.2); A.stingUntil = A.ctx.currentTime + Math.min(A.buf[sc.sting].duration * .7, 3); } else A.stingUntil = 0;
  bed('music', sc.music || null); bed('amb', sc.amb || null); }
/** One Sound button for everything: 0.2 s ramp, the choice is kept. */
function soundOn(on) { A.on = on; try { localStorage.setItem('tq_mock_sound', on ? 'on' : 'off'); } catch (e) { } if (A.master) { const t = A.ctx.currentTime; A.master.gain.cancelScheduledValues(t); A.master.gain.setValueAtTime(A.master.gain.value, t); A.master.gain.linearRampToValueAtTime(on ? 1 : 0, t + .2); } hush(); }
document.addEventListener('visibilitychange', () => { if (!A.ctx) return; try { document.hidden ? A.ctx.suspend() : A.ctx.resume(); } catch (e) { } hush(); });

/* ---------- signed-off additions (docs/quest/M1_VISION.md, sign-off log) ---------- */
/** Background chatter: wordless light-glass bubbles with a glyph, 70% opacity, two at once at most. Evidence lines stay worded and named. */
function chatter(list, pairs) { if (REDUCE) return; list = list || ['alya', 'dana', 'meera', 'shaikha']; const GL = ['…', '?', '=', 'x'];
  for (let p = 0; p < (pairs || 3); p++) for (let j = 0; j < 2; j++) setTimeout(() => { const who = list[(p * 2 + j) % list.length], el = document.createElement('div'); el.className = 'blob'; el.textContent = GL[(p * 3 + j) % 4];
    $('marks').appendChild(el); const m = { who, el }; F.marks.push(m);
    gsap.timeline({ onComplete: () => { el.remove(); F.marks.splice(F.marks.indexOf(m), 1); } }).fromTo(el, { opacity: 0, scale: .8 }, { opacity: .7, scale: 1, duration: .22, ease: 'power2.out' }).to(el, { opacity: 0, duration: .25 }, '+=.45'); }, (p * 1000 + j * 150) / SPEED); }
/** Pay-off light: radial #FFF4D6, soft-light, 0 to .45 over 700 ms on the character's head; brightness 1 to 1.06. */
const washEl = $('wash'); let washWho = null;
function wash(who) { washWho = who; gsap.killTweensOf(washEl); gsap.killTweensOf(cv);
  if (REDUCE) { gsap.set(washEl, { opacity: .45 }); gsap.set(washEl, { opacity: 0, delay: 1.6 }); return; }
  gsap.timeline({ onComplete: () => { washWho = null; } }).to(washEl, { opacity: .45, duration: .7, ease: 'power2.out' }).to(washEl, { opacity: 0, duration: 1.2, ease: 'sine.inOut' }, '+=1.5');
  gsap.timeline().to(cv, { filter: 'brightness(1.06)', duration: .7 }).to(cv, { filter: 'brightness(1)', duration: 1.2, clearProps: 'filter' }, '+=1.5'); }
F.hooks.push(() => { if (!washWho) return; const h = headNow(washWho), p = scr(h[0], h[1]); washEl.style.setProperty('--x', p[0] + 'px'); washEl.style.setProperty('--y', p[1] + 'px'); });
/** Press-and-release: the choice arms on press and fires only if the finger lifts on it, so a mis-tap cannot cost 25 XP. */
function press(el, fn, onArm, onOff) { let armed = false; const off = () => { if (armed && onOff) onOff(); armed = false; el.classList.remove('armed'); };
  el.addEventListener('pointerdown', e => { armed = true; el.classList.add('armed'); onArm && onArm(); try { el.setPointerCapture(e.pointerId); } catch (_) { } });
  el.addEventListener('pointermove', e => { if (!armed) return; const r = el.getBoundingClientRect(); if (e.clientX < r.left - 6 || e.clientX > r.right + 6 || e.clientY < r.top - 6 || e.clientY > r.bottom + 6) off(); });
  el.addEventListener('pointerup', () => { if (armed) { armed = false; el.classList.remove('armed'); fn(); } }); el.addEventListener('pointercancel', off);
  el.addEventListener('click', e => { if (e.detail === 0) fn(); }); }   // keyboard

const doorImg = new Image(); doorImg.src = 'img/corridor-door.jpg'; const doorReady = doorImg.decode ? doorImg.decode().catch(() => { }) : Promise.resolve();
/* The mock never writes to the clipboard. These guards also stop the browser's own copy or drag of page text. */
['copy', 'cut', 'dragstart', 'selectstart'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), true));

/* ---------- fit any viewport from 320x560: size from the visual viewport, go compact when short ---------- */
function fit() { const v = window.visualViewport, h = v ? v.height : innerHeight, w = v ? v.width : innerWidth;
  app.style.height = h + 'px'; app.style.top = (v ? v.offsetTop : 0) + 'px'; app.style.width = Math.min(w, h * .62 < 320 ? w : h * .62) + 'px';
  app.classList.toggle('short', h < 700); app.style.setProperty('--scene', (h < 620 ? 96 : h < 700 ? 120 : 150) + 'px'); }
fit(); addEventListener('resize', fit); if (window.visualViewport) visualViewport.addEventListener('resize', fit);
F.hooks.push(() => { const a = $('ask'); app.style.setProperty('--askH', (a.style.visibility === 'visible' ? a.offsetTop + a.offsetHeight : 50) + 'px'); });
