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
    var q = quoteOf(line) || { lead: '', text: line }, b = $('bubble'), vw = Stage.vw(), vh = Stage.vh();
    var text = lang === 'ar' ? toArabicMaths(q.text) : q.text, sara = who === 'sara';
    var tag = q.lead && !SARA.test(q.lead) ? q.lead : (sara ? L(UI.sara) : '');
    hideCaption(); $('live').textContent = lang === 'ar' ? toArabicMaths(line) : line;
    b.className = 'bubble ' + (sara ? 'sara' : 'kid'); b.dir = lang === 'ar' ? 'rtl' : 'ltr';
    b.innerHTML = (tag ? '<small>' + escText(lang === 'ar' ? toArabicMaths(tag) : tag) + '</small>' : '') + '<p><span class="full">' + escText(text) + '</span><span class="typed"></span></p><i class="tail"></i>';
    b.hidden = false; b.style.left = '0px'; b.style.top = '0px'; gsap.set(b, { clearProps: 'transform,opacity' });
    var w = Math.min(vw - 24, 300); b.style.maxWidth = w + 'px';
    var h = b.offsetHeight, bw = b.offsetWidth, f = Stage.face(who), x, y, side;
    if (f) {
      var headTop = f.y - f.r * 1.55, chin = f.y + f.r * 1.2;
      if (headTop - 64 >= h + 14) { y = headTop - 14 - h; side = 'down'; }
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
  function pips() { $('pips').innerHTML = M.challenges.map(function (c, i) { var r = run.res[i]; return '<i class="' + (r ? r : (i === run.i ? 'on' : '')) + '"></i>'; }).join(''); }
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
          if (b.line) hold = hold.then(function (how) { if (wr && how === 'tap') Stage.finishWrite(); return wr; }).then(function () { return say(L(b.line), b.speaker); });
          /* a tap finishes the writing at once; the next tap moves on */
          if (wr && b.waitWrite) return Promise.race([Promise.all([wr, hold]), hold.then(function (how) { if (how === 'tap') Stage.finishWrite(); return wr; })]).then(function () { return beat(2.2); });
          return wr ? hold.then(function (how) { if (how === 'tap') { Stage.finishWrite(); return; } return Promise.race([wr, wait(1.5)]); }) : hold;
        });
      });
    }, Promise.resolve());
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
        out.push(Object.assign({}, st.panels[a[i]].beat, { pre: (function (k) { return function () { rl.mark(k); }; })(i), cap: L(ch.cards.filter(function (c) { return c.id === a[i]; })[0].text), capOpt: { k: numL(i + 1) } }));
        if (wrong) { out.push(Object.assign({}, st.stumble, { pre: (function (k) { return function () { rl.mark(k, true); Snd.sfx('low'); }; })(i) })); break; }
      }
      return out;
    }
    var beats = (ok ? st.good : st.bad).map(function (b) { return Object.assign({}, b); });
    if (ch.kind === 'dropdown') {
      var said = L(ch.template).replace('{1}', L(ch.slots[0].options.filter(function (o) { return o.id === a[0]; })[0].text)).replace('{2}', L(ch.slots[1].options.filter(function (o) { return o.id === a[1]; })[0].text));
      beats[0].cap = said; beats[0].capOpt = { q: true, k: L(UI.youChose) };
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
    var lastA = null, ch = M.challenges[i], st = STAGING[i], first = true, api = { L: L, hands: $('hands'), cta: $('cta'), M: M };
    run.i = i; pips(); hud(true);
    Stage.grade(null);
    var face = (i > 0 ? wipe(function () { hideCaption(); $('stamp').hidden = true; $('tomorrow').hidden = true; Stage.closeup(st.before); }) : Stage.closeup(st.before)).then(function () {
      kicker(L(UI.chOf).replace('{i}', numL(i + 1)).replace('{n}', numL(M.challenges.length)), L(ch.title));
      caption(L(st.line));
      return needTap();
    }).then(function () {
      if (!st.setup) return;
      hideKicker();
      return Stage.cut(st.setup.frame, st.setup.cam, { push: 1.05, drift: st.setup.drift || 0 }).then(function () {
        if (st.setup.write) Stage.write(st.setup.write);
        if (st.setup.to) Stage.camTo(st.setup.to, 4.2);
        caption(L(ch[st.setup.text])); Snd.sfx('paper');
        return needTap();
      });
    });
    function attempt() {
      hideCaption(); hideKicker(); $('stamp').hidden = true; Stage.grade(null);
      api.idx = i; api.total = M.challenges.length; api.xp = run.xp;
      if (st.tables) { hud(false); Snd.sfx('cut'); }
      return (st.tables ? Promise.resolve() : Stage.cut(st.taskFrame, st.taskCam, { push: 1.03, drift: 10, dur: 30 })).then(function () {
        if (st.taskWrite) Stage.write(st.taskWrite, { instant: true });
        api.wrongBefore = lastA && ch.pairs ? ch.groups.filter(function (g) { return lastA[g.id] !== ch.pairs[g.id]; }).map(function (g) { return g.id; }) : null;
        return Tasks[ch.kind](ch, st, api);
      }).then(function (a) {
        var ok = grade(ch, a); lastA = a; hud(true);
        if (i === 0 && ok) Stage.setBoard('pm');
        if (first) { run.xp += ok ? 25 : 0; run.ready = Math.min(100, run.ready + (ok ? 15 : 3)); run.res[i] = ok ? 'good' : 'less'; }
        clearHands();
        return playBeats(beatsFor(ch, st, a, ok)).then(function () { clearHands(); return ok; });
      }).then(function (ok) {
        if (ok) return payoff(first);
        Stage.grade('cool');
        var rec = recoveryOf(ch), recBeat = (rec.variant && st.recoverBy && st.recoverBy[rec.variant]) || st.recover;
        return Stage.closeup(st.badFace).then(function () {
          Snd.sfx('low');
          caption(L(ch.lessEffective), { cls: 'less' });
          pips(); if (first) meterTo(run.ready, true);
          return needTap();
        }).then(function () {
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
              if (i === 0) Stage.setBoard('pm');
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
      var paired = Stage.has(st.before.art) && Stage.has(st.after.art);
      clearHands();
      return (paired ? Stage.closeup(st.before).then(function () { return wait(RM() ? 0.2 : 0.55); }).then(function () { Snd.sfx('snap'); return Stage.pop(st.after.art); }).then(function () { if (st.afterWrite) Stage.write(st.afterWrite); }) : Stage.closeup(st.after)).then(function () {
        Stage.grade('warm'); Snd.sfx('warm');
        caption(L(ch.effective));
        return beat(RM() ? 0.3 : 1.0);
      }).then(function () {
        tomorrow(L(st.tomorrow));
        return beat(0.45);
      }).then(function () {
        if (firstTime) { stamp('\u200e+' + numL(25)); Snd.sfx('thump'); xpTo(run.xp); } else stamp(L(UI.recovered), true);
        pips(); if (firstTime) gsap.delayedCall(0.5, function () { meterTo(run.ready); });
        return needTap();
      });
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
    var card = function (c, big, ar, sub) { return '<button type="button" class="clsc' + (cur === c ? ' on' : '') + '" data-c="' + c + '" aria-pressed="' + (cur === c) + '"><b dir="ltr">' + big + '</b><span class="ar" lang="ar">' + ar + '</span><small>' + esc(L(sub)) + '</small></button>'; };
    o.innerHTML = '<div class="choose"><button class="langb" type="button">' + esc(L(UI.lang)) + '</button>' +
      '<small class="k">' + esc(L(C.kicker)) + '</small><h1>' + esc(L(C.h)) + '</h1><p class="q">' + esc(L(C.q)) + '</p>' +
      '<div class="clscs">' + card('f', 'Ms.', 'أستاذة', C.msSub) + card('m', 'Mr.', 'أستاذ', C.mrSub) + '</div>' +
      '<div class="what"><h3>' + esc(L(C.what)) + '</h3><p><b>' + (lang === 'ar' ? 'أستاذة' : 'Ms.') + '</b> = ' + esc(L(C.ms)) + '</p><p><b>' + (lang === 'ar' ? 'أستاذ' : 'Mr.') + '</b> = ' + esc(L(C.mr)) + '</p><p class="same">' + esc(L(C.same)) + '</p></div>' +
      '<p class="foot">' + esc(L(C.foot)) + '</p></div>';
    o.querySelector('.langb').onclick = function () { setLang(lang === 'ar' ? 'en' : 'ar'); chooseScreen(); };
    [].forEach.call(o.querySelectorAll('.clsc'), function (b) {
      b.onclick = function () {
        Snd.unlock(); Snd.sfx('snap'); Cls.set(b.dataset.c); warm();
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
  function newRun() { Stage.setBoard('title'); run = { i: 0, xp: 0, ready: 40, res: [] }; $('xpN').textContent = numL(0); $('xp').classList.add('none'); /* no points counter until the first points */ gsap.set('#meterFill', { scaleX: 0.4 }); }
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
  function opening() {
    newRun(); Snd.sfx('flick');
    wipe(function () {
      $('overlay').innerHTML = '';
      Snd.sfx('bell'); Snd.room(40);
      Stage.cut('w1-goal', CAM.goal, { push: 1.05, drift: -14, dur: 14, quiet: true });
      hud(true); pips();
    }).then(function () {
      Snd.sfx('chatter');
      return M.intro.reduce(function (p, ln) { return p.then(function () { caption(L(ln)); return beat(readTime(L(ln)) + 0.6); }); }, Promise.resolve());
    }).then(function () { return playAll(0); });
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
  function endFit() { var vh = Stage.vh(), vw = Stage.vw(), s = Math.min(vw / 896, Math.max(0.12, (vh - (vh < 700 ? 520 : 600)) / 1200)); document.documentElement.style.setProperty('--pb', Math.round(1200 * s) + 'px'); return { s: s, top: 0 }; }
  function ending() {
    hud(false); hideCaption(); clearHands(); run.i = 99;
    var good = run.xp >= 75, warm = Math.max(0, (run.ready - 40) / 60);
    var seen = M.challenges.filter(function (c) { return SAVE.seen[c.id]; }).length;
    Stage.cut('w6-end', null, { fit: endFit() }).then(function () {
      $('grade').className = 'warm'; gsap.to('#grade', { opacity: warm * 0.9, duration: 1.2 });
      Snd.sfx('done'); Snd.room(run.ready);
      var lines = STAGING.map(function (s) { return L(s.tomorrow); });
      var o = $('overlay');
      o.innerHTML = '<div class="end"><div class="sp"></div><small>' + esc(L(M.title)) + '</small><h1>' + esc(L(good ? UI.purposeful : UI.developing)) + '</h1><div class="tot"><bdi dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><span id="endXp">' + numL(0) + '</span> / ' + numL(100) + '</bdi> ' + esc(L(UI.xp)) + '</div>' +
        (good ? '<div class="ach">★ ' + esc(L(M.achievement)) + '</div>' : '<div class="ach"></div>') +
        '<div class="notes"><h3><span>' + esc(L(UI.tomorrow)) + '</span><button class="copyb" type="button">' + esc(L(UI.copy)) + '</button></h3><ol>' + lines.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>' +
        feedbackHtml() + '<div class="row"><button class="btn" type="button" id="again">' + esc(L(UI.again)) + '</button><div class="seen">' + esc(seen >= M.challenges.length ? L(UI.seenAll) : L(UI.seen).replace('{n}', M.challenges.length - seen)) + '</div><div class="soon">' + esc(L(UI.soon)) + '</div></div></div>';
      /* the ending always opens at the top: photo, then the title */
      o.scrollTop = 0; [].forEach.call(o.querySelectorAll('.end'), function (e) { e.scrollTop = 0; }); window.scrollTo(0, 0);
      var n = { v: 0 }; gsap.to(n, { v: run.xp, duration: 1.1, delay: 0.5, ease: 'power1.out', onUpdate: function () { $('endXp').textContent = numL(Math.round(n.v)); } });
      if (!RM()) gsap.from('.end > *:not(.sp)', { y: 26, opacity: 0, duration: 0.55, ease: 'expo.out', stagger: 0.08, delay: 0.25 });
      o.querySelector('.copyb').addEventListener('click', function (e) {
        if (!e.isTrusted || e.currentTarget !== e.target.closest('.copyb')) return;
        e.stopPropagation();
        var text = L(UI.tomorrow) + '\n' + lines.map(function (t, i) { return numL(i + 1) + '. ' + (lang === 'ar' ? toArabicMaths(t) : t); }).join('\n');
        var btn = e.currentTarget, okd = function () { btn.textContent = L(UI.copied); Snd.sfx('snap'); };
        var fallback = function () { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); okd(); } catch (x) { } ta.remove(); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(okd, fallback); else fallback();
      });
      feedbackWire(o);
      $('again').onclick = function () { $('again').disabled = true; Stage.grade(null); opening(); }; /* the classroom opening again; the title is skipped */
    });
  }

  /* ---- boot ---- */
  function boot() {
    if (tg) { try { tg.ready(); tg.expand(); if (tg.disableVerticalSwipes) tg.disableVerticalSwipes(); } catch (e) { } }
    Stage.init(); setLang(lang); muteBtn();
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var jump = q.get('c'); /* dev: ?c=2 starts at challenge 2, ?c=end at the ending */
    /* first launch: who do you teach? (saved locally, or in Telegram's CloudStorage on another device) */
    if (!jump) { if (Cls.known()) titleScreen(); else Cls.load().then(function (c) { if (c) { Cls.apply(c); warm(); titleScreen(); } else chooseScreen(); }); }
    if (jump || Cls.known()) warm();
    if (jump) { $('overlay').innerHTML = ''; newRun(); if (jump === 'end') { run.xp = +(q.get('xp') || 75); run.ready = 85; setTimeout(ending, 300); } else setTimeout(function () { $('overlay').innerHTML = ''; hud(true); playAll(+jump - 1); }, 300); }
  }
  window.G = { get tw() { return tapWaiters.length; }, get run() { return run; }, get lang() { return lang; } };
  boot();
})();
