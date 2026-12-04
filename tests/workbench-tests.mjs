#!/usr/bin/env node
/**
 * Workbench 离线测试：不联网、不开浏览器。
 * 覆盖契约分类、NPC 确定性模拟、GATE 判定、GX10 预算、32 卡检索、有界修复。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { simulate } from "../skills/playsmith-workbench/scripts/npc-core.mjs";
import { estimate } from "../skills/playsmith-workbench/scripts/gx10-budget.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "playsmith-workbench-test-"));
let passed = 0;
const failures = [];

function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`[WORKBENCH] PASS · ${name}`);
  } catch (err) {
    failures.push({ name, err });
    console.log(`[WORKBENCH] FAIL · ${name} · ${err.message}`);
  }
}

function run(args, opts = {}) {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8", timeout: 60_000, ...opts });
  if (r.status !== 0) throw new Error(`exit ${r.status}: ${(r.stderr || r.stdout || "").slice(0, 500)}`);
  return r.stdout;
}

check("contract / arena", () => {
  const out = run([
    "skills/playsmith-workbench/scripts/game-contract.mjs",
    "--brief", "一命竞技场，移动、冲刺、攻击，每 45 秒选一个升级",
    "--engine", "canvas", "--json",
  ]);
  const c = JSON.parse(out);
  assert.equal(c.genre, "action-arena");
  assert.equal(c.scope, "single-session");
});

check("contract / tower-defense must declare adapter", () => {
  const out = run([
    "skills/playsmith-workbench/scripts/game-contract.mjs",
    "--brief", "塔防，三种塔，十波怪",
    "--engine", "three", "--json",
  ]);
  const c = JSON.parse(out);
  assert.equal(c.genre, "tower-defense");
  assert.equal(c.scope, "adapter-required");
});

check("npc / 60s deterministic PASS", () => {
  const spec = JSON.parse(fs.readFileSync(path.join(root, "skills/playsmith-workbench/fixtures/npc-spec.json"), "utf8"));
  const m = simulate(spec);
  assert.equal(m.diagnosis.verdict, "PASS");
  assert.equal(m.playerDamage, 56);
  assert.equal(m.traceHash, "9bfb06f7");
});

check("gate / npc report 6 of 6", () => {
  const report = path.join(root, "evidence/workbench/npc-report.json");
  const out = run(["skills/playsmith-workbench/scripts/gate.mjs", "--report", report, "--json", "--out", path.join(tmp, "gate.json")]);
  const g = JSON.parse(out);
  assert.equal(g.verdict, "PASS");
  assert.equal(g.passed, 6);
  assert.equal(g.total, 6);
});

check("budget / GX10 32B INT4 64k", () => {
  const b = estimate({ model: "qwen3-32b", quant: "int4", context: 65536, kv: "int8" });
  assert.equal(b.totalGB, 27.9);
  assert.equal(b.fit, "FIT");
  assert.ok(b.headroomGB > 90);
});

check("cards / npc hits telegraph", () => {
  const out = run(["skills/playsmith-workbench/scripts/cards.mjs", "npc"]);
  assert.match(out, /npc\.telegraph/);
  assert.ok((out.match(/^\[/gm) || []).length >= 6);
});

check("repair / bounded 6 rounds with rollback", () => {
  const out = run(["scripts/repair-demo.mjs", "--json", "--out", path.join(tmp, "repair.json")]);
  const r = JSON.parse(out);
  assert.equal(r.rounds.length, 6);
  assert.equal(r.accepted, 3);
  assert.equal(r.rejected, 3);
  assert.equal(r.verdict, "PASS");
  assert.equal(r.final.value, 100);
});

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`[WORKBENCH] ${passed}/${passed + failures.length} 组通过`);
if (failures.length) {
  for (const f of failures) console.error(`\n${f.name}\n${f.err.stack || f.err}`);
  process.exit(1);
}
