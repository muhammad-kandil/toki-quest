/* The opening, "The First-Ten Pact": Monday 7:15. A courtyard, a staffroom pact over karak, the wing lanyard
   (Ms./Mr.), a sticky-note promise, then the corridor of six doors; the Maths door leads into the UAE door.
   Paintings: public/quest/art/v2/opening/ (placeholders in opening-ph/ until the paintings land).
   Returning players start at the corridor. Skip from 2 s. Reduced motion: crossfades only. */
(function () {
  var A = null; /* the game's api: L, lang, setLang, esc, RM, enter, saved, markSaved, warm */
  var layer = null, timers = [], cur = null, fit = {};
  var SIZES = { 'teacher-sara.png': [350, 700], 'teacher-saeed.png': [318, 700], 'courtyard.jpg': [896, 1200], 'courtyard-plate.jpg': [896, 1200], 'courtyard-fg.png': [896, 1200], 'karak-table.jpg': [896, 1200], 'corridor.jpg': [1200, 896], 'class-girls.jpg': [1200, 896], 'class-boys.jpg': [1200, 896] };
  /* where things sit in the paintings (image px); recalibrated when the real paintings land */
  var SPOT = {
    cups: [[420, 505], [450, 220], [618, 204], [788, 457]], thermos: [284, 360],
    /* the corridor recedes: doors get smaller toward the far end (x, y, w, h) */
    /* the Maths door itself (the nearest, on the left wall, in perspective): TL TR BR BL, hinge on the left */
    mathsDoor: [[106, 94], [252, 150], [252, 695], [106, 768]],
    doors: [[104, 96, 148, 670], [298, 176, 96, 494], [424, 226, 84, 378], [524, 266, 74, 294], [608, 300, 44, 224], [658, 316, 38, 184]]
  };
  function base() { return PATHS.art.replace(/v2\/math(-boys)?\/$/, 'v2/'); }
  var found = {};
  /* the painting if it has landed, else the placeholder; decoded before the beat shows it */
  function pic(name) {
    if (found[name]) return Promise.resolve(found[name]);
    var tryUrl = function (u) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { ok(u); }, function () { ok(u); }); }; i.onerror = no; i.src = u; }); };
    return tryUrl(base() + 'opening/' + name).catch(function () { return tryUrl(base() + 'opening-ph/' + name); }).then(function (u) { found[name] = u; return u; }, function () { return ''; });
  }
  Pact.pic = pic;
  function L(o) { return A.L(o); }
  function esc(s) { return A.esc(s); }
  function ar() { return A.lang() === 'ar'; }
  function later(s, f) { var t = gsap.delayedCall(s, f); timers.push(t); return t; }
  function clearTimers() { timers.forEach(function (t) { t.kill(); }); timers = []; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* a painting as a full-screen "cover" plate; children placed in the painting's own % coordinates */
  function plate(name, opt) {
    opt = opt || {};
    var sz = SIZES[name], W = layer.clientWidth, H = layer.clientHeight, s = Math.max(W / sz[0], H / sz[1]);
    if (opt.height) s = H / sz[1];
    if (opt.cropTop) s = Math.max(W / sz[0], H / (sz[1] * (1 - opt.cropTop)));
    var w = sz[0] * s, h = sz[1] * s, p = el('div', 'pplate');
    p.style.cssText = 'width:' + w + 'px;height:' + h + 'px;left:' + ((W - w) / 2) + 'px;top:' + (opt.cropTop ? H - h : (H - h) / 2) + 'px';
    var img = el('img'); img.alt = ''; img.src = found[name] || ''; img.draggable = false; p.appendChild(img);
    if (opt.mirror) img.style.transform = 'scaleX(-1)';
    p._s = s; p._w = w; p._h = h; p._sz = sz;
    return p;
  }
  function at(p, x, y) { return 'left:' + (x / p._sz[0] * 100) + '%;top:' + (y / p._sz[1] * 100) + '%'; }

  /* ---- the beat runner ("One Unbroken Walk"): each beat is one timeline. A tap anywhere snaps the running beat to its
     end (tl.progress(1)); once it has ended, a tap (or the beat's own timer) moves on. A line is never skipped unread:
     a tap that lands while it is still arriving only finishes it. ---- */
  var bt = null, nextF = null, leafing = false;
  function beat(tl, next, auto) {
    bt = tl; nextF = next || null;
    var go = function () { if (!next || nextF !== next) return; nextF = null; bt = null; next(); };
    tl.eventCallback('onComplete', function () { if (auto != null && next) later(auto, go); });
    return go;
  }
  function idle() { bt = null; nextF = null; }
  function tapAny(e) {
    if (leafing || e.target.closest('button') || layer.classList.contains('through')) return;
    Snd.unlock();
    if (bt && bt.progress() < 1) { bt.progress(1); return; }
    if (nextF) { var f = nextF; nextF = null; bt = null; f(); }
  }
  function readS(t) { return Math.min(3.2, Math.max(1.4, String(t).split(/\s+/).length * 0.16)); }

  /* ---- the Leaf Turn: an Alef-navy quarter circle pivots in from a bottom corner (bottom-right in Arabic) and covers
     the screen; while it is closed the thin ring draws and the teal dot moves on the clock; then it swings on and
     reveals the next scene. The one transition between scenes and between challenges. ---- */
  function leaf(o) {
    o = o || {};
    var app = document.getElementById('app'), W = app.clientWidth, H = app.clientHeight, R = Math.ceil(Math.hypot(W, H) * 1.1), sg = o.rtl ? -1 : 1, rm = o.rm != null ? o.rm : A.RM();
    var w = el('div', 'leafw' + (o.rtl ? ' rtl' : '')), lf = el('i', 'leafq'); w.dir = o.rtl ? 'rtl' : 'ltr';
    lf.style.cssText = 'width:' + R + 'px;height:' + R + 'px';
    var C = (2 * Math.PI * 80).toFixed(1), marks = '';
    (o.marks || []).forEach(function (m) { /* minute marks on the ten-minute dial (Western digits) */
      var t = m / 10 * 2 * Math.PI, x = 100 + 80 * Math.sin(t), y = 100 - 80 * Math.cos(t), lx = 100 + 64 * Math.sin(t), ly = 100 - 64 * Math.cos(t);
      marks += '<circle class="lm" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.2"/><text class="lt" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '">' + m + '</text>';
    });
    var c = el('div', 'leafc', '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="lr" cx="100" cy="100" r="80" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/>' + marks +
      '<g class="ld"><circle cx="100" cy="20" r="6"/></g></svg>' + (o.label ? '<div class="leaft">' + o.label + '</div>' : ''));
    if (o.aria) { w.setAttribute('role', 'status'); w.setAttribute('aria-label', o.aria); }
    w.append(lf, c); app.appendChild(w);
    var ring = c.querySelector('.lr'), dot = c.querySelector('.ld'), dv = { a: o.from || 0 };
    var setDot = function () { dot.setAttribute('transform', 'rotate(' + dv.a.toFixed(2) + ' 100 100)'); }; setDot();
    var phase = null; leafing = true; idle();
    w.addEventListener('pointerdown', function (e) { e.stopPropagation(); Snd.unlock(); if (phase && phase.progress() < 1) phase.progress(1); });
    return new Promise(function (ok) {
      var fin = function () { w.remove(); leafing = false; ok(); };
      var hold = o.hold || 0.35, to = o.to != null ? o.to : dv.a;
      var covered = function () {
        Promise.resolve(o.mid && o.mid()).then(function () {
          if (rm) { gsap.set(ring, { strokeDashoffset: 0 }); dv.a = to; setDot(); if (o.reveal) o.reveal(); phase = gsap.to(w, { opacity: 0, duration: 0.25, delay: Math.max(0.3, hold * 0.8), onComplete: fin }); return; }
          phase = gsap.timeline({ onComplete: fin })
            .to(c, { opacity: 1, duration: 0.12 }, 0)
            .to(ring, { strokeDashoffset: 0, duration: Math.min(0.3, hold), ease: 'power2.out' }, 0)
            .to(dv, { a: to, duration: Math.min(hold, 0.6), ease: 'power2.inOut', onUpdate: setDot }, Math.max(0, hold - Math.min(hold, 0.6)))
            .to(c, { opacity: 0, duration: 0.15 }, hold)
            .add(function () { if (o.reveal) o.reveal(); }, hold)
            .to(lf, { rotation: 90 * sg, duration: 0.5, ease: 'power3.out' }, hold);
        });
      };
      if (rm) { gsap.set(lf, { rotation: 0 }); gsap.set(c, { opacity: 1 }); phase = gsap.fromTo(w, { opacity: 0 }, { opacity: 1, duration: 0.2, onComplete: covered }); return; }
      gsap.set(c, { opacity: 0 });
      phase = gsap.fromTo(lf, { rotation: -90 * sg }, { rotation: 0, duration: 0.45, ease: 'power3.in', onComplete: covered });
    });
  }
  Pact.leaf = leaf;
  /* the clock of the morning, on the leaf's ring (a 60-minute dial: 7:15, 7:20, 7:28) */
  var CLOCK = { court: 90, karak: 120, corr: 168 };
  /* move to the next scene under the leaf: the old one goes, the new one is built while the screen is covered */
  function walk(build, from, to) {
    if (leafing) return; clearTimers(); idle(); var start = null;
    leaf({ rtl: ar(), from: from, to: to, mid: function () { start = build(); }, reveal: function () { if (start) start(); } });
  }
  function fresh(cls) {
    [].forEach.call(layer.querySelectorAll('.pscene'), function (x) { gsap.killTweensOf(x.querySelectorAll('*')); x.remove(); });
    var s = el('div', 'pscene ' + cls); layer.appendChild(s); cur = s; return s;
  }

  /* ---- the frame around the beats: language, skip ---- */
  function chrome(opt) {
    [].forEach.call(layer.querySelectorAll('.pchrome'), function (x) { x.remove(); });
    var c = el('div', 'pchrome');
    c.innerHTML = '<button type="button" class="plang">' + esc(L(UI.lang)) + '</button>' +
      (opt.skip ? '<button type="button" class="pskip">' + esc(L(UI.pSkip)) + '</button>' : '') +
      (opt.change ? '<div class="prow"><button type="button" class="pchange">' + esc(L(UI.pChange)) + '</button><button type="button" class="preplay">' + esc(L(UI.pReplay)) + '</button></div>' : '');
    layer.appendChild(c);
    c.querySelector('.plang').onclick = function (e) { e.stopPropagation(); if (leafing) return; A.setLang(ar() ? 'en' : 'ar'); clearTimers(); idle(); opt.redo(); };
    var sk = c.querySelector('.pskip');
    if (sk) { gsap.set(sk, { autoAlpha: 0 }); later(opt.skipAt != null ? opt.skipAt : 0, function () { gsap.to(sk, { autoAlpha: 1, duration: 0.3 }); }); sk.onclick = function (e) { e.stopPropagation(); Snd.unlock(); skip(); }; }
    var ch = c.querySelector('.pchange'); if (ch) ch.onclick = function (e) { e.stopPropagation(); Snd.sfx('pick'); walk(function () { return karak({ pick: true, back: true }); }, CLOCK.corr, CLOCK.karak); };
    var rp = c.querySelector('.preplay'); if (rp) rp.onclick = function (e) { e.stopPropagation(); Snd.unlock(); Snd.sfx('pick'); clearTimers(); idle(); intro = true; fresh('pblank'); courtyard(); }; /* the whole opening again, from the courtyard */
  }
  var intro = false;
  function skip() { if (leafing) return; if (A.Cls.known()) walk(corridor, CLOCK.court, CLOCK.corr); else walk(function () { return karak({ pick: true }); }, CLOCK.court, CLOCK.karak); }
  /* a dialogue band at the foot of the screen (its entrance is part of the beat's timeline) */
  function band(s, who, text, tapLine) {
    var b = el('div', 'pband', (who ? '<small>' + esc(who) + '</small>' : '') + '<p>' + esc(text) + '</p>' + (tapLine ? '<span class="ptap">' + esc(tapLine) + '</span>' : ''));
    b.dir = ar() ? 'rtl' : 'ltr'; s.appendChild(b);
    return b;
  }
  /* a piece of a plate's own painting, exactly in place (for a part that moves on its own: a shadow, a door handle) */
  function crop(p, x, y, w, h, mirror) {
    var s = p._s, img = p.querySelector('img'), d = el('div', 'pcrop'), i = el('i');
    d.style.cssText = 'left:' + x * s + 'px;top:' + y * s + 'px;width:' + w * s + 'px;height:' + h * s + 'px';
    i.style.backgroundImage = 'url("' + img.src + '")'; i.style.backgroundSize = p._w + 'px ' + p._h + 'px';
    i.style.backgroundPosition = (mirror ? -(p._sz[0] - x - w) * s : -x * s) + 'px ' + (-y * s) + 'px';
    if (mirror) i.style.transform = 'scaleX(-1)';
    d.appendChild(i); p.appendChild(d); return d;
  }
  /* the thin Alef ring with the teal dot, drawn in code */
  function ringSvg(a) { return '<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="lr" cx="100" cy="100" r="80"/><g class="ld" transform="rotate(' + a + ' 100 100)"><circle cx="100" cy="20" r="6"/></g></svg>'; }

  /* ---- 1. courtyard, Monday 7:15: the ring opens like an iris onto the morning; three depths push in ---- */
  function courtyard() {
    clearTimers(); idle();
    var s = fresh('pcourt'), W = layer.clientWidth, H = layer.clientHeight;
    var layered = !!(found['courtyard-plate.jpg'] && found['courtyard-fg.png']), back = layered ? 'courtyard-plate.jpg' : 'courtyard.jpg';
    var view = el('div', 'pview'); s.appendChild(view);
    /* sky (far), the school (middle; the sky is feathered out of it so the two can move apart), the foreground (near) */
    var sky = plate(back), mid = plate(back), fg = layered ? plate('courtyard-fg.png') : null;
    mid.classList.add('pmidl'); view.append(sky, mid); if (fg) view.appendChild(fg);
    /* the tree's shadow on the ground sways: a soft patch of the painting itself; on the layered art the shadow is in the
       foreground, so the foreground gets the exact soft hole the patch fills */
    var SH = [420, 985, 360, 140], shp = fg || mid, sh = crop(shp, SH[0], SH[1], SH[2], SH[3]); sh.classList.add('pshadow');
    if (fg) {
      var q = fg._s, im = fg.querySelector('img').style;
      im.webkitMaskImage = im.maskImage = 'linear-gradient(#000,#000),radial-gradient(ellipse 50% 50% at 50% 50%,#000 55%,transparent 100%)';
      im.webkitMaskSize = im.maskSize = '100% 100%,' + SH[2] * q + 'px ' + SH[3] * q + 'px';
      im.webkitMaskPosition = im.maskPosition = '0 0,' + SH[0] * q + 'px ' + SH[1] * q + 'px';
      im.webkitMaskRepeat = im.maskRepeat = 'no-repeat'; im.webkitMaskComposite = 'xor'; im.maskComposite = 'exclude';
    }
    var t = el('div', 'ptitle', '<h1 class="pmask"><span>' + esc(L(UI.pTitle)) + '</span></h1><small>' + esc(L(UI.pBrand)) + '</small><br><span class="pclock">' + (ar() ? '<b lang="ar">الاثنين <bdi dir="ltr">7:15</bdi></b>' : '<b lang="en" dir="ltr">Monday 7:15</b>') + '</span>');
    view.appendChild(t);
    var rg = el('div', 'pring', ringSvg(CLOCK.court)); s.appendChild(rg);
    chrome({ skip: true, skipAt: 2, redo: courtyard });
    s.addEventListener('pointerdown', function () { Snd.unlock(); Snd.amb('playground', 0.2); }, { once: true });
    var go = function () { Snd.unlock(); Snd.amb('staffroom', 0.18); Snd.sfx('cup'); walk(karak, CLOCK.court, CLOCK.karak); };
    if (A.RM()) {
      gsap.set(rg, { opacity: 0 });
      beat(gsap.timeline().fromTo(view, { opacity: 0 }, { opacity: 1, duration: 0.4 }), go, 2.4);
      return;
    }
    var pr = rg.getBoundingClientRect(), r0 = pr.width * 0.4, R75 = 0.75 * Math.hypot(W, H) / Math.SQRT2;
    [sky, mid, fg].forEach(function (x) { if (x) gsap.set(x, { transformOrigin: '50% 62%' }); });
    gsap.fromTo(sh, { skewX: -2 }, { skewX: 2, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 100%' });
    var tl = gsap.timeline()
      .set(view, { clipPath: 'circle(0% at 50% 50%)' })
      .from(rg, { opacity: 0, duration: 0.25 }, 0)
      .to(rg.querySelector('.ld'), { opacity: 0, duration: 0.2 }, 0.35)
      .to(view, { clipPath: 'circle(75% at 50% 50%)', duration: 0.65, ease: 'power3.out' }, 0.35)
      .to(rg.querySelector('.lr'), { attr: { r: 80 * R75 / r0 }, duration: 0.65, ease: 'power3.out' }, 0.35)
      .to(rg, { opacity: 0, duration: 0.3, ease: 'power1.in' }, 0.7)
      .fromTo(sky, { scale: 1 }, { scale: 1.03, duration: 3.5, ease: 'power1.out' }, 0.35)
      .fromTo(mid, { scale: 1 }, { scale: 1.07, duration: 3.5, ease: 'power1.out' }, 0.35)
      .from(t.querySelector('.pmask span'), { yPercent: 110, duration: 0.7, ease: 'expo.out' }, 0.75)
      .from(t.querySelectorAll('small, .pclock'), { y: 12, opacity: 0, duration: 0.5, ease: 'expo.out', stagger: 0.08 }, 0.95);
    if (fg) tl.fromTo(fg, { scale: 1, y: 0 }, { scale: 1.16, y: 18, duration: 3.5, ease: 'power1.out' }, 0.35);
    beat(tl, go, 0.25);
  }

  /* ---- 2. the karak table (no people): the pact line, then the two lanyards slide across the wood ---- */
  function karak(opt) {
    opt = opt || {};
    var s = fresh('pkarak'), p = plate('karak-table.jpg', { cropTop: 0.09 }); s.appendChild(p);
    var wisp = '<svg viewBox="0 0 40 90" aria-hidden="true"><path d="M20 88c-9-12 9-20 0-32s9-20 0-32" /></svg>', ws = [];
    [0, 1, 3].forEach(function (k) { var c = SPOT.cups[k], w = el('i', 'psteam', wisp); w.style.cssText = at(p, c[0], c[1]); p.appendChild(w); ws.push(w.querySelector('path')); });
    chrome({ skip: !opt.pick, redo: function () { karak(opt)(); } });
    return function start() {
      if (!A.RM()) ws.forEach(function (x, k) { gsap.fromTo(x, { y: 10, opacity: 0 }, { y: -18, opacity: 0.8, duration: 2.5, ease: 'sine.out', repeat: -1, delay: k * 0.83 }); });
      if (opt.pick) { lanyards(s, opt.back); return; }
      var b = band(s, '', L(UI.pLine)); /* no speaker and no address: nobody is seen before the wing is chosen */
      var tl = gsap.timeline().from(b, { y: A.RM() ? 0 : 30, opacity: 0, duration: A.RM() ? 0.2 : 0.5, ease: 'expo.out' }, 0.05);
      beat(tl, function () { if (A.Cls.forced && !intro) note(s); else lanyards(s); }, readS(L(UI.pLine)) * 0.45);
    };
  }

  /* ---- 3. the lanyards: which wing (sets the class) ---- */
  var LANY = [
    { c: 'f', wing: ["Girls' wing", 'قسم البنات'], t: ['Ms.', 'أستاذة'] },
    { c: 'm', wing: ["Boys' wing", 'قسم البنين'], t: ['Mr.', 'أستاذ'] }
  ];
  function lanyards(s, back) {
    clearTimers(); idle();
    var W = layer.clientWidth, H = layer.clientHeight, rm = A.RM();
    var row = el('div', 'plany'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', L(UI.pWing));
    LANY.forEach(function (o) {
      var b = el('button', 'plan ' + (o.c === 'f' ? 'girls' : 'boys'));
      b.type = 'button'; b.dataset.c = o.c; b.setAttribute('aria-label', o.wing[ar() ? 1 : 0] + ': ' + o.t[ar() ? 1 : 0]);
      b.innerHTML = '<i class="strap"></i><i class="clip"></i><span class="badge"><small><bdi lang="' + (ar() ? 'ar' : 'en') + '">' + o.wing[ar() ? 1 : 0] + '</bdi></small>' + (ar() ? '<b lang="ar">' + o.t[1] + '</b>' : '<b lang="en" dir="ltr">' + o.t[0] + '</b>') + '</span>';
      if (A.Cls.known() && A.Cls.get() === o.c) b.classList.add('pre'); /* the wing already known (?class or saved) glows */
      row.appendChild(b);
    });
    var q = el('div', 'pwingq', '<span>' + esc(L(UI.pWing)) + '</span>'); q.dir = ar() ? 'rtl' : 'ltr';
    s.append(row, q);
    /* on the wood, clear of the pact line if it is still there; the question just above them */
    var lr0 = layer.getBoundingClientRect(), bnd = s.querySelector('.pband'), bottom = bnd ? H - (bnd.getBoundingClientRect().top - lr0.top) + 14 : 150;
    var rh = Math.min(H * 0.44, H - bottom - 120);
    row.style.cssText = 'top:auto;bottom:' + bottom + 'px;height:' + rh + 'px';
    q.style.top = Math.max(64, H - bottom - rh - 46) + 'px';
    chrome({ skip: false, redo: function () { karak({ pick: true, back: back })(); } });
    var kids = [].slice.call(row.children), from = ar() ? 1 : -1; /* they slide in from the reading side */
    var tl = gsap.timeline();
    if (rm) tl.from([q, kids], { opacity: 0, duration: 0.25 });
    else tl.from(q, { opacity: 0, y: 8, duration: 0.3, ease: 'power2.out' }, 0)
      .from(kids, { x: from * W, rotation: from * -6, duration: 0.42, ease: 'expo.out', stagger: 0.07 }, 0);
    beat(tl, null); /* waits for a pick */
    kids.forEach(function (b, k) {
      b.onclick = function () {
        if (row.dataset.done) return; row.dataset.done = 1; idle(); tl.progress(1); Snd.unlock(); Snd.sfx('clip');
        A.Cls.set(b.dataset.c); A.setLang(A.lang()); A.warm();
        var other = kids[1 - k], next = function () { if (back) walk(corridor, CLOCK.karak, CLOCK.corr); else note(s); };
        if (rm) { gsap.to([other, q, b], { opacity: 0, duration: 0.3, onComplete: next }); return; }
        var r = b.getBoundingClientRect(), lr = layer.getBoundingClientRect(), ob = other.getBoundingClientRect().left > r.left ? 1 : -1;
        gsap.timeline({ onComplete: next })
          .to(q, { opacity: 0, duration: 0.2 }, 0)
          .to(other, { x: ob * W, rotation: ob * 8, duration: 0.42, ease: 'power2.in' }, 0)
          /* the chosen one lifts toward you, then goes down out of the frame (no badge stays on screen) */
          .to(b, { x: lr.left + lr.width / 2 - (r.left + r.width / 2), y: -H * 0.05, scale: 1.42, duration: 0.34, ease: 'back.out(1.3)' }, 0)
          .to(b, { y: H, duration: 0.38, ease: 'power2.in' }, 0.62);
      };
    });
  }

  /* ---- 4. the sticky-note promise slaps onto the thermos ---- */
  function note(s) {
    clearTimers(); idle();
    var p = s.querySelector('.pplate'), W = layer.clientWidth;
    [].forEach.call(s.querySelectorAll('.plany, .pband, .pwingq'), function (b) { gsap.to(b, { opacity: 0, duration: 0.25, onComplete: function () { b.remove(); } }); });
    var n = el('div', 'pnote', '<p>' + esc(L(UI.pNote)) + '</p>'); n.dir = ar() ? 'rtl' : 'ltr'; s.appendChild(n);
    /* on the thermos (SPOT.thermos), kept on screen */
    var nw = n.offsetWidth, nh = n.offsetHeight, tx = parseFloat(p.style.left) + SPOT.thermos[0] * p._s, ty = parseFloat(p.style.top) + SPOT.thermos[1] * p._s;
    n.style.left = Math.max(12, Math.min(W - nw - 12, tx - nw * 0.3)) + 'px'; n.style.top = Math.max(70, ty - nh * 0.35) + 'px';
    chrome({ skip: true, redo: function () { karak(); note(cur); } });
    Snd.sfx('paper');
    var tl = gsap.timeline();
    if (A.RM()) tl.from(n, { opacity: 0, duration: 0.25 }, 0.25);
    else tl.fromTo(n, { scale: 1.3, rotation: -16, opacity: 0 }, { scale: 1, rotation: -5, opacity: 1, duration: 0.32, ease: 'back.out(1.6)' }, 0.3);
    beat(tl, function () { A.markSaved(); walk(corridor, CLOCK.karak, CLOCK.corr); }, readS(L(UI.pNote)) * 0.75);
  }

  /* ---- 5. the corridor: the camera glides along the doors and stops on the Maths door; the bell rings ---- */
  /* the painted lever handle of the Maths door (corridor.jpg px): its crop and its pivot */
  var HANDLE = { x: 196, y: 468, w: 46, h: 30, px: 213, py: 485 };
  function corridor() {
    clearTimers(); idle(); Snd.amb('corridor', 0.2);
    var s = fresh('pcorr'), mir = ar(), p = plate('corridor.jpg', { height: true, mirror: mir }); s.appendChild(p);
    var W = layer.clientWidth, doors = SPOT.doors.map(function (d) { return mir ? [1200 - d[0] - d[2], d[1], d[2], d[3]] : d; });
    doors.forEach(function (d, k) {
      var maths = k === 0, tab = el('span', 'ptab' + (maths ? ' on' : ''), maths ? '<b>' + esc(L(UI.pSubjects[0])).replace(/^([^·]+) · /, '<bdi dir="ltr">$1</bdi> · ') + '</b>' : '<b>' + esc(L(UI.pSubjects[k])) + '</b><small>' + esc(L(UI.pSoon)) + '</small>');
      tab.style.cssText = at(p, d[0] + d[2] / 2, d[1] + d[3] * 0.24) + ';--k:' + Math.max(0.42, d[3] / 670).toFixed(2); tab.dir = mir ? 'rtl' : 'ltr'; p.appendChild(tab);
    });
    var md = doors[0], glow = el('i', 'pglow'); glow.style.cssText = at(p, md[0], md[1]) + ';width:' + (md[2] / 1200 * 100) + '%;height:' + (md[3] / 896 * 100) + '%'; p.appendChild(glow);
    var hit = el('button', 'pdoor'); hit.type = 'button'; hit.setAttribute('aria-label', L(UI.pMathsDoor)); hit.style.cssText = glow.style.cssText; p.appendChild(hit);
    /* the camera arrives from down the corridor and stops exactly on the Maths door */
    var cx = (md[0] + md[2] / 2) * p._s, target = Math.max(W - p._w, Math.min(0, W / 2 - cx)), from = mir ? 0 : W - p._w;
    gsap.set(p, { left: 0, x: A.RM() ? target : from });
    var bub = el('div', 'pbell', '<p>' + esc(L(UI.pBell)) + '</p>'); bub.dir = mir ? 'rtl' : 'ltr'; bub.style.cssText = at(p, md[0] + md[2] / 2, md[1] - 8); p.appendChild(bub); gsap.set(bub, { opacity: 0 });
    var tapL = el('div', 'pcorrtap', '<span>' + esc(L(UI.pDoor)) + '</span>'); s.appendChild(tapL); gsap.set(tapL, { opacity: 0 });
    chrome({ change: true, redo: function () { corridor()(); } });
    door = { p: p, s: s, mir: mir, glow: glow, bub: bub, tapL: tapL, hit: hit };
    var enter = function () {
      if (hit.disabled || leafing) return; hit.disabled = true; idle(); Snd.unlock(); clearTimers(); Snd.amb(null);
      makeLeaf(door);
      if (A.RM() || !door.handle) { A.enter(); return; }
      /* the handle dips first, then the door goes (through) */
      gsap.to(door.handle, { rotation: (mir ? -1 : 1) * 24, duration: 0.12, ease: 'power2.in', onComplete: function () { A.enter(); } });
    };
    hit.onclick = enter;
    return function start() {
      var tl = gsap.timeline();
      if (!A.RM()) tl.to(p, { x: target, duration: 0.9, ease: bezier(0.22, 1, 0.36, 1) }, 0);
      tl.add(function () { Snd.sfx('bell'); Snd.sfx('chatter'); }, A.RM() ? 0 : 0.75)
        .to(glow, { opacity: 1, duration: 0.5, ease: 'power1.out' }, A.RM() ? 0 : 0.8)
        .fromTo(bub, { opacity: 0, scale: A.RM() ? 1 : 0.6, y: A.RM() ? 0 : 8 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(1.6)' }, A.RM() ? 0 : 0.95)
        .to(tapL, { opacity: 1, duration: 0.4 }, A.RM() ? 0 : 1.3);
      tl.add(function () { if (!A.RM() && glow.isConnected) gsap.to(glow, { opacity: 0.55, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
      beat(tl, enter);
    };
  }
  /* the Maths door as its own leaf, cut from the corridor painting where it is, with its handle on a pivot */
  function makeLeaf(d) {
    if (d.leaf) return d.leaf;
    var p = d.p, s = p._s, img = p.querySelector('img');
    var q = SPOT.mathsDoor.map(function (c) { return [d.mir ? 1200 - c[0] : c[0], c[1]]; });
    var xs = q.map(function (c) { return c[0]; }), ys = q.map(function (c) { return c[1]; });
    var bx = Math.min.apply(null, xs), by = Math.min.apply(null, ys), bw = Math.max.apply(null, xs) - bx, bh = Math.max.apply(null, ys) - by;
    var lf = el('div', 'pleaf'), face = el('i');
    lf.style.cssText = 'left:' + bx * s + 'px;top:' + by * s + 'px;width:' + bw * s + 'px;height:' + bh * s + 'px;transform-origin:' + (d.mir ? '100%' : '0%') + ' 50%';
    face.style.backgroundImage = 'url("' + img.src + '")'; face.style.backgroundSize = p._w + 'px ' + p._h + 'px';
    face.style.backgroundPosition = (d.mir ? -(1200 - bx - bw) * s : -bx * s) + 'px ' + (-by * s) + 'px';
    if (d.mir) face.style.transform = 'scaleX(-1)';
    lf.style.clipPath = 'polygon(' + q.map(function (c) { return ((c[0] - bx) / bw * 100).toFixed(2) + '% ' + ((c[1] - by) / bh * 100).toFixed(2) + '%'; }).join(',') + ')';
    lf.appendChild(face);
    /* the handle: a patch of plain door hides the painted one; a crop of it turns on its pivot */
    var hx = d.mir ? 1200 - HANDLE.x - HANDLE.w : HANDLE.x, local = function (e, x, y, w, h, sx, sy) {
      e.style.cssText = 'position:absolute;left:' + (x - bx) * s + 'px;top:' + (y - by) * s + 'px;width:' + w * s + 'px;height:' + h * s + 'px;background-image:url("' + img.src + '");background-size:' + p._w + 'px ' + p._h + 'px;background-position:' + (d.mir ? -(1200 - sx - w) * s : -sx * s) + 'px ' + (-sy * s) + 'px' + (d.mir ? ';transform:scaleX(-1)' : '');
    };
    var patch = el('i', 'phpatch'), hw = el('b', 'phandle'), hi = el('i');
    local(patch, hx, HANDLE.y, HANDLE.w, HANDLE.h, HANDLE.x, HANDLE.y + 46); /* plain door, from just below the handle */
    hw.style.cssText = 'position:absolute;left:' + (hx - bx) * s + 'px;top:' + (HANDLE.y - by) * s + 'px;width:' + HANDLE.w * s + 'px;height:' + HANDLE.h * s + 'px;transform-origin:' + ((d.mir ? 1200 - HANDLE.px - hx : HANDLE.px - hx) * s) + 'px ' + ((HANDLE.py - HANDLE.y) * s) + 'px';
    local(hi, hx, HANDLE.y, HANDLE.w, HANDLE.h, HANDLE.x, HANDLE.y); hi.style.left = '0'; hi.style.top = '0';
    hw.appendChild(hi); lf.append(patch, hw);
    p.style.perspective = (bw * s * 6) + 'px'; p.style.perspectiveOrigin = ((bx + bw / 2) / 1200 * 100) + '% ' + ((by + bh / 2) / 896 * 100) + '%';
    p.appendChild(lf);
    d.leaf = lf; d.handle = hw; d.box = [bx, by, bw, bh];
    return lf;
  }

  /* ---- 5b. through the door: one tap, one move. The painted door is cut out of the corridor so the class (already
     built behind the overlay) shows through it; a leaf cut from the same painting swings open on its hinge while the
     camera dollies through the doorway and the class grows to fill the screen. ---- */
  var door = null;
  /* CSS cubic-bezier as a GSAP ease (x solved by Newton steps, then bisection) */
  function bezier(x1, y1, x2, y2) {
    var B = function (t, a, b) { return 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t; };
    var dB = function (t, a, b) { return 3 * a * (1 - t) * (1 - t) + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t; };
    return function (x) {
      if (x <= 0 || x >= 1) return x;
      var t = x;
      for (var i = 0; i < 6; i++) { var e = B(t, x1, x2) - x, dv = dB(t, x1, x2); if (Math.abs(e) < 1e-5) break; if (Math.abs(dv) < 1e-6) break; t -= e / dv; }
      if (t < 0 || t > 1 || Math.abs(B(t, x1, x2) - x) > 1e-3) { var lo = 0, hi = 1; t = x; for (var j = 0; j < 30; j++) { if (B(t, x1, x2) < x) lo = t; else hi = t; t = (lo + hi) / 2; } }
      return B(t, y1, y2);
    };
  }
  function through(classEl) {
    var d = door; if (!d || !d.p.isConnected) { layer.parentNode.innerHTML = ''; return Promise.resolve(); }
    var p = d.p, s = p._s, img = p.querySelector('img'), app = layer.parentNode.parentNode;
    var lf = makeLeaf(d), bx = d.box[0], by = d.box[1], bw = d.box[2], bh = d.box[3];
    var pct = function (c) { return (c[0] / 1200 * 100).toFixed(3) + '% ' + (c[1] / 896 * 100).toFixed(3) + '%'; };
    /* the hole: the corridor painting minus the door outline (even-odd), so whatever is behind the overlay shows */
    /* (the clip is applied before the painting's RTL mirror, so it takes the unmirrored outline) */
    var hole = 'polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,' + SPOT.mathsDoor.map(pct).join(',') + ',' + pct(SPOT.mathsDoor[0]) + ')';
    img.style.clipPath = hole; img.style.webkitClipPath = hole;
    layer.classList.add('through'); [].forEach.call(layer.querySelectorAll('.pchrome'), function (c) { c.remove(); });
    gsap.killTweensOf([d.glow, d.bub, d.tapL]); gsap.set([d.glow, d.hit], { autoAlpha: 0 });
    [].forEach.call(p.querySelectorAll('.ptab'), function (t) { gsap.to(t, { opacity: 0, duration: 0.15 }); });
    gsap.to([d.bub, d.tapL], { opacity: 0, duration: 0.15 });
    var cxp = (bx + bw / 2) * s, cyp = (by + bh / 2) * s, pr = p.getBoundingClientRect(), ar0 = app.getBoundingClientRect();
    var ox = pr.left - ar0.left + cxp, oy = pr.top - ar0.top + cyp; /* the door centre on screen */
    Snd.sfx('creak');
    return new Promise(function (ok) {
      var done = function () { layer.parentNode.innerHTML = ''; door = null; gsap.set(classEl, { clearProps: 'transform' }); ok(); };
      if (A.RM()) { gsap.set(lf, { autoAlpha: 0 }); if (classEl._wake) classEl._wake(); gsap.to(layer, { opacity: 0, duration: 0.3, onComplete: done }); return; }
      gsap.set(classEl, { scale: 0.88, transformOrigin: ox + 'px ' + oy + 'px' });
      /* one move: the leaf swings, the camera dollies through the doorway, the corridor only fades in the last 180 ms,
         and the class (already behind it) settles; the laptops wake as it lands */
      gsap.timeline({ onComplete: done })
        .to(lf, { rotationY: d.mir ? 82 : -82, duration: 0.48, ease: bezier(0.22, 1, 0.36, 1) }, 0)
        .to(p, { scale: 4.2, transformOrigin: cxp + 'px ' + cyp + 'px', duration: 0.62, ease: 'power3.inOut' }, 0.1)
        .to(classEl, { scale: 1, duration: 0.62, ease: 'power3.inOut' }, 0.1)
        .to(layer, { opacity: 0, duration: 0.18, ease: 'power1.in' }, 0.54)
        .add(function () { if (classEl._wake) classEl._wake(); }, 0.5);
    });
  }
  Pact.through = function (el) { return through(el); };

  /* ---- 6. into class: the class painting in the top of the screen, the teacher cut-out at the board ---- */
  /* the painted whiteboard is blank: the game writes on it. Its inner corners in the painting (image px, TL TR BR BL),
     and a CSS matrix3d that lays a flat w x h box onto that quad (a projective map, so the writing sits in the wall's perspective) */
  var BOARD = [[50, 154], [277, 270], [277, 490], [50, 552]];
  function quad(w, h, q) {
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
    a /= w; d /= w; g /= w; b /= h; e /= h; hh /= h;
    return 'matrix3d(' + [a, d, 0, g, b, e, 0, hh, 0, 0, 1, 0, x0, y0, 0, 1].map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }
  /* what is on the board: the balance and the equation, in the teacher's marker (Western digits; x is س in Arabic) */
  function boardInk() {
    var a = ar(), eq = a ? toArabicMaths('x + 5 = 12') : 'x + 5 = 12';
    return '<div class="pwb">' + boardHead() + '<div class="pbal">' + (Stage.balance ? Stage.balance(a) : '') + '</div><b dir="' + (a ? 'rtl' : 'ltr') + '">' + eq + '</b></div>';
  }
  /* the date and the lesson title, in the teacher's marker, in the current language only (drawn in when the class arrives) */
  var MONTHS = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] };
  function boardHead() {
    var a = ar(), d = new Date(), date = d.getDate() + ' ' + MONTHS[a ? 'ar' : 'en'][d.getMonth()];
    var at = a ? ' x="306" direction="rtl"' : ' x="20"';
    return '<svg class="phead" viewBox="0 0 328 72" aria-hidden="true"><text class="pd"' + at + ' y="22">' + esc(date) + '</text><text class="pt"' + at + ' y="60">' + esc(L(UI.boardTitle)) + '</text></svg>';
  }
  /* the sunlight on the floor: long and low at 7:30, shorter and further in at each chapter, until noon */
  var sunI = 0;
  function sunSet(el, i, dur) {
    var k = Math.min(i, 4);
    var v = { x: k * 34, scaleY: 1 - k * 0.16, skewX: -28 + k * 6, opacity: 0.5 + k * 0.05 };
    if (dur && !A.RM()) gsap.to(el, Object.assign({ duration: dur, ease: 'sine.inOut' }, v)); else gsap.set(el, v);
  }
  Pact.sun = function (i) { sunI = i; [].forEach.call(document.querySelectorAll('.psun'), function (e) { sunSet(e, i, 1.2); }); };
  function clsName() { return A.Cls.get() === 'm' ? 'boys' : 'girls'; }
  function classUrl() { return Pact.url('class-' + clsName() + '.jpg'); }
  function classScene(app) {
    var n = clsName(), t = n === 'boys' ? 'teacher-saeed.png' : 'teacher-sara.png';
    var s = el('div', 'pclass'), W = app.clientWidth, H = app.clientHeight, top = H * 0.62, sc = top / 896, w = 1200 * sc;
    var p = el('div', 'pplate'); p.style.cssText = 'width:' + w + 'px;height:' + top + 'px;top:0;left:0';
    var img = el('img'); img.alt = ''; img.src = classUrl(); p.appendChild(img);
    var tw = el('img', 'pteach'); tw.alt = ''; tw.src = found[t] || ''; p.appendChild(tw);
    var th = top * 0.58; tw.style.cssText = 'height:' + th + 'px;left:' + (w * 0.335) + 'px;top:' + (top * 0.88 - th) + 'px'; /* beside the whiteboard, in front of the screen */
    /* the writing on the whiteboard, laid onto the painted board (behind the teacher) */
    var BW = 400, BH = 300, ink = el('div', 'pink', boardInk()); ink.style.cssText = 'width:' + BW + 'px;height:' + BH + 'px;transform:' + quad(BW, BH, BOARD.map(function (c) { return [c[0] * sc, c[1] * sc]; }));
    p.insertBefore(ink, tw);
    p._s = sc; p._w = w; p._h = top; p._sz = [1200, 896];
    /* the sunlight patch on the floor (a code overlay: transform and opacity only) */
    var sun = el('i', 'psun'); sun.style.cssText = 'left:' + 120 * sc + 'px;top:' + 640 * sc + 'px;width:' + 440 * sc + 'px;height:' + 250 * sc + 'px'; p.insertBefore(sun, ink); sunSet(sun, sunI);
    /* the laptops: their screens wake as the class arrives (60 ms apart) */
    var LAPS = [[736, 497, 46], [785, 515, 62], [862, 560, 80], [965, 600, 124]], laps = LAPS.map(function (q) {
      var e = el('i', 'plap'); e.style.cssText = 'left:' + (q[0] - q[2] / 2) * sc + 'px;top:' + (q[1] - q[2] * 0.35) * sc + 'px;width:' + q[2] * sc + 'px;height:' + q[2] * 0.7 * sc + 'px'; p.appendChild(e); return e;
    });
    s.appendChild(p); app.insertBefore(s, document.getElementById('hud'));
    /* the camera: from the teacher at the board toward the students */
    var x0 = Math.min(0, Math.max(W - w, -34 * sc)), x1 = Math.max(W - w, x0 - W * 0.1); /* the whole board in view, then a slow drift */
    gsap.set(p, { x: x0 });
    if (!A.RM()) {
      gsap.to(p, { x: x1, duration: 14, ease: 'sine.inOut' });
      gsap.fromTo(tw, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'expo.out', delay: 0.5 });
      gsap.to(tw, { y: -3, scaleY: 1.008, transformOrigin: '50% 100%', duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 });
    }
    /* where each student sits in the painting (1200 x 896 px; the front row is nearest the camera) */
    /* measured on each painting: face centre and a head size (headTop = y - 1.55 r) */
    var SEAT = n === 'boys' ? { dana: [1065, 497, 30], meera: [967, 475, 28], alya: [855, 447, 19], shaikha: [787, 442, 19] }
      : { dana: [1065, 495, 30], meera: [967, 480, 28], alya: [852, 452, 20], shaikha: [790, 447, 19] };
    /* each student breathes: a feathered piece of the painting around them, scale 1 to 1.01, out of phase */
    var breath = Object.keys(SEAT).map(function (k, j) {
      var q = SEAT[k], c = crop(p, q[0] - 3 * q[2], q[1] - 2.2 * q[2], 6 * q[2], 6.6 * q[2]); c.classList.add('pbreath');
      if (!A.RM()) gsap.to(c, { scale: 1.01, duration: 1.4 + j * 0.17, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: j * 0.45, transformOrigin: '50% 100%' });
      return c;
    });
    var heads = ink.querySelectorAll('.phead text'), woke = false, wrote = false;
    s._wake = function () {
      if (woke) return; woke = true;
      if (A.RM()) gsap.set(laps, { opacity: 0.6 }); else gsap.to(laps, { opacity: 0.6, duration: 0.35, ease: 'power2.out', stagger: 0.06 });
    };
    /* the marker writes the date, then the title (stroke first, then the ink fills), when the camera is on the board */
    var write = function () {
      if (wrote) return; wrote = true;
      /* re-set the text so it is laid out with the loaded marker font (else Chrome can drop the first glyph) */
      [].forEach.call(heads, function (t) { t.textContent = t.textContent; });
      if (A.RM()) { gsap.set(heads, { fillOpacity: 1, strokeOpacity: 0 }); return; }
      gsap.timeline({ delay: 0.1 })
        .fromTo(heads, { strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1.0, ease: 'power1.inOut', stagger: 0.3 })
        .to(heads, { fillOpacity: 1, duration: 0.3, stagger: 0.15 }, 0.9)
        .to(heads, { strokeOpacity: 0, duration: 0.3 }, 1.2);
    };
    var lit = null;
    return { el: s, write: write,
      /* the camera: 'teacher' (at the board) or 'kids' (the rows) */
      look: function (where, dur) {
        var x = where === 'kids' ? Math.max(W - w, W * 0.98 - 1110 * sc) : x0;
        gsap.killTweensOf(p, 'x,scale'); gsap.set(p, { scale: 1 });
        if (Math.abs(gsap.getProperty(p, 'x') - x) < 2) return Promise.resolve();
        if (A.RM() || !dur) { gsap.set(p, { x: x }); return Promise.resolve(); }
        return new Promise(function (ok) { gsap.to(p, { x: x, duration: dur, ease: 'power2.inOut', onComplete: ok }); });
      },
      /* a student's head on screen (the same room in both languages, never mirrored); the teacher from the cut-out itself */
      spot: function (who) {
        var px = gsap.getProperty(p, 'x');
        if (who === 'sara') { var r = tw.getBoundingClientRect(), a = app.getBoundingClientRect(); return { x: r.left - a.left + r.width * 0.5, y: r.top - a.top + r.height * 0.12, r: r.width * 0.2 }; }
        var q = SEAT[who]; if (!q) return null;
        return { x: px + q[0] * sc, y: q[1] * sc, r: q[2] * sc };
      },
      top: top,
      /* the board lights up: Present Mode is on (a glow over the painted board; the words are the game's) */
      board: function (label) {
        if (lit) return; lit = el('div', 'pboard'); lit.style.cssText = 'width:' + BW + 'px;height:' + BH + 'px;transform:' + quad(BW, BH, BOARD.map(function (c) { return [c[0] * sc, c[1] * sc]; }));
        var tag = el('b', 'pbtag', esc(label)); tag.style.cssText = 'left:' + (BOARD[0][0] * sc) + 'px;top:' + (BOARD[0][1] * sc - 6) + 'px';
        p.insertBefore(lit, ink); p.insertBefore(tag, tw);
        if (!A.RM()) gsap.from([lit, tag], { opacity: 0, duration: 0.6, ease: 'power2.out' });
      },
      shake: function () { }, /* no shake on a miss: the room just dims (feedback grammar) */
      leave: function () { return new Promise(function (ok) { gsap.to(s, { opacity: 0, duration: A.RM() ? 0.3 : 0.5, onComplete: function () { gsap.killTweensOf([p, tw].concat(breath)); s.remove(); ok(); } }); }); } };
  }
  Pact.classUrl = classUrl;
  Pact.url = function (name) { return found[name] || base() + 'opening/' + name; };
  Pact.api = function (api) { A = api; };
  Pact.classScene = classScene;
  Pact.prepClass = function () { return Promise.all(['class-' + clsName() + '.jpg', clsName() === 'boys' ? 'teacher-saeed.png' : 'teacher-sara.png'].map(pic)); };

  function start(api) {
    A = api; layer = $('overlay'); layer.innerHTML = ''; cur = null;
    var lay = el('div', 'pact'); layer.appendChild(lay); layer = lay;
    var need = ['courtyard.jpg', 'karak-table.jpg', 'corridor.jpg', 'class-girls.jpg', 'class-boys.jpg', 'teacher-sara.png', 'teacher-saeed.png', 'courtyard-plate.jpg', 'courtyard-fg.png'];
    lay.addEventListener('pointerup', tapAny);
    intro = /[?&]intro=1(&|$)/.test(location.search); /* ?intro=1: always the full opening, from the courtyard */
    var returning = !intro && A.saved() && A.Cls.known();
    return Promise.all(need.map(pic)).then(function () { if (returning) corridor()(); else courtyard(); });
  }
  function $(id) { return document.getElementById(id); }
  function Pact() { }
  Pact.start = start;
  window.Pact = Pact;
})();
