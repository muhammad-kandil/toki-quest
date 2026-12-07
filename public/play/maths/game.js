/* Flow: opening, then for each challenge face -> hands -> room -> face again -> tomorrow; then the ending. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var M = window.MISSION, q = new URLSearchParams(location.search);
  var KEY = 'mv2_save', SAVE = { seen: {}, lang: null };
  try { SAVE = Object.assign(SAVE, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } };
  var tg = window.Telegram && Telegram.WebApp;
  var lang = q.get('lang') || SAVE.lang || ((tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code) || navigator.language || 'en').slice(0, 2);
  if (lang !== 'ar') lang = 'en';
  var L = function (o) { return o ? (o[lang] || o.en) : ''; };
  var run = null, RM = function () { return Stage.RM; };
  var esc = Tasks._esc;
  var wait = function (s) { return new Promise(function (ok) { gsap.delayedCall(s, ok); }); };

  function setLang(l) {
    lang = l; SAVE.lang = l; save();
    document.documentElement.lang = l; $('app').dir = l === 'ar' ? 'rtl' : 'ltr';
    $('meterL').textContent = L(UI.readiness); $('tap').innerHTML = '<span>' + esc(L(UI.tap)) + '</span>'; $('tmrK').textContent = L(UI.tomorrow); $('xpL').textContent = L(UI.xp); $('stampL').textContent = L(UI.xp);
    document.title = L(M.title);
  }

  /* ---- Alef term notes ---- */
  /* a chip inside a draggable card: a drag may start on it (drag() in tasks.js); only a tap opens the note */
  document.addEventListener('click', function (e) {
    var c = e.target.closest('.ichip'), old = document.querySelector('.inote');
    var dh = c && c.closest('[data-drag-at]'); if (dh && Date.now() - +dh.dataset.dragAt < 450) { e.stopPropagation(); e.preventDefault(); return; }
    if (old && (!c || old.dataset.term === (c && c.dataset.term))) { old.remove(); if (c) { e.stopPropagation(); e.preventDefault(); } return; }
    if (!c) return;
    e.stopPropagation(); e.preventDefault(); if (old) old.remove();
    var t = (window.TERMS || []).filter(function (x) { return x.id === c.dataset.term; })[0]; if (!t) return;
    var n = document.createElement('div'); n.className = 'inote'; n.dataset.term = t.id; n.setAttribute('role', 'note'); n.textContent = L(t.note);
    $('app').appendChild(n); Snd.sfx('pick');
    if (!RM()) gsap.fromTo(n, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'expo.out' });
    gsap.delayedCall(6, function () { if (n.parentNode) gsap.to(n, { opacity: 0, duration: 0.2, onComplete: function () { n.remove(); } }); });
  }, true);

  /* ---- taps: a beat ends on its clock or on a tap, whichever is first ---- */
  var tapWaiters = [];
  $('app').addEventListener('pointerup', function (e) {
    if (e.target.closest('button,.card,.panel,.piece,.item,.desk,.gap,.inote,[role=button]')) return;
    var w = tapWaiters; tapWaiters = []; w.forEach(function (f) { f(); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.closest('button,[role=button]')) return; var w = tapWaiters; tapWaiters = []; w.forEach(function (f) { f(); }); } });
  function tapped(guard) { return wait(guard == null ? 0.4 : guard).then(function () { return new Promise(function (ok) { tapWaiters.push(ok); }); }); }
  /* resolves 'tap' when the player tapped, 'time' when the beat ran its course */
  function beat(sec) { return Promise.race([wait(sec).then(function () { return 'time'; }), tapped(0.35).then(function () { return 'tap'; })]); }
  function needTap() { $('tap').hidden = false; return tapped(0.45).then(function () { $('tap').hidden = true; }); }
  var readTime = function (t) { return Math.max(2.2, Math.min(6.5, 1.1 + t.length * (lang === 'ar' ? 0.06 : 0.05))); };

  /* ---- words over the painting ---- */
  function caption(text, opt) {
    opt = opt || {};
    var c = $('caption'), k = $('capK'), p = $('capText');
    k.textContent = opt.k || ''; k.className = opt.cls || ''; p.innerHTML = esc(text); p.className = opt.q ? 'q' : '';
    c.hidden = false; $('live').textContent = lang === 'ar' ? toArabicMaths(text) : text;
    gsap.fromTo([k, p], { opacity: 0, y: RM() ? 0 : 10 }, { opacity: 1, y: 0, duration: RM() ? 0.15 : 0.32, ease: 'power3.out', stagger: 0.05, overwrite: true });
  }
  /* ---- speech: a line in quotes is said in the speaker's own bubble, next to her face ---- */
  function quoteOf(t) {
    var m = /^(.*?)[“«]([\s\S]+)[”»][.!؟?]?\s*$/.exec(t);
    if (!m) return null;
    return { lead: m[1].replace(/[:：،,]\s*$/, '').trim(), text: m[2].replace(/[.،]$/, '') };
  }
  var SARA = /^(Ms\.? Sara|المعلمة سارة|Mr\.? Saeed|المعلم سعيد)$/;
  var UNSURE = /(^17$|just is|just knew|هكذا فحسب|عرفتُ ذلك فحسب)/;
  function speak(line, who) {
    var q = quoteOf(line);
    if (!q) { caption(line); return needTap(); }
    return say(line, q.lead && SARA.test(q.lead) ? 'sara' : (who || 'alya'));
  }
  var lastTick = 0;
  function say(line, who) {
    if (run && run.cs && who && typeof who === 'string') { /* C1, in the class painting: the camera turns to the speaker, the bubble sits in the band below */
      var KID0 = { dana: 0, meera: 1, alya: 2, shaikha: 3 }, cs = run.cs, ql = quoteOf(line);
      return cs.look(who === 'sara' ? 'teacher' : 'kids', 0.6).then(function () {
        return say(line, { f: cs.spot(who), band: cs.top, sara: who === 'sara', tag: ql && ql.lead && !SARA.test(ql.lead) ? ql.lead : who === 'sara' ? L(UI.sara) : who in KID0 ? L(STAGING[KID0[who]].who) : '' });
      });
    }
    var q = quoteOf(line) || { lead: '', text: line }, b = $('bubble'), vw = Stage.vw(), vh = Stage.vh();
    var text = lang === 'ar' ? toArabicMaths(q.text) : q.text, sara = who === 'sara' || !!(who && who.sara);
    var KID = { dana: 0, meera: 1, alya: 2, shaikha: 3 };
    var spot = who && typeof who === 'object' ? who : null; /* a close-up: the face is given, not looked up */
    var tag = spot ? spot.tag : q.lead && !SARA.test(q.lead) ? q.lead : (sara ? L(UI.sara) : (who in KID ? L(STAGING[KID[who]].who) : ''));
    hideCaption(); $('live').textContent = lang === 'ar' ? toArabicMaths(line) : line;
    b.className = 'bubble ' + (sara ? 'sara' : 'kid'); b.dir = lang === 'ar' ? 'rtl' : 'ltr';
    b.innerHTML = (tag ? '<small>' + escText(lang === 'ar' ? toArabicMaths(tag) : tag) + '</small>' : '') + '<p><span class="full">' + escText(text) + '</span><span class="typed"></span></p><i class="tail"></i>';
    b.hidden = false; b.style.left = '0px'; b.style.top = '0px'; gsap.set(b, { clearProps: 'transform,opacity' });
    var w = Math.min(vw - 24, 300); b.style.maxWidth = w + 'px';
    var h = b.offsetHeight, bw = b.offsetWidth, f = spot ? spot.f : Stage.face(who), x, y, side;
    if (f) {
      var headTop = f.y - f.r * 1.55, chin = f.y + f.r * 1.2;
      if (spot && spot.band) { y = Math.min(Math.max(chin + 14, spot.band + 12), vh - 12 - h); side = 'up'; }
      else if (headTop - 64 >= h + 14) { y = headTop - 14 - h; side = 'down'; }
      else if (vh - 24 - chin - 14 >= h) { y = chin + 14; side = 'up'; }
      else { y = Math.max(64, vh - 24 - h); side = 'up'; }
      x = Math.max(12, Math.min(vw - 12 - bw, f.x - bw / 2));
      b.style.setProperty('--tx', Math.max(22, Math.min(bw - 22, f.x - x)) + 'px');
    } else { /* off camera (Ms. Sara beside the board): the tail points to her side of the room */
      var low = 64; Stage.faces().forEach(function (o) { low = Math.max(low, o.y + o.r * 1.2 + 14); });
      y = Math.min(low, vh - 24 - h); x = 12; side = 'left';
      if (lang === 'ar') { x = vw - 12 - bw; side = 'right'; }
    }
    b.classList.add(side); b.style.left = x + 'px'; b.style.top = y + 'px';
    var full = b.querySelector('.full'), typed = b.querySelector('.typed'), n = 0, typing = !RM(), tw = null;
    if (typing) {
      full.style.visibility = 'hidden'; full.style.position = 'absolute';
      var ox = side === 'left' ? '0%' : side === 'right' ? '100%' : 'var(--tx)', oy = side === 'down' ? '100%' : side === 'up' ? '0%' : '50%';
      if (ox === 'var(--tx)') ox = b.style.getPropertyValue('--tx');
      gsap.timeline().set(b, { transformOrigin: ox + ' ' + oy, scale: 0.6, opacity: 0 })
        .to(b, { scale: 1.06, opacity: 1, duration: 0.12, ease: 'power2.out' }).to(b, { scale: 0.97, duration: 0.08 }).to(b, { scale: 1, duration: 0.08 });
      Snd.sfx('bpop');
      lastTick = 0; tw = setInterval(function () {
        n++; typed.textContent = text.slice(0, n);
        if (/\S/.test(text[n - 1] || '') && lastTick++ % 5 === 0) Snd.sfx('tick'); /* one tick every 5th character */
        if (n >= text.length) finish();
      }, 1000 / 35);
    }
    function finish() {
      if (tw) { clearInterval(tw); tw = null; }
      if (!typing) return; typing = false;
      full.style.visibility = ''; full.style.position = ''; typed.textContent = '';
      $('tap').hidden = false;
      if (UNSURE.test(q.text) && !RM()) gsap.timeline({ delay: 0.15 }).to(b, { rotation: -2.5, duration: 0.14, ease: 'sine.inOut' }).to(b, { rotation: 2.5, duration: 0.28, ease: 'sine.inOut', yoyo: true, repeat: 2 }).to(b, { rotation: 0, duration: 0.14 });
    }
    if (!typing) $('tap').hidden = false;
    return new Promise(function (ok) {
      function onTap() {
        if (typing) { finish(); return tapped(0.15).then(onTap); }
        $('tap').hidden = true; b.hidden = true; ok();
      }
      tapped(0.3).then(onTap);
    });
  }
  function escText(t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function hideCaption() { $('bubble').hidden = true; $('caption').hidden = true; $('tomorrow').hidden = true; $('tap').hidden = true; }
  function kicker(small, big) {
    var k = $('kicker'); k.innerHTML = '<small>' + esc(small) + '</small><b>' + esc(big) + '</b>';
    gsap.fromTo(k, { opacity: 0, x: RM() ? 0 : (lang === 'ar' ? 16 : -16) }, { opacity: 1, x: 0, duration: 0.45, ease: 'expo.out', delay: 0.12 });
  }
  function hideKicker() { gsap.to('#kicker', { opacity: 0, duration: 0.15 }); }

  /* ---- HUD ---- */
  function hud(show) { $('hud').hidden = !show; }
  function pips() { $('pips').innerHTML = M.challenges.map(function (c, i) { var r = run.res[i]; return '<i class="' + (r ? 'done' : (i === run.i ? 'on' : '')) + '"></i>'; }).join(''); }
  function meterTo(v, quiet) {
    gsap.to('#meterFill', { scaleX: v / 100, duration: RM() ? 0.2 : 0.9, ease: RM() ? 'none' : 'back.out(2.6)' });
    if (!quiet) Snd.sfx('meter'); Snd.room(v);
  }
  function xpTo(v) { $('xp').classList.toggle('none', !v); var o = { n: run.shownXp || 0 }; run.shownXp = v; gsap.to(o, { n: v, duration: 0.6, ease: 'power1.out', onUpdate: function () { $('xpN').textContent = numL(Math.round(o.n)); } }); }
  function stamp(text, soft) {
    var s = $('stamp'); s.className = soft ? 'soft' : ''; s.querySelector('b').textContent = text; s.querySelector('b').dir = soft ? 'auto' : 'ltr'; $('stampL').hidden = !!soft; s.hidden = false;
    /* quiet: the girls' faces are the reward, the points just note it */
    gsap.fromTo(s, { opacity: 0, y: RM() ? 0 : -6 }, { opacity: 1, y: 0, duration: RM() ? 0.15 : 0.4, ease: 'power2.out' });
  }
  /* ---- the pocket: each challenge's "Try this tomorrow" tip, kept as a sticky note ---- */
  function pocketSet(n) { $('pocketN').textContent = numL(n) + '/' + numL(M.challenges.length); $('pocket').classList.toggle('none', !n); $('pocket').setAttribute('aria-label', L(UI.pocketAria).replace('{n}', numL(n)).replace('{t}', numL(M.challenges.length))); }
  function pocketNote(text) {
    var n = document.createElement('div'); n.className = 'pkt'; n.dir = lang === 'ar' ? 'rtl' : 'ltr';
    n.innerHTML = '<small>' + esc(L(UI.tomorrow)) + '</small><p>' + esc(text) + '</p>';
    $('app').appendChild(n); $('live').textContent = L(UI.tomorrow) + ': ' + (lang === 'ar' ? toArabicMaths(text) : text);
    Snd.sfx('paper');
    if (RM()) gsap.fromTo(n, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    else gsap.fromTo(n, { y: 60, rotation: -14, opacity: 0, scale: 0.9 }, { y: 0, rotation: -3, opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.5)' });
    return needTap().then(function () {
      run.notes = (run.notes || 0) + 1;
      var pk = $('pocket'), a = n.getBoundingClientRect(), b = pk.querySelector('svg').getBoundingClientRect();
      pk.classList.remove('none'); $('hud').hidden = false;
      return new Promise(function (ok) {
        var land = function () { n.remove(); pocketSet(run.notes); Snd.sfx('snap'); Snd.room(run.ready); if (!RM()) gsap.fromTo(pk, { scale: 1.35 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' }); ok(); };
        if (RM()) { gsap.to(n, { opacity: 0, duration: 0.2, onComplete: land }); return; }
        gsap.to(n, { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), scale: 0.08, rotation: 12, duration: 0.6, ease: 'power2.in', onComplete: land });
      });
    });
  }
  function tomorrow(text) {
    var t = $('tomorrow'); $('tmrT').innerHTML = esc(text); t.hidden = false;
    var h = t.offsetHeight + 40;
    if (RM()) { gsap.fromTo(t, { opacity: 0 }, { opacity: 1, duration: 0.15 }); return; }
    gsap.fromTo([t, '#caption'], { y: h }, { y: 0, duration: 0.55, ease: 'expo.out' });
    Snd.sfx('paper');
  }

  /* ---- the room plays out a list of beats ---- */
  function playBeats(beats) {
    var first = true;
    return beats.reduce(function (p, b0) {
      return p.then(function () {
        var b = Stage.has(b0.frame) || !b0.alt ? b0 : Object.assign({}, b0, { frame: b0.alt });
        var go = first ? Stage.cut(b.frame, b.cam, { push: 1.04, drift: b.drift || 0, dur: b.dur + 2, quiet: false }) : Stage.frame(b.frame).then(function () { Stage.clearBoard(); return Stage.camTo(b.cam, 0.7); }).then(function () { Stage.hold({ push: 1.04, drift: b.drift || 0, dur: b.dur + 2 }); });
        first = false;
        return go.then(function () {
          if (b.pre) b.pre();
          if (b.screen) Stage.screen(b.screen);
          if (!b.cap) $('caption').hidden = true;
          var wr = b.write ? Stage.write(b.write) : null;
          if (b.to) Stage.camTo(b.to, b.dur);
          Snd.sfx(b.sfx);
          if (b.cap) caption(b.cap, b.capOpt);
          var hold = beat(b.cap ? Math.max(b.dur, readTime(b.cap)) : b.dur);
          var ln = typeof b.line === 'string' ? UI[b.line.slice(3)] : b.line;
          if (b.act === 'silence') return silence(b);
          /* b.at: the face in this frame that speaks for b.speaker (a placeholder painting until each student has her own) */
          var KIDN = { dana: 0, meera: 1, alya: 2, shaikha: 3 }, spk = b.at && Stage.face(b.at) ? { f: Stage.face(b.at), tag: L(STAGING[KIDN[b.speaker]].who) } : b.speaker;
          if (ln) hold = hold.then(function (how) { if (wr && how === 'tap') Stage.finishWrite(); return wr; }).then(function () { return say(L(ln), spk); });
          /* a tap finishes the writing at once; the next tap moves on */
          if (wr && b.waitWrite) return Promise.race([Promise.all([wr, hold]), hold.then(function (how) { if (how === 'tap') Stage.finishWrite(); return wr; })]).then(function () { return beat(2.2); });
          return wr ? hold.then(function (how) { if (how === 'tap') { Stage.finishWrite(); return; } return Promise.race([wr, wait(1.5)]); }) : hold;
        });
      });
    }, Promise.resolve());
  }

  /* ---- C2, think time: hold the silence, or take the first raised hand ---- */
  var HAND = '<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M13 54V30l-5-8c-2-3 1-6 4-4l5 6V6c0-3 5-3 5 0v16-19c0-3 5-3 5 0v19-15c0-3 5-3 5 0v17-11c0-3 5-3 5 0v20c0 9-4 15-9 21v4z" fill="#F2C8A6" stroke="#4A2A52" stroke-width="2.2" stroke-linejoin="round"/><path d="M11 54h20" stroke="#FBF3E4" stroke-width="6"/></svg>';
  function silence(b) {
    var host = $('hands'), vw = Stage.vw(), M2 = MOMENTS, capWas = false, onBoards = false;
    var who = L(STAGING[0].who);
    /* the prerequisite is up; boards are blank; then the front-row hand shoots up */
    return wait(RM() ? 0.4 : 1.6).then(function () {
      capWas = !$('caption').hidden; $('caption').hidden = true;
      return Stage.cut(M2.handUp.frame, M2.handUp.cam, { push: 1.03, drift: 0, dur: 20, quiet: true });
    }).then(function () {
      Snd.sfx('answer');
      return moment(true);
    }).then(function () {
      hideCaption(); $('caption').style.paddingBottom = ''; if (capWas) $('caption').hidden = false;
      [].forEach.call(host.querySelectorAll('.rhand, .hbub, .silfloor, .uphand'), function (x) { x.remove(); });
    });
    /* one try at the moment: hold the ring for three seconds, or call on the raised hand (only the first time) */
    function moment(canCall) {
      var hit = null, bub = null, call = null;
      if (canCall) {
        var fh = Stage.face('hand'), fd = Stage.face('alya');
        hit = document.createElement('button'); hit.type = 'button'; hit.className = 'rhand'; hit.setAttribute('aria-label', L(UI.silHand));
        if (fh) hit.style.cssText = 'left:' + Math.max(0, fh.x - fh.r) + 'px;top:' + (fh.y - fh.r) + 'px;width:' + (fh.r * 2) + 'px;height:' + (fh.r * 2) + 'px';
        host.append(hit);
        bub = document.createElement('div'); bub.className = 'bubble kid hbub down'; bub.dir = lang === 'ar' ? 'rtl' : 'ltr';
        var q = quoteOf(L(UI.silBub));
        bub.innerHTML = '<small>' + escText(who) + '</small><p>' + escText(q ? q.text : L(UI.silBub)) + '</p><i class="tail"></i>';
        host.append(bub); var bw = bub.offsetWidth, ax = fd ? fd.x : vw / 2, bx = Math.max(12, Math.min(vw - 12 - bw, ax - bw / 2 + 40));
        bub.style.left = bx + 'px'; bub.style.top = Math.max(70, (fd ? fd.y - fd.r * 1.5 : 160) - bub.offsetHeight - 14) + 'px'; bub.style.setProperty('--tx', Math.max(22, Math.min(bw - 22, ax - bx)) + 'px');
        Snd.sfx('bpop'); if (!RM()) gsap.from(bub, { scale: 0.6, opacity: 0, duration: 0.25, ease: 'back.out(2)' });
        call = document.createElement('button'); call.type = 'button'; call.className = 'holdor'; call.textContent = L(UI.silHand);
      }
      var C = 2 * Math.PI * 34, ring = document.createElement('button'); ring.type = 'button'; ring.className = 'hold';
      ring.innerHTML = '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="tr"/><circle cx="40" cy="40" r="34" class="pg" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" transform="rotate(-90 40 40)"/></svg><span>' + escText(L(UI.silHold)) + '</span>';
      $('cta').append(ring); if (call) $('cta').append(call);
      if (!RM()) gsap.from(call ? [ring, call] : [ring], { y: 30, opacity: 0, duration: 0.4, ease: 'back.out(1.6)', stagger: 0.06 });
      return new Promise(function (done) {
        var p = { v: 0 }, tw = null, ticks = [], over = false, pg = ring.querySelector('.pg'), wrote = 0;
        var draw = function () {
          pg.setAttribute('stroke-dashoffset', C * (1 - p.v));
          /* while the teacher waits, the boards fill: Meera, then Dana, then Alya (17) */
          var k = p.v >= 0.88 ? 3 : p.v >= 0.66 ? 2 : p.v >= 0.42 ? 1 : 0;
          if (onBoards && k > wrote) { wrote = k; Stage.write(['', 'holdA', 'holdB', 'holdC'][k]); Snd.sfx('pencil'); }
        };
        var stop = function () { ticks.forEach(function (t) { t.kill(); }); ticks = []; if (tw) tw.kill(); };
        var start = function (e) {
          if (over || ring.classList.contains('on')) return; if (e) e.preventDefault(); Snd.unlock(); Snd.room(null); ring.classList.add('on');
          if (bub) gsap.to(bub, { opacity: 0, duration: 0.2 });
          if (!onBoards) { onBoards = true; Stage.cut(M2.payoff.frame, M2.payoff.cam, { push: 1.02, drift: 0, dur: 20, quiet: true }).then(function () { var f = document.createElement('i'); f.className = 'silfloor'; host.append(f); if (hit) hit.remove(); }); }
          var left = 3 * (1 - p.v); for (var k = 1; k <= 2; k++) if (k < left) ticks.push(gsap.delayedCall(k, function () { Snd.sfx('tick'); }));
          if (tw) tw.kill(); tw = gsap.to(p, { v: 1, duration: left, ease: 'none', onUpdate: draw, onComplete: function () { finish('held'); } });
        };
        var cancel = function () { if (over || !ring.classList.contains('on')) return; stop(); ring.classList.remove('on'); Snd.room(run.ready); tw = gsap.to(p, { v: 0, duration: 0.35, ease: 'power2.out', onUpdate: draw }); };
        ring.addEventListener('pointerdown', start); ring.addEventListener('pointerup', cancel); ring.addEventListener('pointerleave', cancel); ring.addEventListener('pointercancel', cancel);
        ring.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        ring.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); });
        ring.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') cancel(); });
        ring.addEventListener('click', function (e) { e.preventDefault(); });
        if (hit) hit.addEventListener('click', function () { if (!over && !onBoards) finish('took'); });
        if (call) call.addEventListener('click', function () { if (!over && !onBoards) finish('took'); });
        function finish(how) {
          over = true; stop();
          [ring, call, hit, bub].forEach(function (x) { if (x) gsap.to(x, { opacity: 0, duration: 0.2, onComplete: function () { x.remove(); } }); });
          if (how === 'took') { /* one answer, said aloud: the rest stop thinking; then the hold again */
            Snd.room(run.ready);
            wait(0.3).then(function () { return Stage.closeup({ art: M2.oops.art, ph: { frame: 'w3-boards', cam: CAM.boardsL } }); })
              .then(function () { Snd.sfx('low'); caption(L(UI.silTook), { cls: 'less' }); $('caption').style.paddingBottom = '150px'; return wait(RM() ? 0.2 : 0.8); })
              .then(function () { return moment(false); }).then(done);
            return;
          }
          /* held: the boards are full, more hands come up, slowly, and the quiet one is ready */
          Snd.sfx('hush'); hideCaption(); Stage.write('holdC', { instant: true });
          wait(RM() ? 0.2 : 0.6).then(function () {
            raise('meera', 0); raise('dana', 0.5); raise('alya', 0.9); Snd.room(run.ready);
            return wait(RM() ? 0.3 : 1.6);
          }).then(function () { return say(L(UI.silReady), 'meera'); }).then(done);
        }
      });
    }
    function raise(w, delay) { /* a hand drawn over the boards shot, rising slowly */
      var f = Stage.face(w); if (!f) return;
      var s = Math.max(34, f.r * 1.1), e = document.createElement('i'); e.className = 'uphand'; e.innerHTML = HAND;
      e.style.cssText = 'width:' + s + 'px;height:' + (s * 1.4) + 'px;left:' + Math.min(vw - s - 4, f.x + f.r * 0.55) + 'px;top:' + (f.y - f.r * 0.9 - s * 1.4) + 'px';
      host.append(e);
      if (!RM()) gsap.from(e, { y: s * 1.2, opacity: 0, rotation: 12, transformOrigin: '50% 100%', duration: 1.4, ease: 'power2.out', delay: delay });
    }
  }

  function grade(ch, a) {
    if (a && a.stub) return a.ok;
    if (ch.kind === 'mcq') return a === ch.correct;
    if (ch.kind === 'order') return a.join() === ch.correctOrder.join();
    if (ch.kind === 'dropdown') return ch.slots.every(function (s, i) { return a[i] === s.correct; });
    if (ch.kind === 'match') return Object.keys(ch.pairs).every(function (g) { return a[g] === ch.pairs[g]; });
    return false;
  }
  function beatsFor(ch, st, a, ok) {
    if (a && a.stub) return ok ? (st.good || Object.keys(st.panels).map(function (k) { return st.panels[k].beat; })) : (st.bad && st.bad.length ? st.bad : (st.badBy ? st.badBy.a : [st.stumble]));
    if (ch.kind === 'mcq') return ok ? st.good : (st.badBy[a] || st.badBy.a);
    if (ch.kind === 'order') {
      var out = [];
      var rl = Tasks.reel(a, st, $('hands'));
      for (var i = 0; i < a.length; i++) {
        var wrong = a[i] !== ch.correctOrder[i];
        out.push(Object.assign({}, st.panels[a[i]].beat, ok ? {} : { act: null }, { pre: (function (k) { return function () { rl.mark(k); }; })(i), cap: L(ch.cards.filter(function (c) { return c.id === a[i]; })[0].text), capOpt: { k: numL(i + 1) } }));
        if (wrong) {
          /* the misfire: the first broken link, said by whoever it hits (a blank board, no time to think, gaps guessed before any talk) */
          var ix = function (id) { return a.indexOf(id); }, mis = a[0] !== 'present' ? ['c2Mis1', 'meera'] : (ix('think') > ix('discuss') || ix('think') > ix('gaps')) ? ['c2Mis2', 'dana'] : ['c2Mis3', 'sara'];
          out.push(Object.assign({}, st.stumble, { line: 'UI.' + mis[0], speaker: mis[1], at: mis[1] === 'sara' ? null : 'alya', pre: (function (k) { return function () { rl.mark(k, true); Snd.sfx('low'); }; })(i) }));
          break;
        }
      }
      return out;
    }
    var beats = (ok ? st.good : st.bad).map(function (b) { return Object.assign({}, b); });
    if (ch.kind === 'dropdown') {
      /* the pieces sit mid-sentence here, so English starts them lower-case ("to explain…"); the chips keep Alef's text as is */
      var mid = function (t) { return lang === 'en' && !/^[A-Z]{2}/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
      var said = L(ch.template).replace('{1}', mid(L(ch.slots[0].options.filter(function (o) { return o.id === a[0]; })[0].text))).replace('{2}', mid(L(ch.slots[1].options.filter(function (o) { return o.id === a[1]; })[0].text)));
      beats[0].cap = said; beats[0].capOpt = { q: true, k: L(UI.youChose) };
      if (!ok) beats[0].line = a[0] === 'dc' || a[1] === 'mem' ? 'UI.c3FizA' : 'UI.c3FizB'; /* correcting, or memorising: she just copies 7; practice: 17 must have been right */
    }
    return beats;
  }
  /* the recovery as played: a C3 variant (A or B, drawn once per run) replaces the base scene and decision */
  function recoveryOf(ch) {
    var r = ch.recovery, vs = r.variants || [], out = { task: r.task, scene: r.scene, choice: r.choice };
    if (vs.length) {
      if (!run.variant) run.variant = vs[q.get('v') === 'B' ? vs.length - 1 : q.get('v') === 'A' ? 0 : (Math.random() < 0.5 ? 0 : vs.length - 1)].id;
      var v = vs.filter(function (x) { return x.id === run.variant; })[0];
      if (v) out = { task: 'choose', scene: v.scene, choice: v.choice, variant: v.id };
    }
    var st = STAGING[M.challenges.indexOf(ch)], e = st && st.recEdit && out.variant && st.recEdit[out.variant];
    if (e) {
      var alef = out.scene;
      out.scene = (e.before || []).concat(e.scene || alef);
      if (e.afterAlef) { out.after = alef; out.who = e.who; }
      if (e.options) out.choice = Object.assign({}, out.choice, { options: out.choice.options.map(function (o) { return e.options[o.id] ? Object.assign({}, o, e.options[o.id]) : o; }) });
    }
    return out;
  }
  /* Alef's recovery decision, in the room: the question, then the options as flat cards */
  function recoveryChoice(c) {
    return new Promise(function (done) {
      var box = document.createElement('div'); box.className = 'rchoice';
      box.innerHTML = '<div class="rq">' + esc(L(c.prompt)) + '</div><div class="ropts"></div><div class="rfb" hidden></div>';
      $('hands').append(box);
      var opts = box.querySelector('.ropts'), fb = box.querySelector('.rfb'), busy = false;
      c.options.forEach(function (o, i) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ropt'; b.dataset.id = o.id;
        b.innerHTML = '<i>' + (lang === 'ar' ? 'أبجد' : 'ABCD')[i] + '</i><span>' + esc(L(o.text)) + '</span>';
        opts.append(b);
        b.addEventListener('click', function () {
          if (busy || b.disabled) return;
          Snd.sfx(o.effective ? 'snap' : 'low');
          fb.hidden = false; fb.className = 'rfb ' + (o.effective ? 'ok' : 'less'); fb.innerHTML = esc(L(o.feedback));
          if (!RM()) gsap.fromTo(fb, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'expo.out' });
          if (!o.effective) { b.disabled = true; b.classList.add('locked'); if (!RM()) gsap.fromTo(b, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' }); return; }
          busy = true; b.classList.add('chosen');
          [].forEach.call(opts.children, function (x) { if (x !== b) x.classList.add('dim'); });
          var go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.textContent = L(UI.tap); $('cta').append(go);
          if (!RM()) gsap.from(go, { y: 30, opacity: 0, duration: 0.4, ease: 'back.out(1.6)' });
          go.onclick = function () { clearHands(); done(o); };
        });
      });
      if (!RM()) gsap.from(box.children, { y: 24, opacity: 0, duration: 0.45, ease: 'expo.out', stagger: 0.08 });
    });
  }
  function clearHands() { $('hands').classList.remove('under'); $('hands').innerHTML = ''; $('cta').innerHTML = ''; }
  function rewindFx() {
    Snd.sfx('rewind');
    if (RM()) return wait(0.2);
    return new Promise(function (ok) {
      gsap.timeline({ onComplete: ok })
        .to('#stage', { scaleX: 1.06, skewX: 5, filter: 'saturate(.3)', duration: 0.18, ease: 'power2.in' })
        .to('#stage', { skewX: -4, duration: 0.14 }).to('#stage', { skewX: 0, scaleX: 1, filter: 'none', duration: 0.2, ease: 'power2.out' });
    });
  }

  function challenge(i) {
    var lastA = null, ch = M.challenges[i], st = STAGING[i], first = true, api = { L: L, hands: $('hands'), cta: $('cta'), M: M, say: say };
    run.i = i; pips(); hud(true);
    Stage.grade(null);
    var C1 = i === 0;
    var face = (C1 ? c1Open() : chapterCard(i, function () {
      hideCaption(); $('stamp').hidden = true; $('tomorrow').hidden = true;
      if (run.cs) { var o = run.cs; run.cs = null; o.leave(); } /* the class painting goes behind the card */
      return Stage.closeup(st.before);
    }).then(function () { caption(L(st.line)); return needTap(); })).then(function () {
      if (!st.setup) return;
      hideKicker();
      return Stage.cut(st.setup.frame, st.setup.cam, { push: 1.05, drift: st.setup.drift || 0 }).then(function () {
        if (st.setup.write) Stage.write(st.setup.write);
        if (st.setup.to) Stage.camTo(st.setup.to, 4.2);
        caption(L(ch[st.setup.text])); Snd.sfx('paper');
        return needTap();
      });
    }).then(function () { if (st.tap17 && first) return tap17(); });
    /* C3: the 17 board pulses; tapped, Alya blurts it and Dana cuts in with the answer; then the teacher's pause */
    function tap17() {
      hideCaption();
      return Stage.camTo([448, 600, 1.0, 0.4], RM() ? 0 : 0.6).then(function () {
        var f = Stage.face('alya'); if (!f) return;
        var b = document.createElement('button'); b.type = 'button'; b.className = 'tap17'; b.setAttribute('aria-label', L(UI.c3Tap));
        var w = f.r * 3.0, h = f.r * 2.1; b.style.cssText = 'left:' + (f.x - w / 2) + 'px;top:' + (f.y + f.r * 1.7) + 'px;width:' + w + 'px;height:' + h + 'px';
        $('hands').append(b); caption(L(UI.c3Tap), { k: L(UI.hint) });
        return new Promise(function (ok) { b.addEventListener('click', function () { Snd.unlock(); Snd.sfx('pick'); b.remove(); ok(); }); });
      }).then(function () { return say(L(UI.c3Blurt), 'alya'); })
        .then(function () { return say(L(UI.c3Cut), 'dana'); })
        .then(function () { Stage.grade('warm'); Snd.sfx('hush'); }); /* the room holds still, warm: the teacher's pause */
    }
    function attempt() {
      hideCaption(); hideKicker(); $('stamp').hidden = true; Stage.grade(null);
      api.idx = i; api.total = M.challenges.length; api.xp = run.xp; api.band = C1 && run.cs ? run.cs.top : 0;
      if (st.tables) { hud(false); Snd.sfx('cut'); }
      return (st.tables || C1 ? Promise.resolve() : Stage.cut(st.taskFrame, st.taskCam, { push: 1.03, drift: 10, dur: 30 })).then(function () {
        if (st.taskWrite) Stage.write(st.taskWrite, { instant: true });
        api.last = Array.isArray(lastA) ? lastA : null;
        api.wrongBefore = lastA && ch.pairs ? ch.groups.filter(function (g) { return lastA[g.id] !== ch.pairs[g.id]; }).map(function (g) { return g.id; }) : null;
        return Tasks[ch.kind](ch, st, api);
      }).then(function (a) {
        var ok = grade(ch, a); lastA = a; hud(true);
        if (i === 0 && ok) Stage.setBoard('pm');
        if (first) { run.xp += ok ? 25 : 0; run.ready = Math.min(100, run.ready + (ok ? 15 : 3)); run.res[i] = ok ? 'good' : 'less'; }
        clearHands();
        if (C1) { /* C1 stays in the class painting: a wrong card, the class reacts first, in its own words */
          if (ok) return ok;
          var mo = MOMENTS.react;
          return run.cs.look('kids', 0.7).then(function () { run.cs.shake(); Snd.sfx('whisper'); return say(L(UI[mo.lines[a]]), mo.who[a]); }).then(function () { return ok; });
        }
        return playBeats(beatsFor(ch, st, a, ok)).then(function () { clearHands(); return ok; });
      }).then(function (ok) {
        if (ok) return payoff(first);
        Stage.grade('cool');
        var rec = recoveryOf(ch), recBeat = (rec.variant && st.recoverBy && st.recoverBy[rec.variant]) || st.recover;
        return (C1 ? run.cs.look('teacher', 0.6) : Stage.closeup(st.badFace)).then(function () {
          Snd.sfx('low');
          caption(L(ch.lessEffective), { cls: 'less' });
          pips();
          return needTap();
        }).then(function () {
          if (C1) return;
          if (recBeat.tables) { hideCaption(); hud(false); Snd.sfx('cut'); Tasks.c4board(ch, st, api, { tray: false, hl: ch.groups.filter(function (g) { return lastA && lastA[g.id] !== ch.pairs[g.id]; }).map(function (g) { return g.id; }) }); return; }
          return Stage.cut(recBeat.frame, recBeat.cam, { push: 1.05 });
        }).then(function () {
          if (recBeat.write) Stage.write(recBeat.write, { instant: true });
          return rec.scene.reduce(function (p, ln) { return p.then(function () { return speak(L(ln), recBeat.speaker); }); }, Promise.resolve());
        }).then(function () {
          if (!recBeat.tables) return;
          var wrong = ch.groups.filter(function (g) { return lastA && lastA[g.id] !== ch.pairs[g.id]; }).map(function (g) { return L(g.text); });
          caption(wrong.length >= ch.groups.length ? L(UI.c4AgainAll) : (wrong.length === 1 ? L(UI.c4Again1) : L(UI.c4Again2)).replace('{a}', wrong[0]).replace('{b}', wrong[1] || ''));
          return needTap();
        }).then(function () {
          SAVE.seen[ch.id] = 1; save(); first = false;
          if (rec.task === 'choose' && rec.choice) {
            hideCaption();
            return recoveryChoice(rec.choice).then(function (o) {
              if (C1) run.cs.board(L(UI.presentMode));
              /* a spoken choice is then said by Ms. Sara, and the student answers in her own words */
              var said = o && quoteOf(L(o.text)) ? say(L(o.text), 'sara') : Promise.resolve();
              return said.then(function () { return (rec.after || []).reduce(function (p, ln) { return p.then(function () { return speak(L(ln), rec.speaker || recBeat.speaker); }); }, Promise.resolve()); });
            }).then(function () { clearHands(); hud(true); return payoff(false); });
          }
          caption(L(st.nudge), { k: L(UI.hint) });
          var b = Tasks._button('↺  ' + L(UI.rewind)); $('cta').append(b);
          var c = $('caption'); c.style.paddingBottom = '96px';
          gsap.from(b, { y: 30, opacity: 0, duration: 0.4, ease: 'back.out(1.6)' });
          return new Promise(function (ok) { b.onclick = ok; }).then(function () { c.style.paddingBottom = ''; })
            .then(function () { clearHands(); hud(true); return rewindFx(); }).then(attempt);
        });
      });
    }
    /* the pay-off: before face pops to after, Alef's effective line, the takeaway, the stamp */
    function payoff(firstTime) {
      if (C1) { /* the board lights in Present Mode, the class settles; then Alef's line and the tip */
        clearHands(); run.cs.board(L(UI.presentMode)); Snd.sfx('hush');
        return wait(RM() ? 0.2 : 0.9).then(function () { return say(L(UI.c1Win), 'dana'); }).then(function () {
          Stage.grade('warm'); Snd.sfx('warm'); caption(L(ch.effective)); return beat(RM() ? 0.3 : 1.0);
        }).then(function () { return pocketNote(L(st.tomorrow)); }).then(function () { pips(); });
      }
      var paired = Stage.has(st.before.art) && Stage.has(st.after.art);
      clearHands();
      return (paired ? Stage.closeup(st.before).then(function () { return wait(RM() ? 0.2 : 0.55); }).then(function () { Snd.sfx('snap'); return Stage.pop(st.after.art); }).then(function () { if (st.afterWrite) Stage.write(st.afterWrite); }) : Stage.closeup(st.after)).then(function () {
        Stage.grade('warm'); Snd.sfx('warm');
        caption(L(ch.effective));
        return beat(RM() ? 0.3 : 1.0);
      }).then(function () {
        /* no points: the tip itself is the reward, a sticky note that goes into the pocket (first try or recovered, the same) */
        return pocketNote(L(st.tomorrow));
      }).then(function () { pips(); });
    }
    return face.then(attempt).then(function () { hideCaption(); $('stamp').hidden = true; });
  }

  /* ---- opening ---- */
  var ICON = { on: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>', off: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>' };
  function muteBtn() { var b = $('mute'); b.innerHTML = Snd.isMuted() ? ICON.off : ICON.on; b.setAttribute('aria-pressed', Snd.isMuted()); }
  $('mute').addEventListener('click', function () { Snd.unlock(); Snd.setMuted(!Snd.isMuted()); muteBtn(); });

  function titleScreen() {
    hud(false); hideCaption(); clearHands(); Stage.grade(null);
    var o = $('overlay');
    o.innerHTML = '<div class="title"><div class="blocks"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i><i class="sun"></i></div><button class="langb" type="button">' + esc(L(UI.lang)) + '</button><small>' + esc(L(UI.subject)) + '</small><h1>' + esc(L(M.title)) + '</h1><p class="sub">' + esc(L(M.topic)) + '</p><button class="btn" type="button" id="go">' + esc(L(UI.start)) + '</button><p class="priv">' + esc(L(UI.privacy)) + '</p><button class="clsb" type="button">' + esc(L(Cls.CH.change)) + '</button></div>';
    o.querySelector('.langb').onclick = function () { setLang(lang === 'ar' ? 'en' : 'ar'); titleScreen(); };
    o.querySelector('.clsb').onclick = function () { Snd.sfx('pick'); chooseScreen(); };
    if (!RM()) {
      gsap.from('.blocks i', { yPercent: 120, rotation: -8, duration: 0.9, ease: 'expo.out', stagger: 0.07 });
      gsap.from('.title > *:not(.blocks):not(.langb)', { y: 24, opacity: 0, duration: 0.6, ease: 'expo.out', stagger: 0.07, delay: 0.35 });
      gsap.to('.sun', { scale: 1.06, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1 });
    }
    $('go').onclick = function () { Snd.unlock(); $('go').disabled = true; opening(); };
  }
  /* ---- Mr./Ms.: who the player teaches (class.js). First launch, before the entry; "Change class" on the title ---- */
  function chooseScreen() {
    hud(false); hideCaption(); clearHands(); Stage.grade(null);
    var C = Cls.CH, o = $('overlay'), cur = Cls.known() ? Cls.get() : null;
    var card = function (c, big, ar, sub) { return '<button type="button" class="clsc' + (cur === c ? ' on' : '') + '" data-c="' + c + '" aria-pressed="' + (cur === c) + '">' + (lang === 'ar' ? '<b dir="rtl" lang="ar">' + ar + '</b><span class="ar" dir="ltr" lang="en">' + big + '</span>' : '<b dir="ltr">' + big + '</b><span class="ar" lang="ar">' + ar + '</span>') + '<small>' + esc(L(sub)) + '</small></button>'; };
    o.innerHTML = '<div class="choose"><button class="langb" type="button">' + esc(L(UI.lang)) + '</button>' +
      '<small class="k">' + esc(L(C.kicker)) + '</small><h1>' + esc(L(C.h)) + '</h1><p class="q">' + esc(L(C.q)) + '</p>' +
      '<div class="clscs">' + card('f', 'Ms.', 'أستاذة', C.msSub) + card('m', 'Mr.', 'أستاذ', C.mrSub) + '</div>' +
      '<div class="what"><h3>' + esc(L(C.what)) + '</h3><p><b>' + (lang === 'ar' ? 'أستاذة' : 'Ms.') + '</b> = ' + esc(L(C.ms)) + '</p><p><b>' + (lang === 'ar' ? 'أستاذ' : 'Mr.') + '</b> = ' + esc(L(C.mr)) + '</p><p class="same">' + esc(L(C.same)) + '</p></div>' +
      '<p class="foot">' + esc(L(C.foot)) + '</p></div>';
    o.querySelector('.langb').onclick = function () { setLang(lang === 'ar' ? 'en' : 'ar'); chooseScreen(); };
    [].forEach.call(o.querySelectorAll('.clsc'), function (b) {
      b.onclick = function () {
        Snd.unlock(); Snd.sfx('snap'); Cls.set(b.dataset.c); setLang(lang); /* re-draw the class-dependent UI (tap, try-this-tomorrow) */ warm();
        [].forEach.call(o.querySelectorAll('.clsc'), function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
        gsap.delayedCall(RM() ? 0 : 0.35, titleScreen);
      };
    });
    if (!RM()) gsap.from('.choose > *:not(.langb)', { y: 20, opacity: 0, duration: 0.5, ease: 'expo.out', stagger: 0.06 });
  }
  /* warm the cache in play order, quietly (once the class, and so the paintings, are known) */
  var warmed = {};
  function warm() {
    if (warmed[PATHS.art]) return; warmed[PATHS.art] = 1;
    (window.ART || []).map(function (f) { return f.replace('.jpg', ''); }).sort(function (x, y) { return (x === 'w1-goal' ? -1 : 0) - (y === 'w1-goal' ? -1 : 0); })
      .reduce(function (p, n) { return p.then(function () { return Stage.ensure(n); }); }, Promise.resolve());
  }
  function newRun() { [].forEach.call(document.querySelectorAll('.pclass'), function (e) { e.remove(); }); Stage.setBoard('title'); run = { i: 0, xp: 0, ready: 40, res: [], notes: 0 }; pocketSet(0); $('xpN').textContent = numL(0); $('xp').classList.add('none'); /* no points counter until the first points */ gsap.set('#meterFill', { scaleX: 0.4 }); }
  /* colour-block wipe: three flat panels cross the screen; the room is there when they leave */
  function wipe(mid) {
    var w = document.createElement('div'); w.className = 'wipe'; w.innerHTML = '<i></i><i></i><i></i>'; $('app').appendChild(w);
    if (RM()) { w.remove(); return Promise.resolve(mid()); }
    return new Promise(function (ok) {
      var dir = lang === 'ar' ? -1 : 1;
      gsap.timeline({ onComplete: function () { w.remove(); ok(); } })
        .fromTo(w.children, { xPercent: -110 * dir }, { xPercent: 0, duration: 0.42, ease: 'power3.inOut', stagger: 0.07 })
        .add(function () { mid(); })
        .to(w.children, { xPercent: 110 * dir, duration: 0.46, ease: 'power3.inOut', stagger: 0.07 }, '+=0.12');
    });
  }
  function opening(fromCorridor) {
    newRun(); hud(false); if (!fromCorridor) Snd.sfx('flick');
    var cs = null;
    Pact.prepClass().then(function () { return door(function () {
      Snd.room(40);
      Stage.cut('w1-goal', CAM.goal, { push: 1.05, drift: -14, dur: 14, quiet: true });
      cs = Pact.classScene($('app')); /* the class painting above, the story band below */
      hud(true); pips();
    }, fromCorridor); }).then(function () { /* the class already murmured at the door */
      return M.intro.reduce(function (p, ln) { return p.then(function () { caption(L(ln)); return beat(readTime(L(ln)) + 0.6); }); }, Promise.resolve());
    }).then(function () { hideCaption(); run.cs = cs; return playAll(0); }); /* C1 plays in this same room */
  }
  /* ---- entry (Claude Design mock "Entry 1 · tap the door", UAE morning): a barjeel-pointed arch in a plum frame
     woven with a sadu band, and a bilingual school plate. Tap: the door swings open, the class greets the teacher,
     morning light falls through a mashrabiya across the floor, and the camera pushes into the room. Tap again skips. ---- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  /* the door outline grown outward by o px: two arcs (radius 0.68 of the width) meeting in a soft point at the top */
  function archGeo(W) { var r = W * 0.68; return { r: r, sY: Math.sqrt(r * r - (r - W / 2) * (r - W / 2)) }; }
  function archPath(W, H, o, closed, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    var g = archGeo(W), R = g.r + o, ay = g.sY - Math.sqrt(R * R - (g.r - W / 2) * (g.r - W / 2)), f = function (v) { return v.toFixed(1); };
    var P = function (x, y) { return f(x + dx) + ',' + f(y + dy); };
    return 'M' + P(-o, H) + ' L' + P(-o, g.sY) + ' A' + f(R) + ',' + f(R) + ' 0 0 1 ' + P(W / 2, ay) +
      ' A' + f(R) + ',' + f(R) + ' 0 0 1 ' + P(W + o, g.sY) + ' L' + P(W + o, H) + (closed ? ' Z' : '');
  }
  /* sadu: small diamonds, coral and cream in turn, laid along a path between two thin cream rules */
  function saduAlong(path, svg, step, hl, hw) {
    var len = path.getTotalLength(), n = Math.floor(len / step), out = '';
    for (var k = 0; k < n; k++) {
      var t = (k + 0.5) * len / n, p = path.getPointAtLength(t), q = path.getPointAtLength(Math.min(len, t + 0.5)), a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      out += '<path d="M' + (-hl) + ',0 L0,' + (-hw) + ' L' + hl + ',0 L0,' + hw + 'Z" fill="' + (k % 2 ? '#FBF3E4' : '#EE7B5A') + '" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + a.toFixed(1) + ')"/>';
    }
    var g = document.createElementNS(SVGNS, 'g'); g.innerHTML = out; svg.appendChild(g);
  }
  /* mashrabiya light: the lattice's eight-point stars are the bright parts, cast on the floor in perspective from the
     doorway (rows grow and spread toward the viewer) and fading out; blended as light (screen), so the floor stays terracotta */
  function mashLight(x0, x1, yb, EH, sp) {
    var cx = (x0 + x1) / 2, hw0 = (x1 - x0) / 2, out = '', rows = 6, cols = 2;
    var star = function (x, y, r, sy, op) {
      var p = [];
      for (var k = 0; k < 16; k++) { var t = (k * 22.5 - 90) * Math.PI / 180, rr = k % 2 ? r * 0.62 : r; p.push((x + rr * Math.cos(t)).toFixed(1) + ',' + (y + rr * Math.sin(t) * sy).toFixed(1)); }
      return '<polygon points="' + p.join(' ') + '" fill="#FFF3D6" opacity="' + op.toFixed(2) + '"/>';
    };
    for (var j = 0; j < rows; j++) {
      var t = Math.pow((j + 0.5) / rows, 1.35), y = yb + (EH - yb) * t, hw = hw0 + sp * t, r = hw / (cols * 2 + 1) * 0.6, sy = 0.3 + 0.28 * t, op = 0.9 * Math.pow(1 - t, 1.4);
      for (var c = -cols; c <= cols; c++) out += star(cx + c * hw / (cols + 0.5), y, r, sy, op);
    }
    return out;
  }
  function door(mid, fromCorridor) {
    var o = $('overlay'), ar = lang === 'ar', nm = M.teacher.name;
    Stage.ensure('w1-goal');
    o.innerHTML = '<div class="entry"><i class="efloor"></i><svg class="emash" aria-hidden="true"></svg><img class="eview" alt="" src="' + (Pact.classUrl() || Stage.url('w1-goal')) + '"><div class="eway"><i class="eroom"></i><i class="elight"></i>' +
      '<button type="button" class="edoor" aria-label="' + esc(L(UI.doorOpen)) + '"><span class="eplate">' +
      '<small lang="ar" dir="rtl">' + esc(UI.doorPlate.ar) + '</small><small lang="en" dir="ltr">' + escText(UI.doorPlate.en) + '</small>' +
      '<b lang="ar" dir="rtl">' + esc(nm.ar) + '</b><b lang="en" dir="ltr">' + escText(nm.en) + '</b></span><i class="ehalo"><i></i></i></button><i class="eslit"></i>' +
      '<svg class="eframe" aria-hidden="true"></svg></div>' +
      '<p class="egreet" aria-live="polite"><span>' + esc(L(UI.greet)) + '</span></p>' +
      '<p class="ecap">' + (fromCorridor ? '' : '<span class="eline">' + esc(L(UI.doorLine)) + '</span>') + '<span class="etap">' + esc(L(UI.doorTap)) + '</span></p><i class="eflood"></i></div>';
    var e = o.querySelector('.entry'), way = o.querySelector('.eway'), d = o.querySelector('.edoor'), pulse = [];
    /* the shapes are drawn at the door's real size */
    var W = way.offsetWidth, H = way.offsetHeight, F = 20, clip = 'path("' + archPath(W, H, 0, true) + '")';
    [].forEach.call(way.querySelectorAll('.eroom, .elight, .edoor, .eslit'), function (x) { x.style.clipPath = clip; x.style.webkitClipPath = clip; });
    /* the room, seen through the doorway: the w1 painting at screen size, clipped to the arch */
    var wr0 = way.getBoundingClientRect(), er0 = e.getBoundingClientRect(), vclip = 'path("' + archPath(W, H, 0, true, wr0.left - er0.left, wr0.top - er0.top) + '")';
    var view = o.querySelector('.eview'); view.style.clipPath = vclip; view.style.webkitClipPath = vclip;
    var fr = way.querySelector('.eframe');
    fr.setAttribute('width', W + 2 * F); fr.setAttribute('height', H + F); fr.setAttribute('viewBox', (-F) + ' ' + (-F) + ' ' + (W + 2 * F) + ' ' + (H + F));
    fr.innerHTML = '<path d="' + archPath(W, H, F / 2) + '" fill="none" stroke="#4A2A52" stroke-width="' + F + '"/>' +
      '<path d="' + archPath(W, H, F / 2 - 5.5) + '" fill="none" stroke="#FBF3E4" stroke-width="1" opacity=".85"/><path d="' + archPath(W, H, F / 2 + 5.5) + '" fill="none" stroke="#FBF3E4" stroke-width="1" opacity=".85"/>' +
      '<path class="mid" d="' + archPath(W, H, F / 2) + '" fill="none" stroke="none"/>';
    saduAlong(fr.querySelector('.mid'), fr, 9, 3.6, 3.4);
    /* the light that falls out of the open door, across the floor, through the lattice */
    var ms = o.querySelector('.emash'), EW = e.offsetWidth, EH = e.offsetHeight, wr = way.getBoundingClientRect(), er = e.getBoundingClientRect();
    var x0 = wr.left - er.left, x1 = x0 + W, yb = wr.bottom - er.top, sp = (EH - yb) * 0.9;
    ms.setAttribute('viewBox', '0 0 ' + EW + ' ' + EH);
    ms.innerHTML = '<defs><linearGradient id="mf" x1="0" y1="' + yb + '" x2="0" y2="' + EH + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".9"/><stop offset=".6" stop-color="#F2B441" stop-opacity=".35"/><stop offset="1" stop-color="#F2B441" stop-opacity="0"/></linearGradient>' +
      '<filter id="mb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>' +
      '<g filter="url(#mb)"><polygon points="' + [x0, yb, x1, yb, x1 + sp, EH, x0 - sp, EH].join(' ') + '" fill="url(#mf)" opacity=".4"/>' + mashLight(x0, x1, yb, EH, sp) + '</g>';
    gsap.set(ms, { opacity: 0, transformOrigin: '50% ' + yb + 'px' });
    if (RM()) gsap.from(e, { opacity: 0, duration: 0.3 });
    else {
      gsap.from(e, { opacity: 0, duration: 0.35, ease: 'power1.out' });
      gsap.from('.eway', { y: 24, duration: 0.6, ease: 'expo.out' });
      pulse.push(gsap.to('.ehalo', { scale: 1.3, opacity: 0.55, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
      pulse.push(gsap.to('.eslit', { opacity: 0.6, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    }
    return new Promise(function (ok) {
      var tl = null, ended = false;
      var done = function () { if (ended) return; ended = true; o.innerHTML = ''; gsap.set('#stage', { clearProps: 'transform,opacity' }); ok(); };
      var greet = function () { Snd.sfx('chair'); Snd.sfx('chatter'); };
      var go = function () {
        if (d.disabled) return; d.disabled = true; Snd.unlock(); pulse.forEach(function (t) { t.kill(); });
        setTimeout(function () { e.addEventListener('pointerdown', function () { if (tl) tl.timeScale(6); else done(); }); }, 0); /* a second tap skips */
        if (RM()) { /* crossfades only */
          mid(); Snd.sfx('bell'); greet();
          tl = gsap.timeline({ onComplete: done }).to(['.ecap', d, '.eslit'], { opacity: 0, duration: 0.25 }, 0).to(['.eroom'], { opacity: 0, duration: 0.3 }, 0).to(ms, { opacity: 1, duration: 0.3 }, 0).to('.egreet', { opacity: 1, duration: 0.25 }, 0.15).to(e, { opacity: 0, duration: 0.4 }, 1.5);
          return;
        }
        Snd.sfx('creak'); gsap.delayedCall(0.45, function () { Snd.sfx('bell'); });
        var a = $('app').getBoundingClientRect();
        tl = gsap.timeline({ onComplete: done })
          .to('.ecap', { opacity: 0, duration: 0.25 }, 0)
          .to(d.children, { opacity: 0, duration: 0.18 }, 0.12)
          .to('.eslit', { opacity: 0, duration: 0.2 }, 0)
          .to(d, { rotationY: ar ? 104 : -104, backgroundColor: '#173b39', duration: 0.7, ease: 'power2.out' }, 0)
          .to('.eroom', { opacity: 0, duration: 0.5, ease: 'power1.out' }, 0.05)
          .to('.elight', { opacity: 0.38, duration: 0.5, ease: 'power1.out' }, 0.05)
          .fromTo(ms, { opacity: 0, scaleY: 0.25 }, { opacity: 0.7, scaleY: 1, duration: 0.6, ease: 'power2.out' }, 0.25)
          .fromTo('.egreet', { opacity: 0, scale: 0.6, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: 'back.out(2)' }, 0.5)
          .add(greet, 0.5)
          .to('.egreet', { opacity: 0, duration: 0.2 }, 1.95)
          .to('.elight', { opacity: 0, duration: 0.5, ease: 'power1.inOut' }, 1.75)
          .to(view, { filter: 'blur(0px) brightness(1)', duration: 0.65, ease: 'power1.inOut' }, 1.75)
          .add(function () { mid(); gsap.fromTo('#stage', { scale: 1.14 }, { scale: 1, duration: 0.6, ease: 'power2.out' }); }, 2.05)
          .to(ms, { opacity: 0, duration: 0.6, ease: 'power1.out' }, 2.05)
          .to(e, { scale: 2.6, opacity: 0, transformOrigin: (wr.left + W / 2 - a.left) + 'px ' + (wr.top + H * 0.55 - a.top) + 'px', duration: 0.6, ease: 'power2.in' }, 2.05);
      };
      d.onclick = go; way.onclick = go;
    });
  }

  /* ---- chapter transition (Claude Design mock "Chapter · lesson clock"): a turmeric card with a faint arish weave and
     the ten-minute lesson clock in a sadu ring; the minutes already taught fill coral as the hand sweeps, one soft tick
     per minute. Tap skips. ---- */
  var SLOTS = [[0, 2], [2, 5], [5, 7], [7, 10]];
  function wedgeD(a) { /* the taught minutes, 0 to a degrees */
    if (a <= 0.01) return 'M100,100Z';
    if (a >= 359.9) return 'M100,14 A86,86 0 1 1 99.99,14 Z';
    var t = a * Math.PI / 180;
    return 'M100,100 L100,14 A86,86 0 ' + (a > 180 ? 1 : 0) + ' 1 ' + (100 + 86 * Math.sin(t)).toFixed(2) + ',' + (100 - 86 * Math.cos(t)).toFixed(2) + ' Z';
  }
  function clockSvg(i) {
    var pt = function (m, r) { var t = (m / 10) * 2 * Math.PI; return [100 + r * Math.sin(t), 100 - r * Math.cos(t)]; }, f = function (v) { return v.toFixed(1); };
    var from = SLOTS[i - 1][0] * 36, to = SLOTS[i][0] * 36;
    var svg = '<circle cx="100" cy="100" r="98" fill="#4A2A52"/><circle cx="100" cy="100" r="86" fill="#FBF3E4"/>' +
      '<circle cx="100" cy="100" r="89" fill="none" stroke="#FBF3E4" stroke-width=".8" opacity=".85"/><circle cx="100" cy="100" r="95" fill="none" stroke="#FBF3E4" stroke-width=".8" opacity=".85"/>';
    for (var k = 0; k < 40; k++) { var a = k * 9, p = pt(k / 4, 92); svg += '<path d="M-3.4,0 L0,-2.4 L3.4,0 L0,2.4Z" fill="' + (k % 2 ? '#FBF3E4' : '#EE7B5A') + '" transform="translate(' + f(p[0]) + ' ' + f(p[1]) + ') rotate(' + a + ')"/>'; }
    svg += '<path class="taught" d="' + wedgeD(from) + '" fill="#EE7B5A" opacity=".9"/><g stroke="#4A2A52" stroke-linecap="round">';
    for (var m = 0; m < 10; m++) { var big = SLOTS.some(function (s) { return s[0] === m; }), a0 = pt(m, 86), b0 = pt(m, big ? 72 : 80); svg += '<line x1="' + f(a0[0]) + '" y1="' + f(a0[1]) + '" x2="' + f(b0[0]) + '" y2="' + f(b0[1]) + '" stroke-width="' + (big ? 3 : 1.4) + '"/>'; }
    svg += '</g><g font-family="Nunito, \'Noto Naskh Arabic\', sans-serif" font-weight="800" font-size="13" fill="#4A2A52" text-anchor="middle" dominant-baseline="central">';
    [[0, 0], [2, 0], [5, 0], [7, 0]].forEach(function (q) { var p = pt(q[0] + q[1], 60); svg += '<text x="' + f(p[0]) + '" y="' + f(p[1]) + '">' + numL(q[0]) + '</text>'; });
    svg += '</g><line x1="100" y1="100" x2="100" y2="34" stroke="#4A2A52" stroke-width="2" stroke-dasharray="3 4" opacity="0.4" transform="rotate(' + from + ' 100 100)"/>' +
      '<line class="hand" x1="100" y1="100" x2="100" y2="28" stroke="#4A2A52" stroke-width="6" stroke-linecap="round" transform="rotate(' + from + ' 100 100)"/>' +
      '<circle cx="100" cy="100" r="8" fill="#4A2A52"/><circle cx="100" cy="100" r="3" fill="#F2B441"/>';
    return { svg: svg, from: from, to: to };
  }
  /* the scene just played, snapped into a white-bordered photo that lands on the chapter card (where its polaroid is) */
  function snapshot(target) {
    var app = $('app'), W = app.clientWidth, H = app.clientHeight, side = W, top = Math.max(0, (H - side) / 2 - H * 0.08);
    var room = app.querySelector('.pclass'); /* C1 played in the class painting: that is the photo */
    if (room) top = Math.max(0, H * 0.62 - side);
    var wrap = document.createElement('div'); wrap.className = 'csnap';
    wrap.style.cssText = 'width:' + side + 'px;height:' + side + 'px;top:' + top + 'px';
    /* the inner ids stay so the stage's own CSS still sizes the copy; the originals come first in the document, so $() still finds them */
    var c = (room || $('stage')).cloneNode(true); c.removeAttribute('id');
    if (room) { c.className = 'pclass csnapstage'; c.style.cssText = 'top:' + (-top) + 'px;height:' + H + 'px;bottom:auto;opacity:1'; }
    else { c.className = 'csnapstage'; c.style.cssText = 'top:' + (-top) + 'px;height:' + H + 'px;transform:' + ($('stage').style.transform || 'none'); }
    wrap.appendChild(c); var fl = document.createElement('i'); fl.className = 'csflash'; wrap.appendChild(fl);
    app.appendChild(wrap); target.style.visibility = 'hidden';
    var a = app.getBoundingClientRect(), r = target.getBoundingClientRect(), k = r.width / side;
    /* it develops just below the chapter title and settles into the polaroid: the title is never covered */
    var h2 = target.closest('.chap').querySelector('h2').getBoundingClientRect(), cy = r.top - a.top + r.height / 2;
    var s0 = Math.max(k, Math.min(0.62, 2 * (cy - (h2.bottom - a.top) - 8) / side));
    gsap.set(wrap, { x: r.left - a.left + r.width / 2 - side / 2, y: cy - (top + side / 2), scale: s0, rotation: 0 });
    var tl = gsap.timeline()
      .fromTo(fl, { opacity: 0.9 }, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 0)
      .to(wrap, { scale: k, rotation: lang === 'ar' ? 4 : -4, duration: 0.5, ease: 'expo.inOut' }, 0.05)
      .add(function () { Snd.sfx('snap'); }, 0.5)
      .add(function () { /* landed: it becomes the polaroid's picture, so the card's words stay on top */
        gsap.set(wrap, { clearProps: 'transform' }); wrap.classList.add('in');
        wrap.style.cssText = 'width:' + r.width + 'px;height:' + r.height + 'px';
        gsap.set(c, { scale: k, transformOrigin: '0 0', top: -top * k, height: H, width: W });
        target.parentNode.insertBefore(wrap, target); target.style.display = 'none';
      }, 0.56);
    return { el: wrap, tl: tl };
  }
  function chapterCard(i, mid) {
    var ch = M.challenges[i], st = STAGING[i], s = SLOTS[i], c = clockSvg(i), ar = lang === 'ar', el = document.createElement('div');
    var bars = M.challenges.map(function (x, k) { return '<i class="' + (k < i ? 'done' : k === i ? 'on' : '') + '"></i>'; }).join('');
    var pst = STAGING[i - 1] || st, tag = pst.snap ? L(pst.snap) : L(pst.who) + ' · ' + L(pst.state); if (ar) tag = toArabicMaths(tag); /* the photo is the moment just taught */
    el.className = 'chap'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', L(UI.chTitles[i] || ch.title));
    el.innerHTML = '<div class="cbars">' + bars + '</div><div class="cstack">' +
      '<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="' + esc(L(UI.clockAria).replace('{a}', numL(SLOTS[i - 1][0])).replace('{b}', numL(s[0]))) + '">' + c.svg + '</svg>' +
      '<small class="cmin">' + esc(L(UI.minutes).replace('{a}', numL(s[0])).replace('{b}', numL(s[1]))) + '</small><h2>' + esc(L(UI.chTitles[i] || ch.title)) + '</h2>' +
      '<figure class="cpol"><img alt="" src="' + Stage.url(st.before.art) + '"><figcaption>' + esc(tag) + '</figcaption></figure>' +
      '<span class="cskip">' + esc(L(UI.chSkip)) + '</span></div>';
    $('app').appendChild(el);
    var snap = RM() ? null : snapshot(el.querySelector('.cpol img'));
    var hand = el.querySelector('.hand'), taught = el.querySelector('.taught'), hv = { a: c.from }, lastMin = Math.floor(c.from / 36);
    var setHand = function () {
      hand.setAttribute('transform', 'rotate(' + hv.a + ' 100 100)'); taught.setAttribute('d', wedgeD(hv.a));
      var mn = Math.floor(hv.a / 36 + 0.001); if (mn > lastMin) { lastMin = mn; if (!out) Snd.sfx('tick'); } /* one soft tick per minute passed */
    };
    var out = null;
    return new Promise(function (ok) {
      var midP = null, runMid = function () { if (!midP) midP = Promise.resolve(mid()); return midP; };
      var leave = function () { /* the room behind the card is ready before the card goes */
        if (out) return; out = true; skipT && skipT.kill(); tl && tl.kill(); hv.a = c.to; setHand();
        runMid().then(function () {
          if (snap) gsap.to(snap.el, { opacity: 0, duration: 0.3 });
          gsap.to(el, RM() ? { opacity: 0, duration: 0.3, onComplete: fin } : { opacity: 0, scale: 1.04, duration: 0.4, ease: 'power2.in', onComplete: fin });
        });
      };
      var fin = function () { el.remove(); if (snap) snap.el.remove(); ok(); }, skipT = null, tl = null;
      el.addEventListener('pointerdown', function () { Snd.unlock(); leave(); });
      if (RM()) {
        gsap.from(el, { opacity: 0, duration: 0.3 }); hv.a = c.to; setHand();
        runMid().then(function () { if (!out) skipT = gsap.delayedCall(1.4, leave); });
        return;
      }
      Snd.sfx('flick');
      tl = gsap.timeline()
        .from(el, { yPercent: 100, duration: 0.42, ease: 'expo.out' })
        .from(el.querySelectorAll('.cbars, .clock, .cmin, h2, .cskip'), { y: 18, opacity: 0, duration: 0.4, ease: 'expo.out', stagger: 0.05 }, 0.12)
        .add(snap ? snap.tl : gsap.from('.cpol', { y: 40, opacity: 0, duration: 0.5 }), 0)
        .from('.cpol figcaption', { opacity: 0, duration: 0.3 }, 0.55)
        .add(runMid)
        .to(hv, { a: c.to, duration: 1.2, ease: 'power2.inOut', onUpdate: setHand }, 0.45)
        .add(function () { skipT = gsap.delayedCall(0.8, leave); });
    });
  }

  /* C1 opens in the class painting: the students speak, the teacher is at the board */
  function c1Open() {
    var ch = M.challenges[0];
    return Pact.prepClass().then(function () {
      if (!run.cs) run.cs = Pact.classScene($('app'));
      hud(true); pips();
      kicker(L(UI.chOf).replace('{i}', numL(1)).replace('{n}', numL(M.challenges.length)), L(ch.title));
      return wait(RM() ? 0.2 : 0.8);
    }).then(function () { return say(L(UI.c1Open1), 'dana'); })
      .then(function () { return say(L(UI.c1Open2), 'alya'); })
      .then(function () { hideKicker(); return run.cs.look('teacher', 0.8); });
  }
  function playAll(i) { if (i >= M.challenges.length) return ending(); return challenge(i).then(function () { return playAll(i + 1); }); }

  /* ---- optional, anonymous feedback (no names, ids, scores or Telegram data in the payload) ---- */
  function feedbackHtml() {
    var q = function (k, key, opts) { return '<div class="fq" data-q="' + k + '"><p>' + esc(L(UI[key])) + '</p><div class="fo">' + opts.map(function (o, j) { return '<button type="button" data-v="' + j + '" aria-pressed="false">' + esc(L(o)) + '</button>'; }).join('') + '</div></div>'; };
    return '<div class="fb" id="fb"><h3>' + esc(L(UI.fbH)) + '</h3><p class="fs">' + esc(L(UI.fbSub)) + '</p>' +
      q('feel', 'fbQ1', UI.fbQ1o) + q('next', 'fbQ2', UI.fbQ2o) +
      '<div class="fq"><p>' + esc(L(UI.fbQ3)) + '</p><input type="text" maxlength="160" autocomplete="off" placeholder="' + esc(L(UI.fbPh)) + '"></div>' +
      '<button type="button" class="fsend" disabled>' + esc(L(UI.fbSend)) + '</button><p class="ff">' + esc(L(UI.fbFoot)) + '</p></div>';
  }
  function feedbackWire(o) {
    var box = o.querySelector('#fb'), ans = {}, send = box.querySelector('.fsend'), inp = box.querySelector('input');
    /* the tap that ended the last screen must not land on an answer: nothing counts for the first 400 ms */
    var armedAt = performance.now() + 400;
    var can = function () { send.disabled = !(ans.feel != null || ans.next != null || inp.value.trim()); };
    [].forEach.call(box.querySelectorAll('.fq[data-q]'), function (g) {
      [].forEach.call(g.querySelectorAll('button'), function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation(); if (performance.now() < armedAt) return; ans[g.dataset.q] = ['flat', 'fine', 'loved', 'yes', 'maybe', 'no'][(g.dataset.q === 'next' ? 3 : 0) + +b.dataset.v];
          [].forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b); });
          Snd.sfx('pick'); can();
        });
      });
    });
    inp.addEventListener('input', can);
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); });
    send.addEventListener('click', function (e) {
      e.stopPropagation(); if (send.disabled || performance.now() < armedAt) return; send.disabled = true;
      var payload = { game: 'maths-v2', lang: lang, day: new Date().toISOString().slice(0, 10), feel: ans.feel || null, next: ans.next || null, change: inp.value.trim().slice(0, 160) || null };
      var thanks = function () { box.innerHTML = '<h3>' + esc(L(UI.fbThanks)) + '</h3><p class="ff">' + esc(L(UI.fbFoot)) + '</p>'; Snd.sfx('warm'); };
      if (window.FEEDBACK_ENDPOINT) {
        fetch(window.FEEDBACK_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'omit', mode: 'cors' }).catch(function () { }).then(thanks);
      } else {
        try { var all = JSON.parse(localStorage.getItem('mv2_feedback') || '[]'); all.push(payload); localStorage.setItem('mv2_feedback', JSON.stringify(all.slice(-20))); } catch (x) { }
        thanks();
      }
    });
  }

  /* ---- ending ---- */
  /* the whole end picture, as large as fits above the card */
  function endFit() { var vh = Stage.vh(), vw = Stage.vw(), s = Math.min(vw / 896, Math.max(0.17, (vh - (vh < 700 ? 520 : 600)) / 1200)); document.documentElement.style.setProperty('--pb', Math.round(1200 * s) + 'px'); return { s: s, top: 0 }; }
  function ending() {
    hud(false); hideCaption(); clearHands(); run.i = 99;
    var good = run.xp >= 75, warm = Math.max(0, (run.ready - 40) / 60);
    var seen = M.challenges.filter(function (c) { return SAVE.seen[c.id]; }).length;
    Stage.cut('w6-end', null, { fit: endFit() }).then(function () {
      $('grade').className = 'warm'; gsap.to('#grade', { opacity: warm * 0.9, duration: 1.2 });
      Snd.sfx('done'); Snd.room(run.ready);
      var lines = STAGING.map(function (s) { return L(s.tomorrow); });
      var o = $('overlay');
      o.innerHTML = '<div class="end"><div class="sp"></div><div class="pnoon"><div class="pnimg"><img alt="" src="' + Pact.url('karak-table.jpg') + '"></div>' +
        '<figure class="pnpol"><img alt="" src="' + Pact.classUrl() + '"></figure><p class="pnline">' + esc(L(UI.pNoon)) + '</p></div><small>' + esc(L(M.title)) + '</small><h1>' + esc(L(UI.purposeful)) + '</h1>' + /* no score and no graded title: the mission's name, and the four notes */
        '<div class="notes"><h3><span>' + esc(L(UI.tomorrow)) + '</span><button class="copyb" type="button">' + esc(L(UI.copy)) + '</button></h3><ol class="stick">' + lines.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>' +
        feedbackHtml() + '<div class="row"><button class="btn" type="button" id="again">' + esc(L(UI.againPlain)) + '</button><div class="soon">' + esc(L(UI.soon)) + '</div></div></div>';
      /* the ending always opens at the top: photo, then the title */
      o.scrollTop = 0; [].forEach.call(o.querySelectorAll('.end'), function (e) { e.scrollTop = 0; }); window.scrollTo(0, 0);
      if (!RM()) {
        gsap.from('.end > *:not(.sp):not(.pnoon)', { y: 26, opacity: 0, duration: 0.55, ease: 'expo.out', stagger: 0.08, delay: 0.25 });
        gsap.from('.pnpol', { y: -60, rotation: 14, opacity: 0, duration: 0.7, ease: 'back.out(1.5)', delay: 0.5 });
        gsap.from('.stick li', { scale: 0.85, opacity: 0, duration: 0.4, ease: 'back.out(1.8)', stagger: 0.09, delay: 0.9 });
      }
      o.querySelector('.copyb').addEventListener('click', function (e) {
        if (!e.isTrusted || e.currentTarget !== e.target.closest('.copyb')) return;
        e.stopPropagation();
        var text = L(UI.tomorrow) + '\n' + lines.map(function (t, i) { return numL(i + 1) + '. ' + (lang === 'ar' ? toArabicMaths(t) : t); }).join('\n');
        var btn = e.currentTarget, okd = function () { btn.textContent = L(UI.copied); Snd.sfx('snap'); };
        var fallback = function () { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); okd(); } catch (x) { } ta.remove(); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(okd, fallback); else fallback();
      });
      feedbackWire(o);
      /* the mute button sits over the notes once the card scrolls: hide it until back at the top */
      var sc = function () { var t = Math.max(o.scrollTop, (o.querySelector('.end') || o).scrollTop); $('mute').classList.toggle('gone', t > 20); };
      o.addEventListener('scroll', sc, { passive: true }); [].forEach.call(o.querySelectorAll('.end'), function (e) { e.addEventListener('scroll', sc, { passive: true }); });
      $('again').onclick = function () { $('again').disabled = true; $('mute').classList.remove('gone'); Stage.grade(null); opening(); }; /* the classroom opening again; the title is skipped */
    });
  }

  /* ---- boot ---- */
  function boot() {
    if (tg) { try { tg.ready(); tg.expand(); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) { } }
    Stage.init(); setLang(lang); muteBtn();
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var jump = q.get('c'); /* dev: ?c=2 starts at challenge 2, ?c=end at the ending */
    /* first launch: who do you teach? (saved locally, or in Telegram's CloudStorage on another device) */
    /* the opening: "The First-Ten Pact" (pact.js); the class comes from the wing lanyard, or storage, or ?class */
    var pactApi = { L: L, esc: esc, RM: RM, Cls: Cls, lang: function () { return lang; }, setLang: setLang, warm: warm,
      saved: function () { return !!SAVE.pact; }, markSaved: function () { SAVE.pact = 1; save(); },
      enter: function () { opening(true); } };
    Pact.api(pactApi);
    if (!jump) (Cls.known() ? Promise.resolve() : Cls.load().then(function (c) { if (c) { Cls.apply(c); setLang(lang); warm(); } })).then(function () { Pact.start(pactApi); });
    if (jump || Cls.known()) warm();
    if (jump) { $('overlay').innerHTML = ''; newRun(); if (jump === 'end') { run.xp = +(q.get('xp') || 75); run.ready = 85; setTimeout(ending, 300); } else setTimeout(function () { $('overlay').innerHTML = ''; hud(true); playAll(+jump - 1); }, 300); }
  }
  window.G = { get tw() { return tapWaiters.length; }, get run() { return run; }, get lang() { return lang; } };
  boot();
})();
