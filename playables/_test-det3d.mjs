/* 3D 竞技场确定性自测：同 seed 42 连续三次独立页面加载，外加异 seed 对照。
   运行：node playables/_test-det3d.mjs ；输出 JSON 行，证据见 evidence/determinism-3d.md */
import { chromium } from 'playwright-core';
import path from 'node:path';

const file = 'file:///' + path.resolve('playables/03-void-arena.html').replace(/\\/g, '/');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-gpu-sandbox']
});

async function runOnce(seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(file);
  await page.waitForTimeout(350);
  const startedAt = new Date().toISOString();
  await page.evaluate((s) => window.__PS_PROBE__.start({ auto: true, seed: s }), seed);
  const state = await page.evaluate(() => {
    const p = window.__PS_PROBE__;
    let s = p.state();
    for (let i = 0; i < 60 && s.phase === 'playing'; i++) s = p.step(1000);
    p.render();
    return s;
  });
  const finishedAt = new Date().toISOString();
  await page.close();
  return { seed, startedAt, finishedAt, state, errors };
}

const runs = [];
for (let i = 1; i <= 3; i++) runs.push(await runOnce(42));
runs.push(await runOnce(7));

const sameSeedHashes = runs.slice(0, 3).map(r => r.state.hash);
const sameEqual = sameSeedHashes.every(h => h === sameSeedHashes[0]);
const otherHash = runs[3].state.hash;
const diffFrom42 = otherHash !== sameSeedHashes[0];

console.log(JSON.stringify({
  sameSeed: 42,
  sameSeedRuns: runs.slice(0, 3).map(r => ({
    startedAt: r.startedAt, finishedAt: r.finishedAt,
    hash: r.state.hash, kills: r.state.kills, hp: r.state.hp,
    shots: r.state.shots, hits: r.state.hits, phase: r.state.phase, t: r.state.t, errors: r.errors
  })),
  sameSeedHashes, sameEqual,
  otherSeed: 7, otherHash, diffFrom42
}, null, 2));

await browser.close();
if (!sameEqual || !diffFrom42) process.exitCode = 1;
