#!/usr/bin/env node
/**
 * PLAYSMITH Game Contract composer.
 *
 * It does not write the game. It writes the contract the game must satisfy:
 * scope, loop, verbs, non-goals, metrics, probe hooks and acceptance gates.
 * A model can write code against a contract. It cannot negotiate with one.
 *
 *   node game-contract.mjs --brief "做一个三人小队守一波波怪" --engine three
 *   node game-contract.mjs --brief "..." --engine godot --out design/game-contract.md
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const brief = get("brief", "");
const engine = get("engine", "canvas");
const out = get("out", "");
const json = args.includes("--json");
if (!brief) { console.error('need --brief "..."'); process.exit(2); }

const text = brief.toLowerCase();
const rules = [
  ["shooter", ["射击", "枪", "fps", "tps", "shoot", "弹幕", "bullet", "第一人称", "第三人称"]],
  ["platformer", ["平台", "跳跃", "platform", "jump", "跑酷", "登顶"]],
  ["puzzle", ["解谜", "puzzle", "推箱", "机关", "谜题"]],
  ["tower-defense", ["塔防", "tower", "守塔", "防线", "一波", "波次", "怪"]],
  ["rpg", ["rpg", "角色扮演", "剧情", "对话", "支线", "叙事"]],
  ["survival", ["生存", "survival", "种田", "建造", "采集"]],
  ["racing", ["赛车", "竞速", "race", "驾驶", "赛道"]],
  ["rhythm", ["音游", "节奏", "rhythm", "音乐", "判定"]],
  ["sandbox", ["沙盒", "sandbox", "开放世界", "自由建造"]],
  ["action-arena", ["竞技场", "arena", "清怪", "刷怪", "roguelike", "肉鸽", "三人小队"]],
];
const hit = rules.find(([, words]) => words.some((w) => text.includes(w)));
const genre = hit ? hit[0] : "unsupported";
const supported = new Set(["action-arena", "shooter", "survival"]);
const scope = supported.has(genre) ? "single-session" : "adapter-required";
const profile = getProfiles()[genre] || getProfiles().unsupported;
const contract = {
  schema: "playsmith.game-contract/1",
  brief,
  engine,
  genre,
  scope,
  status: scope === "single-session" ? "ready-for-prototype" : "needs-engine-adapter",
  loop: profile.loop,
  verbs: profile.verbs,
  nonGoals: profile.nonGoals,
  metrics: profile.metrics,
  probe: {
    contract: "window.__PS_PROBE__ = { version, reset(seed), step(action), snapshot(), metrics() }",
    seeds: 3,
    steps: 1800,
    fixedDt: "1/60",
    required: ["no pageerror", "no NaN", "same seed => same trace", "at least one score/progress signal"],
  },
  acceptance: [
    "P0: 可启动、可操作、无未捕获异常",
    "P0: 3 seeds × 1800 steps 无 NaN，同 seed 轨迹哈希一致",
    "P0: 没有 2 秒以上的完全静止（除非设计为等待状态）",
    "P1: NPC 至少覆盖 3 个状态；攻击前摇 ≥ 0.25s",
    "P1: 玩家在首 30 秒内至少能做 3 次有意义的决策",
    "P1: 单局 60–180 秒；首 10 秒内出现核心动词",
  ],
  openQuestions: [
    "谁在什么时候失败？失败是否可归因？",
    "玩家的第一分钟具体在重复哪个动作？",
    "NPC 的哪个状态最难测试？先为它写一个 probe。",
  ],
};
if (json) console.log(JSON.stringify(contract, null, 2));
else {
  const md = render(contract);
  if (out) { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, md); console.log(`wrote ${out}`); }
  else console.log(md);
}

function render(c) {
  return `# Game Contract · ${c.genre}

> ${c.brief}

- **engine**: ${c.engine}
- **scope**: ${c.scope}
- **status**: ${c.status}

## Loop

${c.loop.map((x, i) => `${i + 1}. ${x}`).join("\n")}

## Verbs

${c.verbs.map((x) => `- ${x}`).join("\n")}

## Non-goals

${c.nonGoals.map((x) => `- ${x}`).join("\n")}

## Numbers to lock before code

| metric | target | why |
|---|---|---|
${c.metrics.map((m) => `| ${m.name} | ${m.target} | ${m.why} |`).join("\n")}

## Probe contract

\`\`\`js
${c.probe.contract}
\`\`\`

- seeds: ${c.probe.seeds}
- steps: ${c.probe.steps} at ${c.probe.fixedDt}
- required: ${c.probe.required.join("; ")}

## Acceptance gates

${c.acceptance.map((x) => `- [ ] ${x}`).join("\n")}

## Questions the model must answer before coding

${c.openQuestions.map((x) => `- [ ] ${x}`).join("\n")}
`;
}

function getProfiles() { return {
  "action-arena": {
    loop: ["进入场地，读敌人类型", "用移动/冲刺/攻击做第一次交换", "清一波，选一个升级", "在压力上升时决定保守或贪婪"],
    verbs: ["移动（8 向）", "冲刺（有冷却）", "攻击（有节奏）", "选择升级（波次间）"],
    nonGoals: ["不做联机", "不做完整剧情树", "不做开放世界"],
    metrics: [
      { name: "首局时长", target: "90–150s", why: "足够暴露循环，不拖到疲劳" },
      { name: "首次受伤", target: "8–20s", why: "让玩家理解威胁，而不是被秒" },
      { name: "升级选择", target: "每 45–60s 一次", why: "给节奏一个可预期的峰" },
      { name: "同屏敌人", target: "12–28", why: "可读性优先于数量" },
    ],
  },
  shooter: {
    loop: ["寻找掩体/视角", "交换火力", "推进或撤退", "在波次间换装"],
    verbs: ["移动", "瞄准", "射击", "换弹/技能", "掩体"],
    nonGoals: ["不做写实军事模拟", "不做 32 人联机", "不手写 3D 数学库"],
    metrics: [
      { name: "TTK", target: "0.6–1.4s", why: "让命中有反馈，让失误可修正" },
      { name: "首杀", target: "< 15s", why: "首分钟必须给一次明确胜利" },
      { name: "弹药压力", target: "每 8–12 发一次换弹", why: "制造节奏，不制造空窗" },
    ],
  },
  survival: {
    loop: ["采集", "把资源变成能力", "撑过夜晚/事件", "决定下一次冒险"],
    verbs: ["移动", "采集", "制作", "建造", "战斗"],
    nonGoals: ["不做无限地图", "不做 100 小时内容", "不做复杂经济模拟"],
    metrics: [
      { name: "首个可造物", target: "< 90s", why: "让循环闭环出现" },
      { name: "夜晚压力", target: "第 3–5 分钟", why: "给准备阶段一个 deadline" },
      { name: "资源种类", target: "3–5", why: "小模型和玩家都能记住" },
    ],
  },
  platformer: {
    loop: ["读地形，决定第一跳", "用跳跃/冲刺越过障碍", "在检查点恢复或冒险", "在 3 分钟内登顶"],
    verbs: ["移动", "跳跃", "冲刺", "检查点重试"],
    nonGoals: ["不做开放世界", "不做战斗树", "不手写 3D 物理"],
    metrics: [
      { name: "首跳", target: "< 5s", why: "核心动词必须立即出现" },
      { name: "单次失败", target: "< 3s 回到可操作状态", why: "失败要快，学习才快" },
      { name: "单局时长", target: "90–180s", why: "一次完整的节奏" },
    ],
  },
  puzzle: {
    loop: ["观察规则", "做一个可逆操作", "看到结果", "用结果推翻假设"],
    verbs: ["移动", "推/拉", "旋转/切换", "重置"],
    nonGoals: ["不做随机谜题", "不做战斗", "不做长剧情"],
    metrics: [
      { name: "首个可解谜题", target: "< 60s", why: "先让玩家理解规则" },
      { name: "重置成本", target: "< 0.5s", why: "试错必须便宜" },
      { name: "每关新规则", target: "1", why: "小模型和玩家都能记住" },
    ],
  },
  "tower-defense": {
    loop: ["读路线", "放塔/升级", "撑过一波", "用收入补下一波"],
    verbs: ["放置", "升级", "出售", "加速/暂停"],
    nonGoals: ["不做无限波", "不做联机", "不做 3D 地形"],
    metrics: [
      { name: "首座塔", target: "< 10s", why: "先让循环转起来" },
      { name: "波次间隔", target: "8–15s", why: "给决策留时间" },
      { name: "失败可归因", target: "漏怪/经济/布局", why: "输要输得明白" },
    ],
  },
  rpg: {
    loop: ["接一个目标", "在场景里做一次取舍", "用对话/战斗改变关系", "回到世界看后果"],
    verbs: ["移动", "对话", "选择", "战斗/技能"],
    nonGoals: ["不做 40 小时内容", "不做完整配音", "不做开放世界"],
    metrics: [
      { name: "首个选择", target: "< 60s", why: "RPG 的核心是选择" },
      { name: "选择后果", target: "至少 1 个可见变化", why: "让选择有重量" },
      { name: "单章时长", target: "10–20min", why: "可测试的叙事单元" },
    ],
  },
  racing: {
    loop: ["读弯道", "刹车/走线", "出弯加速", "刷新一圈"],
    verbs: ["油门", "刹车", "转向", "漂移/氮气"],
    nonGoals: ["不做车辆模拟器", "不做开放世界", "不做联机"],
    metrics: [
      { name: "首圈", target: "< 45s", why: "快速进入节奏" },
      { name: "失控恢复", target: "< 1.5s", why: "失误不应终结体验" },
      { name: "圈速方差", target: "< 8%", why: "让技术进步可感知" },
    ],
  },
  rhythm: {
    loop: ["听拍", "按键", "看判定", "连段/修正"],
    verbs: ["点击/按键", "长按", "滑动", "校准"],
    nonGoals: ["不做曲库平台", "不做联机", "不做 3D 演出"],
    metrics: [
      { name: "音频延迟", target: "< 50ms", why: "判定必须跟手" },
      { name: "首个判定", target: "< 10s", why: "先让玩家听到反馈" },
      { name: "判定窗口", target: "±80ms", why: "可读的容错" },
    ],
  },
  sandbox: {
    loop: ["观察资源", "搭一个东西", "测试它", "修改或扩展"],
    verbs: ["移动", "放置", "拆除", "切换工具"],
    nonGoals: ["不做无限地图", "不做多人", "不做完整物理"],
    metrics: [
      { name: "首个可放置物", target: "< 30s", why: "先让创造发生" },
      { name: "撤销成本", target: "< 0.5s", why: "试错必须便宜" },
      { name: "可测目标", target: "1 个", why: "沙盒也需要一个验收场景" },
    ],
  },
  unsupported: {
    loop: ["停止：这个类型需要先补适配器", "定义缺失的输入/状态/探针", "写一个最小测试场景", "回到 Layer A 重新立契约"],
    verbs: ["TBD（先补适配器）"],
    nonGoals: ["不把类型偷换成竞技场", "不写一个假的‘通用’运行时", "不先做美术"],
    metrics: [
      { name: "适配器", target: "5 个函数", why: "没有状态就没有测试" },
      { name: "最小场景", target: "1 个", why: "先证明能跑" },
      { name: "类型保真", target: "是", why: "不能把塔防做成竞技场" },
    ],
  },
};
}
