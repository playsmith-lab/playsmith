#!/usr/bin/env node
/**
 * PLAYSMITH generic probe.
 *
 * Contract for a game:
 *   window.__PS_PROBE__ = {
 *     version: string,
 *     reset(seed): snapshot,
 *     step(action): snapshot,
 *     snapshot(): object,
 *     metrics(): object
 *   }
 *
 * The probe is intentionally engine-agnostic. It can run any HTML/canvas/
 * Three.js/Phaser game that exposes the five functions above. If a game cannot
 * expose them, that is the first bug: the creator has no way to verify.
 *
 *   node probe.mjs --html game.html --out report.json
 *   node probe.mjs --url http://localhost:3000 --seeds 1,2,3 --steps 1800
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const html = get("html", "");
const urlArg = get("url", "");
const out = get("out", "evidence/probe-report.json");
const shot = get("shot", "");
const seeds = get("seeds", "1,2,3").split(",").map((x) => Number(x.trim())).filter(Number.isFinite);
const steps = Number(get("steps", "1800"));
const repeat = Number(get("repeat", "2"));
if (!html && !urlArg) { console.error("need --html or --url"); process.exit(2); }
const url = urlArg || pathToFileURL(path.resolve(html)).href;

let chromium;
try { ({ chromium } = require("playwright-core")); }
catch { console.error("playwright-core not installed. Run: npm i -D playwright-core"); process.exit(2); }

const chromeCandidates = [
  process.env.CHROMIUM_PATH,
  process.env.CHROME_PATH,
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
  "/usr/local/bin/chromium",
].filter(Boolean);
const executablePath = chromeCandidates.find((p) => fs.existsSync(p));
const launchOptions = {
  headless: true,
  args: ["--no-sandbox", "--allow-file-access-from-files"],
};
if (executablePath) launchOptions.executablePath = executablePath;
const browser = await chromium.launch(launchOptions);
const page = await browser.newPage({ viewport: { width: 960, height: 640 }, deviceScaleFactor: 1 });
const consoleErrors = [], pageErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => pageErrors.push(String(e.message || e)));
await page.goto(url, { waitUntil: "load", timeout: 30000 });
await page.waitForTimeout(500);
const api = await page.evaluate(() => ({ ok: typeof window.__PS_PROBE__ === "object" && window.__PS_PROBE__ !== null, keys: window.__PS_PROBE__ ? Object.keys(window.__PS_PROBE__) : [] }));
if (!api.ok) {
  const report = { schema: "playsmith.probe/1", target: url, verdict: "FAIL", error: "NO_PROBE_API", keys: api.keys, consoleErrors, pageErrors };
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
  console.error(`FAIL: no __PS_PROBE__ API. Found keys: ${api.keys.join(", ") || "(none)"}`);
  await browser.close();
  process.exit(1);
}

const runs = [];
for (const seed of seeds) {
  const run = await page.evaluate(async ({ seed, steps }) => {
    const P = window.__PS_PROBE__;
    // 兼容两套常见五函数命名：Workbench 的 snapshot/metrics，和仓库模板的 state。
    const read = () => { const f = P.snapshot || P.state; return f ? f() : {}; };
    const norm = (s) => {
      s = s || {};
      return {
        ...s,
        t: Number.isFinite(s.t) ? s.t : 0,
        x: Number.isFinite(s.x) ? s.x : (Number.isFinite(s.player?.x) ? s.player.x : (Number.isFinite(s.t) ? s.t : 0)),
        y: Number.isFinite(s.y) ? s.y : (Number.isFinite(s.player?.y) ? s.player.y : (Number.isFinite(s.score) ? s.score : 0)),
        hp: Number.isFinite(s.hp) ? s.hp : (Number.isFinite(s.lives) ? s.lives : (Number.isFinite(s.player?.hp) ? s.player.hp : 100)),
        score: Number.isFinite(s.score) ? s.score : 0,
      };
    };
    const snap = norm(P.reset(seed) || read());
    const trace = [];
    let stuck = 0, stuckRun = 0, lastX = snap.x, lastY = snap.y, nan = false;
    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); };
    for (let i = 0; i < steps; i++) {
      const action = {
        moveX: Math.sin(i / 37 + seed) * 0.85,
        moveY: Math.cos(i / 53 + seed) * 0.7,
        fire: i % 7 === 0,
      };
      const s = norm(P.step(action));
      if (!s || [s.x, s.y, s.hp, s.score].some((v) => typeof v === "number" && !Number.isFinite(v))) nan = true;
      if (Math.hypot(s.x - lastX, s.y - lastY) < 0.05) stuckRun++; else stuckRun = 0;
      if (stuckRun >= 120) { stuck++; stuckRun = 0; }
      lastX = s.x; lastY = s.y;
      if (i % 15 === 0) trace.push({ t: s.t, x: s.x, y: s.y, hp: s.hp, score: s.score });
    }
    const end = norm(read());
    return { seed, steps, end, traceHash: hash(JSON.stringify(trace)), stuckFrames: stuck, nan };
  }, { seed, steps });
  runs.push(run);
}
const repeatRun = await page.evaluate(async ({ seed, steps }) => {
  const P = window.__PS_PROBE__;
  const read = () => { const f = P.snapshot || P.state; return f ? f() : {}; };
  const norm = (s) => {
    s = s || {};
    return {
      ...s,
      t: Number.isFinite(s.t) ? s.t : 0,
      x: Number.isFinite(s.x) ? s.x : (Number.isFinite(s.player?.x) ? s.player.x : (Number.isFinite(s.wave) ? s.wave : 0)),
      y: Number.isFinite(s.y) ? s.y : (Number.isFinite(s.player?.y) ? s.player.y : (Number.isFinite(s.towers) ? s.towers : 0)),
      hp: Number.isFinite(s.hp) ? s.hp : (Number.isFinite(s.lives) ? s.lives : (Number.isFinite(s.player?.hp) ? s.player.hp : 100)),
      score: Number.isFinite(s.score) ? s.score : 0,
    };
  };
  const snap = norm(P.reset(seed) || read());
  const trace = [];
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); };
  for (let i = 0; i < steps; i++) {
    const s = norm(P.step({ moveX: Math.sin(i / 37 + seed) * 0.85, moveY: Math.cos(i / 53 + seed) * 0.7, fire: i % 7 === 0 }));
    if (i % 15 === 0) trace.push({ t: s.t, x: s.x, y: s.y, hp: s.hp, score: s.score });
  }
  return { seed, traceHash: hash(JSON.stringify(trace)) };
}, { seed: seeds[0], steps });
const metrics = await page.evaluate(() => {
  const P = window.__PS_PROBE__;
  const f = P.metrics || P.state || P.snapshot;
  return f ? f() : null;
});
if (shot) { fs.mkdirSync(path.dirname(path.resolve(shot)), { recursive: true }); await page.screenshot({ path: shot, fullPage: false }); }
await browser.close();

const nan = runs.some((r) => r.nan);
const stuck = runs.reduce((a, r) => a + r.stuckFrames, 0);
const deterministic = repeatRun.traceHash === runs[0].traceHash;
const verdict = pageErrors.length || consoleErrors.length || nan || stuck > 0 ? "FAIL" : deterministic === false ? "WARN" : "PASS";
const report = {
  schema: "playsmith.probe/1",
  target: url,
  mode: "headless",
  seeds,
  steps,
  runs,
  repeatRun,
  metrics,
  checks: {
    noPageErrors: pageErrors.length === 0,
    noConsoleErrors: consoleErrors.length === 0,
    noNaN: !nan,
    noStuck: stuck === 0,
    deterministicSameSeed: deterministic,
    probeApi: true,
  },
  consoleErrors,
  pageErrors,
  verdict,
  note: "Default policy is a deterministic wander/fire input, not a human. Use it to find crashes, NaNs, stuck states and non-determinism; pair with a scripted policy for fun/fairness.",
};
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, JSON.stringify(report, null, 2));
console.log(`\nPLAYSMITH PROBE · ${url}`);
for (const r of runs) console.log(`  seed ${r.seed}: score=${r.end.score} hp=${r.end.hp} stuck=${r.stuckFrames} hash=${r.traceHash}`);
console.log(`  errors=${pageErrors.length}/${consoleErrors.length} nan=${nan} deterministic=${deterministic}`);
console.log(`  verdict: ${verdict}  → ${out}`);
process.exit(verdict === "FAIL" ? 1 : 0);
