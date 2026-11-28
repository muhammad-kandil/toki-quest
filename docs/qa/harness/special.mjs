/**
 * Targeted checks: persistence (mid-scenario reload, second session, reset),
 * Telegram (legacy WebApp stub; SDK bridge with BackButton + CloudStorage,
 * answering / hanging), browser Back, coach switch, shop / pass / cert,
 * keyboard + focus, captions.   node docs/qa/harness/special.mjs [only]
 * Writes $SHOTS/special.json.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pw, BASE, SHOTS, watch, count, solve, solvePuzzle, playScenario, playToEnding, freshTeacher, setLang, universeSave, gameSave, audit } from './lib.mjs';

const only = process.argv[2];
const out = {};
const R = (name) => (out[name] = { checks: [], notes: [] });
const check = (r, ok, msg) => { r.checks.push({ ok: !!ok, msg }); console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${msg}`); };

async function ctxPage(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ...opts });
  const page = await ctx.newPage();
  return { ctx, page, log: watch(page) };
}
const studentVars = (s) => s && Object.fromEntries(Object.entries(s.students).map(([id, v]) => [id, [v.understanding, v.confidence, v.participation, v.readiness].join(',')]));

/* ---------------- persistence ---------------- */
async function persistence(browser) {
  const r = R('persistence'); console.log('[persistence]');
  const { page, log } = await ctxPage(browser);
  const url = await freshTeacher(page, 'seed=32');
  await page.click('.ts-start__new');
  await page.waitForSelector('.ts-cine--opening');
  // reload during the opening: Continue plays it again (no session yet)
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  await page.click('.ts-start__continue');
  check(r, await page.waitForSelector('.ts-cine--opening', { timeout: 5000 }).then(() => true).catch(() => false), 'reload during the opening: Continue shows the opening again');
  await page.click('.ts-cine__skip');
  await page.waitForSelector('.ts-chips');
  // mid-hub: look at Ahmed, then reload
  await page.click('.t-hot[data-target="ahmed"]'); await page.waitForTimeout(150); await solve(page, new Set());
  await page.locator('.ts-opt:not([disabled])').first().click(); await page.waitForSelector('.ts-result'); await page.click('.ts-adv__back');
  const s0 = await universeSave(page);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  await page.click('.ts-start__continue');
  await page.waitForSelector('.ts-session__resume, .ts-chips', { timeout: 6000 });
  const resumeCard = await count(page, '.ts-session__resume');
  r.notes.push(`mid-hub reload: Continue → ${resumeCard ? 'session card with Resume' : 'straight into play'}`);
  if (resumeCard) { await page.screenshot({ path: join(SHOTS, 'sp-resume-card.png') }); await page.click('.ts-session__resume'); }
  await page.waitForSelector('.ts-mission__start, .ts-chips');
  if (await count(page, '.ts-mission__start')) await page.click('.ts-mission__start');
  await page.waitForSelector('.ts-chips');
  const s1 = await universeSave(page);
  const ahmedLooked = await page.locator('.ts-chips').innerText();
  check(r, s1.inSession && s1.visited.length === s0.visited.length && s1.seed === s0.seed, `mid-hub reload resumes the same session (visited ${s1.visited.length}, seed same)`);
  r.notes.push(`after mid-hub reload the hub chips read: ${ahmedLooked.replace(/\n/g, ' | ')}`);
  const ahmedNeeds = await count(page, '.t-hot--needs[data-target="ahmed"]');
  r.notes.push(`Ahmed needs attention again after reload: ${!!ahmedNeeds} (progress inside a scenario is not saved; safe points are between scenarios)`);
  await page.screenshot({ path: join(SHOTS, 'sp-midhub-after-reload.png') });
  // finish the hub, open a hotspot in scenario 2, reload, resume → same scenario code
  const seen = new Set();
  await playScenario(page, seen);
  await page.waitForSelector('.ts-mission__start, .t-hot--needs');
  const before = await universeSave(page);
  if (await count(page, '.ts-mission__start')) await page.click('.ts-mission__start');
  await page.waitForSelector('.ts-chips');
  const title1 = await page.locator('.ts-adv__title').first().innerText();
  await page.locator('.t-hot--needs').first().click(); await page.waitForTimeout(200);
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  await page.click('.ts-start__continue');
  await page.waitForSelector('.ts-session__resume');
  await page.click('.ts-session__resume');
  await page.waitForSelector('.ts-mission__start, .ts-chips');
  const title2 = await page.locator('.ts-adv__title').first().innerText();
  const after = await universeSave(page);
  check(r, title1 === title2 && after.visited.length === before.visited.length, `mid-scenario reload resumes the same scenario (${title1} / ${title2})`);
  // finish session 1
  await playToEnding(page, seen);
  await page.click('.ts-cine--ending .ts-cine__skip').catch(() => {});
  await page.waitForSelector('.ts-endcard');
  const xp1 = await page.locator('.ts-endcard .t-xp').innerText();
  check(r, /\+[1-9]/.test(xp1), `session 1 XP after a mid-session reload: ${xp1}`);
  const end1 = await universeSave(page);
  const g1 = await gameSave(page);
  await page.click('.ts-session__campus');
  await page.waitForSelector('.ts-campus');
  // second session carries students / XP / tools
  await page.click('.t-pin--next');
  await page.waitForSelector('.ts-session__start');
  await page.click('.ts-session__start');
  await page.waitForSelector('.ts-mission__start, .ts-chips');
  const st2 = await universeSave(page);
  check(r, st2.session === 2 && JSON.stringify(studentVars(st2)) === JSON.stringify(studentVars(end1)), 'session 2 starts from the students session 1 left');
  check(r, st2.xp === end1.xp && JSON.stringify(st2.tools) === JSON.stringify(end1.tools), `session 2 keeps XP (${st2.xp}) and tools (${st2.tools.length})`);
  await playToEnding(page, seen);
  await page.click('.ts-cine--ending .ts-cine__skip').catch(() => {});
  await page.waitForSelector('.ts-endcard');
  const xp2 = await page.locator('.ts-endcard .t-xp').innerText();
  const end2 = await universeSave(page);
  check(r, end2.xp >= end1.xp && end2.history.length === 2, `after session 2: total XP ${end1.xp} → ${end2.xp}, history ${end2.history.length}; end card ${xp2}`);
  const g2 = await gameSave(page);
  check(r, g2.toolkit.length >= g1.toolkit.length && g2.pass.stage === 2, `toolkit ${g1.toolkit.length} → ${g2.toolkit.length}, Term Pass stage ${g2.pass.stage}`);
  r.notes.push(`save sizes: universe ${JSON.stringify(end2).length} chars, game save ${JSON.stringify(g2).length} chars (Telegram CloudStorage value limit 4096)`);
  r.saveSizes = { universe: JSON.stringify(end2).length, game: JSON.stringify(g2).length };
  await page.click('.ts-session__campus');
  await page.waitForSelector('.ts-campus');
  // reset from settings (two taps) → clean start
  await page.click('.ts-settings-btn');
  const resetBtn = page.locator('.ts-modal__sheet .t-btn--ghost').last();
  await resetBtn.click(); await resetBtn.click();
  await page.waitForSelector('.ts-start');
  const u3 = await universeSave(page); const g3 = await gameSave(page);
  check(r, u3 && u3.session === 1 && u3.xp === 0 && u3.history.length === 0, 'reset: universe back to session 1, 0 XP, no history');
  check(r, g3 && g3.toolkit.length === 0 && g3.pass.stage === 0, 'reset: toolkit and Term Pass cleared');
  check(r, await count(page, '.ts-kit__item[data-found="1"]') === 0, 'reset: start screen shows 0 tools');
  await page.click('.ts-start__continue');
  check(r, await page.waitForSelector('.ts-cine--opening', { timeout: 5000 }).then(() => true).catch(() => false), 'reset: Continue plays the opening again (first-time state)');
  // clear storage by hand → clean start
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start');
  check(r, await count(page, '.ts-kit__item[data-found="1"]') === 0 && /(^|\s)0 /.test(await page.locator('.ts-start__across').innerText()), 'cleared storage: start screen clean (0 tools, 0 XP)');
  r.console = log;
}

/* ---------------- Telegram: legacy WebApp stub ---------------- */
async function tgLegacy(browser) {
  const r = R('telegram-legacy-stub'); console.log('[telegram legacy stub]');
  const { ctx, page, log } = await ctxPage(browser);
  await ctx.addInitScript(() => {
    const calls = (window.__tg = []);
    const handlers = (window.__tgBack = []);
    const bb = { isVisible: false, show() { bb.isVisible = true; calls.push('back.show'); }, hide() { bb.isVisible = false; calls.push('back.hide'); }, onClick(f) { handlers.push(f); calls.push('back.onClick'); }, offClick(f) { const i = handlers.indexOf(f); if (i >= 0) handlers.splice(i, 1); } };
    const cs = { setItem(k, v, cb) { calls.push('cs.set ' + k); setTimeout(() => cb && cb(null, true), 10); }, getItem(k, cb) { calls.push('cs.get ' + k); setTimeout(() => cb && cb(null, ''), 10); }, removeItem(k, cb) { cb && cb(null, true); } };
    const hf = { impactOccurred(s) { calls.push('haptic.impact ' + s); }, notificationOccurred(s) { calls.push('haptic.notify ' + s); }, selectionChanged() { calls.push('haptic.select'); } };
    window.Telegram = { WebApp: { initData: '', initDataUnsafe: {}, version: '7.10', platform: 'ios', ready() { calls.push('ready'); }, expand() { calls.push('expand'); }, BackButton: bb, HapticFeedback: hf, CloudStorage: cs, onEvent() {}, offEvent() {} } };
  });
  await page.goto(BASE + '?mode=teacher', { waitUntil: 'networkidle' });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
  await page.goto(BASE + '?mode=teacher&seed=6', { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start', { timeout: 8000 });
  const vis = () => page.evaluate(() => window.Telegram.WebApp.BackButton.isVisible);
  const press = () => page.evaluate(() => window.__tgBack.forEach((f) => f()));
  const screen = () => page.evaluate(() => document.querySelector('.teacher-app')?.getAttribute('data-screen'));
  check(r, !(await vis()), 'start: BackButton hidden');
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus');
  check(r, !(await vis()), 'campus: BackButton hidden');
  for (const [loc, name] of [['staffroom', 'staffroom'], ['library', 'library'], ['community', 'community'], ['shop', 'shop']]) {
    await page.click(`[data-loc="${loc}"]`); await page.waitForTimeout(200);
    const v = await vis();
    await press(); await page.waitForTimeout(200);
    check(r, v && (await screen()) === 'campus' && !(await vis()), `${name}: BackButton shown, press → campus, hidden again`);
  }
  await page.click('.ts-pass-btn'); await page.waitForTimeout(200);
  check(r, await vis(), 'Term Pass: BackButton shown');
  if (await count(page, '.ts-pass-cert')) {
    await page.click('.ts-pass-cert'); await page.waitForTimeout(200);
    await press(); await page.waitForTimeout(200);
    check(r, (await screen()) === 'pass', 'certificate → Back → Term Pass');
  } else r.notes.push('certificate button not shown before the pass is complete');
  await press(); await page.waitForTimeout(200);
  check(r, (await screen()) === 'campus', 'Term Pass → Back → campus');
  await page.click('.ts-settings-btn'); await page.click('.ts-open-a11y'); await page.waitForTimeout(200);
  await press(); await page.waitForTimeout(200);
  check(r, (await screen()) === 'campus', 'accessibility → Back → campus');
  // session: opening → back → campus
  await page.click('.t-pin--next'); await page.waitForSelector('.ts-cine--opening');
  check(r, await vis(), 'opening film: BackButton shown');
  await press(); await page.waitForTimeout(300);
  r.notes.push(`Back during the opening film → ${await screen()}`);
  // in play: back pauses → campus
  await page.click('.t-pin--next'); await page.waitForTimeout(300);
  if (await count(page, '.ts-cine--opening')) await page.click('.ts-cine__skip');
  if (await count(page, '.ts-session__start')) await page.click('.ts-session__start');
  if (await count(page, '.ts-session__resume')) await page.click('.ts-session__resume');
  await page.waitForSelector('.ts-chips');
  await page.click('.t-hot[data-target="ahmed"]'); await page.waitForTimeout(200);
  await press(); await page.waitForTimeout(300);
  const afterEvt = await screen();
  r.notes.push(`Back inside an open event → ${afterEvt} (${await count(page, '.ts-chips') ? 'scene' : 'other'})`);
  await press(); await page.waitForTimeout(300);
  r.notes.push(`Back again → ${await screen()}`);
  if ((await screen()) === 'session') { await press(); await page.waitForTimeout(300); r.notes.push(`Back a third time → ${await screen()}`); }
  check(r, (await screen()) === 'campus' && !(await vis()), 'session Back eventually returns to campus and hides the button');
  const calls = await page.evaluate(() => window.__tg);
  r.haptics = calls.filter((c) => c.startsWith('haptic')).length;
  r.cloudCalls = calls.filter((c) => c.startsWith('cs.')).length;
  r.notes.push(`HapticFeedback calls during the run: ${r.haptics}; WebApp.CloudStorage calls: ${r.cloudCalls} (the game saves via the SDK bridge, not WebApp.CloudStorage)`);
  r.console = log;
}

/* ---------------- Telegram: SDK bridge (TelegramWebviewProxy) ---------------- */
async function tgBridge(browser, mode) {
  const r = R('telegram-bridge-' + mode); console.log(`[telegram bridge · cloud ${mode}]`);
  const { ctx, page, log } = await ctxPage(browser);
  const user = encodeURIComponent(JSON.stringify({ id: 1001, first_name: 'QA', language_code: 'en' }));
  const initData = `user=${user}&auth_date=${Math.floor(Date.now() / 1000)}&signature=abc&hash=${'0'.repeat(64)}`;
  const hash = `#tgWebAppData=${encodeURIComponent(initData)}&tgWebAppVersion=8.0&tgWebAppPlatform=ios&tgWebAppThemeParams=${encodeURIComponent('{"bg_color":"#ffffff","text_color":"#000000"}')}`;
  await ctx.addInitScript((mode) => {
    const ev = (window.__ev = []);
    const store = (window.__cloud = {});
    window.__cloudErr = [];
    const reply = (type, data) => setTimeout(() => window.Telegram && window.Telegram.WebView && window.Telegram.WebView.receiveEvent(type, data), 15);
    window.TelegramWebviewProxy = {
      postEvent(type, json) {
        const data = json ? JSON.parse(json) : undefined;
        ev.push({ type, data });
        if (type === 'web_app_invoke_custom_method') {
          if (mode === 'hang') return;
          const { req_id, method, params } = data;
          const keyOk = (k) => /^[A-Za-z0-9_-]{1,128}$/.test(k);
          if (method === 'saveStorageValue') {
            if (!keyOk(params.key)) { window.__cloudErr.push('KEY_INVALID ' + params.key); return reply('custom_method_invoked', { req_id, error: 'KEY_INVALID' }); }
            if (params.value.length > 4096) { window.__cloudErr.push('VALUE_TOO_LONG ' + params.key + ' ' + params.value.length); return reply('custom_method_invoked', { req_id, error: 'VALUE_TOO_LONG' }); }
            store[params.key] = params.value; return reply('custom_method_invoked', { req_id, result: true });
          }
          if (method === 'getStorageValues') {
            if (!params.keys.every(keyOk)) { window.__cloudErr.push('KEY_INVALID get ' + params.keys.join(',')); return reply('custom_method_invoked', { req_id, error: 'KEY_INVALID' }); }
            return reply('custom_method_invoked', { req_id, result: Object.fromEntries(params.keys.map((k) => [k, store[k] || ''])) });
          }
          if (method === 'deleteStorageValues') { params.keys.forEach((k) => delete store[k]); return reply('custom_method_invoked', { req_id, result: true }); }
          return reply('custom_method_invoked', { req_id, result: {} });
        }
        if (type === 'web_app_request_theme') reply('theme_changed', { theme_params: { bg_color: '#ffffff' } });
        if (type === 'web_app_request_viewport') reply('viewport_changed', { height: window.innerHeight, width: window.innerWidth, is_expanded: true, is_state_stable: true });
        if (type === 'web_app_request_safe_area') reply('safe_area_changed', { top: 0, bottom: 0, left: 0, right: 0 });
        if (type === 'web_app_request_content_safe_area') reply('content_safe_area_changed', { top: 0, bottom: 0, left: 0, right: 0 });
      },
    };
  }, mode);
  await page.goto(BASE + '?mode=teacher' + hash, { waitUntil: 'networkidle' });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('toki:mode', 'teacher'); });
  const t0 = Date.now();
  await page.goto(BASE + '?mode=teacher&seed=6' + hash, { waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start', { timeout: 10000 });
  r.startMs = Date.now() - t0;
  check(r, true, `start screen reached in ${r.startMs} ms (cloud ${mode})`);
  const backVis = () => page.evaluate(() => { const e = window.__ev.filter((x) => x.type === 'web_app_setup_back_button'); return e.length ? e[e.length - 1].data.is_visible : null; });
  const press = () => page.evaluate(() => window.Telegram.WebView.receiveEvent('back_button_pressed'));
  const screen = () => page.evaluate(() => document.querySelector('.teacher-app')?.getAttribute('data-screen'));
  r.sdkInit = log.warnings.filter((w) => /SDK init failed/.test(w)).length ? 'failed' : 'ok';
  check(r, (await backVis()) !== true, `start: BackButton not visible (${await backVis()})`);
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus');
  await page.click('[data-loc="staffroom"]'); await page.waitForTimeout(200);
  check(r, (await backVis()) === true, 'toolkit: web_app_setup_back_button is_visible=true');
  await press(); await page.waitForTimeout(250);
  check(r, (await screen()) === 'campus' && (await backVis()) === false, 'back_button_pressed → campus, button hidden');
  // play the hub to produce saves
  await page.click('.t-pin--next'); await page.waitForSelector('.ts-cine--opening');
  await page.click('.ts-cine__skip'); await page.waitForSelector('.ts-chips');
  await playScenario(page, new Set());
  await page.waitForTimeout(2600);
  const cloudErr = await page.evaluate(() => window.__cloudErr);
  const cloud = await page.evaluate(() => Object.keys(window.__cloud));
  const saved = await universeSave(page);
  r.cloudErrors = [...new Set(cloudErr.map((e) => e.replace(/ \d+$/, '')))];
  r.cloudKeys = cloud;
  check(r, !!saved && saved.visited.length >= 1, `progress is in localStorage after the cloud ${mode === 'hang' ? 'timeouts' : 'errors'} (visited ${saved && saved.visited.length})`);
  r.notes.push(`CloudStorage keys stored: ${cloud.length ? cloud.join(', ') : 'none'}; errors from the stub (Telegram rules): ${r.cloudErrors.join('; ') || 'none'}`);
  // reload: resumes from fallback
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.ts-start', { timeout: 10000 });
  await page.click('.ts-start__continue');
  check(r, await page.waitForSelector('.ts-session__resume', { timeout: 6000 }).then(() => true).catch(() => false), 'reload: the session can be resumed from the fallback save');
  r.console = log;
}

/* ---------------- browser Back, coach switch, shop / pass / cert ---------------- */
async function navMisc(browser) {
  const r = R('navigation'); console.log('[navigation / coach / shop / pass]');
  const { page, log } = await ctxPage(browser);
  await freshTeacher(page, 'seed=6');
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus');
  await page.click('[data-loc="staffroom"]'); await page.waitForTimeout(150);
  await page.goBack(); await page.waitForTimeout(250);
  check(r, await count(page, '.ts-campus') === 1, 'browser/hardware Back from the toolkit → campus');
  await page.goBack(); await page.waitForTimeout(250);
  check(r, await count(page, '.ts-campus') === 1, 'browser Back on campus stays in the app');
  // shop: tabs, buy if affordable
  await page.click('[data-loc="shop"]'); await page.waitForSelector('.ts-shop');
  for (const t of await page.locator('[data-tab]').all()) { await t.click(); await page.waitForTimeout(100); }
  r.notes.push(`shop items: ${await count(page, '[data-item]')}; notes: ${await page.locator('.ts-shop .t-notes-chip').first().innerText().catch(() => '?')}`);
  await page.click('.ts-back');
  await page.click('.ts-pass-btn'); await page.waitForTimeout(200);
  await page.screenshot({ path: join(SHOTS, 'sp-pass.png'), fullPage: true });
  r.notes.push(`Term Pass claim buttons at stage 0: ${await count(page, '.t-pass-claim')}`);
  await page.click('.ts-back');
  // coach switch and back
  await page.click('.ts-settings-btn');
  await page.locator('.ts-modal__sheet .t-btn--ghost', { hasText: /coach/i }).first().click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1200);
  check(r, await count(page, '.title-screen__cta') === 1 && await count(page, '.teacher-app') === 0, 'Settings → Switch to coach game → coach title screen');
  await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(800);
  check(r, await count(page, '.title-screen__cta') === 1, 'coach mode is remembered on reload');
  const back = page.locator('text=/teacher|Every Classroom/i').first();
  r.notes.push(`coach screen offers a way back to the teacher game: ${await back.count() ? 'yes' : 'no (needs ?mode=teacher)'}`);
  await page.goto(BASE.replace(/\/$/, '/') + '?mode=teacher', { waitUntil: 'networkidle' });
  check(r, await page.waitForSelector('.ts-start', { timeout: 5000 }).then(() => true).catch(() => false), '?mode=teacher returns to the teacher game');
  r.console = log;
}

/* ---------------- keyboard, focus, captions ---------------- */
async function keyboard(browser) {
  const r = R('keyboard'); console.log('[keyboard / focus / captions]');
  const { page, log } = await ctxPage(browser, { isMobile: false, hasTouch: false });
  await freshTeacher(page, 'seed=6');
  const tabWalk = async (n) => {
    const order = [];
    for (let i = 0; i < n; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => {
        const el = document.activeElement; if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
        const r = el.getBoundingClientRect();
        return { el: el.tagName.toLowerCase() + '.' + (el.className || '').toString().split(' ').slice(0, 2).join('.'), name: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24), ring, y: Math.round(r.top), x: Math.round(r.left) };
      }));
    }
    return order;
  };
  r.start = await tabWalk(10);
  check(r, r.start.filter(Boolean).every((f) => f.ring), 'start screen: every focused control shows a focus ring' + r.start.filter((f) => f && !f.ring).map((f) => ' ✗' + f.el).join(''));
  await page.click('.ts-start__menu'); await page.waitForSelector('.ts-campus');
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  r.campus = await tabWalk(12);
  check(r, r.campus.filter(Boolean).every((f) => f.ring), 'campus: focus ring on every control' + r.campus.filter((f) => f && !f.ring).map((f) => ' ✗' + f.el).join(''));
  // Enter on a pin
  await page.focus('[data-loc="staffroom"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  check(r, await page.evaluate(() => document.querySelector('.teacher-app').dataset.screen) === 'staffroom', 'Enter on a campus pin opens it');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  r.notes.push(`Escape on a sub-screen: ${await page.evaluate(() => document.querySelector('.teacher-app').dataset.screen)}`);
  await page.click('.ts-back');
  // settings modal: focus trap?
  await page.click('.ts-settings-btn'); await page.waitForTimeout(200);
  const inModal = [];
  for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); inModal.push(await page.evaluate(() => !!document.activeElement.closest('.ts-modal'))); }
  check(r, inModal.every(Boolean), `settings dialog keeps focus inside (${inModal.filter(Boolean).length}/14 tabs inside)`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  r.notes.push(`Escape closes settings: ${(await count(page, '.ts-modal')) === 0}`);
  if (await count(page, '.ts-modal')) await page.locator('.ts-modal__sheet .t-btn--block').last().click();
  // opening: Skip reachable by keyboard; captions present on every beat
  await page.click('.t-pin--next'); await page.waitForSelector('.ts-cine--opening');
  const capt = [];
  for (let i = 0; i < 5; i++) {
    capt.push({ beat: await page.locator('.ts-cine--opening').getAttribute('data-beat'), lines: await count(page, '.ts-cine__line') });
    if (i < 4) await page.click('.ts-cine__next');
    await page.waitForTimeout(250);
  }
  r.captions = capt;
  check(r, capt.every((c) => c.lines >= 1), 'captions on every opening beat: ' + capt.map((c) => `${c.beat}:${c.lines}`).join(' '));
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  const walk = await tabWalk(4);
  check(r, walk.some((f) => f && /skip/i.test(f.el + f.name)), 'opening: Skip reachable with Tab');
  await page.click('.ts-cine__skip'); await page.waitForSelector('.ts-chips');
  // hub: hotspots focusable and named
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  r.hub = await tabWalk(10);
  check(r, r.hub.filter((f) => f && /t-hot/.test(f.el)).length >= 6, `hub: the 6 hotspots are in the tab order (${r.hub.filter((f) => f && /t-hot/.test(f.el)).length})`);
  check(r, r.hub.filter(Boolean).every((f) => f.ring), 'hub: focus ring on every control' + r.hub.filter((f) => f && !f.ring).map((f) => ' ✗' + f.el).join(''));
  await page.screenshot({ path: join(SHOTS, 'sp-hub-focus.png') });
  // open Ahmed with the keyboard
  await page.focus('.t-hot[data-target="ahmed"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  check(r, await count(page, '.ts-clues .t-clue') > 0, 'Enter on a hotspot opens its event');
  const fAfter = await page.evaluate(() => (document.activeElement && document.activeElement !== document.body) ? document.activeElement.className.toString() : 'body');
  r.notes.push(`focus after opening an event: ${fAfter}`);
  const live = await page.evaluate(() => [...document.querySelectorAll('[aria-live]')].map((e) => e.className.toString().split(' ')[0]));
  r.notes.push(`aria-live regions in the event view: ${live.join(', ') || 'none'}`);
  // a11y screen toggles exposed as switches
  r.console = log;
}

/* ---------------- dark scheme / text zoom ---------------- */
async function schemes(browser) {
  const r = R('schemes'); console.log('[dark scheme / 200% text]');
  const { page, log } = await ctxPage(browser, { colorScheme: 'dark', viewport: { width: 320, height: 568 } });
  await freshTeacher(page, 'seed=6');
  await page.screenshot({ path: join(SHOTS, 'sp-dark-start.png') });
  const a = await audit(page, { contrast: true });
  r.darkContrast = a.contrast;
  check(r, a.contrast.length === 0, `dark OS scheme: start screen contrast (${a.contrast.length} issues)`);
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.waitForTimeout(200);
  const z = await audit(page);
  r.zoomOverflow = z.overflowX;
  check(r, z.overflowX <= 0, `root font 200% at 320 px: no horizontal scroll (${z.overflowX}px)`);
  await page.screenshot({ path: join(SHOTS, 'sp-zoom200-start.png'), fullPage: true });
  r.console = log;
}

const browser = await pw.chromium.launch();
const ctxClose = async (b) => { for (const c of b.contexts()) await c.close(); };
const tests = { persistence, tgLegacy, tgBridgeOk: (b) => tgBridge(b, 'ok'), tgBridgeHang: (b) => tgBridge(b, 'hang'), navMisc, keyboard, schemes };
for (const [n, f] of Object.entries(tests)) {
  if (only && n !== only) continue;
  try { await f(browser); await ctxClose(browser); } catch (e) { try { for (const c of browser.contexts()) for (const pg of c.pages()) await pg.screenshot({ path: join(SHOTS, `sp-ERR-${n}.png`) }); } catch { /* ignore */ } const k = Object.keys(out).pop(); (out[k] || (out[n] = { checks: [], notes: [] })).error = String(e).slice(0, 800); console.log('  ERROR ' + String(e).slice(0, 600)); await ctxClose(browser); }
}
await browser.close();
writeFileSync(join(SHOTS, `special${only ? '-' + only : ''}.json`), JSON.stringify(out, null, 1));
