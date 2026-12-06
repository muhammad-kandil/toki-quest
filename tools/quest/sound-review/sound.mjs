import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2];
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8765/play/maths/index.html?lang=en'); await p.waitForTimeout(1500);
// offline renderer built from the game's own audio.js code
await p.evaluate(async () => {
  const src = await (await fetch('audio.js')).text();
  const body = src.slice(src.indexOf('  function tone('), src.indexOf('  function sfx('));
  const files = eval('(' + src.slice(src.indexOf('var FILES = ') + 12, src.indexOf('};', src.indexOf('var FILES = ')) + 1) + ')');
  const vol = eval('(' + src.slice(src.indexOf('var VOL = ') + 10, src.indexOf('};', src.indexOf('var VOL = ')) + 1) + ')');
  window.__R = { body, files, vol };
  window.__wav = (buf) => { const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate, d = new DataView(new ArrayBuffer(44 + n * ch * 2)); const w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); d.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, ch, true); d.setUint32(24, sr, true); d.setUint32(28, sr * ch * 2, true); d.setUint16(32, ch * 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * ch * 2, true);
    const cs = [...Array(ch)].map((_, c) => buf.getChannelData(c)); let o = 44, peak = 0; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, cs[c][i])); peak = Math.max(peak, Math.abs(v)); d.setInt16(o, v * 32767, true); o += 2; }
    let s = ''; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { b64: btoa(s), peak }; };
  window.__render = async (dur, plan) => {
    const ctx = new OfflineAudioContext(2, Math.ceil(44100 * dur), 44100), master = ctx.createGain(); master.connect(ctx.destination);
    let T = 0; const code = __R.body.replace(/ctx\.currentTime/g, '(ctx.currentTime + T)');
    const api = new Function('ctx', 'master', 'getT', code.replace(/\(ctx\.currentTime \+ T\)/g, '(ctx.currentTime + getT())') + '; return { tone: tone, SYN: SYN };')(ctx, master, () => T);
    const dec = async (k) => ctx.decodeAudioData(await (await fetch(PATHS.audio + __R.files[k])).arrayBuffer());
    for (const ev of plan) {
      T = ev.t || 0;
      if (ev.syn) api.SYN[ev.syn]();
      if (ev.file) { const bf = await dec(ev.file), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bf; s.loop = !!ev.loop; g.gain.value = ev.gain != null ? ev.gain : (__R.vol[ev.file] || 0.5) * (ev.vol || 1);
        if (ev.fadeIn) { g.gain.value = 0; g.gain.setTargetAtTime(ev.gain, T, 0.8); } s.connect(g); g.connect(master); s.start(T); }
    }
    return __wav(await ctx.startRendering());
  };
});
const save = async (name, dur, plan) => { const r = await p.evaluate(([d, pl]) => __render(d, pl), [dur, plan]); fs.writeFileSync(`${OUT}/${name}.wav`, Buffer.from(r.b64, 'base64')); console.log(name, 'peak', r.peak.toFixed(3)); };
// typing: the game's own rule (35 characters a second, a tick at most every 85 ms, never on a space)
const line = 'What are we expected to learn today? I wrote seventeen because I added the five instead of taking it away from twelve, so I think the answer is seven.';
const ticks = []; let last = -1; for (let n = 1; n <= Math.floor(5 * 35); n++) { const t = n / 35; if ((last < 0 || t - last > 0.085) && /\S/.test(line[(n - 1) % line.length])) { last = t; ticks.push({ syn: 'tick', t }); } }
await save('01-bell', 4, [{ file: 'bell' }]);
await save('02-cut', 1, [{ syn: 'cut' }]);
await save('03-pick-up', 1, [{ syn: 'pick' }]);
await save('04-drop-card-played', 2.5, [{ file: 'flip' }]);
await save('05-table-thud', 1, [{ syn: 'thud' }]);
await save('06-panel-snap', 1, [{ syn: 'snap' }]);
await save('07-bubble-pop', 1, [{ syn: 'bpop' }]);
await save('08-typing-ticks-5s', 5.3, ticks);
await save('09-stamp', 1, [{ syn: 'thump' }]);
await save('10-meter-fill', 1.5, [{ syn: 'meter' }]);
await save('11-payoff-chord', 2.5, [{ syn: 'warm' }]);
await save('12-wrong-path-note', 1.5, [{ syn: 'low' }]);
await save('13-room-murmur-start-20s', 20, [{ file: 'lively', loop: true, gain: 0.18, fadeIn: true }, { file: 'quiet', loop: true, gain: 0.10, fadeIn: true }]);
await save('14-room-murmur-settled-20s', 20, [{ file: 'lively', loop: true, gain: 0.02, fadeIn: true }, { file: 'quiet', loop: true, gain: 0.22, fadeIn: true }]);
// the other sounds the game plays
const extra = { 'x-card-flick': [{ file: 'flick' }], 'x-card-back': [{ syn: 'back' }], 'x-hush': [{ syn: 'hush' }], 'x-rewind': [{ syn: 'rewind' }], 'x-marker-squeak': [{ file: 'marker' }],
  'x-kids-whisper': [{ file: 'whisper' }], 'x-kids-answer': [{ file: 'answer' }], 'x-pencil': [{ file: 'pencil' }], 'x-paper': [{ file: 'paper' }], 'x-tablet-tap': [{ file: 'tap' }], 'x-chatter': [{ file: 'chatter' }], 'x-level-complete': [{ file: 'done' }] };
for (const [k, pl] of Object.entries(extra)) await save(k, k === 'x-level-complete' ? 8 : 4, pl);
console.log(errs); await b.close();
