// late.cjs <w> <h> <lang> <outdir> : Term Pass mixed states + certificate
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [W, H, LANG, OUT] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4], process.argv[5]];
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://127.0.0.1:5911/toki-quest/?mode=teacher&seed=32';
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  await p.goto(BASE, { waitUntil: 'networkidle' });
  const setSave = (stage, name) => p.evaluate(([stage, name, lang]) => {
    localStorage.clear(); localStorage.setItem('toki:mode', 'teacher');
    localStorage.setItem('toki:teacher:v1', JSON.stringify({ version: 1, lang, playerName: name, day: 1, period: 'morning', energy: 3, completed: {}, unlocked: [], toolkit: [], flags: {}, saved: [], tried: [], runs: {}, seenOutcomes: {}, pass: { stage, claimed: [], sharedFor: [], replayedFor: [] }, notes: 0, owned: [], placed: {}, powerups: {}, xp: 0, rewarded: [] }));
  }, [stage, name, LANG]);
  await setSave(7, 'Mariam Al Hashimi');
  await p.goto(BASE, { waitUntil: 'networkidle' });
  console.log(await p.evaluate(() => Object.keys(localStorage)));
  await p.waitForSelector('.ts-start');
  if ((await p.evaluate(() => document.documentElement.lang)) !== LANG) { await p.click('.ts-start__lang'); await p.waitForTimeout(300); }
  await p.click('.ts-start__menu'); await p.waitForSelector('.ts-campus');
  await p.click('.ts-pass-btn'); await p.waitForTimeout(500);
  const claims = p.locator('.t-pass-card .t-btn');
  for (let i = 0; i < 5 && await claims.count(); i++) { await claims.first().click(); await p.waitForTimeout(900); }
  await p.screenshot({ path: path.join(OUT, 'pass-mixed.png') });
  await p.screenshot({ path: path.join(OUT, 'pass-mixed-full.png'), fullPage: true });
  await setSave(12, 'Mariam Abdulrahman Al Hashimi');
  await p.goto(BASE, { waitUntil: 'networkidle' });
  await p.waitForSelector('.ts-start');
  if ((await p.evaluate(() => document.documentElement.lang)) !== LANG) { await p.click('.ts-start__lang'); await p.waitForTimeout(300); }
  await p.click('.ts-start__menu'); await p.waitForSelector('.ts-campus');
  await p.click('.ts-pass-btn'); await p.waitForTimeout(500);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'pass-end.png') });
  if (await p.locator('.ts-pass-cert').count()) { await p.click('.ts-pass-cert'); await p.waitForTimeout(2000); }
  await p.screenshot({ path: path.join(OUT, 'cert.png') });
  await p.screenshot({ path: path.join(OUT, 'cert-full.png'), fullPage: true });
  // settings modal + a11y with large text
  await p.click('.ts-back'); await p.waitForTimeout(300); await p.click('.ts-back'); await p.waitForSelector('.ts-campus');
  await p.click('.ts-settings-btn'); await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(OUT, 'settings.png') });
  await p.click('.ts-open-a11y'); await p.waitForSelector('.ts-switch');
  await p.click('[data-setting="largeText"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'a11y-large.png'), fullPage: true });
  await p.click('.ts-back'); await p.waitForSelector('.ts-campus'); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(OUT, 'campus-large.png') });
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
