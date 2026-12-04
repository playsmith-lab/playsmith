import { chromium } from 'playwright-core';
import path from 'node:path';
const file = 'file:///' + path.resolve('playables/02-circuit-siege.html').replace(/\\/g, '/');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox']
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(file);
await page.waitForTimeout(300);
let s = await page.evaluate(() => window.__PS_PROBE__.start({ auto: true, seed: 7 }));
console.log('start', s);
let shot = false;
for (let i = 0; i < 60; i++) {
  s = await page.evaluate(() => window.__PS_PROBE__.step(100));
  if (i % 6 === 0) console.log('tick', i * 100, s);
  if (!shot && s.wave >= 4) {
    await page.evaluate(() => window.__PS_PROBE__.render());
    await page.screenshot({ path: 'playables/screenshots/02-circuit-siege-mid.png' });
    shot = true;
  }
  if (s.phase !== 'play') break;
}
await page.evaluate(() => window.__PS_PROBE__.render());
await page.screenshot({ path: 'playables/screenshots/02-circuit-siege.png' });
console.log('final', s);
console.log('errors', errors);
await browser.close();
