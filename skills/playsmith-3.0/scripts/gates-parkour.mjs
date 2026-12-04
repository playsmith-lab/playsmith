#!/usr/bin/env node
/**
 * gates-parkour.mjs — 平台跳跃 / 跑酷专属硬闸门（PLAYSMITH 3.1）
 *
 * 为什么单独一套：
 *   3.0 的十条闸门全部围绕 arena（波次、击杀、血量），跑酷没有波次也没有击杀，
 *   拿 arena 的闸门去验跑酷只会得到"全绿但不好玩"。这一套只验跑酷真正该成立的事：
 *   品类确实落地、老手能跑完、加速带真的加速、落地冲击分级、新手不卡死、
 *   同种子可复现、换种子换关卡、未实现品类明确拒绝。
 *
 * 与浏览器同一份运行时：本脚本 import 的 parkour-runtime.mjs 就是编译进 HTML 的那份源码。
 *
 * 用法:
 *   node scripts/gates-parkour.mjs
 *   node scripts/gates-parkour.mjs --brief "雨夜跑酷，收集光点，躲无人机，有加速带和落地冲击" --out evidence/parkour-verdict.md
 *
 * 退出码: 全部 PASS 退 0；任一 FAIL 退 1。
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  briefToSpec,
  runGame,
  buildLevel,
  specHash,
  seeds as seedList,
} from "../lib/parkour-runtime.mjs";
import { routeBrief } from "../lib/genre-router.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const skillRoot = join(here, "..");

const args = process.argv.slice(2);
const get = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};
const has = (k) => args.includes(`--${k}`);

const CFG = {
  brief: get(
    "brief",
    "雨夜霓虹小城里的跑酷，收集光点，躲开无人机，关卡要有加速带和落地冲击",
  ),
  out: resolve(get("out", join(skillRoot, "..", "..", "evidence", "parkour-verdict.md"))),
  seeds: seedList(42, 5),
  minProgress: 0.4, // 新手至少推进 40%
  minBoosts: 2,
  boostRatio: 1.4, // 加速带期间速度至少是基础速度的 1.4 倍
  minHardImpacts: 2,
  minSoftLandings: 3,
  maxStuckTicks: 90,
};

const results = [];
function gate(id, name, pass, detail) {
  results.push({ id, name, pass, detail });
}

/* ---------- PK-01 品类落地：brief 的诉求真的进了关卡字段 ---------- */
const spec = briefToSpec(CFG.brief);
const level = buildLevel(spec, spec.meta.seed);
const route = routeBrief(CFG.brief);
gate(
  "PK-01",
  "品类落地（跑酷 brief 不被编译成 arena）",
  route.genre === "platformer" &&
    spec.meta.genre === "platformer" &&
    level.pads.length > 0 &&
    level.drones.length > 0 &&
    level.coins.length > 0,
  `route=${route.genre}/${route.adapter}；spec.genre=${spec.meta.genre}；加速带 ${level.pads.length}、无人机 ${level.drones.length}、光点 ${level.coins.length}、平台 ${level.platforms.length}`,
);

/* ---------- PK-02 老手完赛：5 个种子全通 ---------- */
const veteranRuns = CFG.seeds.map((s) => runGame(spec, "veteran", s));
const wins = veteranRuns.filter((r) => r.status === "win");
gate(
  "PK-02",
  "老手完赛（5 种子全通）",
  wins.length === CFG.seeds.length,
  `${wins.length}/${CFG.seeds.length} 完赛；用时 ${veteranRuns.map((r) => r.time).join("/")}s；推进 ${veteranRuns.map((r) => Math.round((r.x / r.length) * 100) + "%").join("/")}`,
);

/* ---------- PK-03 加速带真的加速 ---------- */
const boostOK = veteranRuns.every(
  (r) => r.boosts >= CFG.minBoosts && r.maxSpeed >= spec.player.speed * CFG.boostRatio,
);
gate(
  "PK-03",
  "加速带生效（踩到计数 + 速度真的超基线）",
  boostOK,
  `每次踩到 ${veteranRuns.map((r) => r.boosts).join("/")} 条；峰值速度 ${veteranRuns.map((r) => r.maxSpeed).join("/")}px/s（基线 ${spec.player.speed}，阈值 ${Math.round(spec.player.speed * CFG.boostRatio)}）`,
);

/* ---------- PK-04 落地冲击分级：重落有反馈，轻落不误报 ---------- */
const hard = veteranRuns.reduce((n, r) => n + r.impacts.length, 0);
const soft = veteranRuns.reduce((n, r) => n + r.softLandings, 0);
const vySpread = new Set(veteranRuns.flatMap((r) => r.impacts.map((i) => Math.round(i.vy / 100))));
gate(
  "PK-04",
  "落地冲击分级（重落震屏 / 轻落不触发）",
  hard >= CFG.minHardImpacts && soft >= CFG.minSoftLandings && vySpread.size >= 2,
  `重落 ${hard} 次、轻落 ${soft} 次、冲击强度分 ${vySpread.size} 档（阈值 vy>${spec.rules.landImpact.minVy}）`,
);

/* ---------- PK-05 新手不卡死 ---------- */
const rookieRuns = CFG.seeds.map((s) => runGame(spec, "rookie", s));
const avgProgress =
  rookieRuns.reduce((n, r) => n + r.x / r.length, 0) / rookieRuns.length;
const worstStuck = Math.max(...rookieRuns.map((r) => r.maxStuckTicks));
gate(
  "PK-05",
  "新手不卡死（能推进、不原地抖）",
  avgProgress >= CFG.minProgress && worstStuck <= CFG.maxStuckTicks,
  `平均推进 ${Math.round(avgProgress * 100)}%（阈值 ${CFG.minProgress * 100}%）；最长停滞 ${worstStuck} tick（阈值 ${CFG.maxStuckTicks}）`,
);

/* ---------- PK-06 确定性：同种子一致 / 换种子换关卡 ---------- */
const a1 = runGame(spec, "veteran", 42);
const a2 = runGame(spec, "veteran", 42);
const b1 = runGame(spec, "veteran", 104);
gate(
  "PK-06",
  "确定性（同种子同指纹 / 换种子换指纹）",
  a1.hash === a2.hash && a1.hash !== b1.hash,
  `seed42 两次 ${a1.hash}/${a2.hash}；seed104 ${b1.hash}`,
);

/* ---------- PK-07 未实现品类明确拒绝 ---------- */
const td = routeBrief("做一个塔防：敌人从出怪口一波波来，建塔防守，别漏怪");
const vague = routeBrief("做个好玩的游戏");
const rejectOK =
  td.genre === "tower-defense" &&
  td.adapterRequired === true &&
  vague.genre === "unsupported" &&
  vague.adapter === "needs-genre-signal";
gate(
  "PK-07",
  "未实现品类明确拒绝（不拿 arena 冒充）",
  rejectOK,
  `塔防→${td.genre}/${td.adapter}；模糊→${vague.genre}/${vague.adapter}`,
);

/* ---------- PK-08 关卡结构合法：每一跳都在物理可达范围内 ---------- */
const maxGap = Math.max(
  ...level.platforms.slice(1).map((p, i) => p.x - (level.platforms[i].x + level.platforms[i].w)),
);
const maxRise = Math.max(
  ...level.platforms.slice(1).map((p, i) => level.platforms[i].y - p.y),
);
const jumpReach = spec.player.speed * 1.15 * ((2 * spec.player.jump) / spec.player.gravity);
gate(
  "PK-08",
  "关卡结构合法（缺口 / 抬升在可达范围内）",
  maxGap <= spec.level.gapMax + 2 && maxRise <= spec.level.stepUp + 2 && jumpReach > maxGap,
  `最大缺口 ${maxGap}px、最大抬升 ${maxRise}px、满速跳跃射程 ${Math.round(jumpReach)}px（上限 gap≤${spec.level.gapMax}、rise≤${spec.level.stepUp}）`,
);

/* ---------- 汇总 ---------- */
const fails = results.filter((r) => !r.pass);
const lines = [];
lines.push("# 跑酷专属闸门（PLAYSMITH 3.1）");
lines.push("");
lines.push(`brief：${CFG.brief}`);
lines.push(`specHash：${specHash(spec)}｜seed：${spec.meta.seed}｜关卡长 ${spec.level.length}px｜时长上限 ${spec.meta.duration}s`);
lines.push("");
lines.push("| 闸门 | 项目 | 结果 | 证据 |");
lines.push("|---|---|---|---|");
for (const r of results) {
  lines.push(`| ${r.id} | ${r.name} | ${r.pass ? "PASS" : "FAIL"} | ${r.detail} |`);
}
lines.push("");
lines.push(
  `合计：${results.length - fails.length} PASS / ${fails.length} FAIL${fails.length ? "（" + fails.map((f) => f.id).join("、") + "）" : ""}`,
);

const md = lines.join("\n") + "\n";
mkdirSync(dirname(CFG.out), { recursive: true });
writeFileSync(CFG.out, md, "utf8");

for (const r of results) {
  console.log(`[parkour] ${r.id} ${r.pass ? "PASS" : "FAIL"}  ${r.name} — ${r.detail}`);
}
console.log(`[parkour] ${results.length - fails.length} PASS / ${fails.length} FAIL → ${CFG.out}`);

process.exit(fails.length ? 1 : 0);

