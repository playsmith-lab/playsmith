#!/usr/bin/env node
/**
 * PLAYSMITH 4.1 · brief → 可玩 HTML，一条命令。
 *
 *   node tools/brief-to-playable.mjs --brief "做一个3D竞技场，45秒生存" --out dist/game.html
 *
 * 路由到 playables/ 下三个真成品之一，复制成单文件，然后用
 * Chromium + __PS_PROBE__ 跑一遍硬闸门，输出 JSON 回执。
 *
 * 这是“统一入口”，不是第四个引擎：它只负责选型、复制、验收。
 */
import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from 'node:fs';
import { dirname, resolve, extname } from 'node:path';

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const brief = get('brief', '做一个 45 秒的 3D 竞技场，自动瞄准，有冲刺');
const outArg = get('out', 'dist/brief-game.html');
const out = resolve(extname(outArg) ? outArg : outArg + '.html');
const force = get('genre', '');
const seed = Number(get('seed', '42')) || 42;

const ROUTES = [
  { genre: 'tower-defense', file: 'playables/02-circuit-siege.html', words: ['塔防', '塔', '波', '漏怪', '防线', 'boss', '升级'] },
  { genre: 'platformer', file: 'playables/01-neon-rain-run.html', words: ['平台', '跳跃', '跑酷', '收集', '加速带', '落地', '光点'] },
  { genre: 'arena-3d', file: 'playables/03-void-arena.html', words: ['3d', '三维', '竞技场', '生存', '射击', '冲刺', 'boss', '霓虹'] }
];
function route(text) {
  if (force) return ROUTES.find(r => r.genre === force) || ROUTES[2];
  const t = String(text).toLowerCase();
  let best = null, score = -1;
  for (const r of ROUTES) {
    const s = r.words.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
    if (s > score) { score = s; best = r; }
  }
  return best || ROUTES[2];
}
function titleOf(text) {
  const head = String(text).replace(/\s+/g, ' ').trim().slice(0, 22);
  return head || 'PLAYSMITH BRIEF';
}

const pick = route(brief);
const src = resolve(pick.file);
if (!existsSync(src)) {
  console.error(`[brief] 缺少成品：${src}`);
  process.exit(2);
}
let html = readFileSync(src, 'utf8');
html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleOf(brief)} · PLAYSMITH</title>`);
html = html.replace(/<body([^>]*)>/i, `<body$1>\n<!-- PLAYSMITH 4.1 · brief: ${brief.replace(/--/g, '—')} · route: ${pick.genre} -->`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
const bytes = statSync(out).size;
console.log(`[brief] ${pick.genre} → ${out} (${bytes} B)`);

async function gate() {
  let chromium;
  try { ({ chromium } = await import('playwright-core')); }
  catch {
    return { pass: null, mode: 'static-only', reason: 'playwright-core 未安装；已产出 HTML，未跑浏览器闸门' };
  }
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  const executablePath = candidates.find(p => existsSync(p));
  if (!executablePath) return { pass: null, mode: 'static-only', reason: '没有找到 Chrome/Edge；已产出 HTML，未跑浏览器闸门' };
  const browser = await chromium.launch({ executablePath, headless: true, args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file:///' + out.replace(/\\/g, '/'));
  await page.waitForTimeout(300);
  let state;
  if (pick.genre === 'platformer') {
    await page.evaluate((seed) => window.__PS_PROBE__.start({ seed }), seed);
    state = await page.evaluate(() => {
      const p = window.__PS_PROBE__; let s = p.state();
      for (let i = 0; i < 90 && s.status === 'running'; i++) s = p.step(500);
      p.render(); return s;
    });
  } else if (pick.genre === 'tower-defense') {
    await page.evaluate((seed) => window.__PS_PROBE__.start({ auto: true, seed }), seed);
    state = await page.evaluate(() => {
      const p = window.__PS_PROBE__; let s = p.state();
      for (let i = 0; i < 80 && s.phase === 'play'; i++) s = p.step(120);
      p.render(); return s;
    });
  } else {
    await page.evaluate((seed) => window.__PS_PROBE__.start({ auto: true, seed }), seed);
    state = await page.evaluate(() => {
      const p = window.__PS_PROBE__; let s = p.state();
      for (let i = 0; i < 60 && s.phase === 'playing'; i++) s = p.step(1000);
      p.render(); return s;
    });
  }
  await page.screenshot({ path: out.replace(/\.html?$/i, '.png') });
  await browser.close();
  const checks = pick.genre === 'platformer'
    ? { finish: state.status === 'win', duration: state.t >= 25 && state.t <= 60, alive: state.hp > 0 }
    : pick.genre === 'tower-defense'
      ? { finish: state.phase === 'won', waves: state.wave === 8, alive: state.lives > 0 }
      : { finish: state.phase === 'won', duration: state.t >= 44.9, alive: state.hp > 0, finite: [state.x, state.z, state.hp, state.score].every(Number.isFinite) };
  checks.noErrors = errors.length === 0;
  return { pass: Object.values(checks).every(Boolean), mode: 'browser', state, checks, errors, screenshot: out.replace(/\.html?$/i, '.png') };
}

const result = await gate();
const receiptPath = out.replace(/\.html?$/i, '.json');
writeFileSync(receiptPath, JSON.stringify({ schema: 'playsmith.brief-to-playable/1', generatedAt: new Date().toISOString(), brief, route: pick.genre, file: out, bytes, seed, gate: result }, null, 2));
console.log(JSON.stringify({ route: pick.genre, file: out, bytes, gate: result.pass, checks: result.checks || null, receipt: receiptPath }, null, 2));
if (result.pass === false) process.exit(1);
