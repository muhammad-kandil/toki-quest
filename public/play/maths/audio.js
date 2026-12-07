/* Sound: existing repo files (CC0, see public/audio credits) plus a few synthesised ticks. Silent until the first touch. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  var keep = null, ctx = null, master = null, bufs = {}, muted = false, bed = {}, bedTarget = null;
  try { muted = localStorage.getItem('mv2_mute') === '1'; } catch (e) { }
  var FILES = {
    bell: 'amb/bell.mp3', flick: 'items/paper-flick.mp3', flip: 'items/page-turn.mp3', drop: 'items/book-close.mp3',
    stampHit: 'items/stapler.mp3', marker: 'items/marker-squeak.mp3', whisper: 'items/kids-whisper.mp3', answer: 'items/kids-answer.mp3',
    cheer: 'items/kids-cheer-soft.mp3', steps: 'items/footsteps-class.mp3', door: 'items/door-close.mp3', pencil: 'items/pencil-write.mp3',
    paper: 'items/paper-rustle.mp3', tap: 'items/tablet-tap.mp3', chatter: 'items/chatter-burst.mp3', chime: 'items/device-chime.mp3',
    points: 'items/points-chime.mp3', chair: 'items/chair-scrape.mp3',
    playground: 'amb/playground.mp3', staffroom: 'amb/staffroom.mp3', clip: 'items/pen-click.mp3', cup: 'items/coffee-cup.mp3',
    lively: 'amb/class-lively.mp3', quiet: 'amb/class-quiet.mp3', corridor: 'amb/corridor.mp3', done: 'music/level-complete.mp3'
  };
  /* sound pass 2 levels: bell -3 dB, page turn -5 dB, paper -3 dB, level complete -2 dB */
  var VOL = { bell: 0.5, flick: 0.5, flip: 0.34, drop: 0.8, stampHit: 0.9, marker: 0.4, whisper: 0.5, answer: 0.5, cheer: 0.55, steps: 0.5, door: 0.6, pencil: 0.45, paper: 0.35, tap: 0.5, chatter: 0.5, chime: 0.5, points: 0.6, chair: 0.4, done: 0.48, clip: 0.7, cup: 0.5 };
  /* per-file filters: phone speakers lose everything under ~200 Hz, so low rumble only muddies */
  var HP = { flick: 250, pencil: 250, lively: 200, quiet: 200, corridor: 200 }, LP = { flip: 5000 }, ATT = { tap: 0.025 };
  /* per-play pitch jitter for synth sounds, so nothing repeats identically */
  var JIT = { bpop: 0.08, tick: 0.1 };
  /* sounds that must not land on top of each other: key: { earlier sound: minimum gap in seconds } */
  var GAP = { bell: { flick: 0.35 }, chatter: { bell: 0.8, flick: 0.6 }, flip: { pick: 0.09 }, thump: { warm: 0.15 }, meter: { thump: 0.15, warm: 0.3 } };

  /* the sound engine for one audio context (the game's, or an offline one for the review renders) */
  function Engine(ctx, out) {
    var T = 0, J = 1, nb = null, verb = null;
    function at(t0) { return ctx.currentTime + T + (t0 || 0); }
    function noiseBuf() { if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nb; }
    function reverb() { /* a short soft room tail */
      if (verb) return verb;
      var n = Math.floor(ctx.sampleRate * 1.1), ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      var cv = ctx.createConvolver(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); cv.buffer = ir; lp.type = 'lowpass'; lp.frequency.value = 4000; g.gain.value = 0.22;
      cv.connect(lp); lp.connect(g); g.connect(out); verb = cv; return cv;
    }
    /* a note with a soft envelope; f is pitch-jittered per play */
    function tone(f, t0, dur, vol, type, f2, wet) {
      var o = ctx.createOscillator(), g = ctx.createGain(), t = at(t0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f * J, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2 * J, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(out); if (wet) g.connect(reverb()); o.start(t); o.stop(t + dur + 0.05);
    }
    /* filtered noise: a click (short attack) or a swell (long attack); f..f2 sweeps the band */
    function noise(t0, dur, vol, o) {
      var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), t = at(t0), a = o.att || 0.002;
      s.buffer = noiseBuf(); s.playbackRate.value = 0.8 + Math.random() * 0.4;
      fl.type = o.type || 'bandpass'; fl.Q.value = o.Q || 1; fl.frequency.setValueAtTime(o.f * J, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2 * J, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a);
      if (o.cut) g.gain.linearRampToValueAtTime(0.0001, t + dur); else g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    }
    /* a short wooden knock: triangle ~600 Hz and a noise click ~1 kHz, 80 ms */
    function knock(t0, vol, f) { tone(f || 600, t0, 0.08, vol, 'triangle', (f || 600) * 0.9); noise(t0, 0.03, vol * 0.9, { f: 1000, Q: 1.4 }); }
    var SYN = {
      /* every cut: a soft band-passed whoosh, 120 ms */
      cut: function () { noise(0, 0.12, 0.26, { f: 450, f2: 1500, Q: 0.7, att: 0.045 }); },
      /* a plan lands on a table: click + wooden knock, nothing below 200 Hz */
      thud: function () { tone(240, 0, 0.1, 0.16, 'triangle', 200); tone(420, 0, 0.05, 0.08, 'square', 300); knock(0, 0.22, 600); },
      bpop: function () { tone(660, 0, 0.08, 0.1, 'sine'); tone(1320, 0, 0.04, 0.025, 'sine'); },
      tick: function () { tone(2100, 0, 0.016, 0.026, 'square'); },
      /* the +25 stamp: its click plus a slightly heavier knock */
      thump: function () { tone(320, 0, 0.09, 0.1, 'triangle', 220); knock(0, 0.26, 560); },
      /* soft taps, not beeps */
      pick: function () { noise(0, 0.035, 0.28, { f: 1800, Q: 1.2 }); },
      snap: function () { noise(0, 0.035, 0.28, { f: 1500, Q: 1.3 }); noise(0.05, 0.05, 0.26, { f: 1000, Q: 1.3 }); },
      back: function () { noise(0, 0.18, 0.12, { type: 'lowpass', f: 1400, f2: 700, Q: 0.7, att: 0.13, cut: true }); },
      hush: function () { },
      /* the classroom door: a soft wooden creak (sawtooth through a narrow band, stick-slip flutter), 0.7 s */
      creak: function () {
        var o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), g = ctx.createGain(), am = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), t = at(0);
        o.type = 'sawtooth'; o.frequency.setValueAtTime(170 * J, t); o.frequency.linearRampToValueAtTime(235 * J, t + 0.22); o.frequency.linearRampToValueAtTime(200 * J, t + 0.45); o.frequency.linearRampToValueAtTime(250 * J, t + 0.68);
        bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 2.6;
        lfo.type = 'square'; lfo.frequency.setValueAtTime(26, t); lfo.frequency.linearRampToValueAtTime(38, t + 0.7); lg.gain.value = 0.45; am.gain.value = 0.55;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.08); g.gain.linearRampToValueAtTime(0.045, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.74);
        lfo.connect(lg); lg.connect(am.gain); o.connect(bp); bp.connect(am); am.connect(g); g.connect(out); g.connect(reverb());
        o.start(t); lfo.start(t); o.stop(t + 0.8); lfo.stop(t + 0.8);
      },
      /* the pay-off: chord with a +5 cent copy, a stronger 2x layer, a bell partial and a short soft tail */
      warm: function () {
        [261.6, 329.6, 392, 493.9].forEach(function (f, i) { tone(f, i * 0.07, 1.6, 0.068, 'sine', 0, true); tone(f * 1.0029, i * 0.07, 1.6, 0.055, 'sine', 0, true); tone(f * 2, i * 0.07, 0.9, 0.06, 'triangle', 0, true); });
        tone(1318.5, 0.28, 1.3, 0.035, 'sine', 0, true);
      },
      /* less effective: an octave up, so phones play it */
      low: function () { tone(440, 0, 0.5, 0.12, 'sine', 392); tone(349.2, 0.22, 0.7, 0.12, 'sine', 329.6); tone(880, 0, 0.35, 0.025, 'sine', 784); tone(698.5, 0.22, 0.5, 0.025, 'sine', 659.3); },
      /* try another way: a soft reverse swell of filtered noise */
      rewind: function () { noise(0, 0.5, 0.16, { f: 500, f2: 2200, Q: 0.9, att: 0.46, cut: true }); },
      /* the meter rises: sine with a 2x partial */
      meter: function () {
        tone(392, 0, 0.7, 0.05, 'sine', 784); tone(784, 0, 0.5, 0.018, 'sine', 1568);
        [[523.3, 0.1], [659.3, 0.22], [784, 0.34]].forEach(function (n) { tone(n[0], n[1], n[0] === 784 ? 0.3 : 0.14, 0.07, 'sine'); tone(n[0] * 2, n[1], 0.1, 0.025, 'sine'); });
      }
    };
    function file(k, b, opt, t0) {
      opt = opt || {};
      var s = ctx.createBufferSource(), g = ctx.createGain(), n = s, t = at(t0 || opt.delay), v = (VOL[k] || 0.5) * (opt.vol || 1);
      s.buffer = b; s.playbackRate.value = opt.rate || 1;
      if (HP[k]) { var h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = HP[k]; h.Q.value = 0.7; n.connect(h); n = h; }
      if (LP[k]) { var l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = LP[k]; l.Q.value = 0.7; n.connect(l); n = l; }
      if (ATT[k]) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + ATT[k]); } else g.gain.value = v;
      n.connect(g); g.connect(out); s.start(t); return { s: s, g: g };
    }
    return {
      syn: function (k, t0, vol) { /* t0: seconds from now; vol: a duck factor */
        var r = JIT[k] || 0.06; J = 1 + (Math.random() * 2 - 1) * r; T = t0 || 0;
        var o = out; if (vol != null && vol !== 1) { out = ctx.createGain(); out.gain.value = vol; out.connect(o); }
        try { SYN[k](); } finally { out = o; T = 0; J = 1; }
      },
      has: function (k) { return !!SYN[k]; }, file: file
    };
  }

  function load(k) {
    if (bufs[k] || !ctx) return Promise.resolve(bufs[k]);
    return fetch(PATHS.audio + FILES[k]).then(function (r) { return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { ctx.decodeAudioData(a, ok, no); }); })
      .then(function (b) { bufs[k] = b; return b; }).catch(function () { return null; });
  }
  var eng = null, last = {};
  function unlock() {
    if (!AC) return;
    if (!ctx) {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination); eng = Engine(ctx, master);
      Object.keys(FILES).forEach(load);
      /* a silent looping media element: lets WebAudio sound on iPhones whose ringer switch is off */
      try { keep = new Audio('silence.mp3'); keep.loop = true; keep.volume = 0.01; var pr = keep.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function play(k, opt, delay) { load(k).then(function (b) { if (b) eng.file(k, b, opt, delay); }); }
  /* stagger: wait until each earlier sound named in GAP has had its moment; the meter ducks under the stamp */
  function sfx(k, opt) {
    if (!k || !ctx || (!eng.has(k) && !FILES[k])) return;
    var now = ctx.currentTime, d = 0, g = GAP[k] || {};
    Object.keys(g).forEach(function (o) { if (last[o] != null) d = Math.max(d, last[o] + g[o] - now); });
    last[k] = now + d;
    if (eng.has(k)) eng.syn(k, d, k === 'meter' && last.thump != null && now + d - last.thump < 0.7 ? 0.6 : 1); else play(k, opt, d);
  }

  /* room bed: two loops, the lively one fades down as readiness rises */
  function startBed(k, vol) {
    if (!ctx || bed[k]) { if (bed[k]) bed[k].g.gain.setTargetAtTime(vol, ctx.currentTime, 0.6); return; }
    load(k).then(function (b) {
      if (!b || bed[k]) return;
      var s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = b; s.loop = true; g.gain.value = 0; var h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = HP[k] || 200; h.Q.value = 0.7; s.connect(h); h.connect(g); g.connect(master); s.start();
      g.gain.setTargetAtTime(vol, ctx.currentTime, 0.8); bed[k] = { s: s, g: g };
    });
  }
  function room(readiness) { /* 40..100 */
    if (readiness == null) { ['lively', 'quiet', 'corridor'].forEach(function (k) { if (bed[k]) bed[k].g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); }); return; }
    var t = Math.max(0, Math.min(1, (readiness - 40) / 60));
    startBed('lively', 0.16 * (1 - t) + 0.02); startBed('quiet', 0.1 + 0.29 * t); /* a calm class stays audible: settled +5 dB */
    if (bed.corridor) bed.corridor.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
  }
  function corridor() { startBed('corridor', 0.22); }
  /* one ambience bed at a time for the opening (courtyard, staffroom, corridor); null fades them all */
  function amb(k, vol) { if (!ctx) return; ['playground', 'staffroom', 'corridor', 'lively', 'quiet'].forEach(function (b) { if (b !== k && bed[b]) bed[b].g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); }); if (k) startBed(k, vol || 0.2); }
  function setMuted(m) { muted = m; try { localStorage.setItem('mv2_mute', m ? '1' : '0'); } catch (e) { } if (master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05); }
  document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) { ctx.suspend(); if (keep) keep.pause(); } else { ctx.resume(); if (keep) { var pr = keep.play(); if (pr && pr.catch) pr.catch(function () { }); } } });
  window.Snd = { Engine: Engine, FILES: FILES, unlock: unlock, sfx: sfx, room: room, corridor: corridor, amb: amb, setMuted: setMuted, isMuted: function () { return muted; } };
})();
