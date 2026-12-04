/**
 * gate-04.mjs — 第 4 个成品 04-bullet-hell.html 浏览器实跑闸门
 *
 * 风格对齐 playables/gates.mjs，但只跑弹幕生存这一个成品。
 * headless Chrome + SwiftShader，通过 __PS_PROBE__ 驱动固定步长模拟：
 *   - 45s 生存完成、击杀 ≥ 30、HP > 0、坐标/分数有限；
 *   - 无 console / pageerror；截图非空；
 *   - 两个全新 page、同 seed 各跑一次，终态 hash 必须相等；
 *   - 同 seed 三次 hash 一致，不同 seed hash 不一致，三组哈希写入 json。
 *
 * 用法（仓库根目录）:
 *   node playables/gate-04.mjs
 *
 * 退出码: 全部 PASS 退 0；任一 FAIL 退 1。
 */
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync, statSync, existsSync } from "node:fs";
import { dirname, join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "..");
const SHOTS = join(ROOT, "playables", "screenshots");
mkdirSync(SHOTS, { recursive: true });

const HTML = join(ROOT, "playables", "04-bullet-hell.html");
const EVIDENCE = join(ROOT, "evidence");
mkdirSync(EVIDENCE, { recursive: true });

const CHROME =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";

const SEED_SAME = 42;
const SEED_OTHER = 104;
const MIN_KILLS = 30;

async function runPage(seed, { shot = null } = {}) {
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox"],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));

  const url = "file:///" + HTML.replace(/\\/g, "/");
  await page.goto(url);
  await page.waitForTimeout(350);

  await page.evaluate((s) => window.__PS_PROBE__.start({ auto: true, seed: s }), seed);
  // 先跑到约 20s 截实玩画面（HUD + 敌机 + 弹幕），再跑到终局取终态。
  await page.evaluate(() => {
    const p = window.__PS_PROBE__;
    for (let i = 0; i < 20 * 60; i += 1) p.step(1000 / 60);
    p.render();
  });

  let shotSize = null;
  if (shot) {
    await page.screenshot({ path: shot });
    shotSize = statSync(shot).size;
  }

  const state = await page.evaluate(() => {
    const p = window.__PS_PROBE__;
    let s = p.state();
    for (let i = 0; i < 60 && s.phase === "playing"; i += 1) s = p.step(1000);
    p.render();
    return p.state();
  });

  await browser.close();
  return { seed, state, errors, shotSize };
}

const finite = (v) => typeof v === "number" && Number.isFinite(v);

async function main() {
  if (!existsSync(HTML)) throw new Error(`缺少成品：${HTML}`);

  // 同 seed 三个全新 page（A/B/C），不同 seed 一个（D）
  const shotPath = join(SHOTS, "04-bullet-hell.png");
  const A = await runPage(SEED_SAME, { shot: shotPath });
  const B = await runPage(SEED_SAME);
  const C = await runPage(SEED_SAME);
  const D = await runPage(SEED_OTHER);

  const allRuns = [A, B, C, D];
  const allErrors = allRuns.flatMap((r) => r.errors);
  const s = A.state;

  const checks = {
    "45s 生存完成（phase=won, t≥44.9）": s.phase === "won" && s.t >= 44.9,
    [`击杀 ≥ ${MIN_KILLS}`]: s.kills >= MIN_KILLS,
    "存活 HP > 0": s.hp > 0,
    "坐标/血量/分数有限": [s.x, s.y, s.hp, s.score].every(finite),
    "探针字段齐全": ["phase", "t", "hp", "maxHp", "score", "kills", "shots", "hits", "enemies", "x", "y", "hash", "seed"]
      .every((k) => Object.prototype.hasOwnProperty.call(s, k)),
    "无 console / page error": allErrors.length === 0,
    "截图非空": A.shotSize != null && A.shotSize > 20000,
    "同种子两 page hash 相等（A=B）": A.state.hash === B.state.hash,
    "同种子三次 hash 一致（A=B=C）": A.state.hash === B.state.hash && B.state.hash === C.state.hash,
    "不同种子 hash 不一致（A≠D）": A.state.hash !== D.state.hash,
  };

  const result = {
    schema: "playsmith.bh-gate/1",
    generatedAt: new Date().toISOString(),
    engine: "Chromium headless + SwiftShader",
    viewport: "1280x720",
    file: relative(ROOT, HTML).split("\\").join("/"),
    screenshot: relative(ROOT, shotPath).split("\\").join("/"),
    seeds: { same: SEED_SAME, other: SEED_OTHER },
    runs: allRuns.map((r, i) => ({
      page: ["A", "B", "C", "D"][i],
      seed: r.seed,
      state: r.state,
      errors: r.errors,
      shotSize: r.shotSize,
    })),
    hashes: {
      sameSeed: [A.state.hash, B.state.hash, C.state.hash],
      sameSeedEqual: A.state.hash === B.state.hash && B.state.hash === C.state.hash,
      otherSeed: D.state.hash,
      differentSeedDiffers: A.state.hash !== D.state.hash,
    },
    checks,
    pass: Object.values(checks).every(Boolean),
  };

  writeFileSync(join(EVIDENCE, "bh-gate.json"), JSON.stringify(result, null, 2) + "\n", "utf8");
  writeFileSync(join(EVIDENCE, "bh-gate.md"), renderMd(result), "utf8");

  for (const [k, v] of Object.entries(checks)) console.log(`${v ? "PASS" : "FAIL"}  ${k}`);
  console.log(`\n[gate-04] ${result.pass ? "ALL PASS" : "FAIL"} → evidence/bh-gate.json`);
  console.log(`[gate-04] hash sameSeed ${result.hashes.sameSeed.join(" / ")} · otherSeed ${result.hashes.otherSeed}`);

  process.exit(result.pass ? 0 : 1);
}

function renderMd(r) {
  const L = [];
  L.push("# 弹幕生存成品浏览器闸门 · 04-bullet-hell");
  L.push("");
  L.push(`- 引擎：${r.engine}｜视口：${r.viewport}`);
  L.push(`- 成品：\`${r.file}\`｜截图：\`${r.screenshot}\``);
  L.push(`- 同种子：${r.seeds.same}（三个全新 page）｜不同种子：${r.seeds.other}`);
  L.push("");
  L.push("| 闸门 | 结果 |");
  L.push("| --- | --- |");
  for (const [k, v] of Object.entries(r.checks)) L.push(`| ${k} | ${v ? "PASS" : "FAIL"} |`);
  L.push("");
  L.push("## 逐 page 终态");
  L.push("");
  L.push("| page | seed | phase | t(s) | HP | kills | shots | hits | enemies | score | hash |");
  L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const run of r.runs) {
    const s = run.state;
    L.push(`| ${run.page} | ${run.seed} | ${s.phase} | ${s.t} | ${s.hp} | ${s.kills} | ${s.shots} | ${s.hits} | ${s.enemies} | ${s.score} | ${s.hash} |`);
  }
  L.push("");
  L.push(`## 哈希复现`);
  L.push("");
  L.push(`- 同种子 ${r.seeds.same} 三次：${r.hashes.sameSeed.join(" / ")}（一致：${r.hashes.sameSeedEqual}）`);
  L.push(`- 不同种子 ${r.seeds.other}：${r.hashes.otherSeed}（与同种子不同：${r.hashes.differentSeedDiffers}）`);
  L.push("");
  L.push(`合计：${Object.values(r.checks).filter(Boolean).length} PASS / ${Object.values(r.checks).filter((v) => !v).length} FAIL`);
  return L.join("\n") + "\n";
}

main().catch((e) => { console.error(e); process.exit(1); });
