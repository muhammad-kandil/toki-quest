/**
 * Performance: first load of ?mode=teacher on a throttled profile (CPU 4×,
 * DevTools "Fast 3G": 562.5 ms RTT, 1.44 Mbps down, 675 kbps up), cold cache.
 * FCP, LCP, start screen visible, CLS (load + start → campus → opening → hub),
 * bytes by type. Also an unthrottled run. Writes $SHOTS/perf.json.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pw, BASE, SHOTS, count } from './lib.mjs';

async function run(throttle, vp = { width: 390, height: 844 }) {
  const browser = await pw.chromium.launch();
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => {
    window.__cls = 0; window.__shifts = [];
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__shifts.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), src: (e.sources || []).map((s) => s.node && s.node.className ? String(s.node.className).slice(0, 40) : s.node && s.node.nodeName).slice(0, 3) }); } }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => { const e = l.getEntries(); window.__lcp = e[e.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch { /* ignore */ }
    try { localStorage.setItem('toki:mode', 'teacher'); } catch { /* ignore */ }
  });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  if (throttle) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 562.5, downloadThroughput: (1.44 * 1024 * 1024) / 8 * 0.9, uploadThroughput: (675 * 1024) / 8 * 0.9 });
  }
  const bytes = {}; const files = [];
  const reqType = new Map();
  cdp.on('Network.responseReceived', (e) => reqType.set(e.requestId, { url: e.response.url, type: e.type }));
  cdp.on('Network.loadingFinished', (e) => { const r = reqType.get(e.requestId); if (!r) return; bytes[r.type] = (bytes[r.type] || 0) + e.encodedDataLength; files.push({ url: r.url.replace(BASE, ''), kb: +(e.encodedDataLength / 1024).toFixed(1), type: r.type }); });
  const t0 = Date.now();
  await page.goto(BASE + '?mode=teacher&seed=6', { waitUntil: 'commit' });
  await page.waitForSelector('.ts-start', { timeout: 120000 });
  const startVisible = Date.now() - t0;
  await page.waitForLoadState('networkidle', { timeout: 120000 }).catch(() => {});
  const paint = await page.evaluate(() => ({ fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, fp: performance.getEntriesByName('first-paint')[0]?.startTime, lcp: window.__lcp, dcl: performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd }));
  const loadCls = await page.evaluate(() => window.__cls);
  const loadBytes = { ...bytes };
  const loadFiles = files.slice();
  // flow CLS (layout shift without input only counts non-input shifts; clicks reset hadRecentInput for 500 ms)
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus');
  await page.waitForTimeout(1500);
  await page.click('.t-pin--next'); await page.waitForSelector('.ts-cine--opening', { timeout: 60000 });
  await page.waitForTimeout(2500);
  await page.click('.ts-cine__skip'); await page.waitForSelector('.ts-chips', { timeout: 60000 });
  await page.waitForTimeout(2500);
  const flow = await page.evaluate(() => ({ cls: window.__cls, shifts: window.__shifts }));
  const lazyFiles = files.slice(loadFiles.length);
  await browser.close();
  return { throttle, startVisible, paint, loadCls, loadBytes, loadFiles, flowCls: flow.cls, shifts: flow.shifts, lazyFiles };
}

const out = { fast: await run(false), slow: await run(true) };
for (const [k, v] of Object.entries(out)) {
  console.log(`[${k}] start visible ${v.startVisible} ms · FCP ${Math.round(v.paint.fcp)} · LCP ${Math.round(v.paint.lcp)} · DCL ${Math.round(v.paint.dcl)} · CLS load ${v.loadCls.toFixed(3)} flow ${v.flowCls.toFixed(3)}`);
  console.log('  load bytes', Object.fromEntries(Object.entries(v.loadBytes).map(([t, b]) => [t, Math.round(b / 1024) + ' KB'])));
  console.log('  load files', v.loadFiles.map((f) => `${f.url} ${f.kb}`).join(' | '));
  console.log('  lazy files', v.lazyFiles.map((f) => `${f.url} ${f.kb}`).join(' | '));
  console.log('  shifts', JSON.stringify(v.shifts));
}
writeFileSync(join(SHOTS, 'perf.json'), JSON.stringify(out, null, 1));
