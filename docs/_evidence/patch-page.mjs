import fs from "node:fs";

const p = "page/index-4.0.html";
let s = fs.readFileSync(p, "utf8");

const reps = [
  ["0.5B 52 分 → 1.5B 100 分；22 次定向变异；20/20 briefs", "0.5B 52 分 → 1.5B 100 分；23 次定向变异；6 条 brief 全路由"],
  ["<b>22</b><span>定向变异审计闸门本身</span>", "<b>23</b><span>定向变异审计闸门本身</span>"],
  ["<b>20/20</b><span>不同 brief 全部到 100</span>", "<b>4/4</b><span>品类路由有合同/模板</span>"],
  ["22 次定向变异里有 10 个没被闸门抓住——7 个让人死得更快，3 个让游戏更简单", "23 次定向变异里有 11 个没被闸门抓住——7 个让人死得更快，4 个让游戏更简单"],
  ["所以 PLAYSMITH 只做单局竞技场：弹幕、割草、生存、一命。范围窄到可以在一屏里说清楚，也窄到可以被 27 局真实试玩、10 项硬闸门、最多 4 轮有界修复完整覆盖。", "所以 PLAYSMITH 4.0 把“生成”和“模板”分开：竞技场继续走一句话生成，塔防/平台/弹幕走模板 + 合同 + 专属闸门；未知品类只出合同，不冒充。"],
  ["27 局试玩 → 一局能跑、能测、能验收的游戏，只覆盖 arena 一套玩法。", "27 局试玩 → 一局能跑、能测、能验收的游戏；arena 走生成，塔防/平台/弹幕走模板，未知品类只出合同。"],
  ["22 次定向变异、20/20 条 brief 到 100", "23 次定向变异、6 条 brief 全路由"],
  ["22 directional mutations, 20/20 briefs to 100", "23 directional mutations, 6 briefs routed"],
  ["0.5B 52 points → 1.5B 100 points; 22 directed mutations; 20/20 briefs", "0.5B 52 points → 1.5B 100 points; 23 directed mutations; 6 briefs routed"],
  ["22 mutations, 10 slips through the net", "23 mutations, 11 slips through the net"],
  ["0.5B 52 分被拒发、22 次变异 10 个漏网、一次误判拆卡、未完成的对照实验——都在手记里，没有删。", "0.5B 52 分被拒发、23 次变异 11 个漏网、一次误判拆卡、未完成的对照实验——都在手记里，没有删。"],
  ["Of the 22 directional mutations, 10 were not caught by the gates - 7 made people die faster and 3 made the game simpler", "Of the 23 directional mutations, 11 were not caught by the gates - 7 made people die faster and 4 made the game simpler"]
];

let total = 0;
for (const [a, b] of reps) {
  let c = 0, i = 0;
  while ((i = s.indexOf(a, i)) >= 0) { c++; i += a.length; }
  s = s.split(a).join(b);
  total += c;
  console.log(`${c}x ${a.slice(0, 46)}`);
}
fs.writeFileSync(p, s, "utf8");
console.log(`TOTAL_REPLACEMENTS=${total}`);
