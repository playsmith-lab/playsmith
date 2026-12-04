#!/usr/bin/env node
/**
 * gates-bh.mjs — 弹幕/生存（bullet-hell）专属硬闸门（PLAYSMITH 4.1）
 *
 * 与 gates-parkour / gates-td 平行：本文件只验弹幕生存真正该成立的事——
 * 品类落地、AI 能存活满时长、击杀达标、数值有限、Boss 阶段出现、
 * 同种子可复现、换种子换指纹。
 *
 * 与浏览器同一份运行时：本脚本 import 的 bullet-hell-runtime.mjs 就是
 * 编译进 playables/04-bullet-hell.html 的那份源码。
 *
 * 零 npm 依赖、不开浏览器。
 *
 * 用法:
 *   node scripts/gates-bh.mjs
 *   node scripts/gates-bh.mjs --out evidence/bh-verdict.md
 *
 * 退出码: 全部闸门 PASS 退 0；任一 FAIL 退 1。
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  briefToSpec,
  createSim,
  stepGame,
  botInput,
  runGame,
  specHash,
  seeds as seedList,
} from "../lib/bullet-hell-runtime.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const skillRoot = join(here, "..");
const repoRoot = resolve(skillRoot, "..", "..");

const args = process.argv.slice(2);
const get = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};

const CFG = {
  brief: get("brief", "弹幕生存：45 秒内在霓虹竞技场躲满屏弹幕，自动开火清怪，第 28 秒 Boss 压场"),
  out: resolve(get("out", join(repoRoot, "evidence", "bh-verdict.md"))),
  seeds: seedList(42, 5),
  minKills: 30,
  minDuration: 30,
  maxDuration: 60,
};

const results = [];
function gate(id, name, pass, detail) {
  results.push({ id, name, pass: !!pass, detail });
}

/* ---------- 规格落地 ---------- */
const spec = briefToSpec(CFG.brief, { seed: 42 });

/* BH-01 品类落地：brief 真的落到弹幕生存字段，时长在 30–60s */
gate(
  "BH-01",
  "品类落地（弹幕生存，不被压成跑酷/塔防/竞技场）",
  spec.meta.genre === "bullet-hell" &&
    spec.meta.duration >= CFG.minDuration &&
    spec.meta.duration <= CFG.maxDuration &&
    spec.enemy.boss.hp > 0 &&
    spec.player.fire.rate > 0,
  `genre=${spec.meta.genre}；时长 ${spec.meta.duration}s；Boss 血量 ${spec.enemy.boss.hp}；开火速率 ${spec.player.fire.rate}s；specHash=${specHash(spec)}`,
);

/* BH-02 五个种子 AI 全部存活满时长，HP > 0 */
const runs = CFG.seeds.map((s) => runGame(spec, s));
const allWon = runs.every((r) => r.phase === "won");
const allAlive = runs.every((r) => r.hp > 0);
gate(
  "BH-02",
  "AI 存活满时长（5 种子全 win，HP > 0）",
  allWon && allAlive,
  runs.map((r) => `seed ${r.seed}: ${r.phase} t=${r.time}s hp=${r.hp}`).join("；"),
);

/* BH-03 击杀达标：每局击杀 ≥ 30 */
const killsOK = runs.every((r) => r.kills >= CFG.minKills);
gate(
  "BH-03",
  "击杀达标（每局 kills ≥ 30）",
  killsOK,
  `击杀 ${runs.map((r) => r.kills).join("/")}（阈值 ${CFG.minKills}）；命中 ${runs.map((r) => r.hits).join("/")}；子弹 ${runs.map((r) => r.shots).join("/")}`,
);

/* BH-04 数值有限：坐标 / 血量 / 分数不出现 NaN / Infinity */
const finiteOK = runs.every((r) =>
  [r.x, r.y, r.hp, r.score, r.kills, r.time].every(Number.isFinite),
);
gate(
  "BH-04",
  "数值有限（坐标/血量/分数无 NaN、无 Infinity）",
  finiteOK,
  runs.map((r) => `seed ${r.seed}: (${r.x},${r.y}) hp=${r.hp} score=${r.score}`).join("；"),
);

/* BH-05 阶段变化：Boss 在配置时点之后真的出场，后期有敌弹 */
const bossSim = createSim(spec, { seed: 42 });
let bossSeen = false;
let lateBullets = 0;
let guard = 0;
while (bossSim.phase === "playing" && guard < 60 * 60) {
  stepGame(bossSim, 1 / 60, botInput(bossSim));
  if (bossSim.bossSpawned) bossSeen = true;
  if (bossSim.t > spec.boss.at + 1) lateBullets = bossSim.ebullets.length;
  guard += 1;
}
gate(
  "BH-05",
  "阶段变化（Boss 按时出场，压场阶段有弹幕）",
  bossSeen && lateBullets > 0,
  `Boss 出场=${bossSeen}；Boss 时点 ${spec.boss.at}s；压场阶段场上敌弹 ${lateBullets} 发；终局 phase=${bossSim.phase}`,
);

/* BH-06 确定性：同种子三次同指纹，不同种子指纹不同 */
const d1 = runGame(spec, 42).hash;
const d2 = runGame(spec, 42).hash;
const d3 = runGame(spec, 42).hash;
const dOther = runGame(spec, 104).hash;
gate(
  "BH-06",
  "确定性（同种子三次同指纹 / 换种子换指纹）",
  d1 === d2 && d2 === d3 && d1 !== dOther,
  `seed42 三次 ${d1}/${d2}/${d3}；seed104 ${dOther}`,
);

/* BH-07 单局时长落在 30–60s 区间 */
const durOK = runs.every((r) => r.time >= CFG.minDuration && r.time <= CFG.maxDuration);
gate(
  "BH-07",
  "单局时长合法（30–60s，目标约 45s）",
  durOK,
  `终局用时 ${runs.map((r) => r.time).join("/")}s（区间 [${CFG.minDuration}, ${CFG.maxDuration}]）`,
);

/* ---------- 汇总 ---------- */
const fails = results.filter((r) => !r.pass);
const report = {
  schema: "playsmith.bh-verdict/1",
  generatedAt: new Date().toISOString(),
  engine: "node:vm 纯逻辑运行时（无浏览器、无 DOM）",
  brief: CFG.brief,
  specHash: specHash(spec),
  spec: {
    genre: spec.meta.genre,
    duration: spec.meta.duration,
    seed: spec.meta.seed,
    bossAt: spec.boss.at,
    playerHp: spec.player.hp,
  },
  seeds: CFG.seeds,
  runs: runs.map((r) => ({
    seed: r.seed, phase: r.phase, time: r.time, hp: r.hp,
    kills: r.kills, shots: r.shots, hits: r.hits, score: r.score, hash: r.hash,
  })),
  deterministic: {
    sameSeed: [d1, d2, d3],
    sameSeedEqual: d1 === d2 && d2 === d3,
    otherSeed: dOther,
    differentSeedDiffers: d1 !== dOther,
  },
  gates: results,
  pass: results.length - fails.length,
  total: results.length,
  allPass: fails.length === 0,
};

mkdirSync(dirname(CFG.out), { recursive: true });
writeFileSync(CFG.out, renderMd(report), "utf8");
writeFileSync(CFG.out.replace(/\.md$/, ".json"), JSON.stringify(report, null, 2) + "\n", "utf8");

for (const r of results) {
  console.log(`[bh] ${r.id} ${r.pass ? "PASS" : "FAIL"}  ${r.name} — ${r.detail}`);
}
console.log(`[bh] ${report.pass} PASS / ${fails.length} FAIL → ${CFG.out}`);
process.exit(report.allPass ? 0 : 1);

function renderMd(rep) {
  const L = [];
  L.push("# 弹幕生存闸门验收报告 · BH");
  L.push("");
  L.push(`- brief：${rep.brief}`);
  L.push(`- specHash：${rep.specHash}｜genre：${rep.spec.genre}｜时长 ${rep.spec.duration}s｜Boss 时点 ${rep.spec.bossAt}s`);
  L.push(`- 种子：${rep.seeds.join(", ")}`);
  L.push("");
  L.push("| 闸门 | 项目 | 结果 | 证据 |");
  L.push("| --- | --- | --- | --- |");
  for (const g of rep.gates) {
    L.push(`| ${g.id} | ${g.name} | ${g.pass ? "PASS" : "FAIL"} | ${g.detail} |`);
  }
  L.push("");
  L.push("## 逐种子终局");
  L.push("");
  L.push("| seed | phase | time(s) | HP | kills | shots | hits | score | hash |");
  L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of rep.runs) {
    L.push(`| ${r.seed} | ${r.phase} | ${r.time} | ${r.hp} | ${r.kills} | ${r.shots} | ${r.hits} | ${r.score} | ${r.hash} |`);
  }
  L.push("");
  L.push(`## 确定性`);
  L.push("");
  L.push(`- 同种子 42 三次：${rep.deterministic.sameSeed.join(" / ")}（相等：${rep.deterministic.sameSeedEqual}）`);
  L.push(`- 不同种子 104：${rep.deterministic.otherSeed}（与 seed42 不同：${rep.deterministic.differentSeedDiffers}）`);
  L.push("");
  L.push(`合计：${rep.pass} PASS / ${rep.total - rep.pass} FAIL`);
  return L.join("\n") + "\n";
}
