/* The opening, "The First-Ten Pact": Monday 7:15. A courtyard, a staffroom pact over karak, the wing lanyard
   (Ms./Mr.), a sticky-note promise, then the corridor of six doors; the Maths door leads into the UAE door.
   Paintings: public/quest/art/v2/opening/ (placeholders in opening-ph/ until the paintings land).
   Returning players start at the corridor. Skip from 2 s. Reduced motion: crossfades only. */
(function () {
  var A = null; /* the game's api: L, lang, setLang, esc, RM, enter, saved, markSaved, warm */
  var layer = null, timers = [], cur = null, fit = {};
  var SIZES = { 'teacher-sara.png': [350, 700], 'teacher-saeed.png': [318, 700], 'courtyard.jpg': [896, 1200], 'karak-table.jpg': [896, 1200], 'corridor.jpg': [1200, 896], 'class-girls.jpg': [1200, 896], 'class-boys.jpg': [1200, 896] };
  /* where things sit in the paintings (image px); recalibrated when the real paintings land */
  var SPOT = {
    cups: [[421, 516], [475, 276], [618, 204], [788, 504]], thermos: [284, 360],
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

  /* ---- the frame around the beats: language, skip ---- */
  function scene(cls) {
    var s = el('div', 'pscene ' + cls); layer.appendChild(s);
    var prev = cur; cur = s;
    if (prev) gsap.to(prev, { opacity: 0, duration: A.RM() ? 0.3 : 0.6, ease: 'power1.inOut', onComplete: function () { prev.remove(); } });
    gsap.fromTo(s, { opacity: 0 }, { opacity: 1, duration: A.RM() ? 0.3 : 0.6, ease: 'power1.inOut' });
    return s;
  }
  function chrome(opt) {
    [].forEach.call(layer.querySelectorAll('.pchrome'), function (x) { x.remove(); });
    var c = el('div', 'pchrome');
    c.innerHTML = '<button type="button" class="plang">' + esc(L(UI.lang)) + '</button>' +
      (opt.skip ? '<button type="button" class="pskip">' + esc(L(UI.pSkip)) + '</button>' : '') +
      (opt.change ? '<div class="prow"><button type="button" class="pchange">' + esc(L(UI.pChange)) + '</button><button type="button" class="preplay">' + esc(L(UI.pReplay)) + '</button></div>' : '');
    layer.appendChild(c);
    c.querySelector('.plang').onclick = function (e) { e.stopPropagation(); A.setLang(ar() ? 'en' : 'ar'); opt.redo(); };
    var sk = c.querySelector('.pskip');
    if (sk) { gsap.set(sk, { autoAlpha: 0 }); later(2, function () { gsap.to(sk, { autoAlpha: 1, duration: 0.3 }); }); sk.onclick = function (e) { e.stopPropagation(); Snd.unlock(); skip(); }; }
    var ch = c.querySelector('.pchange'); if (ch) ch.onclick = function (e) { e.stopPropagation(); Snd.sfx('pick'); lanyards(true); };
    var rp = c.querySelector('.preplay'); if (rp) rp.onclick = function (e) { e.stopPropagation(); Snd.unlock(); Snd.sfx('pick'); clearTimers(); intro = true; courtyard(); }; /* the whole opening again, from the courtyard */
  }
  var intro = false;
  function skip() { clearTimers(); if (A.Cls.known()) corridor(); else lanyards(); }
  /* a dialogue band at the foot of the screen */
  function band(s, who, text, tapLine) {
    var b = el('div', 'pband', (who ? '<small>' + esc(who) + '</small>' : '') + '<p>' + esc(text) + '</p>' + (tapLine ? '<span class="ptap">' + esc(tapLine) + '</span>' : ''));
    b.dir = ar() ? 'rtl' : 'ltr'; s.appendChild(b);
    if (!A.RM()) gsap.from(b, { y: 30, opacity: 0, duration: 0.5, ease: 'expo.out', delay: 0.3 });
    return b;
  }
  function onTap(s, f, guard) { var armed = false; later(guard == null ? 0.5 : guard, function () { armed = true; }); s.addEventListener('pointerup', function (e) { if (!armed || e.target.closest('button')) return; armed = false; Snd.unlock(); f(); }); }

  /* ---- 1. courtyard, Monday 7:15 ---- */
  function courtyard() {
    clearTimers(); var s = scene('pcourt'), p = plate('courtyard.jpg'); s.appendChild(p);
    s.appendChild(el('i', 'pflare'));
    var dust = el('div', 'pdust'); for (var k = 0; k < 12; k++) dust.appendChild(el('i')); s.appendChild(dust);
    var t = el('div', 'ptitle', '<h1>' + esc(L(UI.pTitle)) + '</h1><h2 lang="' + (ar() ? 'en' : 'ar') + '">' + esc((ar() ? UI.pTitle.en : UI.pTitle.ar)) + '</h2><small>' + esc(L(UI.pBrand)) + '</small><br><span class="pclock"><b lang="ar">الاثنين ٧:١٥</b><i>·</i><b lang="en" dir="ltr">Monday 7:15</b></span>');
    s.appendChild(t);
    chrome({ skip: true, redo: courtyard });
    if (!A.RM()) {
      gsap.fromTo(p, { scale: 1 }, { scale: 1.08, duration: 8, ease: 'none', transformOrigin: '50% 60%' });
      gsap.to(s.querySelector('.pflare'), { opacity: 0.75, scale: 1.12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      [].forEach.call(dust.children, function (d) {
        gsap.set(d, { left: gsap.utils.random(5, 95) + '%', top: gsap.utils.random(10, 80) + '%', scale: gsap.utils.random(0.5, 1.2), opacity: 0 });
        gsap.to(d, { x: gsap.utils.random(-30, 30), y: gsap.utils.random(-60, -20), opacity: gsap.utils.random(0.4, 0.9), duration: gsap.utils.random(3, 6), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: gsap.utils.random(0, 2) });
      });
      gsap.from(t.children, { y: 18, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.12, delay: 0.4 });
    }
    var go = function () { Snd.unlock(); Snd.amb('staffroom', 0.18); Snd.sfx('cup'); karak(); };
    s.addEventListener('pointerdown', function () { Snd.unlock(); Snd.amb('playground', 0.2); }, { once: true });
    later(6, go); onTap(s, go, 0.6);
  }

  /* ---- 2. the karak table, first person: the pact ---- */
  function karak() {
    clearTimers(); var s = scene('pkarak'), p = plate('karak-table.jpg', { cropTop: 0.09 }); s.appendChild(p);
    var steam = '<svg viewBox="0 0 40 90" aria-hidden="true"><path d="M20 88c-9-12 9-20 0-32s9-20 0-32" /><path d="M10 88c-7-10 7-17 0-27s7-17 0-27" /><path d="M30 88c-7-10 7-17 0-27s7-17 0-27" /></svg>';
    SPOT.cups.forEach(function (c) { var w = el('i', 'psteam', steam); w.style.cssText = at(p, c[0], c[1]); p.appendChild(w); });
    if (!A.RM()) [].forEach.call(p.querySelectorAll('.psteam path'), function (x, k) { gsap.fromTo(x, { y: 10, opacity: 0 }, { y: -18, opacity: 0.8, duration: 2.4, ease: 'sine.out', repeat: -1, delay: k * 0.5, yoyo: false }); });
    band(s, L(UI.pWho), L(UI.pLine), L(UI.tap));
    chrome({ skip: true, redo: karak });
    onTap(s, function () { if (A.Cls.forced && !intro) note(); else lanyards(); }, 0.8); /* ?intro=1: the lanyard beat plays even when ?class is set */
  }

  /* ---- 3. the lanyards: which wing (sets the class) ---- */
  var LANY = [
    { c: 'f', wing: ["Girls' wing", 'قسم البنات'], t: ['Ms.', 'أستاذة'] },
    { c: 'm', wing: ["Boys' wing", 'قسم البنين'], t: ['Mr.', 'أستاذ'] }
  ];
  function lanyards(fromCorridor) {
    clearTimers();
    var s = cur && cur.classList.contains('pkarak') && !fromCorridor ? cur : scene('pkarak');
    if (!s.querySelector('.pplate')) s.appendChild(plate('karak-table.jpg', { cropTop: 0.09 }));
    [].forEach.call(s.querySelectorAll('.pband'), function (b) { gsap.to(b, { opacity: 0, duration: 0.25, onComplete: function () { b.remove(); } }); });
    var row = el('div', 'plany'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', L(UI.pWing));
    LANY.forEach(function (o) {
      var b = el('button', 'plan ' + (o.c === 'f' ? 'girls' : 'boys'));
      b.type = 'button'; b.dataset.c = o.c; b.setAttribute('aria-label', o.wing[ar() ? 1 : 0] + ': ' + o.t[ar() ? 1 : 0]);
      b.innerHTML = '<i class="strap"></i><i class="clip"></i><span class="badge"><small><bdi lang="en">' + o.wing[0] + '</bdi> · <bdi lang="ar">' + o.wing[1] + '</bdi></small><b lang="ar">' + o.t[1] + '</b><b lang="en" dir="ltr">' + o.t[0] + '</b></span>';
      if (A.Cls.known() && A.Cls.get() === o.c) b.classList.add('pre'); /* the wing already known (?class or saved) glows */
      row.appendChild(b);
    });
    s.appendChild(row);
    var q = band(s, '', L(UI.pWing));
    chrome({ skip: false, redo: function () { lanyards(fromCorridor); } });
    var kids = [].slice.call(row.children);
    if (!A.RM()) gsap.from(kids, { yPercent: -120, rotation: function (k) { return k ? 8 : -8; }, duration: 0.9, ease: 'expo.out', stagger: 0.12 });
    kids.forEach(function (b, k) {
      b.onclick = function () {
        if (row.dataset.done) return; row.dataset.done = 1; Snd.unlock(); Snd.sfx('clip');
        A.Cls.set(b.dataset.c); A.setLang(A.lang()); A.warm();
        var other = kids[1 - k], dir = (k ? 1 : -1) * (ar() ? -1 : 1);
        if (A.RM()) { gsap.to(other, { opacity: 0, duration: 0.3 }); }
        else {
          var ob = other.getBoundingClientRect().left > b.getBoundingClientRect().left;
          gsap.to(other, { xPercent: ob ? 160 : -160, opacity: 0, rotation: k ? -12 : 12, duration: 0.5, ease: 'power2.in' });
          var r = b.getBoundingClientRect(), lr = layer.getBoundingClientRect();
          gsap.to(b, { scale: 1.25, y: -20, x: lr.left + lr.width / 2 - (r.left + r.width / 2), duration: 0.5, ease: 'power3.out' });
          gsap.fromTo(b, { rotation: dir * 10 }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1, 0.4)' });
        }
        gsap.to(q, { opacity: 0, duration: 0.2 });
        later(A.RM() ? 0.5 : 1.1, function () { if (fromCorridor) corridor(); else note(); });
      };
    });
  }

  /* ---- 4. the sticky-note promise on the thermos ---- */
  function note() {
    clearTimers();
    var s = cur && cur.classList.contains('pkarak') ? cur : scene('pkarak');
    if (!s.querySelector('.pplate')) s.appendChild(plate('karak-table.jpg', { cropTop: 0.09 }));
    var p = s.querySelector('.pplate');
    [].forEach.call(s.querySelectorAll('.plany, .pband'), function (b) { gsap.to(b, { opacity: 0, duration: 0.3, onComplete: function () { b.remove(); } }); });
    var n = el('div', 'pnote', '<p>' + esc(L(UI.pNote)) + '</p>'); n.dir = ar() ? 'rtl' : 'ltr'; s.appendChild(n);
    var tap = el('span', 'pnotetap', esc(L(UI.tap))); s.appendChild(tap);
    chrome({ skip: true, redo: note });
    if (!A.RM()) {
      gsap.fromTo(n, { rotation: -22, scale: 1.12, y: -40, opacity: 0, transformOrigin: '20% 0%' }, { rotation: -6, scale: 1, y: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.4)', delay: 0.15 });
      gsap.from(tap, { opacity: 0, duration: 0.4, delay: 1.2 });
    }
    Snd.sfx('paper');
    onTap(s, function () { A.markSaved(); corridor(); }, 0.9);
  }

  /* ---- 5. the corridor: six doors; the Maths door glows when the bell rings ---- */
  function corridor() {
    clearTimers(); Snd.amb('corridor', 0.2);
    var s = scene('pcorr'), mir = ar(), p = plate('corridor.jpg', { height: true, mirror: mir }); s.appendChild(p);
    var W = layer.clientWidth, doors = SPOT.doors.map(function (d) { return mir ? [1200 - d[0] - d[2], d[1], d[2], d[3]] : d; });
    doors.forEach(function (d, k) {
      var maths = k === 0, tab = el('span', 'ptab' + (maths ? ' on' : ''), maths ? '<b>' + esc(L(UI.pSubjects[0])).replace(/^([^·]+) · /, '<bdi dir="ltr">$1</bdi> · ') + '</b>' : '<b>' + esc(L(UI.pSubjects[k])) + '</b><small>' + esc(L(UI.pSoon)) + '</small>');
      tab.style.cssText = at(p, d[0] + d[2] / 2, d[1] + d[3] * 0.24) + ';--k:' + Math.max(0.42, d[3] / 670).toFixed(2); tab.dir = mir ? 'rtl' : 'ltr'; p.appendChild(tab);
    });
    var md = doors[0], glow = el('i', 'pglow'); glow.style.cssText = at(p, md[0], md[1]) + ';width:' + (md[2] / 1200 * 100) + '%;height:' + (md[3] / 896 * 100) + '%'; p.appendChild(glow);
    var hit = el('button', 'pdoor'); hit.type = 'button'; hit.setAttribute('aria-label', L(UI.pMathsDoor)); hit.style.cssText = glow.style.cssText; p.appendChild(hit);
    /* the camera: the far doors first, then it settles on the Maths door */
    var cx = (md[0] + md[2] / 2) * p._s, target = Math.max(W - p._w, Math.min(0, W / 2 - cx)), from = mir ? 0 : W - p._w;
    gsap.set(p, { left: 0, x: A.RM() ? target : from });
    var bub = el('div', 'pbell', '<p>' + esc(L(UI.pBell)) + '</p>'); bub.dir = mir ? 'rtl' : 'ltr'; bub.style.cssText = at(p, md[0] + md[2] / 2, md[1] - 8); p.appendChild(bub); gsap.set(bub, { opacity: 0 });
    var tapL = el('div', 'pcorrtap', '<span>' + esc(L(UI.pDoor)) + '</span>'); s.appendChild(tapL); gsap.set(tapL, { opacity: 0 });
    chrome({ change: true, redo: corridor });
    var ring = function () {
      Snd.sfx('bell'); Snd.sfx('chatter');
      gsap.to(glow, { opacity: 1, duration: 0.6, ease: 'power1.out' });
      if (!A.RM()) gsap.to(glow, { opacity: 0.55, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.6 });
      gsap.fromTo(bub, { opacity: 0, scale: 0.6, y: 8 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'back.out(2)', delay: 0.4 });
      gsap.to(tapL, { opacity: 1, duration: 0.4, delay: 1.0 });
    };
    if (A.RM()) ring(); else gsap.to(p, { x: target, duration: 2.4, ease: 'power2.inOut', delay: 0.3, onComplete: ring });
    door = { p: p, s: s, mir: mir, glow: glow, bub: bub, tapL: tapL, hit: hit };
    var enter = function () { if (hit.disabled) return; hit.disabled = true; Snd.unlock(); clearTimers(); Snd.amb(null); A.enter(); };
    hit.onclick = enter; onTap(s, enter, A.RM() ? 0.5 : 2.8);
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
    var q = SPOT.mathsDoor.map(function (c) { return [d.mir ? 1200 - c[0] : c[0], c[1]]; });
    var xs = q.map(function (c) { return c[0]; }), ys = q.map(function (c) { return c[1]; });
    var bx = Math.min.apply(null, xs), by = Math.min.apply(null, ys), bw = Math.max.apply(null, xs) - bx, bh = Math.max.apply(null, ys) - by;
    var pct = function (c) { return (c[0] / 1200 * 100).toFixed(3) + '% ' + (c[1] / 896 * 100).toFixed(3) + '%'; };
    /* the leaf: the painted door, exactly where it is, clipped to its outline */
    var leaf = el('div', 'pleaf'), face = el('i');
    leaf.style.cssText = 'left:' + bx * s + 'px;top:' + by * s + 'px;width:' + bw * s + 'px;height:' + bh * s + 'px;transform-origin:' + (d.mir ? '100%' : '0%') + ' 50%';
    face.style.backgroundImage = 'url("' + img.src + '")'; face.style.backgroundSize = p._w + 'px ' + p._h + 'px';
    face.style.backgroundPosition = (d.mir ? -(1200 - bx - bw) * s : -bx * s) + 'px ' + (-by * s) + 'px';
    if (d.mir) face.style.transform = 'scaleX(-1)';
    var lq = q.map(function (c) { return ((c[0] - bx) / bw * 100).toFixed(2) + '% ' + ((c[1] - by) / bh * 100).toFixed(2) + '%'; }).join(',');
    leaf.style.clipPath = 'polygon(' + lq + ')';
    p.style.perspective = (bw * s * 6) + 'px'; p.style.perspectiveOrigin = ((bx + bw / 2) / 1200 * 100) + '% ' + ((by + bh / 2) / 896 * 100) + '%';
    leaf.appendChild(face); p.appendChild(leaf);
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
      if (A.RM()) { gsap.set(leaf, { autoAlpha: 0 }); gsap.to(layer, { opacity: 0, duration: 0.3, onComplete: done }); return; }
      gsap.set(classEl, { scale: 0.88, transformOrigin: ox + 'px ' + oy + 'px' });
      gsap.timeline({ onComplete: done })
        .to(leaf, { rotationY: d.mir ? 82 : -82, duration: 0.5, ease: bezier(0.22, 1, 0.36, 1) }, 0)
        .to(p, { scale: 4, transformOrigin: cxp + 'px ' + cyp + 'px', duration: 0.62, ease: 'power3.inOut' }, 0.12)
        .to(classEl, { scale: 1, duration: 0.62, ease: 'power3.inOut' }, 0.12);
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
    return '<div class="pwb"><div class="pbal">' + (Stage.balance ? Stage.balance(a) : '') + '</div><b dir="' + (a ? 'rtl' : 'ltr') + '">' + eq + '</b></div>';
  }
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
    var lit = null;
    return { el: s,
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
      shake: function () { if (!A.RM()) gsap.fromTo(p, { y: 0 }, { y: 3, duration: 0.06, repeat: 5, yoyo: true, ease: 'none', onComplete: function () { gsap.set(p, { y: 0 }); } }); },
      leave: function () { return new Promise(function (ok) { gsap.to(s, { opacity: 0, duration: A.RM() ? 0.3 : 0.5, onComplete: function () { gsap.killTweensOf([p, tw]); s.remove(); ok(); } }); }); } };
  }
  Pact.classUrl = classUrl;
  Pact.url = function (name) { return found[name] || base() + 'opening/' + name; };
  Pact.api = function (api) { A = api; };
  Pact.classScene = classScene;
  Pact.prepClass = function () { return Promise.all(['class-' + clsName() + '.jpg', clsName() === 'boys' ? 'teacher-saeed.png' : 'teacher-sara.png'].map(pic)); };

  function start(api) {
    A = api; layer = $('overlay'); layer.innerHTML = ''; cur = null;
    var lay = el('div', 'pact'); layer.appendChild(lay); layer = lay;
    var need = ['courtyard.jpg', 'karak-table.jpg', 'corridor.jpg', 'class-girls.jpg', 'class-boys.jpg', 'teacher-sara.png', 'teacher-saeed.png'];
    intro = /[?&]intro=1(&|$)/.test(location.search); /* ?intro=1: always the full opening, from the courtyard */
    var returning = !intro && A.saved() && A.Cls.known();
    return Promise.all(need.map(pic)).then(function () { if (returning) corridor(); else courtyard(); });
  }
  function $(id) { return document.getElementById(id); }
  function Pact() { }
  Pact.start = start;
  window.Pact = Pact;
})();
