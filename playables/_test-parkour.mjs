import { chromium } from 'playwright-core';
import path from 'node:path';
const file = 'file:///' + path.resolve('playables/01-neon-rain-run.html').replace(/\\/g, '/');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));
await page.goto(file);
await page.waitForTimeout(400);
let s = await page.evaluate(() => window.__PS_PROBE__.start({ seed: 42 }));
console.log('start', s);
for (let i = 0; i < 12; i++) {
  s = await page.evaluate(() => window.__PS_PROBE__.step(3000));
  console.log(i, s);
  if (i === 4) { await page.evaluate(() => window.__PS_PROBE__.render()); await page.screenshot({ path: 'playables/screenshots/01-neon-rain-run-mid.png' }); }
  if (s.status !== 'running') break;
}
await page.evaluate(() => window.__PS_PROBE__.render());
await page.screenshot({ path: 'playables/screenshots/01-neon-rain-run.png' });
console.log('final', s);
console.log('errors', errors);
await browser.close();
