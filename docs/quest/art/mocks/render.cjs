/* Render the quest mocks to PNG at 390×844, DSF 2, EN and AR, then a contact sheet.
   Usage (repo root):  node docs/quest/art/mocks/render.cjs [screen ...]
   Needs playwright (global) and python3 + Pillow for the palette quantise and the contact sheet. */
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const SCREENS = ['campus', 'intro', 'c1', 'c2', 'c3', 'c4', 'consequence', 'complete'];
(async () => {
  const dir = __dirname;
  const only = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const out = [];
  for (const [i, s] of SCREENS.entries()) {
    if (only.length && !only.includes(s)) continue;
    for (const lang of ['en', 'ar']) {
      await page.goto('file://' + path.join(dir, 'quest.html') + `?s=${s}&lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      const f = path.join(dir, `${String(i + 1).padStart(2, '0')}-${s}-${lang}.png`);
      await page.screenshot({ path: f });
      out.push(f);
      console.log('rendered', path.basename(f));
    }
  }
  await browser.close();
  if (!only.length) execFileSync('python3', [path.join(dir, 'contact.py'), dir], { stdio: 'inherit' });
})();
