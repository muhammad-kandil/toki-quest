/* The stage: one painting at a time, shown through a camera. Hard cuts between shots, a slow push or
   drift on every hold, quick dissolves for frame changes inside the room. transform and opacity only. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var W = 896, H = 1200;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (/[?&]rm=1/.test(location.search)) RM = true;
  var fitted = null, current = null, plate, imgA, imgB, top = 'A', cam = { x: 448, y: 600, z: 1, a: 0.42 }, camTween = null, cache = {}, closeups = {};
  var vw = 390, vh = 844;

  function size() { var r = $('app').getBoundingClientRect(); vw = r.width; vh = r.height; apply(); }
  function xf(c) {
    var s = Math.max(vw / W, vh / H) * c.z;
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
      clearBoard(); fitted = null;
      if (u) show(u);
      if (opt.fit) { killCam(); fitted = opt.fit; applyFit(); } else setCam(c || [448, 600, 1, 0.5]);
      $('ph').hidden = !opt.placeholder;
      if (!opt.quiet) Snd.sfx('cut');
      if (!RM) gsap.fromTo('#stage', { scale: 1.035 }, { scale: 1, duration: 0.32, ease: 'power3.out', overwrite: true });
      else gsap.fromTo('#stage', { opacity: 0.6 }, { opacity: 1, duration: 0.15, overwrite: true });
      if (!opt.fit) hold({ push: opt.push == null ? 1.05 : opt.push, drift: opt.drift || 0, dur: opt.dur || 9 });
    });
  }
  /* the whole painting, scaled down and placed (C4 plays on the top-down tables) */
  function applyFit() { plate.style.transform = 'translate3d(' + ((vw - W * fitted.s) / 2).toFixed(2) + 'px,' + fitted.top + 'px,0) scale(' + fitted.s + ')'; }
  /* swap a before/after pair in place, with a pop (never a cross-fade) */
  function pop(name) {
    return ensure(name).then(function (u) {
      if (!u) return; show(u);
      if (!RM) gsap.fromTo('#stage', { scale: 1.06 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.5)', overwrite: true });
    });
  }
  /* inside the room: the next painted moment dissolves in fast (people move, the room does not) */
  function frame(name, dur) {
    return ensure(name).then(function (u) {
      if (!u || u === current) return;
      current = u;
      var on = top === 'A' ? imgB : imgA, off = top === 'A' ? imgA : imgB;
      top = top === 'A' ? 'B' : 'A';
      on.src = u; on.style.zIndex = 2; off.style.zIndex = 1;
      gsap.killTweensOf([on, off]);
      gsap.fromTo(on, { opacity: 0 }, { opacity: 1, duration: dur == null ? 0.34 : dur, ease: 'power1.out', onComplete: function () { off.style.opacity = 0; } });
    });
  }
  function closeup(f, opt) {
    return probeCloseup(f.art).then(function (u) {
      if (u) return cut(f.art, [448, 600, 1, 0.5], Object.assign({ push: 1.06, dur: 10 }, opt || {}));
      return cut(f.ph.frame, f.ph.cam, Object.assign({ push: 1.06, dur: 10, placeholder: true }, opt || {})).then(function () { if (f.ph.minis) minis(); });
    });
  }

  /* board text: positioned in image px inside the plate so it rides the camera */
  function clearBoard() { $('boardtext').innerHTML = ''; $('boardtext').style.opacity = 0; $('minis').innerHTML = ''; }
  function board(key, M, L) {
    var b = BOARDS[key], el = $('boardtext'); if (!b) return;
    var lines = b.lines(M, L);
    el.className = b.lit ? 'lit' : '';
    el.style.left = b.rect[0] + 'px'; el.style.top = b.rect[1] + 'px'; el.style.width = b.rect[2] + 'px'; el.style.height = b.rect[3] + 'px';
    el.innerHTML = lines.map(function (t, i) { return '<span class="bl' + i + '" dir="auto">' + t + '</span>'; }).join('');
    var longest = Math.max.apply(null, lines.map(function (t) { return t.length; }));
    el.style.fontSize = (longest > 16 ? 15 : Math.max(9, Math.min(30, b.rect[2] / (longest * 0.56)))) + 'px';
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.25 });
  }
  function minis() {
    var el = $('minis'); el.innerHTML = '';
    MINIS.forEach(function (m, i) {
      var s = document.createElement('span'); s.textContent = m.text; s.dir = 'ltr';
      s.style.cssText = 'transform:rotate(' + (m.rot || 0) + 'deg);left:' + m.rect[0] + 'px;top:' + m.rect[1] + 'px;width:' + m.rect[2] + 'px;height:' + m.rect[3] + 'px;font-size:' + Math.min(m.rect[3] * 0.62, m.rect[2] / (m.text.length * 0.62)) + 'px';
      el.appendChild(s);
      gsap.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.3 + i * 0.18 });
    });
  }
  /* colour of the light: warm for a pay-off, cool when it goes wrong */
  function grade(kind) {
    var g = $('grade'); g.className = kind || '';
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
  window.Stage = { has: has, pop: pop, init: init, ensure: ensure, cut: cut, frame: frame, closeup: closeup, camTo: camTo, hold: hold, setCam: setCam, board: board, minis: minis, clearBoard: clearBoard, grade: grade, flash: flash, toScreen: toScreen, probeCloseup: probeCloseup, get RM() { return RM; }, vw: function () { return vw; }, vh: function () { return vh; }, url: url };
})();
