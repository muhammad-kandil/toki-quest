/* "Every Minute Matters": the flow. The opening (courtyard, karak table, wing lanyard, corridor, door) is the shared
   Maths v2 engine (pact.js, unchanged). Through the door: the Grade 5 room (scene 1), then four challenges, each
   behind the Alef leaf turn with the lesson clock moving (0, 2, 5, 7, 10), then the ending.
   Motion: transform, opacity and clip-path only; a tap settles the running beat; reduced motion = short fades;
   horizontal motion mirrors in Arabic. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search), D = window.DEC, SC = window.SCENE;
  var KEY = 'dec_save', SAVE = { lang: null, pact: 0 };
  try { SAVE = Object.assign(SAVE, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } };
  var tg = window.Telegram && Telegram.WebApp;
  var lang = q.get('lang') || SAVE.lang || ((tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code) || navigator.language || 'en').slice(0, 2);
  if (lang !== 'ar') lang = 'en';
  var RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function RM() { return !!(RMQ && RMQ.matches) || q.get('rm') === '1'; }
  function wing() { return Cls.get(); }
  function L(o) { if (!o) return ''; if (o.f && o.m) o = o[wing()]; return o[lang] || o.en || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar() { return lang === 'ar'; }
  function sg() { return ar() ? -1 : 1; } /* horizontal motion mirrors in Arabic */
  function wait(s) { return new Promise(function (ok) { gsap.delayedCall(s, ok); }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var app = $('app');
  var run = null, room = null;

  function setLang(l) {
    lang = l; SAVE.lang = l; save();
    document.documentElement.lang = l; app.dir = l === 'ar' ? 'rtl' : 'ltr';
    $('tap').innerHTML = '<span>' + esc(L(UI.tap)) + '</span>';
    document.title = L(D.title);
  }

  /* ---- taps: a beat settles on a tap; a line waits for one ---- */
  var tapWaiters = [];
  app.addEventListener('pointerup', function (e) {
    if (e.target.closest('button,[role=button],.dcard,.dbin,.dact,.dpur,.dopt,#overlay')) return;
    var w = tapWaiters; tapWaiters = []; w.forEach(function (f) { f(); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.closest('button,[role=button]')) return; var w = tapWaiters; tapWaiters = []; w.forEach(function (f) { f(); }); } });
  function tapped(guard) { return wait(guard == null ? 0.35 : guard).then(function () { return new Promise(function (ok) { tapWaiters.push(ok); }); }); }
  function needTap() { $('tap').hidden = false; return tapped(0.4).then(function () { $('tap').hidden = true; }); }
  /* play a timeline; a tap snaps it to its end */
  function play(tl) {
    if (RM()) tl.timeScale(4);
    return new Promise(function (ok) {
      var done = false, fin = function () { if (done) return; done = true; ok(); };
      tl.eventCallback('onComplete', fin);
      tapped(0.25).then(function () { if (!done) tl.progress(1); });
    });
  }
  var readS = function (t) { return Math.max(1.8, Math.min(4.2, 0.9 + String(t).length * (ar() ? 0.05 : 0.042))); };

  /* ---- the narrator: five lines, each played once per run when its caption appears. One media element, blessed
     on the first touch (so phones let it play later), through the game's mute; the room bed ducks under it.
     It never waits for input and never holds the flow. ---- */
  var VO = { el: null, done: {}, q: [] }, BED = { k: null, v: 0 };
  function bed(k, v) { BED.k = k; BED.v = v; Snd.amb(k, v); }
  function duck(on) { if (BED.k) Snd.amb(BED.k, on ? BED.v * 0.3 : BED.v); }
  function bless() {
    if (VO.el) return; var a = VO.el = new Audio(); a.preload = 'auto';
    try { a.src = 'silence.mp3'; var pr = a.play(); if (pr && pr.then) pr.then(function () { a.pause(); }, function () { }); } catch (e) { }
    var next = function () { VO.cur = 0; duck(false); var n = VO.q.shift(); if (n) setTimeout(function () { say1(n); }, 250); };
    a.addEventListener('ended', next); a.addEventListener('error', next);
  }
  app.addEventListener('pointerdown', bless, true); document.addEventListener('keydown', bless, true);
  function vo(n) {
    if (VO.done[n] || !VO.el || !window.MEDIA || !MEDIA.vo) return; VO.done[n] = 1;
    if (VO.cur && !VO.el.paused && !VO.el.ended) { VO.q.push(n); return; } /* a line is still speaking: this one follows it */
    say1(n);
  }
  function say1(n) {
    var a = VO.el; VO.cur = n; try { a.pause(); a.src = MEDIA.vo + lang + '-' + n + '.mp3'; a.currentTime = 0; } catch (e) { }
    a.muted = Snd.isMuted(); duck(true);
    var pr = a.play(); if (pr && pr.catch) pr.catch(function () { VO.cur = 0; duck(false); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && VO.el) VO.el.pause(); });

  /* ---- art: the decimals painting if it has landed, else the placeholder ---- */
  var found = {};
  function img(url) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { ok(url); }, function () { ok(url); }); }; i.onerror = no; i.src = url; }); }
  function art(key, urls) {
    if (found[key] !== undefined) return Promise.resolve(found[key]);
    var DA = window.DECART; if (DA) urls = urls.filter(function (u) { return u.indexOf(PATHS.dec) !== 0 || DA.indexOf(u.slice(PATHS.dec.length)) >= 0; });
    return urls.reduce(function (p, u) { return p.catch(function () { return img(u); }); }, Promise.reject()).then(function (u) { found[key] = u; return u; }, function () { found[key] = ''; return ''; });
  }
  function folder() { return PATHS.dec + (wing() === 'm' ? 'boys/' : 'girls/'); }
  function prepArt() {
    var k = wing(), c = CAST[k];
    var list = [art('room' + k, [folder() + 'class-g5.jpg', PATHS.ph + 'opening/class-' + (k === 'm' ? 'boys' : 'girls') + '.jpg']),
      art('teacher' + k, [PATHS.ph + 'opening/' + c.cut]), art('laptop', [PATHS.dec + 'laptop.jpg'])];
    Object.keys(c.kids).forEach(function (r) { var kid = c.kids[r]; list.push(art('face' + k + r, [folder() + kid.face + '.jpg', PATHS.ph + kid.ph])); });
    return Promise.all(list);
  }

  /* a flat box laid onto a quad of the painting (projective map), as in the Maths board */
  function quad(w, h, qd) {
    var x0 = qd[0][0], y0 = qd[0][1], x1 = qd[1][0], y1 = qd[1][1], x2 = qd[2][0], y2 = qd[2][1], x3 = qd[3][0], y3 = qd[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
    a /= w; d /= w; g /= w; b /= h; e /= h; hh /= h;
    return 'matrix3d(' + [a, d, 0, g, b, e, 0, hh, 0, 0, 1, 0, x0, y0, 0, 1].map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }

  /* ---- Market Day (our own drawing): two orange-juice jugs on a market table; the juice fills, sloshes and settles;
     the labels count up to 1.82 and 1.28 Liters ---- */
  var JUG = { x: [105, 255], empty: 170, per: 60 }; /* the level is empty - per * litres (2 L at the rim) */
  function jugsSvg() {
    var one = function (i, cx) {
      var body = 'M' + (cx - 26) + ' 44h52q2 18 14 34q12 18 10 52q-2 34-14 40h-72q-12-6-14-40q-2-34 10-52q12-16 14-34z';
      return '<clipPath id="jc' + i + '"><path d="' + body + '"/></clipPath>' +
        '<path d="M' + (cx + 40) + ' 72c28 0 30 46 6 56" fill="none" stroke="#E1F7FF" stroke-width="7" stroke-linecap="round" opacity=".85"/>' +
        '<g clip-path="url(#jc' + i + ')"><g class="liq" data-i="' + i + '"><rect x="' + (cx - 60) + '" y="50" width="120" height="160" fill="#F39A1E"/><rect x="' + (cx - 60) + '" y="50" width="120" height="160" fill="url(#jgl)"/>' +
        '<path class="wave" d="M' + (cx - 100) + ' 50q10-5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0v8h-200z" fill="#FFD27A" opacity=".6"/></g></g>' +
        '<path d="' + body + '" fill="rgba(255,255,255,.07)" stroke="#E1F7FF" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M' + (cx - 26) + ' 44l-13-7l3 12" fill="rgba(225,247,255,.15)" stroke="#E1F7FF" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M' + (cx - 33) + ' 92q-7 30 0 62" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".4"/>' +
        '<g class="blab"><rect x="' + (cx - 58) + '" y="118" width="116" height="32" rx="7" fill="#FBF3E4" stroke="#C9B38E" stroke-width="1.5"/><text x="' + cx + '" y="140" text-anchor="middle" class="bt" data-i="' + i + '">0.00</text></g>';
    };
    var flags = ''; for (var f = 0; f < 12; f++) { var x = 8 + f * 30, y = 4 + Math.sin(f / 11 * Math.PI) * 9; flags += '<path d="M' + x + ' ' + y.toFixed(1) + 'h20l-10 14z" fill="' + ['#EE7B5A', '#F7C55A', '#20BDB6'][f % 3] + '"/>'; }
    var cloth = ''; for (var c = 0; c < 14; c++) cloth += '<rect x="' + (14 + c * 24) + '" y="183" width="12" height="27" fill="#EE7B5A" opacity=".9"/>';
    return '<svg class="bot" viewBox="0 0 360 214" aria-hidden="true"><defs><linearGradient id="jgl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a3a00" stop-opacity=".18"/></linearGradient></defs>' +
      '<path d="M0 4q180 22 360 0" fill="none" stroke="#B9A3D6" stroke-width="1.6"/>' + flags +
      '<path d="M8 172h344v11H8z" fill="#8a5a3c"/><path d="M14 183h332v27H14z" fill="#F7E2B5"/>' + cloth +
      '<circle cx="168" cy="161" r="11" fill="#F39A1E"/><circle cx="190" cy="163" r="9.5" fill="#F6A93A"/><circle cx="179" cy="146" r="9" fill="#F39A1E"/><path d="M179 137q5-5 9-2q-4 4-9 2z" fill="#3E8E4A"/>' +
      one(0, JUG.x[0]) + one(1, JUG.x[1]) + '</svg>';
  }
  function litres(v) { return v.toFixed(2) + ' ' + L(D.litre); }

  /* ---- the room: the Grade 5 class in the top of the screen; three depths; the screen, the clock, the light ---- */
  function buildRoom() {
    var k = wing(), cast = CAST[k], W = app.clientWidth, H = app.clientHeight;
    var PH = Math.round(H * (H >= 760 ? 0.5 : 0.44)), sc = PH / SC.size[1], w = SC.size[0] * sc;
    var s = el('div', 'droom'); s.style.height = PH + 'px';
    var cam = el('div', 'dcam'); cam.style.cssText = 'width:' + w + 'px;height:' + PH + 'px';
    var L0 = el('div', 'dl dl0'), L1 = el('div', 'dl dl1'), L2 = el('div', 'dl dl2'); cam.append(L0, L1, L2); s.appendChild(cam);
    var src = found['room' + k], im = el('img'); im.alt = ''; im.src = src; im.draggable = false; L0.appendChild(im);
    var P = function (x, y) { return 'left:' + x * sc + 'px;top:' + y * sc + 'px'; };
    var crop = function (parent, x, y, cw, ch) {
      var d = el('div', 'pcrop'), i = el('i'); d.style.cssText = P(x, y) + ';width:' + cw * sc + 'px;height:' + ch * sc + 'px';
      i.style.backgroundImage = 'url("' + src + '")'; i.style.backgroundSize = w + 'px ' + PH + 'px'; i.style.backgroundPosition = (-x * sc) + 'px ' + (-y * sc) + 'px';
      d.appendChild(i); parent.appendChild(d); return d;
    };
    /* light: the sun patch on the floor (moves each chapter) and two slow bands across the room */
    var sun = el('i', 'psun'); sun.style.cssText = P(SC.sun[0], SC.sun[1]) + ';width:' + SC.sun[2] * sc + 'px;height:' + SC.sun[3] * sc + 'px'; L0.appendChild(sun);
    var bands = el('div', 'dbands', '<i></i><i></i>'); L0.appendChild(bands);
    var laps = SC.laps.map(function (l) { var e = el('i', 'plap'); e.style.cssText = P(l[0] - l[2] / 2, l[1] - l[2] * 0.35) + ';width:' + l[2] * sc + 'px;height:' + l[2] * 0.7 * sc + 'px'; L0.appendChild(e); return e; });
    /* the interactive screen: off, then a scan line powers it on; the activity and Market Day */
    var TW = 480, TH = 290, tv = el('div', 'dtv'); tv.style.cssText = 'width:' + TW + 'px;height:' + TH + 'px;transform:' + quad(TW, TH, SC.tv.map(function (c) { return [c[0] * sc, c[1] * sc]; }));
    tv.innerHTML = '<div class="tvon"><div class="tvbar"><i></i><b>' + esc(L(D.activity)) + '</b></div><div class="tvmk"><small>' + esc(L(D.market)) + '</small>' + jugsSvg() + '</div></div><div class="tvwb"></div><i class="tvscan"></i><i class="tvglass"></i>';
    /* Present Mode: the room's lights go down around the screen while the video plays */
    var dark = el('i', 'dpres'), tcx = (SC.tv[0][0] + SC.tv[1][0]) / 2 * sc, tcy = (SC.tv[0][1] + SC.tv[3][1]) / 2 * sc;
    dark.style.background = 'radial-gradient(' + Math.round(360 * sc) + 'px ' + Math.round(260 * sc) + 'px at ' + Math.round(tcx) + 'px ' + Math.round(tcy) + 'px,rgba(6,10,16,.2),rgba(6,10,16,.8))';
    L0.appendChild(dark); L0.appendChild(tv);
    var vid = null, media = window.MEDIA && MEDIA.marketDayVideo;
    if (media && q.get('vid') !== '0' && !RM()) {
      vid = el('video', 'tvvid'); vid.muted = true; vid.defaultMuted = true; vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); vid.playsInline = true; vid.preload = 'auto'; vid.src = media;
      tv.querySelector('.tvon').appendChild(vid); gsap.set(vid, { opacity: 0 });
      vid.addEventListener('loadedmetadata', function () { try { vid.currentTime = MEDIA.start || 0; } catch (e) { } }, { once: true });
    }
    var lvl = function (v) { return JUG.empty - JUG.per * v - 50; }; /* the juice's y offset for v litres */
    var full = function () { var liq = tv.querySelectorAll('.liq'), labs = tv.querySelectorAll('.bt'); [1.82, 1.28].forEach(function (v, i) { gsap.set(liq[i], { y: lvl(v) }); labs[i].textContent = litres(v); }); };
    full();
    var on = tv.querySelector('.tvon'), scan = tv.querySelector('.tvscan'), tvTitle = tv.querySelector('.tvbar b');
    /* the wall whiteboard (narrow and steep): the date in marker; the teacher writes the question in challenge 1 */
    var BW = 200, BH = 560, wb = el('div', 'dwb'); wb.style.cssText = 'width:' + BW + 'px;height:' + BH + 'px;transform:' + quad(BW, BH, SC.wb.map(function (c) { return [c[0] * sc, c[1] * sc]; }));
    var dd = new Date(); wb.innerHTML = '<div class="wbm" dir="ltr"><span class="wdate">' + dd.getDate() + '/' + (dd.getMonth() + 1) + '</span><div class="wq">' + D.c1.board.split(' ').map(function (x) { return '<b>' + esc(x) + '</b>'; }).join('') + '</div></div>';
    var wq = wb.querySelectorAll('.wq b'); gsap.set(wq, { clipPath: 'inset(0 100% 0 0)' });
    L0.appendChild(wb);
    /* the wall clock: the lesson starts at 7:30 (the minute hand sweeps there), then 7:32, 7:35, 7:37, 7:40 */
    var cr = SC.clock[2] * sc, clock = el('div', 'dclock'); clock.style.cssText = 'left:' + (SC.clock[0] * sc - cr) + 'px;top:' + (SC.clock[1] * sc - cr) + 'px;width:' + 2 * cr + 'px;height:' + 2 * cr + 'px';
    var ticks = ''; for (var t = 0; t < 12; t++) ticks += '<path d="M50 7v' + (t % 3 ? 5 : 9) + '" transform="rotate(' + t * 30 + ' 50 50)"/>';
    clock.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="cf"/><g class="ct">' + ticks + '</g><path class="ch" d="M50 50V28"/><path class="cm" d="M50 50V14"/><circle cx="50" cy="50" r="3.4" class="cd"/></svg>';
    L0.appendChild(clock);
    var hh = clock.querySelector('.ch'), mh = clock.querySelector('.cm'), clockTw = null;
    var setClock = function (m, dur) {
      if (clockTw) { clockTw.kill(); clockTw = null; }
      var v = { rotation: 180 + m * 6, svgOrigin: '50 50' }, u = { rotation: 225 + m * 0.5, svgOrigin: '50 50' };
      if (!dur || RM()) { gsap.set(mh, v); gsap.set(hh, u); return; }
      gsap.to(mh, Object.assign({ duration: dur, ease: 'power2.inOut' }, v)); gsap.to(hh, Object.assign({ duration: dur, ease: 'power2.inOut' }, u));
    };
    /* the lesson clock is not a countdown: while a challenge is played it creeps on through that slot of the
       simulated ten minutes, and stops short of the next one */
    var runClock = function (a, b) {
      setClock(a); if (RM()) return; var o = { m: a };
      clockTw = gsap.to(o, { m: b - 0.25, duration: 80, ease: 'sine.out', onUpdate: function () { gsap.set(mh, { rotation: 180 + o.m * 6, svgOrigin: '50 50' }); gsap.set(hh, { rotation: 225 + o.m * 0.5, svgOrigin: '50 50' }); } });
    };
    /* the students: a feathered piece of the painting around each one breathes, out of phase */
    var seats = SC.seats[k], kids = {}, roles = Object.keys(cast.kids);
    roles.forEach(function (r, j) {
      var sq = seats[cast.kids[r].seat], c = crop(L1, sq[0] - 3 * sq[2], sq[1] - 2.2 * sq[2], 6 * sq[2], 6.6 * sq[2]); c.classList.add('pbreath');
      c.style.transformOrigin = '50% 82%';
      kids[r] = { el: c, seat: sq, j: j };
    });
    var breathe = function () { if (RM()) return; roles.forEach(function (r) { var o = kids[r]; o.br = gsap.to(o.el, { scale: 1.012, duration: 1.5 + o.j * 0.21, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: o.j * 0.4 }); }); };
    /* the teacher: the cut-out beside the screen */
    var tch = el('img', 'dteach'); tch.alt = ''; tch.src = found['teacher' + k]; var T = SC.teacher, th = PH * T[2], tw = th * (k === 'm' ? 318 : 350) / 700;
    tch.style.cssText = 'height:' + th + 'px;left:' + (T[0] * sc - tw / 2) + 'px;top:' + (T[1] * sc - th) + 'px'; L1.appendChild(tch);
    /* she steps out of the way when the camera looks at the screen, the board or the clock */
    var aside = function (v, dur) { var off = typeof v === 'string' && /^(tv|wb|clock)$/.test(v); gsap.to(tch, { opacity: off ? 0 : 1, x: off ? -30 : 0, duration: RM() ? 0.01 : (dur || 0.45), ease: 'sine.inOut', overwrite: 'auto' }); };
    /* the nearest depth: the edge of the teacher's desk, out of focus */
    L2.appendChild(el('i', 'ddesk'));
    app.insertBefore(s, $('hud'));

    /* the camera: a point of the painting held at the centre at a scale, kept inside the painting */
    var tq = SC.tv, wq4 = SC.wb;
    var V = {
      room: [640, 448, 1], kids: [812, 462, 1.3], teacher: [440, 480, 1.2],
      tv: [(tq[0][0] + tq[1][0]) / 2, (tq[0][1] + tq[3][1]) / 2, Math.min(W * 0.92 / ((tq[1][0] - tq[0][0]) * sc), PH * 0.8 / ((tq[3][1] - tq[0][1]) * sc))],
      wb: [(wq4[0][0] + wq4[1][0]) / 2, (wq4[0][1] + wq4[3][1]) / 2 - 20, Math.min(W * 0.9 / ((wq4[1][0] - wq4[0][0]) * sc), PH * 1.5 / ((wq4[3][1] - wq4[0][1]) * sc))],
      clock: [SC.clock[0], SC.clock[1] + 20, 3.2]
    };
    var camAt = function (px, py, z) {
      var x = W / 2 - z * px * sc, y = PH / 2 - z * py * sc;
      x = Math.min(0, Math.max(W - z * w, x)); y = Math.min(0, Math.max(PH - z * PH, y));
      return { x: x, y: y, scale: z };
    };
    var view = function (v) { return typeof v === 'string' ? camAt(V[v][0], V[v][1], V[v][2]) : camAt(v[0], v[1], v[2]); };
    gsap.set(cam, Object.assign({ transformOrigin: '0 0' }, view('room')));
    var drift = null;
    var api = {
      el: s, PH: PH, sc: sc, kids: kids, cast: cast, tv: tv, wb: wb, tch: tch, clock: setClock, runClock: runClock, cam: cam, full: full,
      look: function (v, dur) {
        if (drift) { drift.kill(); drift = null; }
        aside(v, dur);
        var to = view(v); gsap.killTweensOf(cam);
        if (RM() || !dur) { gsap.set(cam, to); return Promise.resolve(); }
        return new Promise(function (ok) { gsap.to(cam, Object.assign({ duration: dur, ease: 'power3.inOut', onComplete: ok }, to)); });
      },
      to: function (v, dur) { return Object.assign({ duration: dur, ease: 'power3.inOut' }, view(v)); },
      /* a slow push while a view holds, so the room is never still */
      hold: function (v) { if (RM()) return; var a = view(v), b = view([V[v][0], V[v][1], V[v][2] * 1.035]); gsap.set(cam, a); drift = gsap.to(cam, Object.assign({ duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 }, b)); },
      /* a point of the painting on screen (in #app px) */
      pt: function (px, py) { var x = gsap.getProperty(cam, 'x'), y = gsap.getProperty(cam, 'y'), z = gsap.getProperty(cam, 'scale'); return { x: x + z * px * sc, y: y + z * py * sc, z: z }; },
      head: function (r) { var sq = kids[r].seat, p = api.pt(sq[0], sq[1]); return { x: p.x, y: p.y, r: sq[2] * sc * p.z }; },
      wake: function () { breathe(); if (!RM()) { gsap.to(laps, { opacity: 0.6, duration: 0.35, stagger: 0.06 }); gsap.to(tch, { y: -2, scaleY: 1.006, transformOrigin: '50% 100%', duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 }); gsap.fromTo(bands.children, { xPercent: -30 }, { xPercent: 30, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 5 }); } else gsap.set(laps, { opacity: 0.6 }); },
      /* scene 1: the camera enters (three depths), the students settle one by one, the screen powers on, the clock sweeps to 7:30 */
      intro: function () {
        Pact.sun(0); setClock(-30);
        gsap.set(tv.querySelectorAll('.liq'), { y: 108 }); [].forEach.call(tv.querySelectorAll('.bt'), function (t) { t.textContent = '0.00'; }); /* the bottles fill in challenge 1 */ gsap.set(on, { clipPath: 'inset(0 0 100% 0)' }); gsap.set(scan, { opacity: 0 });
        gsap.set(tvTitle, { clipPath: ar() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' });
        var tl = gsap.timeline();
        tl.fromTo(L0, { scale: 1.15 }, { scale: 1, duration: 1.7, ease: 'power2.out', transformOrigin: '50% 55%' }, 0)
          .fromTo(L1, { scale: 1.22 }, { scale: 1, duration: 1.7, ease: 'power2.out', transformOrigin: '50% 55%' }, 0)
          .fromTo(L2, { scale: 1.36, y: 14 }, { scale: 1, y: 0, duration: 1.7, ease: 'power2.out', transformOrigin: '50% 55%' }, 0);
        roles.forEach(function (r, j) { /* each student settles: a small drop and a squash */
          var e = kids[r].el;
          tl.fromTo(e, { y: -6 }, { y: 0, duration: 0.3, ease: 'power2.in' }, 0.35 + j * 0.2)
            .to(e, { scaleY: 0.965, scaleX: 1.02, duration: 0.09, ease: 'power1.out' }, '>')
            .to(e, { scaleY: 1, scaleX: 1, duration: 0.32, ease: 'back.out(2)' }, '>');
        });
        tl.add(function () { Snd.sfx('chair'); }, 0.4).add(function () { Snd.sfx('chair'); }, 0.85)
          .to(cam, api.to('tv', 0.9), 1.5).to(tch, { opacity: 0, x: -30, duration: 0.4, ease: 'sine.inOut' }, 1.5)
          .add(function () { Snd.sfx('chime'); }, 2.35)
          .set(scan, { opacity: 1, yPercent: -50, top: 0 }, 2.35)
          .to(on, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power2.inOut' }, 2.35)
          .fromTo(scan, { top: '0%' }, { top: '100%', duration: 0.6, ease: 'power2.inOut' }, 2.35)
          .to(scan, { opacity: 0, duration: 0.15 }, 2.95)
          .to(tvTitle, { clipPath: 'inset(0 0% 0 0%)', duration: 0.8, ease: 'steps(18)' }, 3.0)
          .to(cam, api.to('clock', 0.7), 3.6)
          .add(function () { setClock(0, 0.8); Snd.sfx('tick'); }, 4.15)
          .to(cam, api.to('room', 0.8), 5.0).to(tch, { opacity: 1, x: 0, duration: 0.5, ease: 'sine.inOut' }, 5.2);
        return play(tl).then(function () { setClock(0); gsap.set(cam, view('room')); gsap.set(tch, { opacity: 1, x: 0 }); api.hold('room'); });
      },
      /* challenge 1: the jugs fill to 1.82 and 1.28 Liters with a slosh that settles; the labels count up */
      bottles: function () {
        var liq = tv.querySelectorAll('.liq'), waves = tv.querySelectorAll('.wave'), labs = tv.querySelectorAll('.bt'), vals = [1.82, 1.28];
        var tl = gsap.timeline();
        [0, 1].forEach(function (i) {
          var top = JUG.empty - JUG.per * vals[i], o = { v: 0 };
          tl.fromTo(liq[i], { y: lvl(0) }, { y: lvl(vals[i]), duration: 1.5, ease: 'power2.out' }, 0.15 + i * 0.3)
            .fromTo(liq[i], { rotation: 0 }, { keyframes: [{ rotation: 7, duration: 0.25 }, { rotation: -5, duration: 0.3 }, { rotation: 3, duration: 0.3 }, { rotation: -1.4, duration: 0.3 }, { rotation: 0, duration: 0.3 }], ease: 'sine.inOut', svgOrigin: JUG.x[i] + ' ' + top }, 0.55 + i * 0.3)
            .to(o, { v: vals[i], duration: 1.5, ease: 'power2.out', onUpdate: function () { labs[i].textContent = litres(o.v); } }, 0.15 + i * 0.3);
          if (!RM()) gsap.to(waves[i], { x: -40, duration: 1.2 + i * 0.3, ease: 'none', repeat: -1 });
        });
        tl.add(function () { Snd.sfx('cup'); }, 0.15).add(function () { Snd.sfx('cup'); }, 0.45);
        return play(tl).then(function () { labs[0].textContent = litres(1.82); labs[1].textContent = litres(1.28); });
      },
      /* Alef's Market Day video on the smart screen, Present Mode: the room dims around it, the camera breathes in.
         The first viewing plays through; once seen (on this phone) a tap skips it. Resolves false if it cannot play
         (no file, blocked, stalled), so the drawn jugs stand in. */
      video: function (onTime) {
        if (!vid) return Promise.resolve(false);
        return new Promise(function (ok) {
          var done = false, t0 = MEDIA.start || 0, last = -1, still = 0, seen = !!SAVE.vid, dog = null;
          var fin = function (played) {
            if (done) return; done = true; if (dog) dog.kill(); vid.removeEventListener('timeupdate', tick);
            if (played) { SAVE.vid = 1; save(); }
            gsap.to(dark, { opacity: 0, duration: 0.6, ease: 'sine.inOut' });
            gsap.to(vid, { opacity: 0, duration: 0.5, ease: 'sine.inOut', onComplete: function () { try { vid.pause(); } catch (e) { } } });
            ok(played);
          };
          /* the picture shows only past the recording's player bar (if a seek is refused, the screen stays dark until then) */
          var shown = false, tick = function () {
            var c = vid.currentTime, d = vid.duration || 38.5;
            if (!shown && c >= t0 - 0.05) { shown = true; gsap.to(vid, { opacity: 1, duration: 0.6, ease: 'sine.inOut' }); }
            if (onTime) onTime(Math.max(0, Math.min(1, (c - t0) / (d - t0))));
          };
          vid.addEventListener('timeupdate', tick); vid.addEventListener('seeked', tick); vid.onended = function () { fin(true); }; vid.onerror = function () { fin(false); };
          /* a watchdog: no progress for 6 s (blocked or stalled) and the drawn moment takes over */
          dog = gsap.to({}, { duration: 1, repeat: -1, onRepeat: function () { var c = vid.currentTime; if (c === last && !vid.paused) still++; else if (vid.paused && !vid.ended) still++; else still = 0; last = c; if (still >= 6) fin(false); } });
          try { if (vid.readyState >= 1) vid.currentTime = t0; } catch (e) { }
          gsap.to(dark, { opacity: 1, duration: 0.8, ease: 'sine.inOut' });
          var pr = vid.play(); if (pr && pr.catch) pr.catch(function () { fin(false); });
          if (seen) tapped(0.6).then(function () { fin(true); });
        });
      },
      /* the teacher writes the question on the wall board */
      writeQ: function () {
        var tl = gsap.timeline(); [].forEach.call(wq, function (b, j) { tl.to(b, { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'power1.inOut' }, 0.15 + j * 0.55).add(function () { Snd.sfx('marker'); }, 0.15 + j * 0.55); });
        return play(tl);
      },
      laps: laps, sunEl: sun,
      leave: function () { gsap.killTweensOf(s.querySelectorAll('*')); gsap.killTweensOf(cam); s.remove(); }
    };
    return api;
  }

  /* ---- the band: the words and the controls below the room ---- */
  function band() {
    var b = $('dband'); if (!b) { b = el('div', '', ''); b.id = 'dband'; app.insertBefore(b, $('tap').parentNode); }
    b.style.top = (room ? room.PH - 36 : app.clientHeight * 0.5) + 'px'; b.dir = ar() ? 'rtl' : 'ltr';
    return b;
  }
  function clearBand() { var b = band(); gsap.killTweensOf(b.querySelectorAll('*')); b.innerHTML = ''; return b; }
  function kicker(i) {
    var k = $('kicker'); k.innerHTML = '<small>' + esc(L(UI.chOf).replace('{i}', i + 1).replace('{n}', 4)) + '</small><b>' + esc(L(D.chTitles[i])) + '</b>';
    gsap.killTweensOf(k);
    gsap.timeline().fromTo(k, { opacity: 0, x: RM() ? 0 : -16 * sg() }, { opacity: 1, x: 0, duration: 0.45, ease: 'expo.out', delay: 0.1 }).to(k, { opacity: 0, duration: 0.5, ease: 'sine.in' }, '+=1.8');
  }
  function hideKicker() { gsap.to('#kicker', { opacity: 0, duration: 0.2 }); }
  function hud(show) { $('hud').hidden = !show; }
  function pips() { $('pips').innerHTML = [0, 1, 2, 3].map(function (i) { return '<i class="' + (run.done[i] ? 'done' : (i === run.i ? 'on' : '')) + '"></i>'; }).join(''); }
  function pocketSet(n) { $('pocketN').textContent = n + '/4'; $('pocket').classList.toggle('none', !n); $('pocket').setAttribute('aria-label', L(UI.pocketAria).replace('{n}', n).replace('{t}', 4)); }
  function say(text) { $('live').textContent = text; }

  /* feedback: good = a calm teal pulse and a teal line; not yet = the room dims to navy and a gentle hint (no shake, no red) */
  function okPulse() {
    if (RM()) return; var e = el('i', 'okpulse'); app.appendChild(e);
    gsap.timeline({ onComplete: function () { e.remove(); } }).to(e, { opacity: 1, duration: 0.35, ease: 'sine.out' }).to(e, { opacity: 0, duration: 0.7, ease: 'sine.in' });
  }
  function dim(on) { gsap.to('#ddim', { opacity: on ? 0.42 : 0, duration: RM() ? 0.15 : 0.6, ease: 'sine.inOut' }); }
  function feedback(ok, text, host) {
    var f = el('div', 'dfb ' + (ok ? 'ok' : 'no'), '<i aria-hidden="true">' + (ok ? '✓' : '·') + '</i><p>' + esc(text) + '</p>'); (host || band()).appendChild(f);
    say(text); Snd.sfx(ok ? 'points' : 'hush'); if (ok) okPulse();
    gsap.fromTo(f, { opacity: 0, y: RM() ? 0 : 12, scale: RM() ? 1 : 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'back.out(1.6)' });
    return f;
  }
  /* the notebook and the plan sit just below the success line, however many lines it takes */
  function under(b, e) { var f = b.querySelector('.dfb.ok'); if (f) e.style.top = (f.offsetTop + f.offsetHeight + 12) + 'px'; }
  function settle(box) {
    return new Promise(function (ok) { gsap.to(box, { opacity: 0, y: RM() ? 0 : -12, duration: RM() ? 0.15 : 0.32, ease: 'power2.in', onComplete: function () { box.style.display = 'none'; ok(); } }); });
  }
  /* a checkpoint: the note slaps on, then folds into the counter */
  function checkpoint(i) {
    var n = el('div', 'pkt dck'); n.dir = ar() ? 'rtl' : 'ltr';
    n.innerHTML = '<small>' + esc(L(UI.tomorrow)) + ' ' + (i + 1) + '/4</small><p>' + esc(L(D.end.checks[i])) + '</p>';
    app.appendChild(n); say(L(D.end.checks[i])); Snd.sfx('paper');
    if (RM()) gsap.fromTo(n, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    else gsap.fromTo(n, { y: 60, rotation: -14, opacity: 0, scale: 0.9 }, { y: 0, rotation: -3, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.5)' });
    return Promise.race([needTap(), wait(2.6)]).then(function () {
      $('tap').hidden = true; tapWaiters = [];
      run.notes++; var pk = $('pocket'), a = n.getBoundingClientRect(), b = pk.querySelector('svg').getBoundingClientRect();
      pk.classList.remove('none');
      return new Promise(function (ok) {
        var land = function () { n.remove(); pocketSet(run.notes); Snd.sfx('snap'); if (!RM()) gsap.timeline().to(pk, { scale: 1.08, duration: 0.16, ease: 'power2.out' }).to(pk, { scale: 1, duration: 0.3, ease: 'sine.inOut' }); ok(); };
        if (RM()) { gsap.to(n, { opacity: 0, duration: 0.2, onComplete: land }); return; }
        gsap.timeline({ onComplete: land }).to(n, { scaleY: 0.5, duration: 0.14, ease: 'power2.in', transformOrigin: '50% 0%' }).to(n, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), scale: 0.08, rotation: 12, duration: 0.5, ease: 'power2.in' });
      });
    });
  }

  /* ---- speech: a bubble whose tail grows from the speaker's mouth; the words type in ---- */
  function bubble(r, text, opt) {
    opt = opt || {};
    var m = opt.mouth, h = m ? { x: m.x, y: m.y, r: 0 } : opt.at ? { x: opt.at.x, y: opt.at.y, r: 0 } : room.head(r);
    var b = el('div', 'dbub' + (opt.think ? ' think' : '') + (m ? ' up' : '')), name = L(room.cast.kids[r].name);
    b.dir = ar() ? 'rtl' : 'ltr';
    b.innerHTML = (opt.think ? '' : '<small>' + esc(name) + '</small>') + '<p>' + esc(text) + '</p>' + (opt.think ? '<i class="c1"></i><i class="c2"></i>' : '<i class="tail"></i>');
    app.appendChild(b);
    var vw = app.clientWidth, bw = b.offsetWidth, bh = b.offsetHeight;
    var top = m ? Math.min(Math.max(m.y + 44, room.PH * 0.6), room.PH + 34 - bh) : opt.at ? Math.max(52, h.y - bh) : Math.max(56, h.y - h.r * 1.7 - 16 - bh);
    var x = Math.max(10, Math.min(vw - 10 - bw, h.x - bw / 2 + (opt.dx || 0)));
    b.style.left = x + 'px'; b.style.top = top + 'px';
    var tail = b.querySelector('.tail');
    if (tail && m) { tail.style.height = Math.max(10, top - m.y - 14) + 'px'; tail.style.left = Math.max(16, Math.min(bw - 16, m.x - x)) + 'px'; }
    else if (tail) { var ty = h.y + h.r * 0.35 - (top + bh); tail.style.height = Math.max(10, ty) + 'px'; tail.style.left = Math.max(16, Math.min(bw - 16, h.x - x)) + 'px'; }
    $('live').textContent = name + ': ' + text;
    if (RM()) { gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.15 }); return b; }
    var tl = gsap.timeline();
    if (tail) tl.fromTo(tail, { scaleY: 0 }, { scaleY: 1, duration: 0.16, ease: 'power2.out', transformOrigin: m ? '50% 0%' : '50% 100%' }, 0);
    tl.fromTo(b, { scale: 0.5, opacity: 0, transformOrigin: (h.x - x) + 'px ' + (m ? '0%' : '100%') }, { scale: 1, opacity: 1, duration: 0.38, ease: 'back.out(2)' }, tail ? 0.1 : 0);
    var p = b.querySelector('p'); tl.fromTo(p, { clipPath: ar() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: Math.min(1.1, text.length * 0.028), ease: 'none' }, 0.2);
    Snd.sfx('bpop'); b._tl = tl;
    return b;
  }
  function unbubble(b) { if (!b) return Promise.resolve(); return new Promise(function (ok) { gsap.to(b, { opacity: 0, scale: RM() ? 1 : 0.9, duration: 0.2, onComplete: function () { b.remove(); ok(); } }); }); }
  function speak(r, text, opt) { var b = bubble(r, text, opt); return Promise.race([needTap(), wait(readS(text) + 1.2)]).then(function () { $('tap').hidden = true; tapWaiters = []; return unbubble(b); }); }

  /* ---- close-ups: the student's portrait crossfades over the room with a slow push-in that keeps the mouth still,
     so the bubble's tail can come from it ---- */
  var cuCur = null;
  function cuShow(r) {
    var k = wing(), kid = room.cast.kids[r], m = SC.cu[kid.face], u = found['face' + k + r];
    if (!u || !m || u.indexOf(PATHS.dec) !== 0) return Promise.resolve(null); /* no portrait: the room speaks */
    var W = app.clientWidth, PH = room.PH, z = Math.max(W / 896, PH / 1200) * 1.04;
    var left = Math.min(0, Math.max(W - 896 * z, W / 2 - m.f[0] * z)), top = Math.min(0, Math.max(PH - 1200 * z, PH * 0.36 - m.f[1] * z));
    var d = el('div', 'dcu'), im = el('img'); im.alt = ''; im.src = u; im.draggable = false; d.style.height = PH + 'px';
    im.style.cssText = 'left:' + left + 'px;top:' + top + 'px;width:' + 896 * z + 'px;height:' + 1200 * z + 'px;transform-origin:' + m.m[0] * z + 'px ' + m.m[1] * z + 'px';
    d.appendChild(im); room.el.appendChild(d);
    var prev = cuCur, sq = room.kids[r].seat;
    cuCur = { el: d, im: im, mouth: { x: left + m.m[0] * z, y: top + m.m[1] * z }, face: { x: left + m.f[0] * z, y: top + m.f[1] * z, r: m.f[2] * z } };
    if (!prev) room.look([sq[0], sq[1], 2.4], 0.7); /* the room pushes towards the student under the dissolve */
    var c = cuCur; Snd.sfx('cut');
    if (RM()) { gsap.set(d, { opacity: 1 }); if (prev) prev.el.remove(); return Promise.resolve(c); }
    gsap.fromTo(im, { scale: 1 }, { scale: 1.08, duration: 7, ease: 'sine.out' });
    return new Promise(function (ok) {
      gsap.fromTo(d, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: 'sine.inOut', delay: prev ? 0 : 0.2, onComplete: function () { if (prev) { gsap.killTweensOf(prev.im); prev.el.remove(); } ok(c); } });
    });
  }
  function cuHide(v) {
    var c = cuCur; cuCur = null; if (!c) return Promise.resolve();
    room.look(v || 'kids');
    return new Promise(function (ok) { gsap.to(c.el, { opacity: 0, duration: RM() ? 0.15 : 0.5, ease: 'sine.inOut', onComplete: function () { gsap.killTweensOf(c.im); c.el.remove(); ok(); } }); });
  }

  /* ---- raised hands (drawn in code, behind the student; they rise with a little overshoot) ---- */
  function hand(r) {
    var o = room.kids[r], sq = o.seat, sc = room.sc, k = wing(), skin = SC.skin[k][room.cast.kids[r].seat];
    var e = el('div', 'dhand', '<svg viewBox="0 0 40 100" aria-hidden="true"><path d="M13 44h16v60H13z" fill="#F4F1EA" stroke="#D9D2C2" stroke-width="1.4"/>' +
      '<path d="M11 46q0-14 4-30q1-4 3 0l1 10l1-16q1-4 3 0l1 16l1-14q1-4 3 0l1 15l1-10q1-3 3 0q1 10-2 28z" fill="' + skin + '"/><path d="M11 40q-6-8-3-10q3-1 6 6" fill="' + skin + '"/></svg>');
    var hw = sq[2] * 1.5 * sc; e.style.cssText = 'left:' + (sq[0] + sq[2] * 0.9) * sc + 'px;top:' + (sq[1] - sq[2] * 1.2) * sc + 'px;width:' + hw + 'px;height:' + hw * 2.5 + 'px';
    o.el.parentNode.insertBefore(e, o.el); return e;
  }

  /* ---- the run ---- */
  function newRun() { run = { i: 0, done: [], notes: 0 }; pocketSet(0); VO.done = {}; VO.q = []; }
  function chapter(i, build) {
    var s = D.slots[i], prev = D.slots[i - 1], title = L(D.chTitles[i]), mins = L(UI.minutes).replace('{a}', s[0]).replace('{b}', s[1]);
    Snd.sfx('flick'); hideKicker();
    return Pact.leaf({ rtl: ar(), rm: RM(), from: prev[0] * 36, to: s[0] * 36, marks: [0, 2, 5, 7], label: '<small>' + esc(mins) + '</small><b>' + esc(title) + '</b>', aria: mins + ' · ' + title, hold: 1.3,
      mid: function () { clearBand(); room.clock(s[0]); Pact.sun(i); return build && build(); } });
  }

  /* scene 1: through the door into the room; the caption asks the question of the morning */
  function scene1(fromCorridor) {
    newRun(); hud(false);
    return prepArt().then(function () {
      if (room) room.leave(); room = buildRoom(); $('ddim').style.height = room.PH + 'px';
      return fromCorridor ? Pact.through(room.el) : new Promise(function (ok) { gsap.to('#overlay > *', { opacity: 0, duration: RM() ? 0.2 : 0.45, onComplete: function () { $('overlay').innerHTML = ''; ok(); } }); });
    }).then(function () {
      room.wake(); hud(true); pips(); bed('quiet', 0.16); Snd.sfx('chatter');
      return room.intro();
    }).then(function () {
      var b = clearBand(), c = el('div', 'dcap', '<small>' + esc(L(D.grade)) + '</small><p>' + esc(L(D.ready)) + '</p>'); b.appendChild(c); say(L(D.ready)); vo(1);
      gsap.fromTo(c.children, { opacity: 0, y: RM() ? 0 : 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', stagger: 0.08 });
      return needTap();
    }).then(function () { clearBand(); return c1(); });
  }

  /* options in the band, dealt in; resolves the chosen id when the player confirms */
  function choose(prompt, options, tried) {
    var b = clearBand(), box = el('div', 'dmc');
    box.innerHTML = '<h2>' + esc(prompt) + '</h2><div class="dopts" role="radiogroup" aria-label="' + esc(prompt) + '">' + options.map(function (o, j) {
      return '<button type="button" class="dopt' + (tried[o.id] ? ' tried' : '') + '" role="radio" aria-checked="false" data-id="' + o.id + '"' + (tried[o.id] ? ' disabled' : '') + '><i>' + (ar() ? 'أبجد' : 'ABCD')[j] + '</i><span>' + esc(L(o.text)) + '</span></button>';
    }).join('') + '</div><div class="dcta"><button type="button" class="dbtn" disabled>' + esc(L(UI.tryIt)) + '</button></div>';
    b.appendChild(box); say(prompt);
    var opts = box.querySelectorAll('.dopt'), go = box.querySelector('.dbtn'), pick = null;
    gsap.fromTo(box.querySelector('h2'), { opacity: 0, y: RM() ? 0 : 10 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' });
    gsap.fromTo(opts, { opacity: 0, y: RM() ? 0 : 22, rotation: RM() ? 0 : -2 * sg() }, { opacity: function (j, e) { return e.disabled ? 0.45 : 1; }, y: 0, rotation: 0, duration: 0.45, ease: 'back.out(1.4)', stagger: 0.07, delay: 0.12 });
    return new Promise(function (ok) {
      [].forEach.call(opts, function (o) {
        o.onclick = function () {
          if (o.disabled) return; Snd.sfx('pick'); pick = o.dataset.id;
          [].forEach.call(opts, function (x) { var on = x === o; x.classList.toggle('sel', on); x.setAttribute('aria-checked', on); if (!RM()) gsap.to(x, { scale: on ? 1.02 : 1, x: on ? 4 * sg() : 0, duration: 0.25, ease: 'back.out(2)' }); });
          if (go.disabled) { go.disabled = false; if (!RM()) gsap.fromTo(go, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'back.out(1.8)' }); }
        };
      });
      go.onclick = function () {
        if (!pick) return; Snd.sfx('snap'); go.disabled = true;
        var chosen = box.querySelector('.dopt.sel');
        var tl = gsap.timeline({ onComplete: function () { ok(pick); } });
        tl.to([].filter.call(opts, function (x) { return x !== chosen; }).concat([go]), { opacity: 0, y: 10, duration: 0.25, stagger: 0.03 }, 0)
          .to(chosen, { scale: 1.05, duration: 0.2, ease: 'power2.out' }, 0).to(chosen, { opacity: 0, y: -14, duration: 0.3, ease: 'power2.in' }, 0.35);
        if (RM()) tl.progress(1);
      };
    });
  }

  /* ---- challenge 1: spark student thinking ---- */
  function c1() {
    run.i = 0; pips(); kicker(0);
    var tried = {};
    room.runClock(0, 2);
    return room.look('tv', 0.9).then(function () {
      if (RM()) { room.full(); return; } /* reduced motion: the drawn jugs, still */
      /* the band during the video: what is playing, a thin progress line, and (once seen) how to skip */
      var b = clearBand(), info = el('div', 'dvid', '<small>' + esc(L(D.market)) + ' · ' + esc(L(D.video)) + '</small><i><b></b></i>' + (SAVE.vid ? '<p>' + esc(L(D.skip)) + '</p>' : ''));
      b.appendChild(info); gsap.fromTo(info, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', delay: 0.4 });
      var bar = info.querySelector('b'); gsap.set(bar, { scaleX: 0, transformOrigin: ar() ? '100% 50%' : '0% 50%' });
      room.hold('tv');
      return room.video(function (f) { gsap.to(bar, { scaleX: f, duration: 0.3, ease: 'none', overwrite: true }); }).then(function () {
        gsap.to(info, { opacity: 0, duration: 0.3 }); room.look('tv', 0.6);
        return room.bottles(); /* the beat after the video: our jugs fill, 1.82 and 1.28 Liters */
      });
    }).then(function () { return wait(0.3); }).then(function loop() {
      gsap.delayedCall(0.35, function () { vo(2); });
      return choose(L(D.c1.prompt), D.c1.options, tried).then(function (id) {
        if (id === D.c1.correct) return c1Good();
        tried[id] = 1; return c1Bad(id).then(loop);
      });
    });
  }
  function c1Good() {
    hideKicker(); clearBand(); Snd.sfx('whisper');
    var k = room.kids, extra = [];
    /* the teacher puts the question on the board; the class turns to it */
    return room.look('wb', 0.9).then(function () { return room.writeQ(); }).then(function () { return room.look('kids', 0.9); }).then(function () {
      var tl = gsap.timeline(); /* they turn to each other: front and back lean in, the middle one looks between */
      tl.to(k.acc.el, { rotation: -3.2, duration: 0.45, ease: 'sine.inOut' }, 0)
        .to(k.ph.el, { rotation: 3.2, duration: 0.45, ease: 'sine.inOut' }, 0.1)
        .to(k.eq.el, { keyframes: [{ rotation: -2.4, duration: 0.4 }, { rotation: 2.4, duration: 0.5 }], ease: 'sine.inOut' }, 0.15);
      return play(tl);
    }).then(function () { return cuShow('ph'); }).then(function (cu) {
      /* the one who thinks: two thoughts float up beside her (or his) head */
      var f = cu && cu.face;
      var think = function (j) { /* the bubble pops in by itself; then it floats */
        var t = cu ? bubble('ph', D.c1.think[j], { think: true, at: { x: f.x + (j ? 1 : -1) * f.r * 1.9 * sg(), y: f.y - f.r * (j ? 0.9 : 0.5) } }) : bubble(j ? 'ph' : 'acc', D.c1.think[j], { think: true });
        extra.push(t); if (!RM()) gsap.to(t, { y: -4, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.4 });
      };
      think(0); gsap.delayedCall(RM() ? 0 : 0.5, function () { think(1); });
      return Promise.race([needTap(), wait(2.8)]);
    }).then(function () {
      $('tap').hidden = true; tapWaiters = [];
      extra.forEach(function (x) { gsap.to(x, { opacity: 0, duration: 0.2, onComplete: function () { x.remove(); } }); });
      return cuShow('eq');
    }).then(function (cu) { return speak('eq', L(D.c1.spark), cu ? { mouth: cu.mouth } : null); }).then(function () {
      return cuHide('kids');
    }).then(function () {
      /* hands go up, one after another, with a little overshoot */
      var roles = ['acc', 'eq', 'ph'], hs = roles.map(hand); Snd.sfx('answer');
      var tl = gsap.timeline();
      hs.forEach(function (h, j) { tl.fromTo(h, { yPercent: 60, rotation: 8 * (j % 2 ? -1 : 1) }, { yPercent: 0, rotation: 0, duration: 0.5, ease: 'back.out(2.2)' }, j * 0.18); });
      roles.forEach(function (r) { tl.to(k[r].el, { rotation: 0, duration: 0.4, ease: 'sine.out' }, 0); });
      if (!RM()) hs.forEach(function (h, j) { gsap.to(h, { rotation: 4, duration: 0.5 + j * 0.1, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.7, transformOrigin: '50% 100%' }); });
      room._hands = hs;
      return play(tl);
    }).then(function () {
      feedback(true, L(D.c1.ok)); return wait(1.1);
    }).then(function () { run.done[0] = 1; pips(); return checkpoint(0); }).then(function () {
      (room._hands || []).forEach(function (h) { gsap.to(h, { yPercent: 70, opacity: 0, duration: 0.4, ease: 'power2.in', onComplete: function () { h.remove(); } }); });
      return c2();
    });
  }
  function c1Bad(id) {
    var re = D.c1.react[id], r = re.who, o = room.kids[r];
    hideKicker(); clearBand(); dim(true); bed('quiet', 0.1);
    return room.look('kids', 0.8).then(function () { return speak(r, L(re.line)); }).then(function () {
      var tl = gsap.timeline();
      /* the class goes flat: everyone slumps a little; a yawn */
      Object.keys(room.kids).forEach(function (k, j) { tl.to(room.kids[k].el, { y: 3, rotation: (j - 1) * 1.6, scaleY: 0.985, duration: 0.6, ease: 'sine.inOut' }, j * 0.12); });
      {
        var h = room.head(r), z = el('div', 'dzz', '<i>z</i><i>z</i><i>z</i>'); z.style.left = (h.x + h.r * 0.6) + 'px'; z.style.top = (h.y - h.r * 2.2) + 'px'; app.appendChild(z);
        tl.fromTo(z.children, { opacity: 0, y: 6, x: 0 }, { opacity: 1, y: -14, x: 8 * sg(), duration: 0.7, ease: 'sine.out', stagger: 0.22 }, 0.3)
          .to(z, { opacity: 0, duration: 0.3, onComplete: function () { z.remove(); } }, 1.6)
          .to(o.el, { scaleY: 1.03, scaleX: 0.98, rotation: -4, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.2);
      }
      return play(tl);
    }).then(function () {
      feedback(false, L(D.c1.no)); return Promise.race([needTap(), wait(3)]);
    }).then(function () {
      $('tap').hidden = true; tapWaiters = []; dim(false);
      Object.keys(room.kids).forEach(function (k) { gsap.to(room.kids[k].el, { y: 0, rotation: 0, scaleY: 1, scaleX: 1, duration: 0.5, ease: 'sine.out' }); });
      kicker(0); return room.look('tv', 0.7);
    });
  }

  /* ---- challenge 2: read the classroom (drag each answer to its box) ---- */
  function avatar(r) {
    var k = wing(), u = found['face' + k + r], m = SC.cu[room.cast.kids[r].face], f = (m && u && u.indexOf(PATHS.dec) === 0) ? m.f : SC.face, sz = 44;
    var s = sz / (2.3 * f[2]); /* the face fills the chip */
    return '<i class="dav" style="background-image:url(&quot;' + u + '&quot;);background-size:' + (896 * s) + 'px ' + (1200 * s) + 'px;background-position:' + (sz / 2 - f[0] * s) + 'px ' + (sz / 2 - f[1] * s) + 'px"></i>';
  }
  function c2() {
    run.i = 1; pips();
    var order = Object.keys(room.cast.kids), cards = {}, b;
    return chapter(1, function () { room.look('kids'); room.hold('kids'); room.runClock(2, 5); }).then(function () {
      kicker(1); b = clearBand();
      var box = el('div', 'dsort');
      box.innerHTML = '<h2>' + esc(L(D.c2.prompt)) + '</h2><div class="dcards">' + order.map(function (r) {
        return '<div class="dslot"><div class="dcard" role="button" tabindex="0" data-r="' + r + '">' + avatar(r) + '<div><small>' + esc(L(room.cast.kids[r].name)) + '</small><p>' + esc(L(D.lines[r])) + '</p></div></div></div>';
      }).join('') + '</div><div class="dbins">' + D.c2.cats.map(function (c) { return '<div class="dbin" role="button" tabindex="0" data-c="' + c.id + '"><span>' + esc(L(c.t)) + '</span><div class="dheld"></div></div>'; }).join('') + '</div>';
      b.appendChild(box);
      [].forEach.call(box.querySelectorAll('.dcard'), function (c) { cards[c.dataset.r] = c; gsap.set(c, { opacity: 0 }); });
      gsap.set([box.querySelector('h2'), box.querySelector('.dbins')], { opacity: 0 });
      /* each student says the answer in close-up; the bubble then drops into the band as a card */
      return order.reduce(function (p, r) {
        return p.then(function () { return cuShow(r); }).then(function (cu) {
          var bb = bubble(r, L(D.lines[r]), cu ? { mouth: cu.mouth } : null); Snd.sfx('tick');
          return Promise.race([needTap(), wait(readS(L(D.lines[r])) + 0.6)]).then(function () {
            $('tap').hidden = true; tapWaiters = [];
            var c = cards[r], a = bb.getBoundingClientRect(), z = c.getBoundingClientRect();
            gsap.set(c, { opacity: 1 });
            if (RM()) { bb.remove(); return; }
            var tl = gsap.timeline();
            tl.fromTo(c, { x: a.left - z.left + (a.width - z.width) / 2, y: a.top - z.top, scale: Math.min(1.05, a.width / z.width), rotation: -3 * sg() }, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.55, ease: 'power3.inOut' }, 0)
              .to(bb, { opacity: 0, duration: 0.15 }, 0).add(function () { bb.remove(); Snd.sfx('flip'); }, 0.15);
            return play(tl);
          });
        });
      }, Promise.resolve()).then(function () { return cuHide('kids'); }).then(function () {
        room.hold('kids');
        gsap.to(box.querySelector('h2'), { opacity: 1, duration: 0.35 });
        gsap.fromTo(box.querySelectorAll('.dbin'), { opacity: 0, y: RM() ? 0 : 24, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'back.out(1.6)', stagger: 0.08 });
        gsap.set(box.querySelector('.dbins'), { opacity: 1 });
        return sortLoop(box, cards);
      });
    }).then(function () { return wait(0.6); }).then(function () { return settle(b.querySelector('.dsort')); }).then(function () {
      feedback(true, L(D.c2.ok)); return wait(0.9);
    }).then(function () { return notebook(order); })
      .then(function () { run.done[1] = 1; pips(); return checkpoint(1); }).then(c3);
  }
  /* drag (or tap a card, then a box); a card lifts, the box under it glows teal, and it snaps in near the box */
  function sortLoop(box, cards) {
    var bins = [].slice.call(box.querySelectorAll('.dbin')), placed = {}, sel = null, locked = {};
    return new Promise(function (resolve) {
      var binAt = function (x, y) { for (var i = 0; i < bins.length; i++) { var r = bins[i].getBoundingClientRect(); if (x > r.left - 10 && x < r.right + 10 && y > r.top - 14 && y < r.bottom + 10) return bins[i]; } return null; };
      var hot = function (bn) { bins.forEach(function (x) { x.classList.toggle('hot', x === bn); }); };
      function chip(r) { return '<div class="dchip" data-r="' + r + '">' + avatar(r) + '<b>' + esc(L(room.cast.kids[r].name)) + '</b></div>'; }
      function place(r, bn) {
        var c = cards[r], held = bn.querySelector('.dheld'), prev = held.querySelector('.dchip');
        if (prev && prev.dataset.r !== r) unplace(prev.dataset.r);
        var a = c.getBoundingClientRect(); held.innerHTML = chip(r); placed[r] = bn.dataset.c;
        var ch = held.firstChild, z = ch.getBoundingClientRect(); c.classList.add('gone'); c.setAttribute('aria-hidden', 'true');
        Snd.sfx('snap'); hot(null);
        if (!RM()) gsap.fromTo(ch, { x: a.left - z.left, y: a.top - z.top, scale: 1.1 }, { x: 0, y: 0, scale: 1, duration: 0.42, ease: 'power3.out' });
        gsap.to(c, { opacity: 0, x: 0, y: 0, scale: 1, duration: 0.2 });
        if (Object.keys(placed).length === 3) gsap.delayedCall(0.45, judge);
      }
      function unplace(r) {
        var bn = bins.filter(function (x) { return x.dataset.c === placed[r]; })[0]; delete placed[r];
        var c = cards[r]; c.classList.remove('gone'); c.removeAttribute('aria-hidden');
        if (bn) { var ch = bn.querySelector('.dchip'), a = ch && ch.getBoundingClientRect(); bn.querySelector('.dheld').innerHTML = ''; var z = c.getBoundingClientRect(); if (a && !RM()) gsap.fromTo(c, { x: a.left - z.left, y: a.top - z.top, scale: 0.6, opacity: 0.6 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out' }); else gsap.set(c, { opacity: 1 }); }
      }
      function judge() {
        var wrong = Object.keys(placed).filter(function (r) { return D.c2.key[r] !== placed[r]; });
        if (!wrong.length) { bins.forEach(function (x) { x.classList.add('ok'); }); resolve(); return; }
        Object.keys(placed).forEach(function (r) { if (wrong.indexOf(r) < 0) { locked[r] = 1; bins.filter(function (x) { return x.dataset.c === placed[r]; })[0].classList.add('ok'); } });
        dim(true); var f = feedback(false, L(D.c2.no), box);
        gsap.delayedCall(1.1, function () { wrong.forEach(unplace); });
        gsap.delayedCall(2.6, function () { dim(false); gsap.to(f, { opacity: 0, duration: 0.3, onComplete: function () { f.remove(); } }); });
      }
      Object.keys(cards).forEach(function (r) {
        var c = cards[r], sx = 0, sy = 0, moved = false, down = false, pid = null;
        c.addEventListener('pointerdown', function (e) {
          if (placed[r]) return; down = true; moved = false; sx = e.clientX; sy = e.clientY; pid = e.pointerId; try { c.setPointerCapture(pid); } catch (x) { }
          c.classList.add('lift'); if (!RM()) gsap.to(c, { scale: 1.04, duration: 0.18, ease: 'power2.out' }); Snd.sfx('pick');
        });
        c.addEventListener('pointermove', function (e) {
          if (!down) return; var dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true;
          var bn = binAt(e.clientX, e.clientY); hot(bn);
          if (bn) { /* the box pulls the card in */ var br = bn.getBoundingClientRect(), cr = c.getBoundingClientRect(), cx = cr.left + cr.width / 2 - gsap.getProperty(c, 'x'), cy = cr.top + cr.height / 2 - gsap.getProperty(c, 'y'); dx += (br.left + br.width / 2 - cx - dx) * 0.35; dy += (br.top + br.height / 2 - cy - dy) * 0.35; }
          gsap.set(c, { x: dx, y: dy });
        });
        var up = function (e) {
          if (!down) return; down = false; c.classList.remove('lift');
          if (!moved) { gsap.to(c, { scale: 1, duration: 0.2 }); sel = sel === r ? null : r; Object.keys(cards).forEach(function (k) { cards[k].classList.toggle('sel', k === sel); }); return; }
          var bn = binAt(e.clientX, e.clientY);
          if (bn) place(r, bn); else { hot(null); gsap.to(c, { x: 0, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }); }
        };
        c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = r; Object.keys(cards).forEach(function (k) { cards[k].classList.toggle('sel', k === sel); }); } });
      });
      bins.forEach(function (bn) {
        var go = function () { if (!sel || placed[sel]) return; var r = sel; sel = null; cards[r].classList.remove('sel'); place(r, bn); };
        bn.addEventListener('click', go); bn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
    });
  }
  /* the teacher's digital notebook: it rises, the page turns, the three notes write themselves in */
  function notebook(order) {
    var b = band();
    var nb = el('div', 'dnb'); nb.dir = ar() ? 'rtl' : 'ltr';
    var dd = new Date(), date = dd.getDate() + '/' + (dd.getMonth() + 1);
    nb.innerHTML = '<div class="nbh"><b>' + esc(L(D.c2.notebook)) + '</b><span dir="ltr">' + date + '</span></div><div class="nbp">' + order.map(function (r) {
      var cat = D.c2.cats.filter(function (c) { return c.id === D.c2.key[r]; })[0];
      return '<p class="nbl ' + D.c2.key[r] + '"><b>' + esc(L(room.cast.kids[r].name)) + '</b> · ' + esc(L(cat.t)) + '</p>';
    }).join('') + '</div><i class="nbturn"></i>';
    b.appendChild(nb); under(b, nb);
    var lines = nb.querySelectorAll('.nbl'), turn = nb.querySelector('.nbturn');
    var tl = gsap.timeline();
    tl.fromTo(nb, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, 0.15)
      .fromTo(turn, { rotationY: 0, opacity: 1 }, { rotationY: -178 * sg(), duration: 0.6, ease: 'power2.inOut', transformOrigin: ar() ? '100% 50%' : '0% 50%' }, 0.65)
      .to(turn, { opacity: 0, duration: 0.1 }, 1.2)
      .add(function () { Snd.sfx('flip'); }, 0.7);
    [].forEach.call(lines, function (ln, j) {
      tl.fromTo(ln, { clipPath: ar() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 0.85, ease: 'power1.inOut' }, 1.25 + j * 0.75)
        .add(function () { Snd.sfx('pencil'); }, 1.25 + j * 0.75);
    });
    return play(tl).then(function () { return Promise.race([needTap(), wait(2.2)]); }).then(function () { $('tap').hidden = true; tapWaiters = []; });
  }

  /* ---- challenge 3: plan the next move, on the teacher's laptop (laptop.jpg: the desk, the karak, the clipboard) ---- */
  var lap = null;
  function ncScreen() {
    var nl = '<svg viewBox="0 0 120 50" aria-hidden="true"><rect width="120" height="50" rx="6" fill="#2BB5A6"/><path d="M12 30h96" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>' +
      [12, 31.2, 50.4, 69.6, 88.8, 108].map(function (x, j) { return '<path d="M' + x + ' ' + (j % 5 ? 26 : 23) + 'v8" stroke="#fff" stroke-width="2"/>'; }).join('') +
      '<circle cx="47" cy="30" r="4.6" fill="#F7C55A" stroke="#fff" stroke-width="1.6"/><text x="12" y="45" class="nlt">0</text><text x="108" y="45" class="nlt" text-anchor="end">1</text><text x="47" y="18" class="nlt" text-anchor="middle">?</text></svg>';
    var vd = '<svg viewBox="0 0 120 50" aria-hidden="true"><rect width="120" height="50" rx="6" fill="#2F6FB5"/><text x="20" y="31" class="nlt big">0.5</text><text x="100" y="31" class="nlt big" text-anchor="end">0.05</text><circle cx="60" cy="25" r="11" fill="rgba(255,255,255,.92)"/><path d="M56 19v12l10-6z" fill="#2F6FB5"/></svg>';
    return '<div class="nc" dir="' + (ar() ? 'rtl' : 'ltr') + '"><div class="nch"><i></i><b>' + esc(L(D.c3.header)) + '</b></div><div class="ncr">' +
      '<div class="nct v"><div class="ncth">' + vd + '</div><small>' + esc(L(D.c3.resources[0])) + '</small><span>' + esc(L(D.c3.video)) + '</span><em class="p2" hidden>' + esc(L(D.c3.phase2)) + '</em></div>' +
      '<div class="nct qz"><div class="ncth">' + nl + '</div><small>' + esc(L(D.c3.resources[1])) + '</small><span>' + esc(L(D.c3.quiz)) + '</span><u>' + esc(L(D.c3.quizSub)) + '</u><em class="qk" hidden>✓</em></div>' +
      '</div></div><i class="ncoff"></i><i class="ncglow"></i>';
  }
  function buildLaptop() {
    var PH = room.PH, W = app.clientWidth, s = el('div', 'dlapv'); s.style.height = PH + 'px';
    var u = found.laptop, cam = el('div', 'dlcam'); s.appendChild(cam);
    var scr, clip = null, steam = null, views = null, z0 = 1, IW = W, IH = PH;
    if (u) { /* the painting, with a camera of its own; the screen UI, the steam and the plan are laid on it */
      z0 = Math.max(W / SC.lapSize[0], PH / SC.lapSize[1]); IW = SC.lapSize[0] * z0; IH = SC.lapSize[1] * z0;
      cam.style.cssText = 'right:auto;bottom:auto;width:' + IW + 'px;height:' + IH + 'px';
      var im = el('img'); im.src = u; im.alt = ''; im.draggable = false; im.style.cssText = 'left:0;top:0;width:' + IW + 'px;height:' + IH + 'px'; cam.appendChild(im);
      var P = function (q) { return q.map(function (c) { return [c[0] * z0, c[1] * z0]; }); }, st = SC.steam;
      steam = el('div', 'dsteam', '<i></i><i></i><i></i>'); steam.style.cssText = 'left:' + st[0] * z0 + 'px;top:' + st[1] * z0 + 'px;width:' + st[2] * z0 + 'px;height:' + st[3] * z0 + 'px'; cam.appendChild(steam);
      scr = el('div', 'dlscr onpaint'); scr.style.cssText = 'width:400px;height:259px;transform:' + quad(400, 259, P(SC.lapScr)); cam.appendChild(scr);
      clip = el('div', 'dclip'); clip.dir = ar() ? 'rtl' : 'ltr'; clip.style.cssText = 'width:240px;height:256px;transform:' + quad(240, 256, P(SC.lapClip)); cam.appendChild(clip);
      var q = SC.lapScr, sw = q[1][0] - q[0][0], shh = q[3][1] - q[0][1];
      views = { desk: [448, 700, 1], screen: [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[3][1]) / 2, Math.min(2.3, W * 0.94 / (sw * z0), PH * 0.86 / (shh * z0))], clip: [806, 884, Math.min(3.4, W * 0.62 / (135 * z0))] };
    } else { /* no painting: the room out of focus and a laptop drawn in code */
      cam.innerHTML = '<i class="dlbg" style="background-image:url(&quot;' + found['room' + wing()] + '&quot;)"></i><div class="dlap"><div class="dlscr"></div><i class="dlbase"></i></div>';
      scr = cam.querySelector('.dlscr');
    }
    scr.innerHTML = ncScreen();
    app.insertBefore(s, room.el.nextSibling);
    var camAt = function (v) { var z = v[2], x = W / 2 - z * v[0] * z0, y = PH / 2 - z * v[1] * z0; x = Math.min(0, Math.max(W - z * IW, x)); y = Math.min(0, Math.max(PH - z * IH, y)); return { x: x, y: y, scale: z }; };
    gsap.set(cam, { transformOrigin: '0 0' }); if (views) gsap.set(cam, camAt(views.desk));
    return {
      el: s, cam: cam, scr: scr, clip: clip, views: views,
      at: function (v) { return camAt(typeof v === 'string' ? views[v] : v); },
      to: function (v, dur) { return Object.assign({ duration: dur, ease: 'power3.inOut' }, camAt(typeof v === 'string' ? views[v] : v)); },
      /* the karak's steam: three soft wisps that rise, widen, sway and fade, out of step */
      puff: function () {
        if (!steam || RM()) return; var H = steam.offsetHeight;
        [].forEach.call(steam.children, function (w, j) {
          gsap.timeline({ repeat: -1, delay: j * 1.15 })
            .fromTo(w, { y: 0, scaleX: 0.6, scaleY: 0.8, rotation: 0 }, { y: -H * 0.62, scaleX: 1.7, scaleY: 1.25, rotation: j % 2 ? 9 : -9, duration: 3.4, ease: 'sine.out' }, 0)
            .fromTo(w, { opacity: 0 }, { opacity: 0.7, duration: 1, ease: 'sine.out' }, 0).to(w, { opacity: 0, duration: 1.7, ease: 'sine.in' }, 1.7)
            .fromTo(w, { x: 0 }, { x: j % 2 ? 7 : -7, duration: 1.7, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
        });
      },
      leave: function () { gsap.killTweensOf(s.querySelectorAll('*')); gsap.killTweensOf(cam); s.remove(); }
    };
  }
  function c3() {
    run.i = 2; pips();
    return chapter(2, function () { room.look('teacher'); room.runClock(5, 7); lap = buildLaptop(); gsap.set(lap.el, { opacity: 0 }); gsap.set(lap.scr.querySelector('.ncoff'), { opacity: 1 }); }).then(function () {
      kicker(2); lap.puff();
      var nb = clearBand(), nc = el('div', 'dcap', '<p>' + esc(L(D.c3.say)) + '</p>'); nb.appendChild(nc); say(L(D.c3.say)); vo(3);
      gsap.fromTo(nc, { opacity: 0, y: RM() ? 0 : 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', delay: 0.3 });
      var tl = gsap.timeline(), off = lap.scr.querySelector('.ncoff'), glow = lap.scr.querySelector('.ncglow'), cards = lap.scr.querySelectorAll('.nct');
      if (lap.views) {
        /* from the class, a glide towards the teacher dissolves into her desk; then a push in to the laptop's screen */
        var T = SC.teacher;
        tl.to(room.cam, room.to([T[0] + 60, T[1] - 260, 1.9], 1.1), 0)
          .fromTo(lap.el, { opacity: 0 }, { opacity: 1, duration: 0.75, ease: 'sine.inOut' }, 0.35)
          .fromTo(lap.cam, lap.at([448, 700, 1.14]), lap.to('desk', 1.3), 0.35)
          .add(function () { Snd.sfx('cup'); }, 1.2)
          .to(lap.cam, lap.to('screen', 1.2), 1.9)
          .add(function () { room.el.style.visibility = 'hidden'; }, 1.9);
      } else {
        var r = lap.scr.getBoundingClientRect(), a = lap.el.getBoundingClientRect(), cx = r.left - a.left + r.width / 2, cy = r.top - a.top + r.height / 2;
        var z = Math.min(1.6, a.width * 0.94 / r.width, a.height * 0.9 / r.height);
        gsap.set(lap.el, { opacity: 1 }); room.el.style.visibility = 'hidden';
        tl.fromTo(lap.cam, { scale: 1 }, { scale: z, x: a.width / 2 - cx, y: a.height / 2 - cy, transformOrigin: cx + 'px ' + cy + 'px', duration: 1.0, ease: 'power3.inOut' }, 0.1);
      }
      /* the screen wakes: a soft flash, the page, the two resources */
      var w0 = tl.duration() - 0.15;
      tl.to(off, { opacity: 0, duration: 0.45, ease: 'power2.out' }, w0).add(function () { Snd.sfx('chime'); }, w0)
        .fromTo(glow, { opacity: 0.9 }, { opacity: 0, duration: 0.7, ease: 'sine.out' }, w0)
        .from(cards, { y: 14, opacity: 0, duration: 0.42, ease: 'back.out(1.6)', stagger: 0.12 }, w0 + 0.3);
      return play(tl).then(function () { room.el.style.visibility = 'hidden'; gsap.set(lap.el, { opacity: 1 }); });
    }).then(function () { return planLoop(); }).then(function (rows) { return toPlan(rows); }).then(function () { run.done[2] = 1; pips(); return checkpoint(2); }).then(c4);
  }
  function planLoop() {
    var b = clearBand(), box = el('div', 'dplanq'), chosen = {};
    box.innerHTML = '<p class="dnarr">' + esc(L(D.c3.say)) + '</p><h2>' + esc(L(D.c3.prompt)) + '</h2>' + D.c3.rows.map(function (r) {
      return '<div class="drow" data-row="' + r.id + '"><span>' + esc(L(r.t)) + '</span><button type="button" class="dsel" aria-haspopup="listbox" aria-expanded="false"><em>' + esc(L(D.c3.select)) + '</em><i aria-hidden="true">▾</i></button></div>';
    }).join('') + '<div class="dcta"><button type="button" class="dbtn" disabled>' + esc(L(UI.check)) + '</button></div>';
    b.appendChild(box); say(L(D.c3.prompt));
    var rows = box.querySelectorAll('.drow'), go = box.querySelector('.dbtn'), open = null;
    gsap.fromTo([box.querySelector('h2')].concat([].slice.call(rows)), { opacity: 0, y: RM() ? 0 : 14 }, { opacity: 1, y: 0, duration: 0.42, ease: 'expo.out', stagger: 0.07 });
    var close = function () { if (!open) return; var o = open; open = null; o.btn.setAttribute('aria-expanded', 'false'); gsap.to(o.dd.children, { opacity: 0, rotationX: 60, y: -6, duration: 0.18, stagger: 0.03, onComplete: function () { o.dd.remove(); } }); };
    return new Promise(function (resolve) {
      [].forEach.call(rows, function (row) {
        var btn = row.querySelector('.dsel'), id = row.dataset.row;
        btn.onclick = function (e) {
          e.stopPropagation(); var was = open && open.row === row; close(); if (was) return; Snd.sfx('pick');
          var dd = el('div', 'ddrop'), rd = D.c3.rows.filter(function (x) { return x.id === id; })[0]; dd.setAttribute('role', 'listbox');
          dd.innerHTML = rd.options.map(function (o) { return '<button type="button" class="dopt2" role="option" data-o="' + o.id + '"' + (o.card ? ' data-card="' + o.card + '"' : '') + '>' + esc(L(o.t)) + '</button>'; }).join('');
          box.appendChild(dd);
          var br = btn.getBoundingClientRect(), bx = box.getBoundingClientRect(), below = bx.bottom - br.bottom > dd.offsetHeight + 8;
          dd.style.top = (below ? br.bottom - bx.top + 6 : br.top - bx.top - dd.offsetHeight - 6) + 'px';
          open = { row: row, btn: btn, dd: dd }; btn.setAttribute('aria-expanded', 'true');
          gsap.fromTo(dd.children, { opacity: 0, rotationX: RM() ? 0 : -75, y: RM() ? 0 : (below ? -12 : 12), transformOrigin: below ? '50% 0%' : '50% 100%' }, { opacity: 1, rotationX: 0, y: 0, duration: 0.38, ease: 'back.out(1.5)', stagger: 0.06 });
          [].forEach.call(dd.children, function (opt) {
            opt.onclick = function (ev) {
              ev.stopPropagation(); chosen[id] = opt.dataset.o; Snd.sfx('snap'); row.classList.remove('no');
              var a = opt.getBoundingClientRect(), em = btn.querySelector('em'); em.textContent = opt.textContent; btn.classList.add('set'); var z = em.getBoundingClientRect();
              if (!RM()) gsap.fromTo(em, { x: a.left - z.left, y: a.top - z.top, opacity: 0.4 }, { x: 0, y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
              close();
              /* the laptop previews the resource that move would use */
              var cd = opt.dataset.card && lap && lap.scr.querySelector('.nct.' + opt.dataset.card);
              if (cd) { cd.classList.add('hi'); gsap.delayedCall(1.4, function () { cd.classList.remove('hi'); }); if (!RM()) gsap.fromTo(cd, { scale: 1 }, { scale: 1.05, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 1 }); }
              if (Object.keys(chosen).length === 3 && go.disabled) { go.disabled = false; if (!RM()) gsap.fromTo(go, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'back.out(1.8)' }); }
            };
          });
        };
      });
      box.addEventListener('click', function (e) { if (!e.target.closest('.ddrop,.dsel')) close(); });
      go.onclick = function () {
        close(); var wrong = D.c3.rows.filter(function (r) { return D.c3.key[r.id] !== chosen[r.id]; });
        if (!wrong.length) { go.disabled = true; gsap.to(go, { opacity: 0, duration: 0.2 }); [].forEach.call(rows, function (x) { x.classList.add('ok'); }); resolve(rows); return; }
        dim(true); var f = feedback(false, L(D.c3.no), box);
        wrong.forEach(function (r) { var row = box.querySelector('[data-row="' + r.id + '"]'); row.classList.add('no'); });
        gsap.delayedCall(2.4, function () { dim(false); gsap.to(f, { opacity: 0, duration: 0.3, onComplete: function () { f.remove(); } }); });
      };
    });
  }
  /* the chosen moves fly onto the clipboard's Plan on the desk; the video is tagged for Phase 2; a check stamps it */
  function toPlan(rows) {
    var b = band(), box = b.querySelector('.dplanq'), p2 = lap.scr.querySelector('.p2'), qk = lap.scr.querySelector('.qk');
    var flies = [].map.call(rows, function (row) {
      var em = row.querySelector('em'), a = em.getBoundingClientRect(), g = el('div', 'dfly', esc(em.textContent));
      g.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px'; g.dir = ar() ? 'rtl' : 'ltr'; app.appendChild(g); return g;
    });
    var hide = ar() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    return wait(0.35).then(function () { return settle(box); }).then(function () {
      feedback(true, L(D.c3.ok));
      var host = lap.clip, plan = null;
      if (!host) { plan = el('div', 'dplan', '<b></b><ol></ol><i class="dstamp">✓</i>'); plan.dir = ar() ? 'rtl' : 'ltr'; b.appendChild(plan); under(b, plan); host = plan; }
      host.innerHTML = '<b>' + esc(L(D.c3.plan)) + '</b><ol>' + flies.map(function (g) { return '<li>' + g.innerHTML + '</li>'; }).join('') + '</ol><i class="dstamp">✓</i>';
      var lis = host.querySelectorAll('li'), stamp = host.querySelector('.dstamp'), head = host.querySelector('b');
      gsap.set(lis, { clipPath: hide }); gsap.set(head, { opacity: 0 });
      var tl = gsap.timeline();
      /* on the screen first: the video goes to Phase 2, the questions get their tick */
      tl.add(function () { p2.hidden = false; qk.hidden = false; Snd.sfx('tick'); }, 0)
        .fromTo([p2, qk], { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2.2)', stagger: 0.15 }, 0);
      if (lap.views) tl.to(lap.cam, lap.to('clip', 1.2), 0.7); /* then down to the clipboard */
      else tl.fromTo(plan, { yPercent: 120 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, 0.3);
      tl.to(head, { opacity: 1, duration: 0.3 }, 1.7);
      flies.forEach(function (g, j) {
        tl.add(function () {
          var a = g.getBoundingClientRect(), z = lis[j].getBoundingClientRect(); Snd.sfx('flick');
          var done = function () { g.remove(); Snd.sfx('pencil'); gsap.to(lis[j], { clipPath: 'inset(0 0% 0 0%)', duration: RM() ? 0.01 : 0.5, ease: 'power1.inOut' }); };
          if (RM()) { done(); return; }
          gsap.to(g, { x: z.left + z.width / 2 - (a.left + a.width / 2), y: z.top + z.height / 2 - (a.top + a.height / 2), scale: Math.max(0.3, Math.min(1, z.width / a.width)), rotation: lap.views ? -11 : 0, opacity: 0.25, duration: 0.65, ease: 'power3.inOut', onComplete: done });
        }, 1.8 + j * 0.4);
      });
      tl.fromTo(stamp, { scale: 1.8, opacity: 0, rotation: -18 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.4, ease: 'back.out(2.4)' }, 3.4)
        .add(function () { Snd.sfx('stampHit'); }, 3.55);
      return play(tl).then(function () { flies.forEach(function (g) { if (g.isConnected) g.remove(); }); gsap.set(lis, { clipPath: 'inset(0 0% 0 0%)' }); gsap.set([head, stamp], { opacity: 1 }); return Promise.race([needTap(), wait(1.8)]); }).then(function () { $('tap').hidden = true; tapWaiters = []; });
    });
  }

  /* ---- challenge 4: give learning a direction (draw a line from each action to its purpose) ---- */
  function c4() {
    run.i = 3; pips();
    return chapter(3, function () { if (lap) { lap.leave(); lap = null; } room.el.style.visibility = ''; room.look('teacher'); room.hold('teacher'); room.runClock(7, 10); }).then(function () {
      kicker(3); return matchLoop();
    }).then(function () { return wait(0.7); }).then(function () { return settle(band().querySelector('.dmatch')); }).then(function () {
      feedback(true, L(D.c4.ok)); return wait(0.8);
    }).then(function () { hideKicker(); return writeBoard(); })
      .then(function () { run.done[3] = 1; pips(); return checkpoint(3); }).then(ending);
  }
  function matchLoop() {
    var b = clearBand(), box = el('div', 'dmatch'), links = {};
    box.innerHTML = '<h2>' + esc(L(D.c4.prompt)) + '</h2><p class="dmcap">' + esc(L(D.c4.cap)) + '</p><div class="dmcols"><div class="dcol">' + D.c4.actions.map(function (a) { return '<button type="button" class="dact" data-a="' + a.id + '"><span>' + esc(L(a.t)) + '</span><i></i></button>'; }).join('') +
      '</div><div class="dcol">' + D.c4.purposes.map(function (p) { return '<button type="button" class="dpur" data-p="' + p.id + '"><i></i><span>' + esc(L(p.t)) + '</span></button>'; }).join('') + '</div><svg class="dlines" aria-hidden="true"></svg></div><div class="dcta"><button type="button" class="dbtn" disabled>' + esc(L(UI.check)) + '</button></div>';
    b.appendChild(box); say(L(D.c4.prompt) + ' ' + L(D.c4.cap)); vo(4);
    var acts = [].slice.call(box.querySelectorAll('.dact')), purs = [].slice.call(box.querySelectorAll('.dpur')), svg = box.querySelector('.dlines'), cols = box.querySelector('.dmcols'), go = box.querySelector('.dbtn');
    gsap.fromTo([box.querySelector('h2'), box.querySelector('.dmcap')], { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.1 });
    gsap.fromTo(acts, { opacity: 0, x: RM() ? 0 : -24 * sg() }, { opacity: 1, x: 0, duration: 0.42, ease: 'expo.out', stagger: 0.06 });
    gsap.fromTo(purs, { opacity: 0, x: RM() ? 0 : 24 * sg() }, { opacity: 1, x: 0, duration: 0.42, ease: 'expo.out', stagger: 0.06, delay: 0.1 });
    var dotOf = function (e) { var r = e.querySelector('i').getBoundingClientRect(), c = cols.getBoundingClientRect(); return { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top }; };
    var path = function (a, p) { var dx = (p.x - a.x) * 0.5; return 'M' + a.x + ' ' + a.y + 'C' + (a.x + dx) + ' ' + a.y + ' ' + (p.x - dx) + ' ' + p.y + ' ' + p.x + ' ' + p.y; };
    var NS = 'http://www.w3.org/2000/svg', live = null, sel = null;
    function line(aId, pId) {
      var a = acts.filter(function (x) { return x.dataset.a === aId; })[0], p = purs.filter(function (x) { return x.dataset.p === pId; })[0];
      var pa = document.createElementNS(NS, 'path'); pa.setAttribute('d', path(dotOf(a), dotOf(p))); pa.setAttribute('class', 'ml'); svg.appendChild(pa);
      var len = pa.getTotalLength(); gsap.fromTo(pa, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: RM() ? 0.01 : 0.35, ease: 'power2.out' });
      return pa;
    }
    function link(aId, pId) {
      Object.keys(links).forEach(function (k) { if (links[k].p === pId) unlink(k); }); /* one action per purpose */
      if (links[aId]) unlink(aId);
      links[aId] = { p: pId, path: line(aId, pId) }; Snd.sfx('snap');
      acts.forEach(function (x) { x.classList.toggle('on', !!links[x.dataset.a]); x.classList.remove('sel'); });
      purs.forEach(function (x) { x.classList.toggle('on', Object.keys(links).some(function (k) { return links[k].p === x.dataset.p; })); });
      if (Object.keys(links).length === 4 && go.disabled) { go.disabled = false; if (!RM()) gsap.fromTo(go, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'back.out(1.8)' }); }
    }
    function unlink(aId) {
      var l = links[aId]; if (!l) return; delete links[aId]; gsap.to(l.path, { opacity: 0, duration: 0.25, onComplete: function () { l.path.remove(); } });
      acts.forEach(function (x) { x.classList.toggle('on', !!links[x.dataset.a]); }); purs.forEach(function (x) { x.classList.toggle('on', Object.keys(links).some(function (k) { return links[k].p === x.dataset.p; })); });
      if (Object.keys(links).length < 4) { go.disabled = true; gsap.set(go, { opacity: '' }); }
    }
    return new Promise(function (resolve) {
      acts.forEach(function (a) {
        var down = false, moved = false;
        a.addEventListener('pointerdown', function (e) {
          if (a.classList.contains('lock')) return; down = true; moved = false; try { a.setPointerCapture(e.pointerId); } catch (x) { }
          live = document.createElementNS(NS, 'path'); live.setAttribute('class', 'ml live'); svg.appendChild(live);
        });
        a.addEventListener('pointermove', function (e) {
          if (!down) return; var c = cols.getBoundingClientRect(), s = dotOf(a), p = { x: e.clientX - c.left, y: e.clientY - c.top };
          if (Math.hypot(p.x - s.x, p.y - s.y) > 12) moved = true; live.setAttribute('d', path(s, p));
          purs.forEach(function (x) { var r = x.getBoundingClientRect(); x.classList.toggle('hot', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); });
        });
        var up = function (e) {
          if (!down) return; down = false; if (live) { live.remove(); live = null; } purs.forEach(function (x) { x.classList.remove('hot'); });
          if (!moved) { if (links[a.dataset.a] && !a.classList.contains('lock')) { unlink(a.dataset.a); return; } sel = a.dataset.a; acts.forEach(function (x) { x.classList.toggle('sel', x === a); }); Snd.sfx('pick'); return; }
          var t = purs.filter(function (x) { var r = x.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; })[0];
          if (t && !t.classList.contains('lock')) link(a.dataset.a, t.dataset.p);
        };
        a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up);
      });
      purs.forEach(function (p) { p.addEventListener('click', function () { if (!sel || p.classList.contains('lock')) return; link(sel, p.dataset.p); sel = null; }); });
      go.onclick = function () {
        var wrong = Object.keys(links).filter(function (k) { return D.c4.key[k] !== links[k].p; });
        Object.keys(links).forEach(function (k) {
          if (wrong.indexOf(k) >= 0) return; var l = links[k]; l.path.classList.add('ok');
          acts.filter(function (x) { return x.dataset.a === k; })[0].classList.add('lock'); purs.filter(function (x) { return x.dataset.p === l.p; })[0].classList.add('lock');
          if (!RM()) gsap.fromTo(l.path, { strokeWidth: 3 }, { strokeWidth: 6, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' });
        });
        if (!wrong.length) { go.disabled = true; gsap.to(go, { opacity: 0, duration: 0.2 }); Snd.sfx('points'); resolve(); return; }
        dim(true); var f = feedback(false, L(D.c4.no), box);
        gsap.delayedCall(0.9, function () { wrong.forEach(unlink); });
        gsap.delayedCall(2.4, function () { dim(false); gsap.to(f, { opacity: 0, duration: 0.3, onComplete: function () { f.remove(); } }); });
      };
    });
  }
  /* the smart screen turns to its whiteboard page; the learning intention and the success criteria are written row by row */
  function writeBoard() {
    var pg = room.tv.querySelector('.tvwb'), c = D.c4;
    pg.innerHTML = '<div class="wbi" dir="' + (ar() ? 'rtl' : 'ltr') + '"><p class="h">' + esc(L(c.liH)) + '</p><p>' + esc(L(c.li)) + '</p><p class="h">' + esc(L(c.scH)) + '</p>' + c.sc.map(function (x) { return '<p class="sc">' + esc(L(x)) + '</p>'; }).join('') + '</div>';
    var fonts = document.fonts && document.fonts.load ? Promise.all(['600 20px "Caveat"', '500 20px "Playpen Sans Arabic"'].map(function (f) { return document.fonts.load(f).catch(function () { }); })) : Promise.resolve();
    var ps;
    gsap.set(pg, { clipPath: 'inset(0 0 100% 0)' });
    return fonts.then(function () {
      /* each paragraph becomes its rows as laid out, so the marker writes row by row */
      [].forEach.call(pg.querySelectorAll('.wbi p'), function (p) {
        p.innerHTML = p.textContent.split(' ').map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(' ');
        var rows = [], top = null;
        [].forEach.call(p.children, function (sp) { if (top === null || Math.abs(sp.offsetTop - top) > 4) { rows.push([]); top = sp.offsetTop; } rows[rows.length - 1].push(sp.textContent); });
        p.innerHTML = rows.map(function (r) { return '<span class="ln">' + esc(r.join(' ')) + '</span>'; }).join('');
      });
      ps = pg.querySelectorAll('.ln'); gsap.set(ps, { clipPath: ar() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' });
      return room.look('tv', 1.0);
    }).then(function () {
      var tl = gsap.timeline(), t = 0.65;
      tl.to(pg, { clipPath: 'inset(0 0 0% 0)', duration: 0.5, ease: 'power2.inOut' }, 0).add(function () { Snd.sfx('chime'); }, 0);
      [].forEach.call(ps, function (p) { var d = Math.max(0.4, Math.min(1.1, p.textContent.length * 0.03)); tl.to(p, { clipPath: 'inset(0 0% 0 0%)', duration: d, ease: 'power1.inOut' }, t).add(function () { Snd.sfx('marker'); }, t); t += d + 0.08; });
      return play(tl);
    }).then(function () { say(L(c.liH) + ' ' + L(c.li)); return Promise.race([needTap(), wait(3)]); }).then(function () { $('tap').hidden = true; tapWaiters = []; });
  }

  /* ---- the ending: the clock reaches 10 minutes, the camera pulls back out of the room; four stars, one per challenge,
     appear on the thin circle with the four checkpoints. It ends before Phase 2 begins. ---- */
  var STAR = 'M0 -10L2.35 -3.24L9.51 -3.09L3.8 1.24L5.88 8.09L0 4L-5.88 8.09L-3.8 1.24L-9.51 -3.09L-2.35 -3.24Z';
  function ending() {
    run.i = 4; pips(); hideKicker();
    return Pact.leaf({ rtl: ar(), rm: RM(), from: 7 * 36, to: 360, marks: [0, 2, 5, 7], label: '<small>' + esc(L(UI.minutes).replace('{a}', 7).replace('{b}', 10)) + '</small><b>' + esc(L(D.end.title)) + '</b>', hold: 1.1,
      mid: function () { clearBand(); room.clock(10); Pact.sun(4); room.look('room'); } }).then(function () {
      Snd.sfx('done');
      var e = el('div', 'dend'); e.dir = ar() ? 'rtl' : 'ltr';
      var C = 2 * Math.PI * 80, dots = [0, 2, 5, 7].map(function (m, j) { var t = (m + 2.5) / 10 * 2 * Math.PI; return '<g transform="translate(' + (100 + 80 * Math.sin(t)).toFixed(1) + ' ' + (100 - 80 * Math.cos(t)).toFixed(1) + ')"><path class="eko" d="' + STAR + '" transform="scale(1.25)"/><path class="ek" data-j="' + j + '" d="' + STAR + '"/></g>'; }).join('');
      e.innerHTML = '<div class="er"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="erl" cx="100" cy="100" r="80" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/>' + dots + '</svg><div class="ert"><b dir="ltr">10:00</b></div></div>' +
        '<h1 class="pmask"><span>' + esc(L(D.end.title)) + '</span></h1><p class="edone">' + esc(L(D.end.done)) + '</p>' +
        '<ol class="echk" aria-label="' + esc(L(D.end.stars).replace('{n}', 4)) + '">' + D.end.checks.map(function (c, j) { return '<li data-j="' + j + '"><i><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="' + STAR + '"/></svg></i><span>' + esc(L(c)) + '</span></li>'; }).join('') + '</ol>' +
        '<p class="enext">' + esc(L(D.end.next)) + '</p><p class="eclose">' + esc(L(D.end.closing)) + '</p>' +
        '<div class="erow"><button type="button" class="dbtn" id="again">' + esc(L(UI.again)) + '</button></div>';
      app.appendChild(e); say(L(D.end.title) + '. ' + L(D.end.done) + '. ' + L(D.end.closing));
      var ks = e.querySelectorAll('.ek'), lis = e.querySelectorAll('.echk li');
      var tl = gsap.timeline();
      tl.to(room.cam, { scale: '-=0.18', y: '+=' + room.PH * 0.1, duration: 1.6, ease: 'expo.out' }, 0)
        .fromTo(room.el, { opacity: 1 }, { opacity: 0.35, duration: 1.6, ease: 'power2.out' }, 0)
        .fromTo(e, { opacity: 0, y: RM() ? 0 : 40 }, { opacity: 1, y: 0, duration: 0.55, ease: 'expo.out' }, 0.2)
        .to(e.querySelector('.erl'), { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.4)
        .from(e.querySelector('.pmask span'), { yPercent: 110, duration: 0.6, ease: 'expo.out' }, 0.5)
        .from(e.querySelector('.edone'), { opacity: 0, y: 8, duration: 0.4 }, 0.8);
      gsap.set(ks, { scale: 0, rotation: -120, svgOrigin: '0 0' });
      [].forEach.call(ks, function (k, j) {
        var t = 1.2 + j * 0.45;
        tl.to(k, { scale: 1.45, rotation: 0, duration: 0.36, ease: 'back.out(2.6)', svgOrigin: '0 0' }, t).add(function () { k.classList.add('on'); lis[j].classList.add('on'); Snd.sfx('points'); }, t).to(k, { scale: 1.2, duration: 0.3, ease: 'sine.out', svgOrigin: '0 0' }, t + 0.36)
          .fromTo(lis[j], { opacity: 0.35, x: RM() ? 0 : -10 * sg() }, { opacity: 1, x: 0, duration: 0.35, ease: 'expo.out' }, t)
          .fromTo(lis[j].querySelector('svg'), { scale: 0.3, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2.4)' }, t + 0.05);
      });
      tl.add(function () { say(L(D.end.stars).replace('{n}', 4)); }, 3.1).add(function () { vo(5); }, 3.3)
        .from(e.querySelectorAll('.enext,.eclose,.erow'), { opacity: 0, y: 12, duration: 0.45, ease: 'expo.out', stagger: 0.15 }, 3.2);
      gsap.set(lis, { opacity: 0.35 });
      $('again').onclick = function () { Snd.sfx('pick'); e.remove(); restart(); };
      return play(tl);
    });
  }
  function restart() {
    if (room) { room.leave(); room = null; } if (lap) { lap.leave(); lap = null; } var b = $('dband'); if (b) b.remove(); hud(false);
    Pact.start(api());
  }

  /* ---- boot ---- */
  function api() {
    return { L: L, esc: esc, RM: RM, Cls: Cls, lang: function () { return lang; }, setLang: setLang, warm: function () { },
      saved: function () { return !!SAVE.pact; }, markSaved: function () { SAVE.pact = 1; save(); }, enter: function () { scene1(true); } };
  }
  var ICON = { on: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>', off: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' };
  function muteBtn() { var b = $('mute'); b.innerHTML = Snd.isMuted() ? ICON.off : ICON.on; b.setAttribute('aria-pressed', Snd.isMuted()); }
  $('mute').onclick = function () { Snd.unlock(); Snd.setMuted(!Snd.isMuted()); muteBtn(); if (VO.el) VO.el.muted = Snd.isMuted(); };
  muteBtn();
  setLang(lang);
  var jump = q.get('c');
  var A = api(); Pact.api(A);
  (Cls.known() ? Promise.resolve() : Cls.load().then(function (c) { if (c) Cls.apply(c); })).then(function () {
    if (!jump) return Pact.start(A);
    /* test jumps: ?c=1..4 or ?c=end start in the room at that point */
    newRun(); return prepArt().then(function () {
      room = buildRoom(); $('ddim').style.height = room.PH + 'px'; room.wake(); room.clock(0); hud(true);
      var j = jump === 'end' ? 4 : Math.max(1, Math.min(4, +jump || 1)) - 1; for (var i = 0; i < j; i++) { run.done[i] = 1; run.notes++; } pocketSet(run.notes); pips();
      if (j === 0) return c1(); if (j === 1) return c2(); if (j === 2) return c3(); if (j === 3) return c4(); return ending();
    });
  });
})();
