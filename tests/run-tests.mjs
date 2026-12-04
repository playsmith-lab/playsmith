#!/usr/bin/env node
/**
 * 一条命令跑完离线测试（npm test）
 * 覆盖：物理不变量、arena 闸门自检、塔防闸门、技能自检、
 *       三模板行为探针 / 覆盖 / 冒烟、Workbench 合同 / NPC / GX10 / 闸门。
 * 任何一项非 0 退出即整体失败；不存在的脚本按 SKIP 记，不伪装成通过。
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const TMP = join(process.env.TEMP || ".", "playsmith-tests");
mkdirSync(TMP, { recursive: true });

const PS = "skills/playsmith-3.0/scripts";
const WB = "skills/playsmith-workbench/scripts";

const cases = [
  ["物理不变量", ["tools/physics-test.mjs"]],
  ["arena 闸门自检（含 5 条反向用例）", [`${PS}/gates.mjs`, "--selftest"]],
  ["塔防 4 项闸门", [`${PS}/gates-td.mjs`, "--template", "skills/playsmith-3.0/examples/templates/towerline.html"]],
  ["技能自检", [`${PS}/skill-selftest.mjs`]],
  ["三模板行为探针", [`${PS}/behavior-probe.mjs`]],
  ["三模板状态覆盖", [`${PS}/behavior-coverage.mjs`]],
  ["三模板 × 双种子冒烟 6/6", ["examples/templates/headless-check.mjs"]],
  ["Workbench 合同 arena", [`${WB}/game-contract.mjs`, "--brief", "一命弹幕竞技场，敌人会分裂", "--engine", "canvas", "--out", join(TMP, "arena.md")]],
  ["Workbench 合同塔防", [`${WB}/game-contract.mjs`, "--brief", "双线交叉塔防：4 波、减速与输出两种塔", "--engine", "three", "--out", join(TMP, "td.md")]],
  ["Workbench 合同平台", [`${WB}/game-contract.mjs`, "--brief", "平台跳跃：重力、落地判定、缺口、金币与终点", "--engine", "canvas", "--out", join(TMP, "plat.md")]],
  ["Workbench NPC 模拟 60s", [`${WB}/npc-sim.mjs`, "--spec", "skills/playsmith-workbench/fixtures/npc-spec.json", "--seconds", "60", "--out", join(TMP, "npc.json")]],
  ["Workbench GX10 单模型预算", [`${WB}/gx10-budget.mjs`, "--model", "qwen3-32b", "--quant", "int4", "--context", "65536", "--kv", "int8"]],
  ["Workbench 探针闸门 8/8", [`${WB}/gate.mjs`, "--report", "skills/playsmith-workbench/evidence/probe-report.json"]],
  ["Workbench NPC 闸门 6/6", [`${WB}/gate.mjs`, "--report", "skills/playsmith-workbench/evidence/npc-report.json"]],
  ["跑酷 8 项闸门", [`${PS}/gates-parkour.mjs`, "--out", join(TMP, "parkour.md")]],
  ["Workbench 7 项离线测试", ["tests/workbench-tests.mjs"]],
  ["路由 · arena → 编译路径", ["tests/route-case.mjs", "--brief", "一命弹幕竞技场，敌人会分裂，三十秒一局", "--genre", "arena", "--status", "compiled-ready"]],
  ["路由 · 平台跳跃 → 跑酷运行时", ["tests/route-case.mjs", "--brief", "平台跳跃：重力、落地判定、缺口、金币与终点", "--genre", "platformer", "--status", "compiled-ready"]],
  ["路由 · 塔防 → 模板 + 合同", ["tests/route-case.mjs", "--brief", "双线交叉塔防：4 波、减速与输出两种塔、漏怪扣命", "--genre", "tower-defense", "--status", "template-ready"]],
  ["路由 · 弹幕 → 编译链路", ["tests/route-case.mjs", "--brief", "环形弹幕地狱，三阶段 Boss", "--genre", "bullet-hell", "--status", "compiled-ready"]],
  ["弹幕运行时离线测试", ["tests/test-bullet-hell.mjs"]],
  ["路由 · RPG → 只出合同", ["tests/route-case.mjs", "--brief", "做一个联机 RPG，带剧情分支", "--genre", "unknown", "--status", "contract-only"]],
];

let failed = 0;
let skipped = 0;
for (const [name, args] of cases) {
  if (!existsSync(args[0])) {
    skipped += 1;
    console.log(`[TEST] SKIP · ${name}（${args[0]} 不在本仓库）`);
    continue;
  }
  const r = spawnSync(process.execPath, args, { stdio: "inherit" });
  const ok = r.status === 0;
  if (!ok) failed += 1;
  console.log(`[TEST] ${ok ? "PASS" : "FAIL"} · ${name}`);
}
console.log(`[TEST] ${cases.length - failed - skipped}/${cases.length - skipped} 组通过，跳过 ${skipped} 组`);
process.exit(failed === 0 ? 0 : 1);
