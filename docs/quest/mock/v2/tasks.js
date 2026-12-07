/* The four finger tasks. Each returns a Promise of the player's answer. Every drag also works as a tap. */
(function () {
  var RMo = function () { return Stage.RM; };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function escRaw(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  /* every equation or number expression is a left-to-right island, so Arabic never reverses "x + 5 = 12" */
  var MATH = /(?<![A-Za-zء-ي\d])(?:[x\d]+(?:\s*[+\-−=×÷]\s*[x\d]+)+|[+\-−]?\d+(?:\.\d+)?)(?![A-Za-zء-ي\d])/g;
  /* Alef terms: the first time one appears, a small "i" chip opens a one-line note (TERMS in data.js) */
  var termSeen = {};
  function esc(s) {
    var ar = isAr(), h = escRaw(s).replace(MATH, function (m) { return ar ? '<bdi dir="rtl" class="eq">' + toArabicMaths(m) + '</bdi>' : '<bdi dir="ltr" class="eq">' + m + '</bdi>'; });
    if (ar) h = h.replace(/(^|>)([^<]*)/g, function (all, g, txt) { return g + toArabicMaths(txt); });
    (window.TERMS || []).forEach(function (t) {
      if (termSeen[t.id]) return;
      var hit = t.match.filter(function (w) { return h.indexOf(w) >= 0; })[0];
      if (!hit) return;
      termSeen[t.id] = 1;
      var at = h.indexOf(hit) + hit.length, pn = /^[.،,؛:!?؟)»”]*/.exec(h.slice(at))[0].length;
      h = h.slice(0, at + pn) + '<button type="button" class="ichip" data-term="' + t.id + '" aria-label="' + (ar ? '؟' : 'i') + '">' + (ar ? '؟' : 'i') + '</button>' + h.slice(at + pn);
    });
    return h;
  }

  /* one pointer helper: tells a tap from a drag, follows the finger, always ends (cancel included) */
  function drag(node, h) {
    var st = null;
    node.style.touchAction = 'none';
    node.addEventListener('pointerdown', function (e) {
      if (st || (e.button != null && e.button > 0)) return;
      st = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, chip: !!(e.target.closest && e.target.closest('.ichip')) };
      /* on the chip, capture only once a drag begins, so a plain tap still reaches the chip and opens its note */
      if (!st.chip) try { node.setPointerCapture(e.pointerId); } catch (x) { }
      else { window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); }
      if (h.down) h.down(e);
    });
    function mv(e) {
      if (!st || e.pointerId !== st.id) return;
      var dx = e.clientX - st.x0, dy = e.clientY - st.y0;
      if (!st.moved && Math.abs(dx) + Math.abs(dy) > 9) {
        st.moved = true;
        if (st.chip) { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); try { node.setPointerCapture(e.pointerId); } catch (x) { } }
        if (h.start) h.start(e);
      }
      if (st.moved && h.move) h.move(dx, dy, e);
    }
    function up(e) { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (!node.contains(e.target)) end(e, false); }
    node.addEventListener('pointermove', function (e) { if (st && st.chip && !st.moved) return; mv(e); });
    function end(e, cancelled) {
      if (!st || e.pointerId !== st.id) return;
      var s = st; st = null;
      if (s.moved) { node.dataset.dragAt = Date.now(); if (h.end) h.end(e.clientX - s.x0, e.clientY - s.y0, e, cancelled); }
      else if (!cancelled && h.tap && !s.chip) h.tap(e); /* a tap on the chip only opens its note */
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
  /* C1: every card gets a small picture from the game's world, same size and style for all four */
  function cardPic(id, L) {
    /* A and C: Alef's own screens on a tablet (For You, and the Pathways report) */
    if (id === 'a') return Alef.pic('forYou'); if (id === 'c') return Alef.pic('report');
    var n = function (k) { return numL(k); }, o = '<svg viewBox="0 0 160 84" aria-hidden="true"><rect width="160" height="84" rx="8" fill="#F0DDBB"/>';
    var board = '<rect x="18" y="10" width="124" height="66" rx="5" fill="#2a1630"/><rect x="23" y="15" width="114" height="56" rx="3" fill="#DDF3EA"/>';
    if (id === 'a') return o + '<rect x="40" y="12" width="80" height="62" rx="8" fill="#4A2A52"/><rect x="47" y="18" width="66" height="48" rx="4" fill="#1F4F4D"/>' +
      '<circle cx="66" cy="34" r="6" fill="#F2B441"/><path d="M56 52c2-7 7-10 10-10s8 3 10 10z" fill="#F2B441"/>' +
      '<path d="M84 42h16M94 35l7 7-7 7" stroke="#FBF3E4" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M104 30v24" stroke="#EE7B5A" stroke-width="3.5" stroke-linecap="round"/></svg>';
    if (id === 'b') return o + '<path d="M80 62v14M66 80h28" stroke="#4A2A52" stroke-width="4" stroke-linecap="round"/><rect x="30" y="8" width="100" height="56" rx="6" fill="#2a1630"/><rect x="36" y="14" width="88" height="44" rx="3" fill="#DDF3EA"/>' +
      '<rect x="36" y="14" width="88" height="44" rx="3" fill="#D8B4E2"/><rect x="36" y="14" width="88" height="9" rx="3" fill="#C99BD6"/><rect x="58" y="17" width="44" height="3" rx="1.5" fill="#3B1D45"/><rect x="40" y="26" width="80" height="28" rx="3" fill="#fff"/>' +
      '<g transform="translate(66 27) scale(1.75)" fill="none" stroke="#2BB5A6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="12" height="8.5" rx="1.2"/><path d="M8 10.5v2.3M8 12.3l-3.6 2.7M8 12.3l3.6 2.7"/></g></svg>'; /* no badge: all four cards carry equal weight */
      '<path d="M112 34v24M104 60h16M96 38h32M96 38l-6 11h12zM128 38l-6 11h12z" stroke="#1F4F4D" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M90 49h12a6 3 0 0 1-12 0zM122 49h12a6 3 0 0 1-12 0z" fill="#F2B441"/></svg>';
    if (id === 'c') return o + '<path d="M-4 74C30 70 40 52 70 50s44 6 58-10 26-26 40-28" stroke="#E7B98C" stroke-width="16" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="22" cy="70" rx="9" ry="4.5" fill="#FBF3E4"/><ellipse cx="50" cy="56" rx="9" ry="4.5" fill="#FBF3E4"/><ellipse cx="82" cy="50" rx="9" ry="4.5" fill="#FBF3E4"/><ellipse cx="110" cy="46" rx="9" ry="4.5" fill="#FBF3E4"/><ellipse cx="136" cy="26" rx="9" ry="4.5" fill="#FBF3E4"/>' +
      '<circle cx="82" cy="26" r="6.5" fill="#4A2A52"/><path d="M73 48c1-9 5-15 9-15s8 6 9 15z" fill="#4A2A52"/><path d="M76 25c1-6 11-6 12 0" stroke="#FBF3E4" stroke-width="3" fill="none"/><circle cx="148" cy="14" r="5" fill="#F2B441"/></svg>';
    return o + board + [0, 1, 2].map(function (k) { var y = 28 + k * 15; return '<text x="34" y="' + (y + 4) + '" text-anchor="middle" font-family="Caveat,\'Playpen Sans Arabic\',cursive" font-weight="600" font-size="13" fill="#B8553A">' + n(k + 1) + '</text><rect x="42" y="' + (y - 2) + '" width="' + (52 - k * 10) + '" height="4" rx="2" fill="#1F4F4D"/>'; }).join('') +
      '<path d="M104 62l26-22 6 6-26 22z" fill="#F2B441"/><path d="M104 62l-4 8 8-4z" fill="#1F4F4D"/><path d="M118 70c6-8 12-14 22-16l8 4c-2 10-10 18-22 20z" fill="#C98B5E"/><path d="M128 50c3-3 7-3 9 0" stroke="#C98B5E" stroke-width="6" stroke-linecap="round"/><path d="M112 84c2-8 6-12 12-14l18 4 6 10z" fill="#4A2A52"/></svg>';
  }
  function c1(ch, st, api) {
    var L = api.L, hands = api.hands, vh = Stage.vh();
    return new Promise(function (done) {
      var scrim = el('div', 'scrim'), ask = el('div', 'ask', '<h2>' + esc(L(ch.prompt)) + '</h2><p>' + esc(L(UI.c1Hint)) + '</p>');
      var zone = el('div', 'dropzone', esc(L(UI.dropHere))), fan = el('div', 'fan');
      /* the four cards in an even 2 x 2 grid: none sits on top of another, so no card looks like the answer */
      var GS = vh < 700 ? 0.66 : 0.8, CW = 176 * GS, CH = 236 * GS, GB = vh < 700 ? 22 : 34;
      ask.style.bottom = 'calc(' + Math.round(2 * CH + 10 + GB + 34) + 'px + var(--sab))';
      if (api.band) { ask.style.bottom = 'auto'; ask.style.top = 'calc(56px + var(--sat))'; ask.classList.add('ontop'); } /* in the class painting: the question sits on the ceiling, clear of every face */
      hands.append(scrim, zone, ask, fan);
      var playB = button(L(UI.play), 'c1play'); api.cta.append(playB); gsap.set(playB, { autoAlpha: 0, y: 20 });
      var cards = [], sel = -1, locked = false, n = ch.options.length;
      var rest = function (i) { /* AR: the grid reads from the right, أ first */
        var col = i % 2, row = i < 2 ? 0 : 1, x = (col - 0.5) * (CW + 10) * (isAr() ? -1 : 1);
        var yb = -GB - 24 + (236 - CH) / 2; /* the card's own bottom sits 24 px below the screen; scaling lifts it */
        return { x: x, y: yb - (row ? 0 : CH + 10), rotation: 0, scale: GS, rotationY: 0 };
      };
      var sunk = function (i) { var r = rest(i), h = cards[0] ? cards[0].offsetHeight : 236; r.y += h - (vh < 700 ? 96 : 112); r.rotation *= 0.4; return r; };
      /* read size; in the class painting the card stays in the band, under the students' faces */
      var up = function () { return api.band ? { x: 0, y: -vh * 0.1, rotation: 0, scale: vh < 700 ? 1.0 : 1.08 } : { x: 0, y: -Math.min(300, vh * 0.37), rotation: 0, scale: vh < 700 ? 1.12 : 1.2 }; };
      ch.options.forEach(function (o, i) {
        var c = el('div', 'card', '<div class="f"><span class="pic">' + cardPic(o.id, L) + '</span><span class="k">' + (isAr() ? 'أبجد' : 'ABCD')[i] + '</span><span class="t">' + esc(L(o.text)) + '</span></div><div class="b"></div>');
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
      Alef.fit(fan);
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


  /* a crop of a painted frame as a CSS background (frames are 896x1200) */
  /* a small Present Mode screen (same frame and pill as the room) with the prerequisite problem on it */
  function pmThumb(node) {
    var t = el('span', 'pmth', '<em>' + EASEL + '<span>' + escRaw(api0L(UI.presentMode)) + '</span></em><b>' + escRaw(isAr() ? toArabicMaths('□ + 5 = 12') : '□ + 5 = 12') + '</b>');
    if (isAr()) t.querySelector('b').setAttribute('dir', 'rtl');
    node.append(t);
  }
  /* identifying gaps: Ms. Sara reads two boards side by side, 17 and 7 (the game writes the numbers) */
  function gapThumb(node) {
    var n = function (v) { return escRaw(isAr() ? toArabicMaths(v) : v); };
    node.append(el('span', 'gapth', '<i class="w">' + n('17') + '</i><i class="r">' + n('7') + '</i>'));
  }
  function api0L(o) { return isAr() ? o.ar : o.en; }
  function cropBg(node, frame, crop, boxW) {
    var k = boxW / crop[2];
    node.style.backgroundImage = 'url(' + Stage.url(frame) + ')';
    node.style.backgroundSize = (896 * k) + 'px ' + (1200 * k) + 'px';
    node.style.backgroundPosition = (-crop[0] * k) + 'px ' + (-crop[1] * k) + 'px';
  }

  /* ---------- C2: arrange the panels ---------- */
  function c2(ch, st, api) {
    var L = api.L, hands = api.hands, vh = Stage.vh();
    return new Promise(function (done) {
      var PH = vh < 700 ? 74 : 88, GAP = 12, n = ch.cards.length, stripH = n * PH + (n - 1) * GAP;
      var scrim = el('div', 'scrim full dense'), ask = el('div', 'ask small solid', '<h2>' + esc(L(ch.prompt)) + '</h2><p>' + esc(L(UI.c2Hint)) + '</p>');
      var strip = el('div', 'strip'); strip.style.setProperty('--ph', PH + 'px');
      strip.style.height = stripH + 'px'; strip.style.bottom = 'calc(96px + var(--sab))';
      hands.append(scrim, ask, strip);
      ask.style.bottom = 'calc(' + (96 + stripH + 18) + 'px + var(--sab))';
      var runB = button(L(UI.run)); api.cta.append(runB);
      /* after Rewind the cards come back in the player's own order, not shuffled back */
      var last = api.last && api.last.length === ch.cards.length ? api.last : null;
      var order = last ? last.slice() : ch.cards.map(function (c) { return c.id; }), nodes = {}, picked = null, locked = false;
      var yOf = function (i) { return i * (PH + GAP); };
      order.map(function (id) { return ch.cards.filter(function (c) { return c.id === id; })[0]; }).forEach(function (c, i) {
        var p = el('div', 'panel', '<div class="pic"></div><div class="tx">' + esc(L(c.text)) + '</div><div class="grip">≡</div><span class="no"></span>');
        p.setAttribute('role', 'button'); p.tabIndex = 0;
        cropBg(p.firstChild, st.panels[c.id].frame, st.panels[c.id].crop, PH * 1.3); if (st.panels[c.id].pm) pmThumb(p.firstChild); if (st.panels[c.id].gap) gapThumb(p.firstChild);
        strip.append(p); nodes[c.id] = p;
        gsap.set(p, { y: yOf(i), x: RMo() ? 0 : (i % 2 ? 60 : -60), opacity: 0, rotation: RMo() ? 0 : (i % 2 ? 2 : -2) });
        gsap.to(p, Object.assign({ x: 0, opacity: 1, rotation: 0, delay: 0.1 + i * 0.08 }, OUT(0.5)));
        var y0 = 0;
        drag(p, {
          start: function () { if (locked) return; unpick(); y0 = yOf(order.indexOf(c.id)); p.classList.add('lift'); Snd.sfx('pick'); gsap.to(p, { scale: 1.04, duration: 0.15 }); },
          move: function (dx, dy) {
            if (locked) return;
            var y = Math.max(-20, Math.min(stripH - PH + 20, y0 + dy)); gsap.set(p, { y: y, rotation: Math.max(-2, Math.min(2, dx * 0.02)) });
            var to = Math.max(0, Math.min(n - 1, Math.round(y / (PH + GAP)))), from = order.indexOf(c.id);
            if (to !== from) { order.splice(from, 1); order.splice(to, 0, c.id); Snd.sfx('flick', { vol: 0.6 }); lay(c.id); }
          },
          end: function () { if (locked) return; p.classList.remove('lift'); Snd.sfx('snap'); lay(); squash(p); },
          tap: function () { if (!locked) tapOn(c.id); }
        });
        p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') tapOn(c.id); });
      });
      number();
      function number() { order.forEach(function (id, i) { nodes[id].querySelector('.no').textContent = numL(i + 1); nodes[id].setAttribute('aria-label', numL(i + 1) + '. ' + nodes[id].querySelector('.tx').textContent); }); }
      function lay(skip) { order.forEach(function (id, i) { if (id !== skip) gsap.to(nodes[id], Object.assign({ y: yOf(i), rotation: 0, scale: 1 }, OUT(0.3))); }); number(); }
      function squash(p) { if (!RMo()) gsap.fromTo(p, { scaleY: 0.94, scaleX: 1.02 }, { scaleY: 1, scaleX: 1, duration: 0.35, ease: 'elastic.out(1,0.5)' }); }
      function unpick() { if (picked) nodes[picked].classList.remove('picked'); picked = null; }
      /* tap one, tap another: they swap places */
      function tapOn(id) {
        if (!picked) { picked = id; nodes[id].classList.add('picked'); Snd.sfx('pick'); return; }
        if (picked === id) { unpick(); return; }
        var a = order.indexOf(picked), b = order.indexOf(id); order[a] = id; order[b] = picked;
        var p = nodes[picked]; unpick(); Snd.sfx('snap'); lay(); squash(p);
      }
      runB.addEventListener('click', function () {
        if (locked) return; locked = true; unpick(); Snd.sfx('snap');
        gsap.to([ask, runB, scrim], { autoAlpha: 0, duration: 0.2 });
        gsap.to(order.map(function (id) { return nodes[id]; }), { x: RMo() ? 0 : -40, opacity: 0, duration: 0.25, stagger: 0.05, ease: 'power2.in', onComplete: function () { done(order.slice()); } });
      });
    });
  }
  /* the small running order above the room while it plays (used by the game for C2) */
  function reel(order, st, hands) {
    var r = el('div', 'reel'); hands.append(r);
    var w = (Stage.vw() - 24 - 8 * (order.length - 1)) / order.length;
    order.forEach(function (id) { var i = el('i'); cropBg(i, st.panels[id].frame, st.panels[id].crop, w); if (st.panels[id].pm) pmThumb(i); if (st.panels[id].gap) gapThumb(i); r.append(i); });
    gsap.from(r.children, { y: -30, opacity: 0, duration: 0.35, stagger: 0.06, ease: 'back.out(1.6)' });
    return { mark: function (k, bad) { [].forEach.call(r.children, function (c, j) { c.className = j === k ? (bad ? 'bad' : 'now') : ''; }); if (!RMo()) gsap.fromTo(r.children[k], { scale: 1.15 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' }); } };
  }


  /* move a node to a new parent and animate from where it was (FLIP) */
  function flipTo(node, parent, before) {
    var r0 = node.getBoundingClientRect();
    gsap.killTweensOf(node); gsap.set(node, { x: 0, y: 0, rotation: 0, scale: 1 });
    if (before) parent.insertBefore(node, before); else parent.appendChild(node);
    var r1 = node.getBoundingClientRect();
    if (RMo()) { gsap.fromTo(node, { opacity: 0.4 }, { opacity: 1, duration: 0.15 }); return; }
    gsap.fromTo(node, { x: r0.left - r1.left, y: r0.top - r1.top }, { x: 0, y: 0, duration: 0.45, ease: 'back.out(1.4)' });
  }
  function inside(r, x, y, pad) { return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad; }

  /* ---------- C3: finish her sentence ---------- */
  function c3(ch, st, api) {
    var L = api.L, hands = api.hands;
    return new Promise(function (done) {
      var scrim = el('div', 'scrim full'), parts = L(ch.template).split(/\{[12]\}/), order = L(ch.template).match(/\{([12])\}/g).map(function (m) { return +m[1] - 1; });
      var say = el('div', 'say'), gaps = [], tray = el('div', 'tray'), homes = {}, placed = [null, null], locked = false;
      say.classList.add('plancard'); say.append(el('span', 'who', esc(L(UI.c3Who)))); /* a plan card, not a speech bubble: the template speaks of the teacher in the third person */
      parts.forEach(function (t, i) {
        var tail = i > 0 && t.trim().length <= 2;
        if (!tail) say.append(document.createTextNode(t));
        if (i < order.length) {
          var g = el('span', 'gap'); g.dataset.k = order[i]; gaps[order[i]] = g;
          var nx = parts[i + 1] || '';
          if (nx.trim().length <= 2) { var nb = el('span', 'nb'); nb.append(g, document.createTextNode(nx)); say.append(nb); } else say.append(g);
        }
      });
      var ask = el('div', 'ask small', '<h2>' + esc(L(ch.prompt)) + '</h2><p>' + esc(L(UI.c3Hint)) + '</p>');
      hands.append(scrim, ask, say, tray);
      var sayB = button(L(UI.sayIt)); sayB.disabled = true; api.cta.append(sayB);
      ch.slots.forEach(function (sl, k) {
        var row = el('div', 'rowp'); tray.append(row);
        sl.options.forEach(function (o, j) {
          var h = el('span', 'home'), p = el('span', 'piece', esc(L(o.text)));
          p.setAttribute('role', 'button'); p.tabIndex = 0; p.dataset.id = o.id;
          h.append(p); row.append(h); homes[o.id] = h;
          gsap.from(p, Object.assign({ y: 40, opacity: 0, delay: 0.25 + (k * 3 + j) * 0.06 }, SPRING()));
          drag(p, {
            start: function () { if (locked) return; p.classList.add('lift'); Snd.sfx('pick'); gsap.to(p, { scale: 1.06, duration: 0.12 }); },
            move: function (dx, dy, e) { if (locked) return; gsap.set(p, { x: dx, y: dy }); gaps[k].classList.toggle('hot', inside(gaps[k].getBoundingClientRect(), e.clientX, e.clientY, 36)); },
            end: function (dx, dy, e, cancelled) {
              if (locked) return; p.classList.remove('lift'); gaps[k].classList.remove('hot');
              if (!cancelled && inside(gaps[k].getBoundingClientRect(), e.clientX, e.clientY, 36)) put(k, o.id);
              else if (!cancelled && placed[k] === o.id && !inside(say.getBoundingClientRect(), e.clientX, e.clientY, 0)) takeBack(k);
              else { Snd.sfx('back'); gsap.to(p, Object.assign({ x: 0, y: 0, scale: 1 }, SPRING())); }
            },
            tap: function () { if (locked) return; if (placed[k] === o.id) takeBack(k); else put(k, o.id); }
          });
          p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { if (placed[k] === o.id) takeBack(k); else put(k, o.id); } });
        });
      });
      /* lay out from the bottom up: tray, then the bubble (it grows upward as pieces land), then the prompt */
      var col = el('div', 'c3col'); hands.insertBefore(col, tray); col.append(ask, say);
      requestAnimationFrame(function () {
        Object.keys(homes).forEach(function (id) { var r = homes[id].getBoundingClientRect(); homes[id].style.width = r.width + 'px'; homes[id].style.height = r.height + 'px'; });
        /* reserve each gap at the width of its widest piece: the bubble never reflows */
        ch.slots.forEach(function (sl, k) {
          var w = 0, h = 0; sl.options.forEach(function (o) { var r = homes[o.id].getBoundingClientRect(); w = Math.max(w, r.width); h = Math.max(h, r.height); });
          gaps[k].dataset.w = Math.ceil(w + 6) + 'px'; gaps[k].style.width = gaps[k].dataset.w; gaps[k].style.height = Math.ceil(h + 4) + 'px';
        });
        tray.style.bottom = 'calc(88px + var(--sab))';
        col.style.bottom = 'calc(' + (88 + tray.offsetHeight + 18) + 'px + var(--sab))';
        gsap.from(say, Object.assign({ scale: 0.9, opacity: 0, transformOrigin: '20% 0%' }, SPRING()));
      });
      function pieceOf(id) { return hands.querySelector('.piece[data-id="' + id + '"]'); }
      function takeBack(k) { var id = placed[k]; if (!id) return; placed[k] = null; gaps[k].classList.remove('full'); gaps[k].style.width = gaps[k].dataset.w; flipTo(pieceOf(id), homes[id]); Snd.sfx('back'); ready(); }
      function put(k, id) {
        if (placed[k] && placed[k] !== id) { var old = placed[k]; placed[k] = null; flipTo(pieceOf(old), homes[old]); }
        placed[k] = id; gaps[k].classList.add('full'); gaps[k].style.width = ''; flipTo(pieceOf(id), gaps[k]); Snd.sfx('snap');
        if (!RMo()) gsap.fromTo(say, { scale: 1.015 }, { scale: 1, duration: 0.3, ease: 'back.out(3)' });
        ready();
      }
      function ready() { var ok = placed[0] && placed[1]; if (ok && sayB.disabled && !RMo()) gsap.fromTo(sayB, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' }); sayB.disabled = !ok; }
      sayB.addEventListener('click', function () {
        if (locked || !placed[0] || !placed[1]) return; locked = true; Snd.sfx('flip');
        gsap.to([ask, tray, sayB, scrim], { autoAlpha: 0, duration: 0.2 });
        gsap.to(say, { y: -30, scale: 0.94, opacity: 0, duration: 0.3, delay: 0.25, ease: 'power2.in', onComplete: function () { done(placed.slice()); } });
      });
    });
  }

  /* ---------- C4: hand it out (approved mockup): teal header, three terracotta tables with the girls
     sitting at the top edge, a plum tray of plans. Faces are never covered. ---------- */
  function faceEl(art) {
    var f = el('span', 'c4f' + (art ? '' : ' none'));
    if (art) { var im = el('img'); im.alt = ''; im.draggable = false; im.src = Stage.url(art); f.append(im); }
    else f.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="15" r="7"/><path d="M6 38c1-9 7-14 14-14s13 5 14 14z"/></svg>';
    return f;
  }
  /* a student's mini whiteboard: handwritten maths, ~17~ crossed out */
  function boardHTML(lines) {
    var ar = isAr();
    return lines.map(function (t) { return '<span dir="' + (ar ? 'rtl' : 'ltr') + '">' + esc(ar ? toArabicMaths(t) : t).replace(/~([^~]+)~/g, '<s>$1</s>') + '</span>'; }).join('');
  }
  /* the board: header, tables; opt.hl = group ids to highlight (recovery), opt.tray = false for a view only */
  function c4board(ch, st, api, opt) {
    opt = opt || {};
    var L = api.L, root = el('div', 'c4v' + (opt.tray === false ? ' view' : '')), tbl = {};
    var head = el('div', 'c4h', '<div class="r"><small>' + esc(L(UI.chOf).replace('{i}', numL(api.idx + 1)).replace('{n}', numL(api.total))) + '</small></div>' +
      '<h2>' + esc(L(ch.title)) + '</h2><p>' + esc(L(opt.cover ? UI.c4Look : UI.c4Hint)) + '</p>');
    var area = el('div', 'c4tables');
    root.append(head, area);
    ch.groups.forEach(function (g, i) {
      var d = el('div', 'c4t'), faces = el('div', 'c4fs');
      (window.C4FACES[i] || []).forEach(function (a) { faces.append(faceEl(a)); });
      d.insertAdjacentHTML('beforeend', Alef.laptop());
      /* the group's label sits under the board its students wrote in C3; tapped, the board flips to Alef's label */
      var lw = el('div', 'c4lw'); lw.append(el('div', 'c4l', esc(L(g.text))));
      if (opt.cover) { lw.append(el('div', 'c4wb', boardHTML(window.C4BOARDS[i] || []))); d.classList.add('covered'); }
      d.append(faces, lw, el('div', 'c4s', '<span class="dz">' + esc(L(UI.c4Drop)) + '</span><span class="lg">' + esc(L(UI.c4Let)) + '</span>'));
      d.dataset.g = g.id; if (opt.tray !== false) { d.setAttribute('role', 'button'); d.tabIndex = 0; d.setAttribute('aria-label', opt.cover ? L(UI.c4Look) : L(g.text)); }
      if (opt.hl && opt.hl.indexOf(g.id) >= 0) d.classList.add('again');
      area.append(d); tbl[g.id] = d;
      if (!RMo()) gsap.from(d, { y: 24, opacity: 0, duration: 0.45, delay: 0.1 + i * 0.08, ease: 'expo.out' });
    });
    if (opt.hl && opt.hl.length && !RMo()) gsap.fromTo(root.querySelectorAll('.c4t.again'), { boxShadow: '0 6px 0 #7E3726, 0 0 0 0px #F2B441' }, { boxShadow: '0 6px 0 #7E3726, 0 0 0 5px #F2B441', duration: 0.5, delay: 0.5, stagger: 0.15 });
    var tray = el('div', 'c4tray' + (opt.tray === false ? ' blank' : ''));
    root.append(tray);
    api.hands.append(root); if (opt.tray === false) api.hands.classList.add('under');
    return { root: root, tbl: tbl, tray: tray };
  }
  /* which Alef screen each C4 plan shows */
  var PLAN = { 'pw-prereq': 'report', ncle: 'player', 'pw-enrich': 'enrich' };
  function c4(ch, st, api) {
    var L = api.L;
    return new Promise(function (done) {
      var cover = !api.wrongBefore, B = c4board(ch, st, api, { cover: cover }), tbl = B.tbl, tray = B.tray;
      tray.innerHTML = '<div class="tl">' + esc(L(UI.c4Tray)) + '</div>';
      var list = el('div', 'c4list'); tray.append(list);
      if (cover) { tray.classList.add('shut'); tray.querySelector('.tl').insertAdjacentHTML('afterbegin', '<svg class="lk" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="5" width="8" height="6" rx="1.2" fill="currentColor"/><path d="M4 5V3.6a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'); }
      var goB = button(L(UI.handOut)); api.cta.append(goB); gsap.set(goB, { autoAlpha: 0 });
      var shut = cover, busy = false, seen = {}, KIDS = ['alya', 'meera', 'shaikha'], KI = { dana: 0, meera: 1, alya: 2, shaikha: 3 };
      var at = {}, items = {}, order = [], picked = null, locked = false, COL = ['#4A2A52', '#1F4F4D', '#B8553A'];
      if (api.wrongBefore) api.wrongBefore.forEach(function (g) { tbl[g].classList.add('again'); });
      var rs = ch.responses.slice(1).concat(ch.responses.slice(0, 1));
      rs.forEach(function (r, i) {
        var it = el('div', 'c4c', '<i class="tk" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M4 2.5h5.5L12 5v8.5H4z"/><path d="M9.5 2.5V5H12M6 8h4M6 10.5h4"/></svg></i><span class="alth" aria-hidden="true">' + Alef.box(PLAN[r.id]) + '</span><span>' + esc(L(r.text)) + '</span>');
        it.style.setProperty('--ic', COL[i]); it.setAttribute('role', 'button'); it.tabIndex = 0; it.dataset.id = r.id;
        list.append(it); items[r.id] = it; order.push(r.id);
        if (!RMo()) gsap.from(it, { y: 40, opacity: 0, duration: 0.5, delay: 0.35 + i * 0.08, ease: 'expo.out' });
        drag(it, {
          start: function () {
            if (locked || shut) return; gsap.killTweensOf(it); gsap.set(it, { opacity: 1 }); /* a drag during the entry wins over it */
            unpick(); it.classList.add('lift'); var t = it.closest('.c4t'); if (t) t.classList.add('lifting');
            Snd.sfx('pick'); gsap.to(it, { scale: 1.03, rotation: -2, duration: 0.14, ease: 'power2.out' });
          },
          move: function (dx, dy, e) { if (locked) return; gsap.set(it, { x: dx, y: dy }); var g = hit(e); Object.keys(tbl).forEach(function (k) { tbl[k].classList.toggle('hot', k === g); }); },
          end: function (dx, dy, e, cancelled) {
            if (locked) return; it.classList.remove('lift'); [].forEach.call(B.root.querySelectorAll('.lifting'), function (x) { x.classList.remove('lifting'); });
            var g = cancelled ? null : hit(e);
            Object.keys(tbl).forEach(function (k) { tbl[k].classList.remove('hot'); });
            if (g) give(r.id, g); else if (!cancelled && where(r.id) && inside(tray.getBoundingClientRect(), e.clientX, e.clientY, 24)) home(r.id);
            else { Snd.sfx('back'); gsap.to(it, Object.assign({ x: 0, y: 0, scale: 1, rotation: 0 }, SPRING())); }
          },
          tap: function () { if (locked) return; if (picked === r.id) unpick(); else { unpick(); picked = r.id; it.classList.add('picked'); Snd.sfx('pick'); } }
        });
        it.addEventListener('keydown', function (e) { if (shut) return; if (e.key === 'Enter' || e.key === ' ') { unpick(); picked = r.id; it.classList.add('picked'); } });
      });
      Alef.fit(tray);
      Object.keys(tbl).forEach(function (g) {
        tbl[g].addEventListener('click', function (e) { if (shut) { inspect(g); return; } if (locked || !picked || e.target.closest('.c4c')) return; give(picked, g); });
        tbl[g].addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; if (shut) inspect(g); else if (picked) give(picked, g); });
      });
      /* Alef's prompt first, over the tables; a tap clears it */
      /* (not after Rewind: the player has read it, and the first drag must reach the plans) */
      if (!api.wrongBefore) {
        var intro = el('div', 'c4intro', '<div class="ask small"><h2>' + esc(L(ch.prompt)) + '</h2></div><span class="go">' + esc(L(UI.tap)) + '</span>');
        api.hands.append(intro);
        /* it covers the tables only: the tray stays live from the start, and any touch clears the prompt */
        var hb = api.hands.getBoundingClientRect(), tb = tray.getBoundingClientRect();
        if (tb.height) intro.style.bottom = Math.max(0, hb.bottom - tb.top) + 'px';
        var clear = function () { api.hands.removeEventListener('pointerdown', clear, true); intro.style.pointerEvents = 'none'; gsap.to(intro, { autoAlpha: 0, duration: 0.25, onComplete: function () { intro.remove(); } }); };
        api.hands.addEventListener('pointerdown', clear, true);
      }
      /* where a student at table g speaks from: her face; the bubble goes above her head, or under the table when there is no room */
      function spotAt(g, who) {
        var t = tbl[g], fe = t.querySelector('.c4f'), fr = fe.getBoundingClientRect(), tr = t.getBoundingClientRect(), hb = api.hands.getBoundingClientRect();
        var f = { x: fr.left - hb.left + fr.width / 2, y: fr.top - hb.top + fr.height / 2, r: fr.width / 2 };
        var sp = { f: f, tag: L(STAGING[KI[who]].who) };
        if (f.y - f.r * 1.55 - 64 < 130) sp.band = tr.bottom - hb.top;
        return sp;
      }
      /* tap a table: its student says where she is, then the board flips to Alef's group label */
      function inspect(g) {
        if (busy || seen[g]) return; busy = true;
        var i = ch.groups.map(function (x) { return x.id; }).indexOf(g), t = tbl[g];
        Snd.unlock(); Snd.sfx('pick'); t.classList.add('asking');
        if (!RMo()) gsap.fromTo(t, { scale: 0.98 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
        api.say(L(UI['c4Ins' + (i + 1)]), spotAt(g, KIDS[i])).then(function () {
          t.classList.remove('asking'); seen[g] = 1; Snd.sfx('paper');
          var wb = t.querySelector('.c4wb'), lb = t.querySelector('.c4l');
          var after = function () { wb.remove(); t.classList.remove('covered'); t.setAttribute('aria-label', L(ch.groups[i].text)); busy = false; if (ch.groups.every(function (x) { return seen[x.id]; })) unlock(); };
          if (RMo()) { gsap.to(wb, { opacity: 0, duration: 0.15, onComplete: after }); return; }
          gsap.timeline().to(wb, { rotationX: 90, duration: 0.18, ease: 'power2.in', onComplete: after })
            .fromTo(lb, { rotationX: -90 }, { rotationX: 0, duration: 0.32, ease: 'back.out(1.6)', clearProps: 'transform' });
        });
      }
      /* all three boards read: the plans come alive */
      function unlock() {
        shut = false; tray.classList.remove('shut'); Snd.sfx('snap'); var lk = tray.querySelector('.lk'); if (lk) lk.remove();
        B.root.querySelector('.c4h p').textContent = L(UI.c4Hint);
        if (!RMo()) gsap.fromTo(list.children, { y: 8 }, { y: 0, duration: 0.4, ease: 'back.out(2)', stagger: 0.06 });
      }
      function hit(e) { var f = null; Object.keys(tbl).forEach(function (k) { if (inside(tbl[k].getBoundingClientRect(), e.clientX, e.clientY, 10)) f = k; }); return f; }
      function where(id) { var f = null; Object.keys(at).forEach(function (g) { if (at[g] === id) f = g; }); return f; }
      function unpick() { if (picked) items[picked].classList.remove('picked'); picked = null; }
      function slot(g) { return tbl[g].querySelector('.c4s'); }
      /* back to the tray, in its first place */
      function toTray(id) {
        var k = order.indexOf(id), next = null;
        for (var j = k + 1; j < order.length && !next; j++) if (items[order[j]].parentNode === list) next = items[order[j]];
        items[id].classList.remove('placed'); flipTo(items[id], list, next);
      }
      function home(id) { var g = where(id); if (g) { at[g] = null; tbl[g].classList.remove('full'); } toTray(id); Snd.sfx('back'); lamps(); ready(); }
      /* each table's laptop shows the plan it was handed; one that just lit up glows for a moment */
      function lamps() {
        Object.keys(tbl).forEach(function (k) {
          var lap = tbl[k].querySelector('.allap');
          if (Alef.light(lap, at[k] ? PLAN[at[k]] : null) && !RMo()) gsap.fromTo(lap.querySelector('.scr'), { boxShadow: '0 0 0 2px #F2B441, 0 0 34px 12px rgba(242,180,65,.9)' }, { boxShadow: '0 0 0 2px #F2B441, 0 0 16px 3px rgba(242,180,65,.55)', duration: 1, ease: 'power2.out', clearProps: 'boxShadow' });
        });
      }
      function give(id, g) {
        unpick();
        var from = where(id), other = at[g];
        if (from === g) { gsap.to(items[id], Object.assign({ x: 0, y: 0, scale: 1, rotation: 0 }, SPRING())); return; }
        if (from) { at[from] = null; tbl[from].classList.remove('full'); }
        if (other) { if (from) { at[from] = other; tbl[from].classList.add('full'); flipTo(items[other], slot(from)); } else toTray(other); }
        at[g] = id; tbl[g].classList.add('full'); items[id].classList.add('placed'); flipTo(items[id], slot(g));
        gsap.delayedCall(RMo() ? 0 : 0.3, function () { Snd.sfx('thud'); lamps(); if (!RMo()) gsap.fromTo(tbl[g], { y: 3 }, { y: 0, duration: 0.35, ease: 'elastic.out(1,0.5)' }); });
        ready();
      }
      function ready() {
        var ok = ch.groups.every(function (g) { return at[g.id]; });
        tray.classList.toggle('empty', ok);
        gsap.to(goB, { autoAlpha: ok ? 1 : 0, y: ok ? 0 : 16, duration: 0.25 }); if (ok && !RMo()) gsap.fromTo(goB, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)' });
      }
      goB.addEventListener('click', function () {
        if (locked || !ch.groups.every(function (g) { return at[g.id]; })) return; locked = true; unpick(); Snd.sfx('paper');
        var out = {}; ch.groups.forEach(function (g) { out[g.id] = at[g.id]; items[at[g.id]].classList.add(ch.pairs[g.id] === at[g.id] ? 'right' : 'wrong'); });
        gsap.to(goB, { autoAlpha: 0, duration: 0.2 });
        if (!RMo()) gsap.fromTo(B.root.querySelectorAll('.c4c .tk'), { scale: 0.5 }, { scale: 1, duration: 0.35, ease: 'back.out(2.4)', stagger: 0.08 });
        var wrong = ch.groups.filter(function (g) { return ch.pairs[g.id] !== out[g.id]; }), react = [];
        /* the class reacts at its table (Carbon): too hard for Alya's table, too easy for Shaikha's */
        if (out.inverse === 'pw-enrich') react.push(['c4Hard', 'inverse', 'alya']);
        if (out.stretch === 'pw-prereq') react.push(['c4Easy', 'stretch', 'shaikha']);
        var wait = function (s) { return new Promise(function (ok) { gsap.delayedCall(RMo() ? 0.1 : s, ok); }); };
        var p = wait(0.7);
        if (!wrong.length) p = p.then(function () { /* every laptop lit: the teacher's line over the room */
          if (!RMo()) gsap.fromTo(B.root.querySelectorAll('.allap .scr'), { boxShadow: '0 0 0 2px #F2B441, 0 0 34px 12px rgba(242,180,65,.9)' }, { boxShadow: '0 0 0 2px #F2B441, 0 0 16px 3px rgba(242,180,65,.55)', duration: 1.2, ease: 'power2.out', stagger: 0.12, clearProps: 'boxShadow' });
          Snd.sfx('warm');
          var tb = tray.getBoundingClientRect(), hb = api.hands.getBoundingClientRect(), x = isAr() ? hb.width - 48 : 48;
          return api.say(L(UI.c4Pay), { f: { x: x, y: tb.top - hb.top - 12, r: 6 }, band: tb.top - hb.top - 8, sara: true, tag: L(UI.sara) });
        });
        react.forEach(function (r) { p = p.then(function () { Snd.sfx('whisper'); return api.say(L(UI[r[0]]), spotAt(r[1], r[2])); }); });
        if (wrong.length) p = p.then(function () { /* the plans that did not fit go back to the tray */
          wrong.forEach(function (g) { var id = at[g.id]; at[g.id] = null; tbl[g.id].classList.remove('full'); items[id].classList.remove('wrong'); toTray(id); });
          Snd.sfx('back'); lamps(); return wait(0.8);
        });
        p.then(function () { gsap.to(B.root, { opacity: 0, duration: 0.3, onComplete: function () { done(out); } }); });
      });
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
  window.Tasks = { c4board: c4board, mcq: c1, order: c2, reel: reel, dropdown: c3, match: c4, _drag: drag, _el: el, _esc: esc, _button: button, _SPRING: SPRING, _OUT: OUT };
})();
