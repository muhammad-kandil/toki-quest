import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2];
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => {
  /* record whatever reaches the speakers: every connection to a context's destination goes through a tap first */
  const orig = AudioNode.prototype.connect; window.__rec = { L: [], R: [], t0: null, sr: 0 };
  AudioNode.prototype.connect = function (dst, ...a) {
    if (dst instanceof AudioDestinationNode && !(this.context instanceof OfflineAudioContext)) {
      const c = this.context; if (!c.__tap) { const sp = c.createScriptProcessor(4096, 2, 2); sp.onaudioprocess = (e) => { const i = e.inputBuffer; if (__rec.t0 === null) __rec.t0 = performance.now(); __rec.sr = c.sampleRate; __rec.L.push(new Float32Array(i.getChannelData(0))); __rec.R.push(new Float32Array(i.getChannelData(1))); e.outputBuffer.getChannelData(0).set(i.getChannelData(0)); e.outputBuffer.getChannelData(1).set(i.getChannelData(1)); }; orig.call(sp, c.destination); c.__tap = sp; }
      return orig.call(this, c.__tap, ...a);
    }
    return orig.call(this, dst, ...a);
  };
});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8765/play/maths/index.html?lang=en'); await p.waitForSelector('#go'); await p.waitForTimeout(1200);
const vis = s => p.locator(s).first().isVisible().catch(() => false);
const t0 = Date.now(); await p.click('#go'); const log = [];
const ord = async () => { const want = ['present', 'think', 'discuss', 'gaps']; const ids = await p.evaluate(() => window.MISSION.challenges[1].cards.map(c => c.id)); for (let i = 0; i < 4; i++) { const idx = ids.indexOf(want[i]) + 1; const cur = await p.evaluate((idx) => +document.querySelectorAll('.panel')[idx - 1].querySelector('.no').textContent, idx); if (cur !== i + 1) { const other = await p.evaluate((w) => [...document.querySelectorAll('.panel')].findIndex(x => +x.querySelector('.no').textContent === w) + 1, i + 1); await p.locator('.panel:nth-child(' + idx + ') .tx').click(); await p.waitForTimeout(300); await p.locator('.panel:nth-child(' + other + ') .tx').click(); await p.waitForTimeout(600); } } };
let c1 = false, c2 = false;
while (Date.now() - t0 < 61000) {
  const s = ((Date.now() - t0) / 1000).toFixed(1);
  if (!c1 && await p.evaluate(() => [...document.querySelectorAll('.card')].some(e => getComputedStyle(e).opacity > 0.5))) {
    await p.waitForTimeout(2200); const bb = await p.locator('.card').nth(1).boundingBox(); await p.mouse.click(Math.max(bb.x, 0) + 22, bb.y + 30); log.push(s + ' C1: read card B'); await p.waitForTimeout(2500); await p.click('#cta .btn'); log.push(((Date.now() - t0) / 1000).toFixed(1) + ' C1: play card B'); c1 = true; continue;
  }
  if (!c2 && await vis('.panel')) { await p.waitForTimeout(2500); log.push(s + ' C2: arrange panels'); await ord(); await p.waitForTimeout(1200); await p.click('#cta .btn'); log.push(((Date.now() - t0) / 1000).toFixed(1) + ' C2: run it'); c2 = true; continue; }
  if (await vis('#tap') || await vis('#cta .btn')) { await p.waitForTimeout(2600); if (await vis('#cta .btn') && !(await vis('.card, .panel'))) { await p.click('#cta .btn'); log.push(s + ' tap button'); } else { await p.mouse.click(195, 300); log.push(s + ' tap to continue'); } }
  await p.waitForTimeout(300);
}
const r = await p.evaluate(() => { const n = Math.min(__rec.L.length, Math.ceil(60 * __rec.sr / 4096)); const len = n * 4096, sr = __rec.sr, d = new DataView(new ArrayBuffer(44 + len * 4)); const w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + len * 4, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, sr, true); d.setUint32(28, sr * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, len * 4, true);
  let o = 44, peak = 0; for (let k = 0; k < n; k++) for (let i = 0; i < 4096; i++) { for (const ch of [__rec.L[k], __rec.R[k]]) { const v = Math.max(-1, Math.min(1, ch[i])); peak = Math.max(peak, Math.abs(v)); d.setInt16(o, v * 32767, true); o += 2; } }
  let s = ''; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { b64: btoa(s), peak, secs: len / sr, sr }; });
fs.writeFileSync(`${OUT}/15-playthrough-c1-right-60s.wav`, Buffer.from(r.b64, 'base64')); fs.writeFileSync(`${OUT}/15-playthrough-log.txt`, log.join('\n') + '\n');
console.log('secs', r.secs.toFixed(1), 'sr', r.sr, 'peak', r.peak.toFixed(3)); console.log(log.join('\n')); console.log(errs); await b.close();
