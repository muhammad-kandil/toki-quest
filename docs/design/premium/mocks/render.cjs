/* Render the premium mocks to PNG at 390×844, device scale factor 2.
   Usage (from the repo root):  node docs/design/premium/mocks/render.cjs [name ...]
   With no names, renders every *.html in this folder.
   The committed PNGs were then palette-quantised (256 colours, Floyd-Steinberg)
   with Pillow to keep the repo small. */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const dir = __dirname;
  const names = process.argv.slice(2);
  const files = (names.length ? names.map((n) => n.replace(/\.html$/, '') + '.html') : fs.readdirSync(dir).filter((f) => f.endsWith('.html'))).sort();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  for (const f of files) {
    const isSheet = f.startsWith('icons');
    if (isSheet) await page.setViewportSize({ width: 780, height: 1100 }); else await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('file://' + path.join(dir, f));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(dir, f.replace(/\.html$/, '.png')), fullPage: isSheet });
    console.log('rendered', f);
  }
  await browser.close();
})();
