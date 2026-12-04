import { chromium } from 'playwright-core';
import path from 'node:path';
const file = 'file:///' + path.resolve('playables/03-void-arena.html').replace(/\\/g, '/');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-gpu-sandbox']
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(file);
await page.waitForTimeout(500);
await page.evaluate(() => window.__PS_PROBE__.start({ auto: true, seed: 42 }));
let s = await page.evaluate(() => window.__PS_PROBE__.step(20000));
console.log('20s', s);
await page.evaluate(() => window.__PS_PROBE__.render());
await page.screenshot({ path: 'playables/screenshots/03-void-arena-20s.png' });
s = await page.evaluate(() => window.__PS_PROBE__.step(25000));
console.log('45s', s);
await page.evaluate(() => window.__PS_PROBE__.render());
await page.screenshot({ path: 'playables/screenshots/03-void-arena-end.png' });
console.log('errors', errors);
await browser.close();
