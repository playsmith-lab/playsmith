import { chromium } from 'playwright-core';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const out = [];
for (const [id, file] of [['three', 'runtime-smoke/three-smoke.html'], ['phaser', 'runtime-smoke/phaser-smoke.html']]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file:///' + path.resolve(file).replace(/\\/g, '/'));
  await page.waitForTimeout(1500);
  if (id === 'phaser') await page.mouse.click(900, 500);
  await page.waitForTimeout(400);
  const smoke = await page.evaluate(() => window.__SMOKE__ || null);
  const shot = 'runtime-smoke/' + id + '-smoke.png';
  await page.screenshot({ path: shot });
  const pass = !!smoke && smoke.ok === true && smoke.frames > 5 && errors.length === 0;
  out.push({ id, file, smoke, errors, pass, screenshot: shot });
  console.log(id, pass, smoke, errors);
  await page.close();
}
await browser.close();
mkdirSync('runtime-smoke', { recursive: true });
writeFileSync('runtime-smoke/smoke.json', JSON.stringify({ generatedAt: new Date().toISOString(), cases: out }, null, 2));
if (out.some(x => !x.pass)) process.exitCode = 1;
