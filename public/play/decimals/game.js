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
      art('teacher' + k, [PATHS.ph + 'opening/' + c.cut]), art('laptop' + k, [folder() + 'laptop.jpg']), art('board' + k, [folder() + 'board.jpg'])];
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

  /* ---- the bottles on Market Day (our own drawing): liquid fills, sloshes and settles; the labels count up ---- */
  function bottlesSvg() {
    var one = function (i, x, col) {
      var body = 'M' + (x + 28) + ' 14h14v24c0 10 24 16 24 34v96q0 12-12 12h-38q-12 0-12-12v-96c0-18 24-24 24-34z';
      return '<clipPath id="bc' + i + '"><path d="' + body + '"/></clipPath>' +
        '<g clip-path="url(#bc' + i + ')"><g class="liq" data-i="' + i + '"><rect x="' + (x - 4) + '" y="60" width="80" height="160" fill="' + col + '"/>' +
        '<path class="wave" d="M' + (x - 40) + ' 60q10-5 20 0t20 0t20 0t20 0t20 0t20 0t20 0v8h-140z" fill="#fff" opacity=".35"/></g></g>' +
        '<path d="' + body + '" fill="rgba(255,255,255,.08)" stroke="#E1F7FF" stroke-width="2.4"/>' +
        '<rect x="' + (x + 26) + '" y="6" width="18" height="10" rx="3" fill="' + (i ? '#20BDB6' : '#EE7B5A') + '"/>' +
        '<path d="M' + (x + 10) + ' 88v60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>' +
        '<g class="blab"><rect x="' + (x - 6) + '" y="112" width="82" height="30" rx="6" fill="#FBF3E4"/><text x="' + (x + 35) + '" y="133" text-anchor="middle" class="bt" data-i="' + i + '">0.00</text></g>';
    };
    return '<svg class="bot" viewBox="0 0 330 200" aria-hidden="true">' + one(0, 70, '#F2A541') + one(1, 190, '#F4C76A') + '<path d="M20 186h290" stroke="#B9A3D6" stroke-width="5" stroke-linecap="round"/></svg>';
  }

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
    var TW = 400, TH = 300, tv = el('div', 'dtv'); tv.style.cssText = 'width:' + TW + 'px;height:' + TH + 'px;transform:' + quad(TW, TH, SC.tv.map(function (c) { return [c[0] * sc, c[1] * sc]; }));
    tv.innerHTML = '<div class="tvon"><div class="tvbar"><i></i><b>' + esc(L(D.activity)) + '</b></div><div class="tvmk"><small>' + esc(L(D.market)) + '</small>' + bottlesSvg() + '</div></div><i class="tvscan"></i><i class="tvglass"></i>';
    L0.appendChild(tv);
    var full = function () { var liq = tv.querySelectorAll('.liq'), labs = tv.querySelectorAll('.bt'); [1.82, 1.28].forEach(function (v, i) { gsap.set(liq[i], { y: 168 - 136 * v / 2 - 60 }); labs[i].textContent = v.toFixed(2) + ' ' + L(D.litre); }); };
    full();
    var on = tv.querySelector('.tvon'), scan = tv.querySelector('.tvscan'), tvTitle = tv.querySelector('.tvbar b');
    /* the whiteboard: the learning intention and success criteria are written here (challenge 4) */
    var BW = 400, BH = 300, wb = el('div', 'dwb'); wb.style.cssText = 'width:' + BW + 'px;height:' + BH + 'px;transform:' + quad(BW, BH, SC.wb.map(function (c) { return [c[0] * sc, c[1] * sc]; }));
    L0.appendChild(wb);
    /* the wall clock: the lesson starts at 7:30 (the minute hand sweeps there), then 7:32, 7:35, 7:37, 7:40 */
    var cr = SC.clock[2] * sc, clock = el('div', 'dclock'); clock.style.cssText = 'left:' + (SC.clock[0] * sc - cr) + 'px;top:' + (SC.clock[1] * sc - cr) + 'px;width:' + 2 * cr + 'px;height:' + 2 * cr + 'px';
    var ticks = ''; for (var t = 0; t < 12; t++) ticks += '<path d="M50 7v' + (t % 3 ? 5 : 9) + '" transform="rotate(' + t * 30 + ' 50 50)"/>';
    clock.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="cf"/><g class="ct">' + ticks + '</g><path class="ch" d="M50 50V28"/><path class="cm" d="M50 50V14"/><circle cx="50" cy="50" r="3.4" class="cd"/></svg>';
    L0.appendChild(clock);
    var hh = clock.querySelector('.ch'), mh = clock.querySelector('.cm');
    var setClock = function (m, dur) {
      var v = { rotation: 180 + m * 6, svgOrigin: '50 50' }, u = { rotation: 225 + m * 0.5, svgOrigin: '50 50' };
      if (!dur || RM()) { gsap.set(mh, v); gsap.set(hh, u); return; }
      gsap.to(mh, Object.assign({ duration: dur, ease: 'power2.inOut' }, v)); gsap.to(hh, Object.assign({ duration: dur, ease: 'power2.inOut' }, u));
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
    var tch = el('img', 'dteach'); tch.alt = ''; tch.src = found['teacher' + k]; var th = PH * 0.6, tw = th * (k === 'm' ? 318 : 350) / 700;
    tch.style.cssText = 'height:' + th + 'px;left:' + (SC.teacher * w - tw / 2) + 'px;top:' + (PH * 0.93 - th) + 'px'; L1.appendChild(tch);
    /* the nearest depth: the edge of the teacher's desk, out of focus */
    L2.appendChild(el('i', 'ddesk'));
    app.insertBefore(s, $('hud'));

    /* the camera: a point of the painting held at the centre at a scale, kept inside the painting */
    var V = {
      room: [640, 448, 1], kids: [985, 455, 1.35], teacher: [560, 430, 1.25],
      tv: [388, 375, Math.min(W * 0.9 / (166 * sc), PH * 0.82 / (150 * sc))],
      wb: [168, 352, Math.min(W * 0.96 / (230 * sc), PH * 0.94 / (400 * sc))],
      clock: [SC.clock[0], SC.clock[1] + 30, 3.4]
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
      el: s, PH: PH, sc: sc, kids: kids, cast: cast, tv: tv, wb: wb, tch: tch, clock: setClock, cam: cam,
      look: function (v, dur) {
        if (drift) { drift.kill(); drift = null; }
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
          .to(cam, api.to('tv', 0.9), 1.5)
          .add(function () { Snd.sfx('chime'); }, 2.35)
          .set(scan, { opacity: 1, yPercent: -50, top: 0 }, 2.35)
          .to(on, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power2.inOut' }, 2.35)
          .fromTo(scan, { top: '0%' }, { top: '100%', duration: 0.6, ease: 'power2.inOut' }, 2.35)
          .to(scan, { opacity: 0, duration: 0.15 }, 2.95)
          .to(tvTitle, { clipPath: 'inset(0 0% 0 0%)', duration: 0.8, ease: 'steps(18)' }, 3.0)
          .to(cam, api.to('clock', 0.7), 3.6)
          .add(function () { setClock(0, 0.8); Snd.sfx('tick'); }, 4.15)
          .to(cam, api.to('room', 0.8), 5.0);
        return play(tl).then(function () { setClock(0); gsap.set(cam, view('room')); api.hold('room'); });
      },
      /* challenge 1: the bottles fill to 1.82 and 1.28 L with a slosh that settles; the labels count up */
      bottles: function () {
        var liq = tv.querySelectorAll('.liq'), waves = tv.querySelectorAll('.wave'), labs = tv.querySelectorAll('.bt'), vals = [1.82, 1.28];
        var tl = gsap.timeline();
        [0, 1].forEach(function (i) {
          var top = 168 - 136 * vals[i] / 2, o = { v: 0 }; /* body from y 168 (empty) to 32 (2 L) */
          tl.fromTo(liq[i], { y: 108 }, { y: top - 60, duration: 1.3, ease: 'power2.out' }, 0.15 + i * 0.25)
            .fromTo(liq[i], { rotation: 0 }, { keyframes: [{ rotation: 7, duration: 0.25 }, { rotation: -5, duration: 0.3 }, { rotation: 3, duration: 0.3 }, { rotation: -1.4, duration: 0.3 }, { rotation: 0, duration: 0.3 }], ease: 'sine.inOut', svgOrigin: (i ? 225 : 105) + ' ' + top }, 0.5 + i * 0.25)
            .to(o, { v: vals[i], duration: 1.3, ease: 'power2.out', onUpdate: function () { labs[i].textContent = o.v.toFixed(2) + ' ' + L(D.litre); } }, 0.15 + i * 0.25);
          if (!RM()) gsap.to(waves[i], { x: -40, duration: 1.2 + i * 0.3, ease: 'none', repeat: -1 });
        });
        tl.add(function () { Snd.sfx('cup'); }, 0.15);
        return play(tl).then(function () { labs[0].textContent = '1.82 ' + L(D.litre); labs[1].textContent = '1.28 ' + L(D.litre); });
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
    var h = room.head(r), b = el('div', 'dbub' + (opt.think ? ' think' : '')), name = L(room.cast.kids[r].name);
    b.dir = ar() ? 'rtl' : 'ltr';
    b.innerHTML = (opt.think ? '' : '<small>' + esc(name) + '</small>') + '<p>' + esc(text) + '</p>' + (opt.think ? '<i class="c1"></i><i class="c2"></i>' : '<i class="tail"></i>');
    app.appendChild(b);
    var vw = app.clientWidth, bw = b.offsetWidth, bh = b.offsetHeight, top = Math.max(56, h.y - h.r * 1.7 - 16 - bh);
    var x = Math.max(10, Math.min(vw - 10 - bw, h.x - bw / 2 + (opt.dx || 0)));
    b.style.left = x + 'px'; b.style.top = top + 'px';
    var tail = b.querySelector('.tail');
    if (tail) { var ty = h.y + h.r * 0.35 - (top + bh); tail.style.height = Math.max(10, ty) + 'px'; tail.style.left = Math.max(16, Math.min(bw - 16, h.x - x)) + 'px'; }
    $('live').textContent = name + ': ' + text;
    if (RM()) { gsap.fromTo(b, { opacity: 0 }, { opacity: 1, duration: 0.15 }); return b; }
    var tl = gsap.timeline();
    if (tail) tl.fromTo(tail, { scaleY: 0 }, { scaleY: 1, duration: 0.16, ease: 'power2.out', transformOrigin: '50% 100%' }, 0);
    tl.fromTo(b, { scale: 0.5, opacity: 0, transformOrigin: (h.x - x) + 'px 100%' }, { scale: 1, opacity: 1, duration: 0.38, ease: 'back.out(2)' }, tail ? 0.1 : 0);
    var p = b.querySelector('p'); tl.fromTo(p, { clipPath: ar() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: Math.min(1.1, text.length * 0.028), ease: 'none' }, 0.2);
    Snd.sfx('bpop'); b._tl = tl;
    return b;
  }
  function unbubble(b) { if (!b) return Promise.resolve(); return new Promise(function (ok) { gsap.to(b, { opacity: 0, scale: RM() ? 1 : 0.9, duration: 0.2, onComplete: function () { b.remove(); ok(); } }); }); }
  function speak(r, text) { var b = bubble(r, text); return Promise.race([needTap(), wait(readS(text) + 1.2)]).then(function () { $('tap').hidden = true; tapWaiters = []; return unbubble(b); }); }

  /* ---- raised hands (drawn in code, behind the student; they rise with a little overshoot) ---- */
  var SKIN = { f: { a: '#6b4128', b: '#c08a64', c: '#d8a780' }, m: { a: '#6b4128', b: '#c08a64', c: '#d9a982' } };
  function hand(r) {
    var o = room.kids[r], sq = o.seat, sc = room.sc, k = wing(), skin = SKIN[k][room.cast.kids[r].seat];
    var e = el('div', 'dhand', '<svg viewBox="0 0 40 100" aria-hidden="true"><path d="M13 44h16v60H13z" fill="#F4F1EA" stroke="#D9D2C2" stroke-width="1.4"/>' +
      '<path d="M11 46q0-14 4-30q1-4 3 0l1 10l1-16q1-4 3 0l1 16l1-14q1-4 3 0l1 15l1-10q1-3 3 0q1 10-2 28z" fill="' + skin + '"/><path d="M11 40q-6-8-3-10q3-1 6 6" fill="' + skin + '"/></svg>');
    var hw = sq[2] * 1.5 * sc; e.style.cssText = 'left:' + (sq[0] + sq[2] * 0.9) * sc + 'px;top:' + (sq[1] - sq[2] * 1.2) * sc + 'px;width:' + hw + 'px;height:' + hw * 2.5 + 'px';
    o.el.parentNode.insertBefore(e, o.el); return e;
  }

  /* ---- the run ---- */
  function newRun() { run = { i: 0, done: [], notes: 0 }; pocketSet(0); }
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
      room.wake(); hud(true); pips(); Snd.amb('quiet', 0.16); Snd.sfx('chatter');
      return room.intro();
    }).then(function () {
      var b = clearBand(), c = el('div', 'dcap', '<small>' + esc(L(D.grade)) + '</small><p>' + esc(L(D.ready)) + '</p>'); b.appendChild(c); say(L(D.ready));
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
    return room.look('tv', 0.9).then(function () { return room.bottles(); }).then(function () { return wait(0.3); }).then(function loop() {
      return choose(L(D.c1.prompt), D.c1.options, tried).then(function (id) {
        if (id === D.c1.correct) return c1Good();
        tried[id] = 1; return c1Bad(id).then(loop);
      });
    });
  }
  function c1Good() {
    hideKicker(); clearBand(); Snd.sfx('whisper');
    var k = room.kids, roles = Object.keys(k), extra = [];
    return room.look('kids', 0.8).then(function () {
      /* they turn to each other: the outer two lean in, the middle one looks between */
      var tl = gsap.timeline();
      tl.to(k[roles[0]].el, { rotation: 3.2 * (ar() ? 1 : 1), duration: 0.45, ease: 'sine.inOut' }, 0)
        .to(k[roles[2]].el, { rotation: -3.2, duration: 0.45, ease: 'sine.inOut' }, 0.1)
        .to(k[roles[1]].el, { keyframes: [{ rotation: -2.4, duration: 0.4 }, { rotation: 2.4, duration: 0.5 }], ease: 'sine.inOut' }, 0.15);
      var t1 = bubble(roles[0], D.c1.think[0], { think: true }), t2 = bubble(roles[2], D.c1.think[1], { think: true }); extra.push(t1, t2);
      if (!RM()) { gsap.from([t1, t2], { scale: 0.2, opacity: 0, duration: 0.42, ease: 'back.out(2.4)', stagger: 0.25, transformOrigin: '50% 100%' }); gsap.to([t1, t2], { y: -4, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }); }
      return play(tl);
    }).then(function () { return wait(0.4); }).then(function () {
      extra.forEach(function (x) { gsap.to(x, { opacity: 0, duration: 0.2, onComplete: function () { x.remove(); } }); });
      return speak(roles[1], L(D.c1.spark));
    }).then(function () {
      /* hands go up, one after another, with a little overshoot */
      var hs = roles.map(hand); Snd.sfx('answer');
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
    hideKicker(); clearBand(); dim(true); Snd.amb('quiet', 0.1);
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
    var k = wing(), u = found['face' + k + r], f = SC.face, sz = 44;
    var s = sz / (2 * f[2]); /* the face fills the chip */
    return '<i class="dav" style="background-image:url(&quot;' + u + '&quot;);background-size:' + (896 * s) + 'px ' + (1200 * s) + 'px;background-position:' + (sz / 2 - f[0] * s) + 'px ' + (sz / 2 - f[1] * s) + 'px"></i>';
  }
  function c2() {
    run.i = 1; pips();
    var order = Object.keys(room.cast.kids), cards = {}, b;
    return chapter(1, function () { room.look('kids'); room.hold('kids'); }).then(function () {
      kicker(1); b = clearBand();
      var box = el('div', 'dsort');
      box.innerHTML = '<h2>' + esc(L(D.c2.prompt)) + '</h2><div class="dcards">' + order.map(function (r) {
        return '<div class="dslot"><div class="dcard" role="button" tabindex="0" data-r="' + r + '">' + avatar(r) + '<div><small>' + esc(L(room.cast.kids[r].name)) + '</small><p>' + esc(L(D.lines[r])) + '</p></div></div></div>';
      }).join('') + '</div><div class="dbins">' + D.c2.cats.map(function (c) { return '<div class="dbin" role="button" tabindex="0" data-c="' + c.id + '"><span>' + esc(L(c.t)) + '</span><div class="dheld"></div></div>'; }).join('') + '</div>';
      b.appendChild(box);
      [].forEach.call(box.querySelectorAll('.dcard'), function (c) { cards[c.dataset.r] = c; gsap.set(c, { opacity: 0 }); });
      gsap.set([box.querySelector('h2'), box.querySelector('.dbins')], { opacity: 0 });
      /* each student says the answer; the bubble then drops into the band as a card */
      return order.reduce(function (p, r) {
        return p.then(function () {
          var bb = bubble(r, L(D.lines[r])); Snd.sfx('tick');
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
      }, Promise.resolve()).then(function () {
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

  /* ---- challenge 3: plan the next move, on the teacher's laptop ---- */
  var lap = null;
  function buildLaptop() {
    var k = wing(), PH = room.PH, W = app.clientWidth, s = el('div', 'dlapv'); s.style.height = PH + 'px';
    var u = found['laptop' + k], cam = el('div', 'dlcam'); s.appendChild(cam);
    /* the laptop painting when it lands (its blank screen is SCENE.laptop); until then the room, out of focus, and a laptop drawn in code */
    var scr;
    if (u && SC.lapScr) { /* the painting covers the view; the screen UI is laid on its blank screen */
      var z = Math.max(W / SC.lapSize[0], PH / SC.lapSize[1]), ox = (W - SC.lapSize[0] * z) / 2, oy = (PH - SC.lapSize[1] * z) / 2;
      var im = el('img'); im.src = u; im.alt = ''; im.style.cssText = 'left:' + ox + 'px;top:' + oy + 'px;width:' + SC.lapSize[0] * z + 'px;height:' + SC.lapSize[1] * z + 'px;object-fit:fill'; cam.appendChild(im);
      scr = el('div', 'dlscr onpaint'); scr.style.cssText = 'position:absolute;left:0;top:0;width:400px;height:250px;padding:0;transform-origin:0 0;transform:' + quad(400, 250, SC.lapScr.map(function (c) { return [ox + c[0] * z, oy + c[1] * z]; }));
      cam.appendChild(scr);
    } else {
      cam.innerHTML = '<i class="dlbg" style="background-image:url(&quot;' + found['room' + k] + '&quot;)"></i><div class="dlap"><div class="dlscr"></div><i class="dlbase"></i></div>';
      scr = cam.querySelector('.dlscr');
    }
    scr.innerHTML = '<div class="nc" dir="' + (ar() ? 'rtl' : 'ltr') + '"><div class="nch"><i></i><b>' + esc(L(D.c3.header)) + '</b></div><div class="ncr">' +
      '<div class="nct v"><div class="ncth"><svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" rx="5" fill="#2F6FB5"/><path d="M25 13v14l12-7z" fill="#fff"/></svg></div><span>' + esc(L(D.c3.resources[0])) + '</span><em class="p2" hidden>' + esc(L(D.c3.phase2)) + '</em></div>' +
      '<div class="nct qz"><div class="ncth"><svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" rx="5" fill="#2BB5A6"/><path d="M12 12h6v6h-6zM22 14h26M12 24h6v6h-6zM22 26h20" stroke="#fff" stroke-width="2.4" fill="none"/></svg></div><span>' + esc(L(D.c3.resources[1])) + '</span></div>' +
      '</div></div><i class="ncoff"></i>';
    app.insertBefore(s, room.el.nextSibling);
    return { el: s, cam: cam, scr: scr, leave: function () { gsap.killTweensOf(s.querySelectorAll('*')); s.remove(); } };
  }
  function c3() {
    run.i = 2; pips();
    return chapter(2, function () { room.el.style.visibility = 'hidden'; lap = buildLaptop(); gsap.set(lap.scr.querySelector('.ncoff'), { opacity: 1 }); }).then(function () {
      kicker(2);
      /* the camera glides in to the screen; it wakes */
      var r = lap.scr.getBoundingClientRect(), a = lap.el.getBoundingClientRect(), cx = r.left - a.left + r.width / 2, cy = r.top - a.top + r.height / 2;
      var z = Math.min(1.6, a.width * 0.94 / r.width, a.height * 0.9 / r.height);
      var tl = gsap.timeline();
      tl.fromTo(lap.cam, { scale: 1 }, { scale: z, x: a.width / 2 - cx, y: a.height / 2 - cy, transformOrigin: cx + 'px ' + cy + 'px', duration: 1.0, ease: 'power3.inOut' }, 0.1)
        .to(lap.scr.querySelector('.ncoff'), { opacity: 0, duration: 0.45, ease: 'power2.out' }, 0.9)
        .add(function () { Snd.sfx('chime'); }, 0.9)
        .from(lap.scr.querySelectorAll('.nct'), { y: 14, opacity: 0, duration: 0.4, ease: 'back.out(1.6)', stagger: 0.1 }, 1.2);
      return play(tl);
    }).then(function () { return planLoop(); }).then(function (rows) { return toPlan(rows); }).then(function () { run.done[2] = 1; pips(); return checkpoint(2); }).then(c4);
  }
  function planLoop() {
    var b = clearBand(), box = el('div', 'dplanq'), chosen = {};
    box.innerHTML = '<h2>' + esc(L(D.c3.prompt)) + '</h2>' + D.c3.rows.map(function (r) {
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
          var dd = el('div', 'ddrop'); dd.setAttribute('role', 'listbox');
          dd.innerHTML = D.c3.options.map(function (o) { return '<button type="button" class="dopt2" role="option" data-o="' + o.id + '">' + esc(L(o.t)) + '</button>'; }).join('');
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
  /* the chosen moves fly into the Plan clipboard; the video is tagged for Phase 2; a check stamps it */
  function toPlan(rows) {
    var b = band(), box = b.querySelector('.dplanq'), p2 = lap.scr.querySelector('.p2');
    /* the chosen moves lift off their rows (clones), the rows fold away, the plan rises, the moves fly onto it */
    var flies = [].map.call(rows, function (row) {
      var em = row.querySelector('em'), a = em.getBoundingClientRect(), g = el('div', 'dfly', esc(em.textContent));
      g.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px'; g.dir = ar() ? 'rtl' : 'ltr'; app.appendChild(g); return g;
    });
    return wait(0.35).then(function () { return settle(box); }).then(function () {
      feedback(true, L(D.c3.ok));
      var plan = el('div', 'dplan', '<b>' + esc(L(D.c3.plan)) + '</b><ol></ol><i class="dstamp">✓</i>'); plan.dir = ar() ? 'rtl' : 'ltr'; b.appendChild(plan); under(b, plan);
      var ol = plan.querySelector('ol'), stamp = plan.querySelector('.dstamp');
      var lis = flies.map(function (g) { var li = el('li', '', g.innerHTML); ol.appendChild(li); gsap.set(li, { opacity: 0 }); return li; });
      var tl = gsap.timeline();
      tl.fromTo(plan, { yPercent: 120, rotation: 3 * sg() }, { yPercent: 0, rotation: 0, duration: 0.6, ease: 'expo.out' }, 0.3);
      flies.forEach(function (g, j) {
        tl.add(function () {
          var a = g.getBoundingClientRect(), z = lis[j].getBoundingClientRect(); Snd.sfx('flick');
          gsap.to(g, { x: (ar() ? z.right - a.right : z.left - a.left), y: z.top - a.top, duration: RM() ? 0.01 : 0.6, ease: 'power3.inOut', onComplete: function () { g.remove(); gsap.set(lis[j], { opacity: 1 }); } });
        }, 0.8 + j * 0.28);
      });
      tl.add(function () { p2.hidden = false; }, 1.8).fromTo(p2, { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2.2)' }, 1.8)
        .fromTo(stamp, { scale: 1.8, opacity: 0, rotation: -18 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.4, ease: 'back.out(2.4)' }, 2.2)
        .add(function () { Snd.sfx('stampHit'); }, 2.35);
      return play(tl).then(function () { flies.forEach(function (g) { if (g.isConnected) g.remove(); }); gsap.set(lis, { opacity: 1 }); return Promise.race([needTap(), wait(1.8)]); }).then(function () { $('tap').hidden = true; tapWaiters = []; });
    });
  }

  /* ---- challenge 4: give learning a direction (draw a line from each action to its purpose) ---- */
  function c4() {
    run.i = 3; pips();
    return chapter(3, function () { if (lap) { lap.leave(); lap = null; } room.el.style.visibility = ''; room.look('teacher'); room.hold('teacher'); }).then(function () {
      kicker(3); return matchLoop();
    }).then(function () { return wait(0.7); }).then(function () { return settle(band().querySelector('.dmatch')); }).then(function () {
      feedback(true, L(D.c4.ok)); return wait(0.8);
    }).then(function () { hideKicker(); return writeBoard(); })
      .then(function () { run.done[3] = 1; pips(); return checkpoint(3); }).then(ending);
  }
  function matchLoop() {
    var b = clearBand(), box = el('div', 'dmatch'), links = {};
    box.innerHTML = '<h2>' + esc(L(D.c4.prompt)) + '</h2><div class="dmcols"><div class="dcol">' + D.c4.actions.map(function (a) { return '<button type="button" class="dact" data-a="' + a.id + '"><span>' + esc(L(a.t)) + '</span><i></i></button>'; }).join('') +
      '</div><div class="dcol">' + D.c4.purposes.map(function (p) { return '<button type="button" class="dpur" data-p="' + p.id + '"><i></i><span>' + esc(L(p.t)) + '</span></button>'; }).join('') + '</div><svg class="dlines" aria-hidden="true"></svg></div><div class="dcta"><button type="button" class="dbtn" disabled>' + esc(L(UI.check)) + '</button></div>';
    b.appendChild(box); say(L(D.c4.prompt));
    var acts = [].slice.call(box.querySelectorAll('.dact')), purs = [].slice.call(box.querySelectorAll('.dpur')), svg = box.querySelector('.dlines'), cols = box.querySelector('.dmcols'), go = box.querySelector('.dbtn');
    gsap.fromTo(box.querySelector('h2'), { opacity: 0 }, { opacity: 1, duration: 0.3 });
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
  /* the board writes the learning intention and the success criteria, line by line, in marker */
  function writeBoard() {
    var wb = room.wb, c = D.c4;
    wb.innerHTML = '<div class="wbi" dir="' + (ar() ? 'rtl' : 'ltr') + '"><p class="h">' + esc(L(c.liH)) + '</p><p>' + esc(L(c.li)) + '</p><p class="h">' + esc(L(c.scH)) + '</p>' + c.sc.map(function (x) { return '<p class="sc">' + esc(L(x)) + '</p>'; }).join('') + '</div>';
    var fonts = document.fonts && document.fonts.load ? Promise.all(['600 20px "Caveat"', '500 20px "Playpen Sans Arabic"'].map(function (f) { return document.fonts.load(f).catch(function () { }); })) : Promise.resolve();
    var ps;
    return fonts.then(function () {
      /* each paragraph becomes its rows as laid out, so the marker writes row by row */
      [].forEach.call(wb.querySelectorAll('.wbi p'), function (p) {
        p.innerHTML = p.textContent.split(' ').map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(' ');
        var rows = [], top = null;
        [].forEach.call(p.children, function (sp) { if (top === null || Math.abs(sp.offsetTop - top) > 4) { rows.push([]); top = sp.offsetTop; } rows[rows.length - 1].push(sp.textContent); });
        p.innerHTML = rows.map(function (r) { return '<span class="ln">' + esc(r.join(' ')) + '</span>'; }).join('');
      });
      ps = wb.querySelectorAll('.ln'); gsap.set(ps, { clipPath: ar() ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' });
      return room.look('wb', 1.0);
    }).then(function () {
      var tl = gsap.timeline(), t = 0;
      [].forEach.call(ps, function (p) { var d = Math.max(0.4, Math.min(1.1, p.textContent.length * 0.03)); tl.to(p, { clipPath: 'inset(0 0% 0 0%)', duration: d, ease: 'power1.inOut' }, t).add(function () { Snd.sfx('marker'); }, t); t += d + 0.08; });
      return play(tl);
    }).then(function () { say(L(c.liH) + ' ' + L(c.li)); return Promise.race([needTap(), wait(3)]); }).then(function () { $('tap').hidden = true; tapWaiters = []; });
  }

  /* ---- the ending: the clock reaches 10 minutes, the camera pulls back out of the room, the four checkpoints light along the thin circle ---- */
  function ending() {
    run.i = 4; pips(); hideKicker();
    return Pact.leaf({ rtl: ar(), rm: RM(), from: 7 * 36, to: 360, marks: [0, 2, 5, 7], label: '<small>' + esc(L(UI.minutes).replace('{a}', 7).replace('{b}', 10)) + '</small><b>' + esc(L(D.end.title)) + '</b>', hold: 1.1,
      mid: function () { clearBand(); room.clock(10); Pact.sun(4); room.look('room'); } }).then(function () {
      Snd.sfx('done');
      var e = el('div', 'dend'); e.dir = ar() ? 'rtl' : 'ltr';
      var C = 2 * Math.PI * 80, dots = [0, 2, 5, 7].map(function (m, j) { var t = (m + 2.5) / 10 * 2 * Math.PI; return '<circle class="ek" data-j="' + j + '" cx="' + (100 + 80 * Math.sin(t)).toFixed(1) + '" cy="' + (100 - 80 * Math.cos(t)).toFixed(1) + '" r="7"/>'; }).join('');
      e.innerHTML = '<div class="er"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="erl" cx="100" cy="100" r="80" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/>' + dots + '</svg><div class="ert"><b dir="ltr">10:00</b></div></div>' +
        '<h1 class="pmask"><span>' + esc(L(D.end.title)) + '</span></h1><p class="edone">' + esc(L(D.end.done)) + '</p>' +
        '<ol class="echk">' + D.end.checks.map(function (c, j) { return '<li data-j="' + j + '"><i></i><span>' + esc(L(c)) + '</span></li>'; }).join('') + '</ol>' +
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
      [].forEach.call(ks, function (k, j) {
        tl.to(k, { attr: { r: 9 }, duration: 0.18, ease: 'power2.out' }, 1.2 + j * 0.35).add(function () { k.classList.add('on'); lis[j].classList.add('on'); Snd.sfx('tick'); }, 1.2 + j * 0.35).to(k, { attr: { r: 7 }, duration: 0.3, ease: 'sine.out' }, 1.38 + j * 0.35)
          .fromTo(lis[j], { opacity: 0.35, x: RM() ? 0 : -10 * sg() }, { opacity: 1, x: 0, duration: 0.35, ease: 'expo.out' }, 1.2 + j * 0.35);
      });
      tl.from(e.querySelectorAll('.enext,.eclose,.erow'), { opacity: 0, y: 12, duration: 0.45, ease: 'expo.out', stagger: 0.15 }, 2.7);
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
  $('mute').onclick = function () { Snd.unlock(); Snd.setMuted(!Snd.isMuted()); muteBtn(); };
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
