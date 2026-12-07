/* The stage: one painting at a time, shown through a camera. Hard cuts between shots, a slow push or
   drift on every hold, quick dissolves for frame changes inside the room. transform and opacity only. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var W = 896, H = 1200;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (/[?&]rm=1/.test(location.search)) RM = true;
  var fitted = null, current = null, plate, imgA, imgB, top = 'A', cam = { x: 448, y: 600, z: 1, a: 0.42 }, camTween = null, cache = {}, closeups = {};
  var vw = 390, vh = 844, breath = { v: 0 }, breathTw = null;
  /* close-ups breathe: a slow, small scale that never stops */
  function breathe(on) { if (breathTw) { breathTw.kill(); breathTw = null; } breath.v = 0; if (on && !RM) breathTw = gsap.to(breath, { v: 1, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: apply }); }

  var idle = null, wrap = null;
  function idleOn(on) {
    if (idle) { idle.kill(); idle = null; } if (!wrap) return;
    gsap.set(wrap, { scaleY: 1 });
    if (!on || RM) return;
    idle = gsap.to(wrap, { scaleY: 1.012, duration: 3.5 + Math.random(), ease: 'sine.inOut', yoyo: true, repeat: -1 });
    idle.progress(Math.random());
  }
  /* ---- blinks and glances (Phase 2): an eyelid in the girl's own skin colour with a thin lash line slides down over
     each eye and back; both eyes together; random every 3-5 s, sometimes twice; never at a cut. Off under reduced motion. */
  var lidN = 0, lidG = [], blinkT = null, glanceT = null, eyesFor = null;
  function lidPath(e) {
    var x0 = (e.x - e.w / 2) / 100 * W, y0 = (e.y - e.h / 2) / 100 * H, w = e.w / 100 * W, h = e.h / 100 * H, top = [], bot = [], N = 24, i, t, yc;
    for (i = 0; i <= N; i++) { t = i / N; yc = y0 + h * (e.lc + (e.rc - e.lc) * t); top.push((x0 + w * t).toFixed(1) + ' ' + (yc - h * (e.al ? 0.72 : 0.66) * Math.pow(Math.sin(Math.PI * t), e.al ? 0.8 : 0.55)).toFixed(1)); }
    for (i = N; i >= 0; i--) { t = i / N; yc = y0 + h * (e.lc + (e.rc - e.lc) * t); bot.push((x0 + w * t).toFixed(1) + ' ' + (yc + h * 0.5 * Math.pow(Math.sin(Math.PI * t), e.al ? 0.8 : 0.7)).toFixed(1)); }
    return { lid: 'M' + top.join(' L') + ' L' + bot.join(' L') + 'Z', lash: 'M' + bot.join(' L'), ox: x0 + w / 2, oy: y0 };
  }
  function eyesOff() {
    if (blinkT) { blinkT.kill(); blinkT = null; } if (glanceT) { glanceT.kill(); glanceT = null; }
    if (wrap) gsap.set(wrap, { x: 0, rotation: 0 });
    var host = $('eyes'); if (host) host.innerHTML = ''; lidG = []; eyesFor = null;
  }
  function eyesOn(name) {
    eyesOff(); var list = (window.EYES || {})[name]; if (!list || RM) return;
    var host = $('eyes'), ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.innerHTML = '<defs><filter id="lidf" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="1.8"/></filter><filter id="lidf2" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="2.3"/></filter></defs>';
    list.forEach(function (e) {
      var p = lidPath(e), gEl = document.createElementNS(ns, 'g'), lid = document.createElementNS(ns, 'path'), lash = document.createElementNS(ns, 'path');
      lid.setAttribute('d', p.lid); lid.setAttribute('fill', e.c);
      if (e.c2) { /* crease shadow above, cheek tone below */
        var gid = 'lg' + (++lidN), lg = document.createElementNS(ns, 'linearGradient');
        lg.setAttribute('id', gid); lg.setAttribute('x1', 0); lg.setAttribute('y1', 0); lg.setAttribute('x2', 0); lg.setAttribute('y2', 1);
        lg.innerHTML = '<stop offset="' + (e.al ? 0.2 : 0.15) + '" stop-color="' + e.c2 + '"/><stop offset="' + (e.al ? 0.7 : 0.8) + '" stop-color="' + e.c + '"/>';
        svg.querySelector('defs').appendChild(lg); lid.setAttribute('fill', 'url(#' + gid + ')');
      } lid.setAttribute('filter', e.al ? 'url(#lidf2)' : 'url(#lidf)');
      lash.setAttribute('d', p.lash); lash.setAttribute('fill', 'none'); lash.setAttribute('stroke', '#2a1630'); lash.setAttribute('stroke-width', '2.6'); lash.setAttribute('stroke-linecap', 'round');
      gEl.append(lid, lash); svg.appendChild(gEl); lidG.push(gEl);
      gsap.set(gEl, { scaleY: 0, svgOrigin: p.ox + ' ' + p.oy });
    });
    host.appendChild(svg); eyesFor = name;
    blinkT = gsap.delayedCall(1.2 + Math.random() * 1.5, blink);
    if (Math.random() < 0.6) glanceT = gsap.delayedCall(2.2 + Math.random() * 3, glance);
  }
  function blink() {
    if (!lidG.length) return;
    var twice = Math.random() < 0.22, tl = gsap.timeline();
    var one = function () { tl.to(lidG, { scaleY: 1, duration: 0.06, ease: 'power1.in' }).to(lidG, { scaleY: 1, duration: 0.04 }).to(lidG, { scaleY: 0, duration: 0.08, ease: 'power1.out' }); };
    one(); if (twice) { tl.to({}, { duration: 0.12 }); one(); }
    blinkT = gsap.delayedCall(3 + Math.random() * 2, blink);
  }
  /* a small head turn towards the board or Ms. Sara, once per hold at most */
  function glance() {
    glanceT = null; if (!wrap || !eyesFor) return;
    var dir = (window.LOOK || {})[eyesFor] || 1, s = xf(cam).s, px = (4 + Math.random() * 2) / s;
    gsap.timeline().to(wrap, { x: dir * px, rotation: dir * 0.5, duration: 0.35, ease: 'power2.out' })
      .to(wrap, { x: 0, rotation: 0, duration: 0.45, ease: 'power2.inOut' }, '+=1.2');
  }
  /* dev and review: freeze the lids part closed (0 open .. 1 closed) */
  function lidsAt(v) { if (blinkT) { blinkT.kill(); blinkT = null; } if (glanceT) { glanceT.kill(); glanceT = null; } gsap.killTweensOf(lidG); gsap.set(lidG, { scaleY: v }); }
  function size() { var r = $('app').getBoundingClientRect(); vw = r.width; vh = r.height; apply(); }
  function xf(c) {
    var s = Math.max(vw / W, vh / H) * c.z * (1 + 0.012 * breath.v);
    var tx = vw / 2 - c.x * s, ty = vh * c.a - c.y * s;
    tx = Math.min(0, Math.max(vw - W * s, tx)); ty = Math.min(0, Math.max(vh - H * s, ty));
    return { tx: tx, ty: ty, s: s };
  }
  function apply() { if (!plate) return; if (fitted) return applyFit(); var t = xf(cam); plate.style.transform = 'translate3d(' + t.tx.toFixed(2) + 'px,' + t.ty.toFixed(2) + 'px,0) scale(' + t.s.toFixed(4) + ')'; }
  function toScreen(x, y) { var t = xf(cam); return [t.tx + x * t.s, t.ty + y * t.s]; }

  function has(name) { return (window.ART || []).indexOf(name + '.jpg') >= 0; }
  /* ARTMAP (class.js, boys' class only) maps a scene name to its file when the file is named differently */
  /* the scene a painting plays (w4-explain), even when the class's file has another name (w4-crouch): faces, boards and devices are keyed by scene */
  function sceneName() {
    var f = current ? current.split('/').pop().replace('.jpg', '') : '', m = window.ARTMAP || {};
    for (var k in m) if (m[k] === f) return k;
    return f;
  }
  function url(name) { return name.indexOf('/') >= 0 ? name : PATHS.art + ((window.ARTMAP && ARTMAP[name]) || name) + '.jpg'; }
  function ensure(name) {
    var u = url(name);
    if (cache[u]) return cache[u];
    cache[u] = new Promise(function (ok) {
      var im = new Image(); im.onload = function () { (im.decode ? im.decode().catch(function () { }) : Promise.resolve()).then(function () { ok(u); }); };
      im.onerror = function () { ok(null); }; im.src = u;
    });
    return cache[u];
  }
  /* the painted close-up, if it is in the art folder (the build lists the folder in content.js) */
  function probeCloseup(art) { return has(art) ? ensure(art) : Promise.resolve(null); }

  function killCam() { if (camTween) { camTween.kill(); camTween = null; } }
  function setCam(c) { cam.x = c[0]; cam.y = c[1]; cam.z = c[2]; cam.a = c[3] == null ? 0.42 : c[3]; apply(); }
  /* a slow move that never sits still: push = zoom factor over the hold, drift = px sideways */
  function hold(opt) {
    killCam(); if (RM) return;
    opt = opt || {};
    var v = { z: cam.z * (opt.push || 1.05), x: cam.x + (opt.drift || 0), duration: opt.dur || 9, ease: 'sine.out', onUpdate: apply };
    camTween = gsap.to(cam, v);
  }
  function camTo(c, dur) {
    killCam();
    if (RM) { setCam(c); return Promise.resolve(); }
    return new Promise(function (ok) {
      camTween = gsap.to(cam, { x: c[0], y: c[1], z: c[2], a: c[3] == null ? 0.42 : c[3], duration: dur || 1.1, ease: 'power2.inOut', onUpdate: apply, onComplete: ok });
    });
  }
  /* an Alef screen lit on a device in the painting (alef.js); it goes when the painting changes */
  var scr = null;
  function screen(kind) {
    if (scr && scr.dataset.k === kind) return; screenOff();
    scr = window.Alef ? Alef.onPainting(wrap, sceneName(), kind) : null;
    if (scr) { scr.dataset.k = kind; if (!RM) gsap.from(scr, { opacity: 0, duration: 0.35 }); }
  }
  function screenOff() { if (scr) { scr.remove(); scr = null; } }
  function show(u) {
    if (u !== current) screenOff();
    var on = top === 'A' ? imgA : imgB, off = top === 'A' ? imgB : imgA;
    gsap.killTweensOf([imgA, imgB]); current = u;
    on.src = u; on.style.opacity = 1; on.style.zIndex = 2; off.style.opacity = 0; off.style.zIndex = 1;
  }
  /* HARD CUT to a painting. Lands on a sound, with a small punch so the cut is felt. */
  function cut(name, c, opt) {
    opt = opt || {};
    return ensure(name).then(function (u) {
      clearBoard(); eyesOff(); fitted = null; breathe(false); $('light').classList.toggle('off', !!opt.closeup);
      if (u) show(u);
      if (opt.fit) { killCam(); fitted = opt.fit; applyFit(); } else setCam(c || [448, 600, 1, 0.5]);
      if (!opt.quiet) Snd.sfx('cut');
      if (!RM) gsap.fromTo('#stage', { scale: 1.035 }, { scale: 1, duration: 0.32, ease: 'power3.out', overwrite: true });
      else gsap.fromTo('#stage', { opacity: 0.6 }, { opacity: 1, duration: 0.15, overwrite: true });
      if (!opt.fit) hold({ push: opt.push == null ? 1.05 : opt.push, drift: opt.drift || 0, dur: opt.dur || 9 });
      idleOn(!opt.fit); boardDefault(name); if (opt.closeup) eyesOn(name);
    });
  }
  /* the whole painting, scaled down and placed (C4 plays on the top-down tables) */
  function applyFit() { plate.style.transform = 'translate3d(' + ((vw - W * fitted.s) / 2).toFixed(2) + 'px,' + fitted.top + 'px,0) scale(' + fitted.s + ')'; }
  /* swap a before/after pair in place, with a pop (never a cross-fade) */
  function pop(name) {
    return ensure(name).then(function (u) {
      if (!u) return; show(u); eyesOff(); gsap.delayedCall(0.3, function () { if (current === u) eyesOn(name); });
      /* pose to pose: a quick squash, then a short overshoot */
      if (!RM) gsap.timeline({ defaults: { overwrite: true } })
        .set('#stage', { scaleX: 1.07, scaleY: 0.94, transformOrigin: '50% 100%' })
        .to('#stage', { scaleX: 0.985, scaleY: 1.03, duration: 0.09, ease: 'power2.out' })
        .to('#stage', { scaleX: 1, scaleY: 1, duration: 0.14, ease: 'power2.out' });
    });
  }
  /* inside the room: the next painted moment dissolves in fast (people move, the room does not) */
  function frame(name) {
    return ensure(name).then(function (u) {
      if (!u || u === current) return;
      show(u); clearBoard(); eyesOff(); $('light').classList.remove('off'); idleOn(true); boardDefault(name);
      if (!RM) gsap.fromTo('#stage', { scale: 1.025 }, { scale: 1, duration: 0.26, ease: 'power3.out', overwrite: true });
    });
  }
  function closeup(f, opt) {
    return probeCloseup(f.art).then(function (u) {
      if (u) return cut(f.art, [430, 600, 1, 0.5], Object.assign({ push: 1, drift: 36, dur: 14, closeup: true }, opt || {}));
      return cut(f.ph.frame, f.ph.cam, Object.assign({ push: 1.06, dur: 10 }, opt || {}));
    });
  }

  /* REAL WRITING on the painted boards: handwriting font, revealed stroke by stroke (each letter or
     word is unmasked along the writing direction), placed in image px so it rides the camera. */
  var writeTl = null, writeDone = null, boardState = 'title';
  /* a tap during writing: the board shows everything at once (no burst of marker sounds) */
  function finishWrite() { if (writeTl) writeTl.progress(1, true); if (writeDone) { var f = writeDone; writeDone = null; f(); } }
  function setBoard(s) { boardState = s; }
  function boardDefault(name) { if (name === 'w1-goal') titleSlide(); }
  /* the screen in Present Mode: our own generic frame and pill (not Alef's real screens) */
  /* Present Mode on the board: our own drawing of the idea (a soft lilac frame, a thin title bar with the lesson title,
     a white rounded content area and a small "Present Mode" pill with an easel icon). It stays clear of Ms. Sara's hand
     (her fingertips are at about y 612 in the painting; the frame ends at 566). */
  var PMR = [452, 258, 416, 308], PMC = [466, 308, 388, 244];
  function pmOn() { return boardState === 'pm' && current && sceneName() === 'w1-goal'; } /* the boys' w1 file is w1-saeed */
  function pmFrame() {
    if (!pmOn()) return null;
    var L = function (o) { return document.documentElement.lang === 'ar' ? o.ar : o.en; };
    var f = document.createElement('div'); f.className = 'pmf';
    f.style.cssText = 'left:' + PMR[0] + 'px;top:' + PMR[1] + 'px;width:' + PMR[2] + 'px;height:' + PMR[3] + 'px';
    f.innerHTML = '<div class="bar"><b>' + L(MISSION.topic) + '</b><em>' + EASEL + '<span>' + L(UI.presentMode) + '</span></em></div><div class="pc"></div>';
    $('boardtext').appendChild(f);
    return f.querySelector('.pc');
  }
  /* the Present Mode screen: a lesson title slide in the game's own style (no invented lesson goals).
     It sits in the part of the board that every camera on w1-goal shows, clear of Ms. Sara. */
  var SLIDE = [458, 268, 262, 372];
  function balance(ar) {
    var pan = function (x, t) { return '<text x="' + x + '" y="' + (ar ? 128 : 130) + '" text-anchor="middle" direction="' + (ar ? 'rtl' : 'ltr') + '" stroke="none" fill="#1F4F4D" font-family="' + (ar ? "'Playpen Sans Arabic'" : 'Caveat') + ',cursive" font-weight="' + (ar ? 500 : 600) + '" font-size="' + (ar ? 22 : 26) + '">' + t + '</text>'; };
    /* labels sit under the pans, clear of the strings */
    return '<svg viewBox="0 0 240 140" aria-hidden="true" fill="none" stroke="#1F4F4D" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M119 30c1 30 0 52 1 76" stroke-width="5"/><path d="M90 108c18-3 42-2 60 1" stroke-width="5"/>' +
      '<path d="M30 40c30-3 150-4 181 1" stroke-width="5"/><circle cx="120" cy="27" r="7" fill="#B8553A" stroke="none"/>' +
      '<path d="M31 41L12 88M31 41l20 47M210 41l-19 47M210 41l20 47" stroke-width="2.5"/>' +
      '<path d="M4 88c16 18 50 18 56 0M182 88c16 18 50 18 56 0" stroke-width="3.5" fill="#F2B441"/>' +
      pan(ar ? 210 : 32, ar ? 'س + ٥' : 'x + 5') + pan(ar ? 32 : 210, ar ? '١٢' : '12') + '</svg>';
  }
  function titleSlide() {
    var pc = pmFrame();
    if (pc) { /* in Present Mode the title is in the bar; the slide shows the subject line and the balance */
      var Lq = function (o) { return document.documentElement.lang === 'ar' ? o.ar : o.en; };
      pc.innerHTML = '<div class="pms"><small>' + Lq(UI.slideKicker) + '</small>' + balance(isAr()) + '</div>'; return;
    }
    var L = function (o) { return document.documentElement.lang === 'ar' ? o.ar : o.en; };
    var ar = isAr(), box = document.createElement('div'); box.className = 'slide';
    box.style.cssText = 'left:' + SLIDE[0] + 'px;top:' + SLIDE[1] + 'px;width:' + SLIDE[2] + 'px;height:' + SLIDE[3] + 'px';
    box.innerHTML = '<div class="sk"><small>' + L(UI.slideKicker) + '</small></div><b>' + L(MISSION.topic) + '</b>' + balance(ar);
    $('boardtext').appendChild(box);
  }
  function clearBoard() { if (writeTl) { writeTl.kill(); writeTl = null; } $('boardtext').innerHTML = ''; }
  function write(key, opt) {
    opt = opt || {};
    var specs = WRITES[key], host = $('boardtext'), lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    clearBoard(); if (key === 'goal') { titleSlide(); return Promise.resolve(); }
    if (key === 'pre') boardState = 'pm'; /* the prerequisite problem is always presented in Present Mode, in any order */
    var pc = pmFrame();
    /* the prerequisite slide: a warm-up on inverse operations (missing addend), a tag above and the instruction below */
    if (key === 'pre' && pc) {
      var Lp = function (o) { return lang === 'ar' ? o.ar : o.en; };
      pc.innerHTML = '<div class="pmq"><small>' + Lp(UI.preTag) + '</small><p>' + Lp(UI.preAsk) + '</p></div>';
      if (!RM && !opt.instant) gsap.from(pc.querySelector('.pmq p'), { opacity: 0, y: 6, duration: 0.4, delay: 1.3, ease: 'power1.out' });
    }
    if (!specs) return Promise.resolve();
    var name = sceneName(), rects = BOARD_RECTS[name] || {};
    if (pmOn() && rects.big) rects = Object.assign({}, rects, { big: key === 'pre' ? [PMC[0] / W * 100, 352 / H * 100, PMC[2] / W * 100, 118 / H * 100, 0] : [PMC[0] / W * 100, PMC[1] / H * 100, PMC[2] / W * 100, PMC[3] / H * 100, 0] });
    var tl = gsap.timeline(); writeTl = tl; var t = 0.25, wrote = false;
    specs.forEach(function (sp) {
      var r = rects[sp.board]; if (!r) return;
      var box = document.createElement('div'); box.className = 'wb' + (sp.ink ? ' ' + sp.ink : '') + (sp.big ? ' big' : '') + (lang === 'ar' ? ' arw' : '');
      var bw = r[2] / 100 * W, bh = r[3] / 100 * H;
      box.style.cssText = 'left:' + (r[0] / 100 * W) + 'px;top:' + (r[1] / 100 * H) + 'px;width:' + bw + 'px;height:' + bh + 'px;transform:rotate(' + (r[4] || 0) + 'deg)';
      sp = Object.assign({}, sp, { lines: sp.lines.filter(function (l) { return !l.minVh || vh >= l.minVh; }) });
      var longest = Math.max.apply(null, sp.lines.map(function (l) { var s = typeof l.t === 'string' ? l.t : l.t[lang]; return l.math ? s.length : Math.min(s.length, 30); }));
      var fs = sp.lines[0].math ? Math.min(bh / (sp.lines.length * 1.3), (sp.big ? bw : bw * 0.8) / (longest * 0.46)) : Math.min(bh / 6.4, bw / (27 * 0.42));
      if (sp.big) fs = Math.min(fs, 64);
      /* working on a small board (Alya's): the lines fill the board instead of floating in the middle */
      if (sp.lines[0].math && sp.lines.length >= 3) fs = Math.min(bh * 0.94 / (sp.lines.length * 1.24), bw * 0.8 / (longest * 0.44));
      box.style.fontSize = fs.toFixed(1) + 'px';
      host.appendChild(box);
      sp.lines.forEach(function (l) {
        var s = typeof l.t === 'string' ? l.t : l.t[lang], rtl = lang === 'ar';
        if (rtl && l.math) s = toArabicMaths(s);
        var ln = document.createElement('div'); ln.className = 'wl' + (l.head ? ' head' : '') + (l.math ? ' m' : ''); ln.dir = rtl ? 'rtl' : 'ltr';
        var units = l.math && !rtl ? s.split('') : s.split(' '), tok = l.math && rtl;
        units.forEach(function (u, i) {
          var sp2 = document.createElement('span'); sp2.textContent = u === ' ' ? ' ' : u; ln.appendChild(sp2);
          if ((!l.math || tok) && i < units.length - 1) ln.appendChild(document.createTextNode(' '));
        });
        box.appendChild(ln);
        var spans = [].slice.call(ln.children), still = RM || opt.instant || sp.instant || l.done;
        if (!still) {
          var from = rtl ? 'inset(-25% -12% -25% 112%)' : 'inset(-25% 112% -25% -12%)';
          gsap.set(spans, { clipPath: from });
          var each = l.math ? 0.13 : 0.24;
          tl.add(function () { Snd.sfx('marker'); }, t);
          tl.to(spans, { clipPath: 'inset(-25% -12% -25% -12%)', duration: each * 1.5, ease: 'power1.inOut', stagger: each }, t);
          t += each * spans.length + 0.35; wrote = true;
        }
        if (l.fade) {
          ln.classList.add('was');
          if (RM || opt.instant) gsap.set(ln, { opacity: 0.32, filter: 'grayscale(1)' });
          else { tl.to(ln, { opacity: 0.32, filter: 'grayscale(1)', duration: 0.7, ease: 'power1.inOut' }, t + 0.3); t += 1.0; }
        }
        if (l.strike) {
          var k = document.createElement('i'); k.className = 'strike'; ln.appendChild(k);
          if (RM || opt.instant) return;
          gsap.set(k, { scaleX: 0 });
          tl.add(function () { Snd.sfx('marker'); }, t + 0.5);
          tl.to(k, { scaleX: 1, duration: 0.28, ease: 'power2.out' }, t + 0.5); t += 1.0;
        }
      });
    });
    [].forEach.call(host.querySelectorAll('.wb'), function (box) {
      var w = box.clientWidth * 0.96, widest = 0;
      [].forEach.call(box.querySelectorAll('.wl.m'), function (ln) { widest = Math.max(widest, ln.scrollWidth); });
      if (widest > w) box.style.fontSize = (parseFloat(box.style.fontSize) * w / widest).toFixed(1) + 'px';
    });
    if (RM) gsap.fromTo(host.children, { opacity: 0 }, { opacity: 1, duration: 0.15 });
    return new Promise(function (ok) { if (!wrote) return ok(); writeDone = ok; tl.add(ok, t); });
  }
  function seats(list) {
    var host = $('boardtext');
    list.forEach(function (s, i) {
      var D = 116, e = document.createElement('i'); e.className = 'seat' + (s.art ? '' : ' empty');
      e.style.cssText = 'left:' + (s.x - D / 2) + 'px;top:' + (s.y - D / 2) + 'px;width:' + D + 'px;height:' + D + 'px';
      if (s.art) { var k = D / s.c[2]; e.style.backgroundImage = 'url(' + url(s.art) + ')'; e.style.backgroundSize = (W * k) + 'px ' + (H * k) + 'px'; e.style.backgroundPosition = (-(s.c[0] - s.c[2] / 2) * k) + 'px ' + (-(s.c[1] - s.c[2] / 2) * k) + 'px'; }
      host.appendChild(e);
      if (!RM) gsap.from(e, { scale: 0.6, opacity: 0, duration: 0.4, ease: 'back.out(1.8)', delay: 0.1 + i * 0.06 });
    });
  }
  /* outline image-px rectangles (C4: the groups that need a fitting response) */
  function highlight(rects) {
    rects.forEach(function (r, i) {
      var e = document.createElement('i'); e.className = 'hl';
      e.style.cssText = 'left:' + (r[0] - 14) + 'px;top:' + (r[1] - 4) + 'px;width:' + (r[2] + 28) + 'px;height:' + (r[3] + 18) + 'px';
      $('boardtext').appendChild(e);
      if (!RM) gsap.fromTo(e, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.4, delay: 0.2 + i * 0.15, ease: 'power3.out' });
    });
  }
  function face(who) {
    var name = sceneName(), f = (window.FACES[name] || {})[who];
    if (!f || fitted) return null;
    var t = xf(cam), x = t.tx + f[0] * t.s, y = t.ty + f[1] * t.s, r = f[2] * t.s;
    if (x < -r * 0.3 || x > vw + r * 0.3) return null;
    return { x: x, y: y, r: r };
  }
  function faces() { var name = sceneName(); return Object.keys(window.FACES[name] || {}).map(face).filter(Boolean); }
  /* colour of the light: warm for a pay-off, cool when it goes wrong */
  function grade(kind) {
    var g = $('grade'); g.className = kind || ''; var lt = $('light'); lt.classList.remove('warm', 'cool'); if (kind) lt.classList.add(kind);
    gsap.to(g, { opacity: kind === 'warm' ? 0.55 : kind === 'cool' ? 0.42 : 0, duration: 0.7, ease: 'power1.out' });
  }
  function flash(color, dur) {
    var f = $('flash'); f.style.background = color || '#fff';
    return gsap.fromTo(f, { opacity: 1 }, { opacity: 0, duration: dur || 0.5, ease: 'power2.out' });
  }
  function init() {
    plate = $('plate'); imgA = $('imgA'); imgB = $('imgB');
    wrap = document.createElement('div'); wrap.id = 'idle'; plate.insertBefore(wrap, plate.firstChild); var ey = document.createElement('div'); ey.id = 'eyes'; wrap.append(imgA, imgB, ey, $('boardtext')); gsap.set(wrap, { transformOrigin: '50% 100%' });
    size(); addEventListener('resize', size);
  }
  window.Stage = { balance: balance, finishWrite: finishWrite, screen: screen, screenOff: screenOff, has: has, pop: pop, init: init, ensure: ensure, cut: cut, frame: frame, closeup: closeup, lidsAt: lidsAt, face: face, faces: faces, camTo: camTo, hold: hold, setCam: setCam, write: write, seats: seats, setBoard: setBoard, highlight: highlight, clearBoard: clearBoard, grade: grade, flash: flash, toScreen: toScreen, probeCloseup: probeCloseup, get RM() { return RM; }, vw: function () { return vw; }, vh: function () { return vh; }, url: url };
})();
