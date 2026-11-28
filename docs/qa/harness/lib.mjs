/**
 * QA harness helpers (release-candidate pass). Drives the teacher game with
 * the data-* test hooks the e2e uses, plus audits: horizontal overflow, tap
 * targets < 44 px, unnamed controls, text contrast (AA), off-screen controls.
 * Never imports src/; talks to a running `vite preview`.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
export const require = createRequire(import.meta.url);
export const pw = require('playwright');
export const BASE = process.env.BASE || 'http://127.0.0.1:5910/toki-quest/';
export const SHOTS = process.env.SHOTS || '/tmp/qa-shots';
mkdirSync(SHOTS, { recursive: true });

export const VIEWPORTS = {
  se: { name: 'iPhone SE', viewport: { width: 320, height: 568 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  i12: { name: 'iPhone 12', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  and: { name: 'Large Android', viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true },
  tab: { name: 'Small tablet', viewport: { width: 768, height: 1024 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

export const count = (page, sel) => page.locator(sel).count();

/** Collects console errors/warnings, page errors and failed / 4xx-5xx requests. */
export function watch(page) {
  const log = { errors: [], warnings: [], failed: [], requests: [] };
  page.on('console', (m) => {
    if (m.type() === 'error') log.errors.push(m.text());
    else if (m.type() === 'warning') log.warnings.push(m.text());
  });
  page.on('pageerror', (e) => log.errors.push('pageerror: ' + String(e)));
  page.on('requestfailed', (r) => log.failed.push(`${r.failure()?.errorText} ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) log.failed.push(`${r.status()} ${r.url()}`); });
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')) log.requests.push(u); });
  return log;
}

/** In-page audit of the current screen. */
export async function audit(page, { contrast = false } = {}) {
  return page.evaluate((contrast) => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
    const desc = (el) => {
      const c = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean).slice(0, 3).join('.');
      const t = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28);
      return `${el.tagName.toLowerCase()}${c ? '.' + c : ''}${t ? ` "${t}"` : ''}`;
    };
    const out = { overflowX: document.documentElement.scrollWidth - vw, small: [], unnamed: [], offscreen: [], contrast: [] };
    const ctrls = [...document.querySelectorAll('button, a[href], [role="button"], input, select, summary, [tabindex]:not([tabindex="-1"])')].filter(vis);
    for (const el of ctrls) {
      const r = el.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) out.small.push(`${desc(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
      const name = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || el.getAttribute('alt') || '').trim();
      if (!name && el.tagName !== 'INPUT') out.unnamed.push(desc(el));
      if (el.tagName === 'INPUT' && !el.getAttribute('aria-label') && !(el.id && document.querySelector(`label[for="${el.id}"]`)) && !el.closest('label')) out.unnamed.push(desc(el));
      if (r.right > vw + 1 || r.left < -1) out.offscreen.push(`${desc(el)} x ${Math.round(r.left)}..${Math.round(r.right)}`);
    }
    if (contrast) {
      const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const blend = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
      const bgOf = (el) => {
        const stack = [];
        for (let e = el; e; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (cs.backgroundImage && cs.backgroundImage !== 'none') return { img: true };
          const c = parse(cs.backgroundColor);
          if (c && c.a > 0) { stack.push(c); if (c.a >= 0.99) break; }
        }
        let bg = { r: 255, g: 255, b: 255, a: 1 };
        for (let i = stack.length - 1; i >= 0; i--) bg = blend(stack[i], bg);
        return bg;
      };
      const seen = new Set();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = n.textContent.trim(); if (!t || t.length < 2) continue;
        const el = n.parentElement; if (!el || !vis(el) || el.closest('svg')) continue;
        const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh * 3) continue;
        const cs = getComputedStyle(el);
        const fg = parse(cs.color); if (!fg) continue;
        const bg = bgOf(el); if (bg.img) continue;
        const f = blend(fg, bg);
        const L1 = lum(f), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const px = parseFloat(cs.fontSize), w = +cs.fontWeight || 400;
        const large = px >= 24 || (px >= 18.66 && w >= 700);
        const need = large ? 3 : 4.5;
        const key = desc(el);
        if (ratio < need && !seen.has(key)) { seen.add(key); out.contrast.push(`${key} ${ratio.toFixed(2)}:1 (need ${need}) ${cs.color} on rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)}) ${px}px`); }
      }
    }
    return out;
  }, contrast);
}

/** Complete whatever interaction the open event has (data-* test hooks). Returns types seen. */
export async function solve(page, seen) {
  while (await count(page, '.t-clue:not(.is-open)')) { await page.locator('.t-clue:not(.is-open)').first().click(); await page.waitForTimeout(60); seen.add('investigate'); }
  for (let i = 0; i < 6 && await count(page, '[data-compare]:not(.is-open)'); i++) { await page.locator('[data-compare]:not(.is-open)').first().click(); seen.add('compare'); }
  if (await count(page, '.ts-hint-next')) { await page.click('.ts-hint-next'); seen.add('hint'); }
  if (await count(page, '[data-evidence]')) {
    for (const el of await page.locator('[data-evidence]').all()) { const fit = await el.getAttribute('data-fit'); await el.click(); await page.click(`[data-meaning="${fit}"]`); }
    await page.click('.ts-int-check'); seen.add('match');
  }
  if (await count(page, '.ts-int--buckets')) {
    const sel = '.ts-tray-cards [data-card]:not([data-fit=""])';
    for (let i = 0; i < 12 && await count(page, sel); i++) { const card = page.locator(sel).first(); const fit = await card.getAttribute('data-fit'); await card.click(); await page.click(`[data-place="${fit}"]`); }
    seen.add((await count(page, '.ts-int--plan')) ? 'plan' : 'sort');
    await page.click('.ts-int-check');
  }
  if (await count(page, '.ts-int--order')) {
    const n = await count(page, '.ts-order__item');
    for (let i = 0; i < n; i++) {
      const items = await page.locator('.ts-order__item').all();
      const fits = await Promise.all(items.map((x) => x.getAttribute('data-fit')));
      const at = fits.indexOf(String(i));
      if (at !== i) { await items[at].click(); await page.click(`[data-slot="${i}"]`); }
    }
    await page.click('.ts-int-check'); seen.add('order');
  }
  if (await count(page, '.ts-int--pattern')) {
    for (const chip of await page.locator('[data-pattern]').all()) { const id = await chip.getAttribute('data-pattern'); await chip.click(); for (const el of await page.locator(`.ts-cell[data-fit="${id}"]`).all()) await el.click(); }
    await page.click('.ts-int-check'); seen.add('pattern');
  }
}

/** The L01 planner puzzle (PuzzleBoard): no fit hooks, so place, check, move the misfits to the next stage. */
export async function solvePuzzle(page) {
  if (!(await count(page, '.ts-puzzle'))) return false;
  const stages = await page.locator('.t-journey__col[data-stage]').evaluateAll((els) => els.map((e) => e.getAttribute('data-stage')));
  for (let round = 0; round < stages.length; round++) {
    const st = stages[round];
    const ids = await page.locator('.ts-puzzle [data-card]:not(.is-fit)').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')));
    if (!ids.length) break;
    for (const id of ids) {
      await page.locator(`.ts-puzzle [data-card="${id}"]`).first().click();
      await page.locator(`[data-place="${st}"]`).first().click();
    }
    await page.click('.ts-puzzle__check');
    await page.waitForTimeout(150);
    if (await count(page, '.ts-puzzle__done')) break;
  }
  const done = await count(page, '.ts-puzzle__done');
  await page.click('.ts-puzzle__close');
  await page.waitForTimeout(200);
  return !!done;
}

export const READY = '.ts-mission__start, .ts-cine--ending, .ts-adv.is-universe[data-phase="explore"] .t-hot--needs';

/** Play one scenario; `onOpen(type)` runs when an interaction first opens (for audits/shots). */
export async function playScenario(page, seen, { onOpen, choice = 0, onHub } = {}) {
  if (await count(page, '.ts-mission__start')) await page.click('.ts-mission__start');
  await page.waitForSelector('.ts-chips');
  if (onHub) await onHub();
  for (let guard = 0; guard < 12; guard++) {
    if (await count(page, '.ts-scn__continue')) break;
    const student = '.t-hot--needs:not(.t-hot--object)';
    const target = (await count(page, student)) ? student : '.t-hot--needs';
    if (!(await count(page, target))) break;
    await page.locator(target).first().click();
    await page.waitForTimeout(150);
    if (onOpen) for (const t of ['compare', 'hint', 'match', 'buckets', 'order', 'pattern']) if (await count(page, `.ts-int--${t}`)) await onOpen(t);
    if (onOpen && await count(page, '.ts-clues .t-clue')) await onOpen('investigate');
    await solve(page, seen);
    const opts = page.locator('.ts-opt:not([disabled])');
    const n = await opts.count();
    await opts.nth(Math.min(choice, n - 1)).click();
    await page.waitForSelector('.ts-puzzle, .ts-result', { timeout: 8000 });
    if (await count(page, '.ts-puzzle')) { seen.add('puzzle'); await page.waitForTimeout(300); await solvePuzzle(page); }
    await page.waitForSelector('.ts-result');
    if (onOpen) await onOpen('result');
    await page.click('.ts-adv__back');
    await page.waitForTimeout(120);
  }
  await page.click('.ts-scn__continue');
  await page.waitForTimeout(250);
}

export async function playToEnding(page, seen, opts = {}, each) {
  let n = 0;
  for (let i = 0; i < 14; i++) {
    await page.waitForSelector(READY, { timeout: 15000 });
    if (await count(page, '.ts-cine--ending')) break;
    if (each) await each(i);
    await playScenario(page, seen, opts);
    n++;
  }
  await page.waitForSelector('.ts-cine--ending');
  return n;
}

export const universeSave = (page) => page.evaluate(() => {
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.endsWith('teacher:universe:v1')) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } } }
  return null;
});
export const gameSave = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem('toki:teacher:v1')); } catch { return null; } });

export async function freshTeacher(page, qs) {
  const url = BASE + '?mode=teacher' + (qs ? '&' + qs : '');
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); } catch { /* ignore */ } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  return url;
}

export async function setLang(page, lang) {
  for (let i = 0; i < 2; i++) {
    const cur = await page.evaluate(() => document.documentElement.lang);
    if (cur === lang) return;
    await page.click('.ts-start__lang');
    await page.waitForTimeout(150);
  }
}
