# PLAYSMITH 4.1 · Release Notes

**Tag**：`v4.1.0`  
**日期**：2026-12-04  
**包**：`playsmith-4.1.skill`（2.93MB / 559 条目，ZIP + 顶层 `playsmith-4.1/` + `SKILL.md` + `references/`）

---

## 这次合了什么

4.1 以 4.0 为代码基线，叠加两条线：

- **new-chat-7 的跑酷**：`genre-router`、`parkour-runtime`、8 条跑酷闸门、`parkour-page`；platformer 从模板升级为第二条真运行时。
- **弹幕生存**：`bullet-hell-runtime`、7 条 Node 闸门 + 10 条浏览器深闸；弹幕成为第三条真运行时，第 4 个成品 NEON BARRAGE 实跑 4/4。
- **new-chat-6 的 Workbench**：Creator Console、`studio-server`、6 轮有界修复、live / fixture 双记录、17 项验收。

未改：`lib/arena-runtime.mjs`、`scripts/gates.mjs`、`scripts/runner.mjs`。arena 仍是 10 门、`specHash 92938d38`。

## 验收

| 命令 | 结果 |
| --- | --- |
| `npm run verify` | 10 PASS / 0 FAIL / 0 SKIP |
| `npm test` | 22/22 组通过 |
| `npm run verify:workbench` | 17 PASS / 0 FAIL |
| `npm run parkour` | 8 PASS / 0 FAIL |
| `npm run playables:check` | 4 成品 + 2 冒烟 PASS |
| 解包无 `node_modules` | 22/22 + 17/17（fixture/static） |

跑酷实测：老手 5/5，26.8–27.1s，推进 99%；新手 63%；加速带每局 4 次，峰值 858px/s；最大缺口 162px。

## 评分口径

按官方评分表同一把尺子：基线 3.0 = **83.0 / 100**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；内部复评 **91.5 / 100**（实用 27 / AI 21 / 工程 25 / 开源 9 / 手记 9.5），保守 **90**；对外 **91 / 保守 90**。  
不写 95，不写 90+。对照分 GSP 1.2=84.5（实用 27 / AI 20 / 工程 20 / 开源 9 / 手记 8.5）；历史分数 4.0=87、3.1(7)=88、3.1(6)=95 为旧口径快照，各自标注基线，不参与 4.1 现行计分。

## 边界

- arena + 跑酷 + 弹幕三条真运行时；塔防是模板；未知品类只出合同。
- 0.5B 在环 0/5；constrained v2 0/5；1.5B v1 0/5、v2 1/5（负证据）；历史单次样本不并入复测。
- GX10 是预算预检，不是真机。
- 视觉仍是极简几何；没有真人可玩性数据。
- 4.1 是作者侧合流复核；作者是 `mmjmmj` 账号持有人，正式参赛须披露并回避自评。

## 资产

- `playsmith-4.1.skill`：技能包
- `PLAYSMITH-4.1-合流评审.md`：完整评分与证据
- `docs/TEST-REPORT-4.1.txt`：四套验收原始输出
- `page/index.html`：发布页（也可由 Pages 自动部署）

