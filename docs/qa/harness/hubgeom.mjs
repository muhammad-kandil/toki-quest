/** L01 hub geometry per viewport × language: labels overlapping, markers over faces, title truncated, campus HUD fit. */
import { pw, VIEWPORTS, SHOTS, freshTeacher, setLang } from './lib.mjs';
import { join } from 'node:path';
const browser = await pw.chromium.launch();
for (const [vp, V] of Object.entries(VIEWPORTS)) for (const lang of ['en', 'ar']) {
  const page = await browser.newPage({ viewport: V.viewport, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await freshTeacher(page, 'seed=6');
  await setLang(page, lang);
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus'); await page.waitForTimeout(300);
  const campus = await page.evaluate(() => {
    const clipped = [...document.querySelectorAll('.ts-hud-top *, .ts-hud-bottom *')].filter((e) => e.children.length === 0 && e.textContent.trim() && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > (e.closest('.t-hud-card') || document.body).getBoundingClientRect().right + 1)).map((e) => e.textContent.trim().slice(0, 20));
    const hb = document.querySelector('.ts-hud-bottom')?.getBoundingClientRect();
    const pins = [...document.querySelectorAll('.t-pin')].map((p) => p.getBoundingClientRect());
    const under = hb ? pins.filter((p) => p.bottom > hb.top && p.top < hb.bottom).length : 0;
    return { clipped, hudBottom: hb && Math.round(hb.bottom), vh: innerHeight, docH: document.documentElement.scrollHeight, pinsUnderHud: under };
  });
  await page.click('.t-pin--next'); await page.waitForSelector('.ts-cine--opening'); await page.click('.ts-cine__skip');
  await page.waitForSelector('.ts-chips'); await page.waitForTimeout(600);
  const g = await page.evaluate(() => {
    const R = (e) => e.getBoundingClientRect();
    const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const labels = [...document.querySelectorAll('.ts-scene .t-hot__name')].map((e) => ({ t: e.textContent, r: R(e) }));
    const lab = [];
    for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) if (hit(labels[i].r, labels[j].r)) lab.push(labels[i].t + '/' + labels[j].t);
    const faces = ['ahmed', 'sara', 'omar'].filter((id) => {
      const f = document.querySelector(`.ts-scene [data-fig="${id}"] .ts-cls__skin`); const m = document.querySelector(`.ts-scene [data-target="${id}"] .t-hot__ring`);
      return f && m && hit(R(f), R(m));
    });
    // markers over each other
    const rings = [...document.querySelectorAll('.ts-scene .t-hot')].map((e) => ({ t: e.getAttribute('data-target'), r: R(e.querySelector('.t-hot__ring') || e) }));
    const ringHits = [];
    for (let i = 0; i < rings.length; i++) for (let j = i + 1; j < rings.length; j++) if (hit(rings[i].r, rings[j].r)) ringHits.push(rings[i].t + '/' + rings[j].t);
    const t = document.querySelector('.ts-adv__title');
    return { labelOverlaps: lab, markersOnFaces: faces, markerOverlaps: ringHits, titleTruncated: t ? t.scrollWidth > t.clientWidth + 1 : null, title: t && t.textContent };
  });
  await page.screenshot({ path: join(SHOTS, `geo-${vp}-${lang}-hub.png`) });
  console.log(vp, lang, JSON.stringify({ campus, hub: g }));
  await page.close();
}
await browser.close();
