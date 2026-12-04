#!/usr/bin/env node
/**
 * PLAYSMITH gate evaluator.
 * Takes a probe report or an NPC report and turns it into explicit gates.
 * This is deliberately conservative: a missing measurement is a FAIL, not a pass.
 *
 *   node gate.mjs --report evidence/probe-report.json
 *   node gate.mjs --report evidence/npc-report.json --json
 */
import fs from "node:fs";
import process from "node:process";

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const file = get("report", "evidence/probe-report.json");
if (!fs.existsSync(file)) { console.error(`report not found: ${file}`); process.exit(2); }
const r = JSON.parse(fs.readFileSync(file, "utf8"));
const json = args.includes("--json");

let gates;
if (r.schema === "playsmith.probe/1") {
  const c = r.checks || {};
  gates = [
    g("P0", "PROBE_API", "游戏暴露 __PS_PROBE__，可被无头探针驱动", !!c.probeApi, "在入口暴露 reset/step/snapshot/metrics，别让测试只能靠截图。"),
    g("P0", "NO_PAGE_ERROR", "无未捕获异常", !!c.noPageErrors, "先修第一个 pageerror；不要用 try/catch 吞掉。"),
    g("P0", "NO_NAN", "坐标/血量/分数无 NaN", !!c.noNaN, "从 NaN 的上游状态查：除零、未初始化、缺字段。"),
    g("P0", "NO_STUCK", "默认策略没有 2 秒以上的完全静止", !!c.noStuck, "查碰撞、输入映射、状态机死锁。"),
    g("P1", "DETERMINISTIC", "同种子同输入得到同轨迹", c.deterministicSameSeed === true, "消除 Math.random、Date.now、帧率依赖；用固定 dt + seed。"),
    g("P1", "NO_CONSOLE_ERROR", "无 console.error / 资源 404", !!c.noConsoleErrors, "把缺资源、CORS、着色器编译错误当 P0 处理。"),
    g("P1", "SEEDS_COMPLETE", "所有 seed 都跑完步数", Array.isArray(r.runs) && r.runs.every((x) => x.end && x.steps === r.steps), "至少 3 个 seed；不要只跑一局就宣布可玩。"),
    g("P1", "SCORE_SIGNAL", "有可观测的得分/进度信号", r.runs && r.runs.some((x) => Number(x.end.score) > 0 || Number(x.end.hp) < 100), "如果所有指标恒定，测试没有触达玩法。"),
  ];
} else if (r.diagnosis) {
  const p0 = r.diagnosis.issues.filter((i) => i.severity === "P0");
  const p1 = r.diagnosis.issues.filter((i) => i.severity === "P1");
  gates = [
    g("P0", "NO_P0_ISSUE", "没有 NPC 行为 P0", p0.length === 0, p0.map((x) => `${x.code}: ${x.message}`).join(" / ") || "通过"),
    g("P1", "NO_P1_ISSUE", "没有 NPC 行为 P1", p1.length === 0, p1.map((x) => `${x.code}: ${x.message}`).join(" / ") || "通过"),
    g("P0", "TRACE_PRESENT", "有可复现轨迹", !!r.traceHash, "运行 npc-sim 并保留 traceHash。"),
    g("P1", "HAS_ATTACK", "至少一次有效攻击", r.npcs && r.npcs.some((n) => n.attacks > 0), "先确认感知/追击/攻击转换可达。"),
    g("P1", "FAIR_TELEGRAPH", "所有攻击前摇 ≥ 0.25s", r.npcs && r.npcs.every((n) => !n.unfairAttacks), "给玩家反应窗口；难度不等于偷袭。"),
    g("P1", "STATE_COVERAGE", "每个 NPC 覆盖 ≥ 3 个状态", r.npcs && r.npcs.every((n) => n.coverage >= 0.5), "检查不可达状态；删掉死状态或补转换。"),
  ];
} else {
  console.error(`unknown report schema: ${r.schema || "(missing)"}`);
  process.exit(2);
}

const failed = gates.filter((x) => !x.ok);
const verdict = failed.some((x) => x.severity === "P0") ? "FAIL" : failed.length ? "WARN" : "PASS";
const report = { schema: "playsmith.gate/1", source: file, verdict, passed: gates.length - failed.length, total: gates.length, gates, note: "A gate is a floor, not a proof of fun." };
if (json) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`\nPLAYSMITH GATE · ${r.schema} · ${verdict}  ${report.passed}/${report.total}`);
  for (const x of gates) console.log(`  ${x.ok ? "✓" : "✗"} [${x.severity}] ${x.id.padEnd(18)} ${x.message}${x.ok ? "" : `\n      → ${x.repair}`}`);
}
fs.mkdirSync("evidence", { recursive: true });
fs.writeFileSync("evidence/gate-report.json", JSON.stringify(report, null, 2));
process.exit(verdict === "FAIL" ? 1 : 0);

function g(severity, id, message, ok, repair) { return { severity, id, message, ok: !!ok, repair }; }
