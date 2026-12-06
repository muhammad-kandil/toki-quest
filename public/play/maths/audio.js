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
    lively: 'amb/class-lively.mp3', quiet: 'amb/class-quiet.mp3', corridor: 'amb/corridor.mp3', done: 'music/level-complete.mp3'
  };
  var VOL = { bell: 0.7, flick: 0.5, flip: 0.6, drop: 0.8, stampHit: 0.9, marker: 0.4, whisper: 0.5, answer: 0.5, cheer: 0.55, steps: 0.5, door: 0.6, pencil: 0.45, paper: 0.5, tap: 0.5, chatter: 0.5, chime: 0.5, points: 0.6, chair: 0.4, done: 0.6 };

  function load(k) {
    if (bufs[k] || !ctx) return Promise.resolve(bufs[k]);
    return fetch(PATHS.audio + FILES[k]).then(function (r) { return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { ctx.decodeAudioData(a, ok, no); }); })
      .then(function (b) { bufs[k] = b; return b; }).catch(function () { return null; });
  }
  function unlock() {
    if (!AC) return;
    if (!ctx) {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
      Object.keys(FILES).forEach(load);
      /* a silent looping media element: lets WebAudio sound on iPhones whose ringer switch is off */
      try { keep = new Audio('silence.mp3'); keep.loop = true; keep.volume = 0.01; var pr = keep.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function play(k, opt) {
    if (!ctx) return;
    opt = opt || {};
    load(k).then(function (b) {
      if (!b) return;
      var s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = b; s.playbackRate.value = opt.rate || 1; g.gain.value = (VOL[k] || 0.5) * (opt.vol || 1);
      s.connect(g); g.connect(master); s.start(ctx.currentTime + (opt.delay || 0));
    });
  }
  /* synthesised: a note with a soft envelope */
  function tone(f, t0, dur, vol, type, f2) {
    if (!ctx) return;
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + (t0 || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  var SYN = {
    /* levels balanced for a phone speaker: every low note carries a higher partial so it is heard */
    cut: function () { tone(180, 0, 0.14, 0.22, 'sine', 80); tone(360, 0, 0.07, 0.05, 'triangle', 220); },
    thud: function () { tone(210, 0, 0.13, 0.32, 'triangle', 110); tone(420, 0, 0.05, 0.08, 'square', 300); tone(95, 0, 0.18, 0.25, 'sine', 60); },
    bpop: function () { tone(480, 0, 0.09, 0.1, 'sine', 880); },
    tick: function () { tone(2100, 0, 0.016, 0.018, 'square'); },
    thump: function () { tone(160, 0, 0.2, 0.28, 'sine', 80); tone(320, 0, 0.09, 0.08, 'triangle', 180); },
    pick: function () { tone(660, 0, 0.07, 0.16, 'triangle', 880); },
    snap: function () { tone(520, 0, 0.06, 0.2, 'triangle'); tone(780, 0.05, 0.1, 0.16, 'triangle'); },
    back: function () { tone(300, 0, 0.12, 0.14, 'sine', 200); },
    hush: function () { tone(440, 0, 0.5, 0.05, 'sine', 330); },
    warm: function () { [261.6, 329.6, 392, 493.9].forEach(function (f, i) { tone(f, i * 0.07, 1.6, 0.11, 'sine'); tone(f * 2, i * 0.07, 0.9, 0.03, 'triangle'); }); },
    low: function () { tone(220, 0, 0.5, 0.12, 'sine', 196); tone(174.6, 0.22, 0.7, 0.12, 'sine', 164.8); },
    rewind: function () { tone(240, 0, 0.55, 0.12, 'sawtooth', 1400); },
    meter: function () { tone(392, 0, 0.7, 0.06, 'triangle', 784); tone(523, 0.1, 0.12, 0.07, 'triangle'); tone(659, 0.22, 0.12, 0.07, 'triangle'); tone(784, 0.34, 0.25, 0.08, 'triangle'); }
  };
  function sfx(k, opt) { if (!k) return; if (SYN[k]) { if (ctx) SYN[k](); } else if (FILES[k]) play(k, opt); }

  /* room bed: two loops, the lively one fades down as readiness rises */
  function startBed(k, vol) {
    if (!ctx || bed[k]) { if (bed[k]) bed[k].g.gain.setTargetAtTime(vol, ctx.currentTime, 0.6); return; }
    load(k).then(function (b) {
      if (!b || bed[k]) return;
      var s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(master); s.start();
      g.gain.setTargetAtTime(vol, ctx.currentTime, 0.8); bed[k] = { s: s, g: g };
    });
  }
  function room(readiness) { /* 40..100 */
    if (readiness == null) { ['lively', 'quiet', 'corridor'].forEach(function (k) { if (bed[k]) bed[k].g.gain.setTargetAtTime(0, ctx.currentTime, 0.4); }); return; }
    var t = Math.max(0, Math.min(1, (readiness - 40) / 60));
    startBed('lively', 0.16 * (1 - t) + 0.02); startBed('quiet', 0.1 + 0.12 * t);
    if (bed.corridor) bed.corridor.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
  }
  function corridor() { startBed('corridor', 0.22); }
  function setMuted(m) { muted = m; try { localStorage.setItem('mv2_mute', m ? '1' : '0'); } catch (e) { } if (master) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05); }
  document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) { ctx.suspend(); if (keep) keep.pause(); } else { ctx.resume(); if (keep) { var pr = keep.play(); if (pr && pr.catch) pr.catch(function () { }); } } });
  window.Snd = { unlock: unlock, sfx: sfx, room: room, corridor: corridor, setMuted: setMuted, isMuted: function () { return muted; } };
})();
