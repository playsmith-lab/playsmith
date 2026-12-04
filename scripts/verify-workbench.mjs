#!/usr/bin/env node
/**
 * verify-workbench.mjs — 把 WORKBENCH 的合同、NPC、GX10、闸门、卡片与模板路由
 * 串成一条可复跑的验收。零 npm 依赖；不跑浏览器。
 *
 * 用法:
 *   node scripts/verify-workbench.mjs
 *   npm run verify:workbench
 *
 * 退出码: 0 全部 PASS；1 任一 FAIL。
 */
import { readFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "..");
const WB = join(ROOT, "skills", "playsmith-workbench");
const PS = join(ROOT, "skills", "playsmith-3.0");
const tmp = mkdtempSync(join(tmpdir(), "playsmith-wb-"));

const checks = [];
function run(name, cmd, args, { cwd = ROOT, timeout = 120_000, expect = () => true, env = {} } = {}) {
  const started = Date.now();
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", timeout, env: { ...process.env, ...env } });
  const out = `${r.stdout ?? ""}\n${r.stderr ?? ""}`;
  const ok = r.status === 0 && expect(out, r);
  checks.push({ name, ok, ms: Date.now() - started, out: out.trim().split(/\r?\n/).filter(Boolean).slice(-1)[0] || "" });
  return ok;
}

const contract = (brief, engine, out) =>
  run(`contract: ${brief.slice(0, 12)}…`, process.execPath, [
    join(WB, "scripts", "game-contract.mjs"),
    "--brief", brief,
    "--engine", engine,
    "--out", join(tmp, out),
  ], { expect: (o) => o.includes("wrote") });

contract("一命弹幕竞技场，敌人会分裂，三十秒一局", "canvas", "arena.md");
contract("双线交叉塔防：4 波、减速与输出两种塔、漏怪扣命", "three", "td.md");
contract("平台跳跃：重力、落地判定、缺口、金币与终点", "canvas", "plat.md");
run("contract: unknown genre 不冒充 arena", process.execPath, [
  join(WB, "scripts", "game-contract.mjs"),
  "--brief", "做一个联机 RPG，带剧情分支",
  "--engine", "web",
  "--out", join(tmp, "rpg.md"),
], { expect: () => readFileSync(join(tmp, "rpg.md"), "utf8").includes("adapter-required") });

run("NPC 模拟 60s / 3 NPC / PASS", process.execPath, [
  join(WB, "scripts", "npc-sim.mjs"),
  "--spec", join(WB, "fixtures", "npc-spec.json"),
  "--seconds", "60",
  "--out", join(tmp, "npc.json"),
], { expect: (o) => o.includes("verdict: PASS") && o.includes("trace 9bfb06f7") });

run("GX10 单模型预算 32B INT4 64k FIT", process.execPath, [
  join(WB, "scripts", "gx10-budget.mjs"),
  "--model", "qwen3-32b", "--quant", "int4", "--context", "65536", "--kv", "int8",
], { expect: (o) => o.includes("Qwen3 32B") && o.includes("FIT") && o.includes("100.1") });

run("GX10 全表 5 行", process.execPath, [
  join(WB, "scripts", "gx10-budget.mjs"), "--all",
], { expect: (o) => (o.match(/FIT|TIGHT|OVER/g) || []).length >= 5 });

run("探针闸门 8/8 PASS", process.execPath, [
  join(WB, "scripts", "gate.mjs"),
  "--report", join(WB, "evidence", "probe-report.json"),
], { cwd: tmp, expect: (o) => o.includes("PASS  8/8") });

run("NPC 闸门 6/6 PASS", process.execPath, [
  join(WB, "scripts", "gate.mjs"),
  "--report", join(WB, "evidence", "npc-report.json"),
], { cwd: tmp, expect: (o) => o.includes("PASS  6/6") });

run("32 张可执行卡", process.execPath, [
  "-e",
  `const j=JSON.parse(require('fs').readFileSync(${JSON.stringify(join(WB, "references", "cards.json"))},'utf8')); if(!Array.isArray(j)||j.length!==32) process.exit(1); console.log('cards='+j.length);`,
], { expect: (o) => o.includes("cards=32") });

run("路由: 塔防 → 合同 + 模板 + 4 闸门", process.execPath, [
  join(ROOT, "tools", "route-brief.mjs"),
  "--brief", "双线交叉塔防：4 波、减速与输出两种塔、漏怪扣命",
  "--out", join(tmp, "route-td"),
  "--run",
], { expect: (o) => o.includes("template-verified") && o.includes("4 PASS") });

run("路由: 平台跳跃 → 跑酷运行时（编译 + 8 闸门）", process.execPath, [
  join(ROOT, "tools", "route-brief.mjs"),
  "--brief", "雨夜跑酷，收集光点，躲无人机，有加速带和落地冲击",
  "--out", join(tmp, "route-plat"),
  "--run",
], { timeout: 180_000, expect: (o) => o.includes("compiled-verified") && o.includes("8 PASS") });

run("路由: 未知品类 → 只出合同，不映射 arena", process.execPath, [
  join(ROOT, "tools", "route-brief.mjs"),
  "--brief", "做一个联机 RPG，带剧情分支",
  "--out", join(tmp, "route-rpg"),
], { expect: (o) => o.includes("contract-only") });

run("路由: arena → 走原 compile 路径", process.execPath, [
  join(ROOT, "tools", "route-brief.mjs"),
  "--brief", "一命弹幕竞技场，敌人会分裂，三十秒一局",
  "--out", join(tmp, "route-arena"),
], { expect: (o) => o.includes("compiled-ready") && o.includes("compile.mjs") });

/* ---------- 15. 五函数探针：有浏览器真跑，没有就用存档并标注 ---------- */

const PROBE_REPORT = join(tmp, "probe-live.json");
const PROBE_SHOT = join(tmp, "probe-shot.png");
const PW = join(ROOT, "node_modules", "playwright-core");
const CHROME_CANDIDATES = [
  process.env.CHROMIUM_PATH,
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
].filter(Boolean);
const CHROME = CHROME_CANDIDATES.find((p) => existsSync(p));
let probeMode = "fixture";
let probeSummary = "";

if (existsSync(PW) && CHROME) {
  const ok = run("探针 5 函数 live（reset/step/snapshot/metrics，3 seeds）", process.execPath, [
    join(WB, "scripts", "probe.mjs"),
    "--html", join(WB, "fixtures", "probe-game.html"),
    "--out", PROBE_REPORT,
    "--shot", PROBE_SHOT,
  ], {
    timeout: 150_000,
    env: { CHROMIUM_PATH: CHROME },
    expect: () => {
      const rep = JSON.parse(readFileSync(PROBE_REPORT, "utf8"));
      return rep.verdict === "PASS" && rep.checks?.deterministicSameSeed === true && rep.runs?.length === 3;
    },
  });
  probeMode = ok ? "live" : "live-failed";
  probeSummary = `mode=${probeMode}`;
} else {
  const fixture = join(WB, "evidence", "probe-report.json");
  const rep = JSON.parse(readFileSync(fixture, "utf8"));
  const ok = rep.verdict === "PASS" && rep.checks?.deterministicSameSeed === true;
  checks.push({
    name: "探针 5 函数（fixture 存档，非新跑）",
    ok,
    ms: 0,
    out: `mode=fixture seeds=${rep.seeds?.length ?? "?"}`,
  });
  probeSummary = "mode=fixture（环境无 playwright/Chromium，读存档）";
}

/* ---------- 16. 有界修复：数字不升就回滚 ---------- */

const REPAIR = join(tmp, "repair.json");
run("有界修复 6 轮（3 accepted / 3 rolled back）", process.execPath, [
  join(ROOT, "scripts", "repair-demo.mjs"),
  "--json", "--out", REPAIR,
], {
  timeout: 120_000,
  expect: () => {
    const r = JSON.parse(readFileSync(REPAIR, "utf8"));
    return r.verdict === "PASS" && r.rounds?.length === 6 && r.accepted === 3 && r.rejected === 3 && r.final?.value === 100;
  },
});

/* ---------- 17. Creator Console：有浏览器跑真自检，没有就做包内静态检查 ---------- */

const STUDIO = join(ROOT, "workbench", "studio.html");
const studioRun = spawnSync(process.execPath, [join(ROOT, "scripts", "studio-selftest.mjs"), "--json"], {
  cwd: ROOT,
  encoding: "utf8",
  timeout: 150_000,
});
if (studioRun.status === 0) {
  let rep = null;
  try { rep = JSON.parse(studioRun.stdout); } catch { /* handled below */ }
  checks.push({
    name: "Creator Console ?selftest=1（真浏览器）",
    ok: !!rep?.pass && rep?.title === "SELFTEST PASS",
    ms: rep?.ms ?? 0,
    out: `mode=browser title=${rep?.title ?? "(unparsed)"}`,
  });
} else if (studioRun.status === 2) {
  const html = existsSync(STUDIO) ? readFileSync(STUDIO, "utf8") : "";
  const ok = html.length > 30_000 && html.includes("SELFTEST");
  checks.push({
    name: "Creator Console 包内静态检查（无浏览器）",
    ok,
    ms: 0,
    out: ok ? "mode=static studio.html 存在且含自检入口" : "studio.html 缺失或不完整",
  });
} else {
  checks.push({
    name: "Creator Console ?selftest=1（真浏览器）",
    ok: false,
    ms: 0,
    out: (studioRun.stdout || studioRun.stderr || "").trim().split(/\r?\n/).slice(-1)[0] || "selftest failed",
  });
}

/* ---------- 汇总 ---------- */
console.log("");
console.log("PLAYSMITH WORKBENCH 验收汇总");
console.log(`临时目录：${tmp}（跑完自动清理）`);
console.log("");
const header = ["#", "验收项", "结果", "耗时", "末行"];
const rows = checks.map((c, i) => [String(i + 1), c.name, c.ok ? "PASS" : "FAIL", `${c.ms}ms`, c.out]);
const widths = header.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)));
const line = (cells) => cells.map((c, i) => String(c).padEnd(widths[i])).join("  ");
console.log(line(header));
console.log(line(widths.map((w) => "-".repeat(w))));
for (const r of rows) console.log(line(r));
const failed = checks.filter((c) => !c.ok);
console.log("");
console.log(`合计：${checks.length - failed.length} PASS / ${failed.length} FAIL`);
rmSync(tmp, { recursive: true, force: true });
process.exit(failed.length ? 1 : 0);
