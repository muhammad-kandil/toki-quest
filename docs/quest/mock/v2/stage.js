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
  function url(name) { return name.indexOf('/') >= 0 ? name : PATHS.art + name + '.jpg'; }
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
  function show(u) {
    var on = top === 'A' ? imgA : imgB, off = top === 'A' ? imgB : imgA;
    gsap.killTweensOf([imgA, imgB]); current = u;
    on.src = u; on.style.opacity = 1; on.style.zIndex = 2; off.style.opacity = 0; off.style.zIndex = 1;
  }
  /* HARD CUT to a painting. Lands on a sound, with a small punch so the cut is felt. */
  function cut(name, c, opt) {
    opt = opt || {};
    return ensure(name).then(function (u) {
      clearBoard(); fitted = null; breathe(false); $('light').classList.toggle('off', !!opt.closeup);
      if (u) show(u);
      if (opt.fit) { killCam(); fitted = opt.fit; applyFit(); } else setCam(c || [448, 600, 1, 0.5]);
      if (!opt.quiet) Snd.sfx('cut');
      if (!RM) gsap.fromTo('#stage', { scale: 1.035 }, { scale: 1, duration: 0.32, ease: 'power3.out', overwrite: true });
      else gsap.fromTo('#stage', { opacity: 0.6 }, { opacity: 1, duration: 0.15, overwrite: true });
      if (!opt.fit) hold({ push: opt.push == null ? 1.05 : opt.push, drift: opt.drift || 0, dur: opt.dur || 9 });
      boardDefault(name);
    });
  }
  /* the whole painting, scaled down and placed (C4 plays on the top-down tables) */
  function applyFit() { plate.style.transform = 'translate3d(' + ((vw - W * fitted.s) / 2).toFixed(2) + 'px,' + fitted.top + 'px,0) scale(' + fitted.s + ')'; }
  /* swap a before/after pair in place, with a pop (never a cross-fade) */
  function pop(name) {
    return ensure(name).then(function (u) {
      if (!u) return; show(u);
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
      show(u); clearBoard(); $('light').classList.remove('off'); boardDefault(name);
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
  var writeTl = null, boardState = 'title';
  function setBoard(s) { boardState = s; }
  function boardDefault(name) { if (name !== 'w1-goal') return; if (boardState === 'goal') write('goal', { instant: true }); else titleSlide(); }
  /* the Present Mode screen before the goal is shared: a lesson title slide in the game's own style */
  function titleSlide() {
    var r = (BOARD_RECTS['w1-goal'] || {}).big; if (!r) return;
    var L = function (o) { return document.documentElement.lang === 'ar' ? o.ar : o.en; };
    var box = document.createElement('div'); box.className = 'slide';
    box.style.cssText = 'left:' + (r[0] / 100 * W) + 'px;top:' + (r[1] / 100 * H) + 'px;width:' + (r[2] / 100 * W) + 'px;height:' + (r[3] / 100 * H) + 'px';
    box.innerHTML = '<small>' + L(UI.slideKicker) + '</small><b>' + L(MISSION.topic) + '</b>' +
      '<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M100 18v74M60 100h80" stroke="#1F4F4D" stroke-width="7" stroke-linecap="round"/><path d="M34 34h132" stroke="#1F4F4D" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="16" r="8" fill="#B8553A"/>' +
      '<path d="M34 34l-20 38h40z M166 34l-20 38h40z" fill="none" stroke="#1F4F4D" stroke-width="4" stroke-linejoin="round"/><path d="M8 72h52a26 12 0 0 1-52 0z M140 72h52a26 12 0 0 1-52 0z" fill="#F2B441"/></svg>';
    $('boardtext').appendChild(box);
  }
  function clearBoard() { if (writeTl) { writeTl.kill(); writeTl = null; } $('boardtext').innerHTML = ''; }
  function write(key, opt) {
    opt = opt || {};
    var specs = WRITES[key], host = $('boardtext'), lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    clearBoard(); if (!specs) return Promise.resolve();
    if (key === 'goal') boardState = 'goal';
    var name = current ? current.split('/').pop().replace('.jpg', '') : '', rects = BOARD_RECTS[name] || {};
    var tl = gsap.timeline(); writeTl = tl; var t = 0.25, wrote = false;
    specs.forEach(function (sp) {
      var r = rects[sp.board]; if (!r) return;
      var box = document.createElement('div'); box.className = 'wb' + (sp.ink ? ' ' + sp.ink : '') + (sp.big ? ' big' : '');
      var bw = r[2] / 100 * W, bh = r[3] / 100 * H;
      box.style.cssText = 'left:' + (r[0] / 100 * W) + 'px;top:' + (r[1] / 100 * H) + 'px;width:' + bw + 'px;height:' + bh + 'px;transform:rotate(' + (r[4] || 0) + 'deg)';
      var longest = Math.max.apply(null, sp.lines.map(function (l) { var s = typeof l.t === 'string' ? l.t : l.t[lang]; return l.math ? s.length : Math.min(s.length, 30); }));
      var fs = sp.lines[0].math ? Math.min(bh / (sp.lines.length * 1.3), (sp.big ? bw : bw * 0.8) / (longest * 0.46)) : Math.min(bh / 6.4, bw / (27 * 0.42));
      if (sp.big) fs = Math.min(fs, 64);
      box.style.fontSize = fs.toFixed(1) + 'px';
      host.appendChild(box);
      sp.lines.forEach(function (l) {
        var s = typeof l.t === 'string' ? l.t : l.t[lang], rtl = !l.math && lang === 'ar';
        var ln = document.createElement('div'); ln.className = 'wl' + (l.head ? ' head' : ''); ln.dir = rtl ? 'rtl' : 'ltr';
        var units = l.math ? s.split('') : s.split(' ');
        units.forEach(function (u, i) {
          var sp2 = document.createElement('span'); sp2.textContent = u === ' ' ? ' ' : u; ln.appendChild(sp2);
          if (!l.math && i < units.length - 1) ln.appendChild(document.createTextNode(' '));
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
        if (l.strike) {
          var k = document.createElement('i'); k.className = 'strike'; ln.appendChild(k);
          if (RM || opt.instant) return;
          gsap.set(k, { scaleX: 0 });
          tl.add(function () { Snd.sfx('marker'); }, t + 0.5);
          tl.to(k, { scaleX: 1, duration: 0.28, ease: 'power2.out' }, t + 0.5); t += 1.0;
        }
      });
    });
    if (RM) gsap.fromTo(host.children, { opacity: 0 }, { opacity: 1, duration: 0.15 });
    return new Promise(function (ok) { if (!wrote) return ok(); tl.add(ok, t); });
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
  /* colour of the light: warm for a pay-off, cool when it goes wrong */
  function grade(kind) {
    var g = $('grade'); g.className = kind || ''; $('light').className = kind || '';
    gsap.to(g, { opacity: kind === 'warm' ? 0.55 : kind === 'cool' ? 0.42 : 0, duration: 0.7, ease: 'power1.out' });
  }
  function flash(color, dur) {
    var f = $('flash'); f.style.background = color || '#fff';
    return gsap.fromTo(f, { opacity: 1 }, { opacity: 0, duration: dur || 0.5, ease: 'power2.out' });
  }
  function init() {
    plate = $('plate'); imgA = $('imgA'); imgB = $('imgB');
    size(); addEventListener('resize', size);
  }
  window.Stage = { has: has, pop: pop, init: init, ensure: ensure, cut: cut, frame: frame, closeup: closeup, camTo: camTo, hold: hold, setCam: setCam, write: write, seats: seats, setBoard: setBoard, highlight: highlight, clearBoard: clearBoard, grade: grade, flash: flash, toScreen: toScreen, probeCloseup: probeCloseup, get RM() { return RM; }, vw: function () { return vw; }, vh: function () { return vh; }, url: url };
})();
