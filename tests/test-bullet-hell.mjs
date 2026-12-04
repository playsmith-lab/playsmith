#!/usr/bin/env node
/**
 * test-bullet-hell.mjs — 弹幕生存运行时离线测试（不联网、不开浏览器）
 *
 * 复用 run-tests.mjs 的注册方式：独立脚本，退出码 0/1。
 * 覆盖：
 *   1. spec / 哈希稳定：同 brief 同 seed 同哈希，换 brief 换哈希；
 *   2. runtime 5 个种子全部 win，HP > 0，击杀 ≥ 30，数值有限；
 *   3. 页面可重复生成：两次渲染字节一致；按已提交 spec 重渲染与成品 HTML 哈希一致；
 *   4. 探针字段契约：probeState 必备字段齐全。
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import {
  briefToSpec,
  specHash,
  createSim,
  probeState,
  runGame,
  seeds,
} from "../skills/playsmith-3.0/lib/bullet-hell-runtime.mjs";
import { renderBulletHellHtml } from "../tools/bullet-hell-page.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

let passed = 0;
const failures = [];

function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`[BH-TEST] PASS · ${name}`);
  } catch (err) {
    failures.push({ name, err });
    console.log(`[BH-TEST] FAIL · ${name} · ${err.message}`);
  }
}

const BRIEF = "弹幕生存：45 秒内在霓虹竞技场躲满屏弹幕，自动开火清怪，第 28 秒 Boss 压场";

/* 1. spec / 哈希稳定 */
check("spec / 哈希稳定（同 brief 同 seed 同哈希，换 brief 换哈希）", () => {
  const a = briefToSpec(BRIEF, { seed: 42 });
  const b = briefToSpec(BRIEF, { seed: 42 });
  assert.equal(specHash(a), specHash(b));
  const other = briefToSpec("双线交叉塔防：4 波、减速与输出两种塔", { seed: 42 });
  assert.notEqual(specHash(a), specHash(other));
});

/* 2. runtime 5 种子全 win */
check("runtime 5 种子全 win（HP>0、击杀≥30、数值有限）", () => {
  const spec = briefToSpec(BRIEF, { seed: 42 });
  const rs = seeds(42, 5).map((s) => runGame(spec, s));
  assert.equal(rs.length, 5);
  assert.ok(rs.every((r) => r.phase === "won"), "存在未存活满时长的种子");
  assert.ok(rs.every((r) => r.hp > 0), "存在 HP ≤ 0 的种子");
  assert.ok(rs.every((r) => r.kills >= 30), "存在击杀不足 30 的种子");
  assert.ok(
    rs.every((r) => [r.x, r.y, r.hp, r.score, r.time].every(Number.isFinite)),
    "出现 NaN / Infinity",
  );
});

/* 3. 页面可重复生成 */
check("页面可重复生成（两次渲染字节一致；与已提交成品哈希一致）", () => {
  const spec = briefToSpec(BRIEF, { seed: 42 });
  const h1 = renderBulletHellHtml(spec, { seed: 42 });
  const h2 = renderBulletHellHtml(spec, { seed: 42 });
  assert.equal(h1, h2, "两次渲染结果不一致");

  // 用仓库里已提交的 04 规格重渲染，与成品 HTML 比对字节数与内容哈希。
  const stored = JSON.parse(
    fs.readFileSync(path.join(root, "playables", "04-bullet-hell.spec.json"), "utf8"),
  ).spec;
  const h3 = renderBulletHellHtml(stored, { seed: 42 });
  const committed = fs.readFileSync(path.join(root, "playables", "04-bullet-hell.html"), "utf8");
  assert.equal(Buffer.byteLength(h3), Buffer.byteLength(committed), "字节数不一致");
  const sha = (x) => crypto.createHash("sha256").update(x).digest("hex");
  assert.equal(sha(h3), sha(committed), "内容哈希不一致");
});

/* 4. 探针字段契约 */
check("探针字段契约（probeState 必备字段齐全）", () => {
  const spec = briefToSpec(BRIEF, { seed: 42 });
  const sim = createSim(spec, { seed: 42 });
  const st = probeState(sim);
  const required = [
    "phase", "t", "hp", "maxHp", "score", "kills", "shots", "hits",
    "enemies", "x", "y", "hash", "seed",
  ];
  for (const k of required) {
    assert.ok(Object.prototype.hasOwnProperty.call(st, k), `缺探针字段 ${k}`);
  }
  assert.equal(typeof st.hash, "string");
  assert.equal(st.hash.length, 8);
});

console.log(`[BH-TEST] ${passed}/${passed + failures.length} 组通过`);
if (failures.length) {
  for (const f of failures) console.error(`\n${f.name}\n${f.err.stack || f.err}`);
  process.exit(1);
}
