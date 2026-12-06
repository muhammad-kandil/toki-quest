/* The four finger tasks. Each returns a Promise of the player's answer. Every drag also works as a tap. */
(function () {
  var RMo = function () { return Stage.RM; };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  /* one pointer helper: tells a tap from a drag, follows the finger, always ends (cancel included) */
  function drag(node, h) {
    var st = null;
    node.style.touchAction = 'none';
    node.addEventListener('pointerdown', function (e) {
      if (st || (e.button != null && e.button > 0)) return;
      st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false };
      try { node.setPointerCapture(e.pointerId); } catch (x) { }
      if (h.down) h.down(e);
    });
    node.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id) return;
      var dx = e.clientX - st.x0, dy = e.clientY - st.y0;
      if (!st.moved && Math.abs(dx) + Math.abs(dy) > 9) { st.moved = true; if (h.start) h.start(e); }
      if (st.moved && h.move) h.move(dx, dy, e);
    });
    function end(e, cancelled) {
      if (!st || e.pointerId !== st.id) return;
      var s = st; st = null;
      if (s.moved) { if (h.end) h.end(e.clientX - s.x0, e.clientY - s.y0, e, cancelled); }
      else if (!cancelled && h.tap) h.tap(e);
      else if (cancelled && h.end) h.end(0, 0, e, true);
    }
    node.addEventListener('pointerup', function (e) { end(e, false); });
    node.addEventListener('pointercancel', function (e) { end(e, true); });
    node.addEventListener('lostpointercapture', function (e) { end(e, true); });
  }
  var SPRING = function () { return RMo() ? { duration: 0.15, ease: 'none' } : { duration: 0.5, ease: 'back.out(1.5)' }; };
  var OUT = function (d) { return RMo() ? { duration: 0.15, ease: 'none' } : { duration: d || 0.42, ease: 'expo.out' }; };
  function button(label, cls) { var b = el('button', 'btn ' + (cls || ''), esc(label)); b.type = 'button'; return b; }

  /* ---------- C1: deal a card ---------- */
  function c1(ch, st, api) {
    var L = api.L, hands = api.hands, vh = Stage.vh();
    return new Promise(function (done) {
      var scrim = el('div', 'scrim'), ask = el('div', 'ask', '<h2>' + esc(L(ch.prompt)) + '</h2><p>' + esc(L(UI.c1Hint)) + '</p>');
      var zone = el('div', 'dropzone', esc(L(UI.dropHere))), fan = el('div', 'fan');
      ask.style.bottom = 'calc(250px + var(--sab))';
      hands.append(scrim, zone, ask, fan);
      var playB = button(L(UI.play)); api.cta.append(playB); gsap.set(playB, { autoAlpha: 0, y: 20 });
      var cards = [], sel = -1, locked = false, n = ch.options.length;
      var rest = function (i) { var k = i - (n - 1) / 2; return { x: k * 68, y: k * k * 5, rotation: k * 6, scale: 1, rotationY: 0 }; };
      var sunk = function (i) { var r = rest(i); r.y += 112; return r; };
      var up = function () { return { x: 0, y: -Math.min(200, vh * 0.24), rotation: 0, scale: vh < 700 ? 1.12 : 1.2 }; };
      ch.options.forEach(function (o, i) {
        var c = el('div', 'card', '<div class="f"><span class="k">' + 'ABCD'[i] + '</span><span class="t">' + esc(L(o.text)) + '</span></div><div class="b"></div>');
        c.setAttribute('role', 'button'); c.setAttribute('aria-label', L(o.text)); c.tabIndex = 0;
        fan.append(c); cards.push(c);
        gsap.set(c, { x: 0, y: 320, rotation: 0, transformPerspective: 900 });
        gsap.to(c, Object.assign(rest(i), { delay: 0.15 + i * 0.09 }, SPRING()));
        setTimeout(function () { Snd.sfx('flick', { rate: 0.9 + i * 0.07 }); }, 150 + i * 90);
        drag(c, {
          down: function () { if (!locked) select(i); },
          start: function () { if (locked) return; c.classList.add('lift'); gsap.to(zone, { opacity: 1, duration: 0.2 }); },
          move: function (dx, dy) { if (locked) return; var u = up(); gsap.set(c, { x: u.x + dx, y: u.y + dy, rotation: dx * 0.04 }); },
          end: function (dx, dy, e, cancelled) {
            if (locked) return;
            gsap.to(zone, { opacity: 0, duration: 0.2 }); c.classList.remove('lift');
            if (!cancelled && e.clientY < vh * 0.52) play(i); else { Snd.sfx('back'); gsap.to(c, Object.assign(up(), SPRING())); }
          }
        });
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { if (sel === i) play(i); else select(i); } });
      });
      function select(i) {
        if (sel === i) return;
        sel = i; Snd.sfx('pick');
        cards.forEach(function (c, j) { c.style.zIndex = j === i ? 10 : j; gsap.to(c, Object.assign(j === i ? up() : sunk(j), OUT(0.38))); });
        gsap.to(ask, { y: -Math.min(170, vh * 0.2), opacity: 0.0, duration: 0.25 });
        gsap.to(playB, { autoAlpha: 1, y: 0, duration: 0.25 });
      }
      playB.addEventListener('click', function () { if (sel >= 0 && !locked) play(sel); });
      function play(i) {
        locked = true; Snd.sfx('flip');
        var c = cards[i];
        gsap.to([playB, scrim, zone, ask], { autoAlpha: 0, duration: 0.2 });
        cards.forEach(function (o, j) { if (j !== i) gsap.to(o, { y: 360, rotation: (j - 1.5) * 14, duration: 0.35, ease: 'power2.in', delay: j * 0.03 }); });
        if (RMo()) { gsap.to(c, { opacity: 0, duration: 0.2, onComplete: function () { done(ch.options[i].id); } }); return; }
        gsap.timeline({ onComplete: function () { done(ch.options[i].id); } })
          .to(c, { x: 0, y: -vh * 0.46, rotation: 0, scale: 1.05, duration: 0.36, ease: 'power3.out' })
          .to(c, { rotationY: 90, duration: 0.2, ease: 'power2.in' }, '<0.1')
          .add(function () { c.classList.add('flipped'); })
          .fromTo(c, { rotationY: -90 }, { rotationY: 0, duration: 0.24, ease: 'power2.out', immediateRender: false })
          .to(c, { scale: 2.6, opacity: 0, duration: 0.26, ease: 'power2.in' }, '>-0.04');
      }
    });
  }

  /* ---------- placeholder until a task is built: two labelled buttons ---------- */
  function stub(ch, st, api) {
    return new Promise(function (done) {
      var scrim = el('div', 'scrim'), ask = el('div', 'ask small', '<h2>' + esc(api.L(ch.prompt)) + '</h2><p>Task not built yet (placeholder)</p>');
      ask.style.bottom = '170px'; api.hands.append(scrim, ask);
      var a = button('Effective path', 'teal'), b = button('Less effective path', 'ghost');
      api.cta.append(a, b);
      a.onclick = function () { done({ stub: true, ok: true }); }; b.onclick = function () { done({ stub: true, ok: false }); };
    });
  }
  window.Tasks = { mcq: c1, order: stub, dropdown: stub, match: stub, _drag: drag, _el: el, _esc: esc, _button: button, _SPRING: SPRING, _OUT: OUT };
})();
