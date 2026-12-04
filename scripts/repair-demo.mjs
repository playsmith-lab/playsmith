#!/usr/bin/env node
/**
 * repair-demo.mjs — 有界修复的可复跑演示。
 *
 * 这不是“AI 自动改代码”。它是一个被故意弄坏的 NPC 规格，加上 4 个只动数字的补丁，
 * 每个补丁都必须用同一套确定性模拟器复跑，分数不升就回滚。产物：
 *   evidence/workbench/repair-report.json
 *   workbench/design/repair-ledger.md
 *
 * 用法：
 *   node scripts/repair-demo.mjs
 *   node scripts/repair-demo.mjs --json
 *   node scripts/repair-demo.mjs --out evidence/workbench/repair-report.json
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { simulate } from "../skills/playsmith-workbench/scripts/npc-core.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const specPath = path.join(root, "skills", "playsmith-workbench", "fixtures", "npc-spec.json");
const args = process.argv.slice(2);
const get = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};
const json = args.includes("--json");
const out = path.resolve(get("out", path.join(root, "evidence", "workbench", "repair-report.json")));
const ledgerPath = path.join(root, "workbench", "design", "repair-ledger.md");

const fixture = JSON.parse(fs.readFileSync(specPath, "utf8"));

/** Deep clone without relying on structuredClone being present in older runtimes. */
function clone(x) {
  return JSON.parse(JSON.stringify(x));
}

/** A deliberately broken spec: three independent defects, not one magic number. */
function brokenSpec() {
  const s = clone(fixture);
  const guard = s.npcs.find((n) => n.id === "guard-01");
  const ambusher = s.npcs.find((n) => n.id === "ambusher-01");
  const support = s.npcs.find((n) => n.id === "support-01");
  guard.attack.telegraph = 0.1;
  guard.attack.damage = 14;
  ambusher.perception.range = 70;
  support.speed = 20;
  return s;
}

/**
 * A transparent, deterministic score. It is not a "fun score"; it is a repair
 * objective built from the same P0/P1 issues the gate already uses, plus the
 * distance from the fixture's intended 56 damage band. A patch may only stay
 * if it improves this number.
 */
function score(m) {
  const issues = m.diagnosis.issues;
  const p0 = issues.filter((i) => i.severity === "P0").length;
  const p1 = issues.filter((i) => i.severity === "P1").length;
  const s = m.diagnosis.summary;
  const value =
    100 -
    p0 * 35 -
    p1 * 4 -
    s.unfair * 10 -
    Math.max(0, s.stuckRatio - 0.12) * 120 -
    Math.max(0, 0.5 - s.coverage) * 50 -
    Math.abs(m.playerDamage - 56) * 0.4;
  return {
    value: Math.round(value * 10) / 10,
    p0,
    p1,
    verdict: m.diagnosis.verdict,
    playerDamage: m.playerDamage,
    stuckRatio: s.stuckRatio,
    coverage: s.coverage,
    unfair: s.unfair,
    issues: issues.map((i) => `${i.severity}:${i.code}`),
  };
}

function run(spec) {
  const m = simulate(spec);
  return { m, score: score(m) };
}

const rounds = [];
let current = brokenSpec();
let best = run(current);

const patches = [
  {
    round: 1,
    hypothesis: "guard 的 0.10s 前摇没有反应窗口；把前摇抬到 0.26s，先消掉 P0。",
    apply(s) {
      s.npcs.find((n) => n.id === "guard-01").attack.telegraph = 0.26;
    },
  },
  {
    round: 2,
    hypothesis: "support 的移动速度 20 会制造卡住；恢复到 fixture 的 78。",
    apply(s) {
      s.npcs.find((n) => n.id === "support-01").speed = 78;
    },
  },
  {
    round: 3,
    hypothesis: "ambusher 的视距 70 让它整局看不到玩家；恢复到 220，恢复状态覆盖。",
    apply(s) {
      s.npcs.find((n) => n.id === "ambusher-01").perception.range = 220;
    },
  },
  {
    round: 4,
    hypothesis: "guard 的伤害 14 把 60 秒 DPS 推得太高；恢复到 7。",
    apply(s) {
      s.npcs.find((n) => n.id === "guard-01").attack.damage = 7;
    },
  },
  {
    round: 5,
    hypothesis: "反例：把 support 伤害从 4 抬到 20，看“更刺激”是不是真的更好。",
    apply(s) {
      s.npcs.find((n) => n.id === "support-01").attack.damage = 20;
    },
  },
  {
    round: 6,
    hypothesis: "0.26s 只够消掉 P0；恢复到 fixture 的 0.45s，把 60 秒承伤拉回 56 的基线带。",
    apply(s) {
      s.npcs.find((n) => n.id === "guard-01").attack.telegraph = 0.45;
    },
  },
];

for (const patch of patches) {
  const before = best;
  const candidate = clone(current);
  patch.apply(candidate);
  const after = run(candidate);
  const accepted = after.score.value > before.score.value;
  if (accepted) current = candidate;
  rounds.push({
    round: patch.round,
    hypothesis: patch.hypothesis,
    patch: patch.apply.toString().replace(/\s+/g, " ").trim(),
    before: before.score,
    after: after.score,
    accepted,
    reason: accepted
      ? `score ${before.score.value} → ${after.score.value}，保留。`
      : `score ${before.score.value} → ${after.score.value}，没有提升，回滚。`,
  });
  best = accepted ? after : before;
}

const final = run(current);
const report = {
  schema: "playsmith.repair/1",
  target: "skills/playsmith-workbench/fixtures/npc-spec.json",
  method: "deterministic NPC simulation + one bounded numeric patch per round + rollback on regression",
  specHash: hash(JSON.stringify(fixture)),
  brokenSpecHash: hash(JSON.stringify(brokenSpec())),
  finalSpecHash: hash(JSON.stringify(current)),
  initial: rounds.length ? rounds[0].before : best.score,
  final: final.score,
  rounds,
  accepted: rounds.filter((r) => r.accepted).length,
  rejected: rounds.filter((r) => !r.accepted).length,
  verdict: final.m.diagnosis.verdict,
  note: "This is a repair-policy demo, not an LLM coding agent. It proves the loop can reject a patch; it does not prove an arbitrary model can write one.",
};

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(report, null, 2));

const ledger = [
  "# Repair Ledger · bounded numeric repair",
  "",
  `Target: \`${report.target}\``,
  `Initial score: **${report.initial.value}** · Final score: **${report.final.value}** · Verdict: **${report.verdict}**`,
  "",
  "| round | hypothesis | before | after | accepted |",
  "|---:|---|---:|---:|:---:|",
  ...rounds.map((r) => `| ${r.round} | ${r.hypothesis} | ${r.before.value} | ${r.after.value} | ${r.accepted ? "YES" : "NO · rollback"} |`),
  "",
  "Rule: one hypothesis, one numeric patch, one re-run. A patch that does not improve the score is rolled back; it is not kept because it sounds plausible.",
  "",
  `Evidence: \`${path.relative(root, out).replaceAll("\\", "/")}\``,
  "",
].join("\n");
fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
fs.writeFileSync(ledgerPath, ledger);

if (json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("");
  console.log("PLAYSMITH REPAIR DEMO · bounded numeric repair");
  console.log(`target: ${report.target}`);
  console.log(`initial ${report.initial.value} → final ${report.final.value} · verdict ${report.verdict}`);
  console.log("");
  console.log("round  before  after  accepted  hypothesis");
  for (const r of rounds) {
    console.log(`${String(r.round).padEnd(5)}  ${String(r.before.value).padEnd(6)}  ${String(r.after.value).padEnd(5)}  ${(r.accepted ? "YES" : "NO").padEnd(8)}  ${r.hypothesis}`);
  }
  console.log("");
  console.log(`accepted ${report.accepted} / rejected ${report.rejected} · wrote ${path.relative(root, out)}`);
  console.log(`ledger: ${path.relative(root, ledgerPath)}`);
}

process.exit(report.verdict === "PASS" && report.accepted > 0 ? 0 : 1);

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
