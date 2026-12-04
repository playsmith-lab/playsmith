# PLAYSMITH 4.1 · 玩匠

**一句话 → 先判品类 → 再选运行时 → 试玩 → 闸门 → 单文件游戏。**

- 在线入口：https://playsmith-lab.github.io/playsmith/
- Release：https://github.com/playsmith-lab/playsmith/releases/tag/v4.1.0
- 技能包直链：https://github.com/playsmith-lab/playsmith/releases/download/v4.1.0/playsmith-4.1.skill

4.1 是把 Foundry（竞技场生成）、第二条跑酷运行时、Workbench（Game Contract / NPC 模拟 / 五函数探针）三条线合流后的版本。核心 `arena-runtime.mjs`、`gates.mjs`、`runner.mjs` 未改。

## 这个仓库里有什么

| 文件 | 说明 |
| --- | --- |
| `index.html` | 4.1 单文件发布页，内嵌跑酷试玩、Workbench 与三套闸门证据，双击可开 |
| `playsmith-4.1.skill` | 完整技能包：源码、运行时、闸门、Workbench、测试、证据、文档（1.94MB / 490 条目） |
| `PLAYSMITH-4.1-REVIEW.md` | 合流评审：89 / 100，保守 86 |
| `PLAYSMITH-4.1-HANDOFF.md` | 交接单：发布记录、P1–P2、未关闭边界 |
| `PLAYSMITH-NOTES-v9.0.md` | 4.1 创作手记：决策、两个数字修正、页面 `</body>` bug |
| `PLAYSMITH-NOTES-v9.0.docx` | 同一份手记的 Word 版 |
| `TEST-REPORT-4.1.txt` | 四套验收原始输出（9 / 21 / 17 / 8） |
| `PLAYSMITH-4.1-RELEASE-NOTES.md` | v4.1.0 Release 描述 |

## 30 秒验收

下载 `playsmith-4.1.skill`，解压后进入 `playsmith-4.1/`：

```bash
npm run verify              # 9 PASS / 0 FAIL / 0 SKIP
npm test                    # 21/21 组通过
npm run verify:workbench    # 17 PASS / 0 FAIL
npm run parkour             # 8 PASS / 0 FAIL
```

不需要 `npm install`：仓库零 npm 依赖。通用探针与 Creator Console 自检可选 `playwright-core` + Chromium；没有 Chromium 时 `verify:workbench` 自动降级 fixture/static。

## 分数口径

- 对外：**89 / 100**（实用 26 + AI 21 + 工程 24 + 开源 9 + 手记 9）。
- 保守：**86 / 100**（25 + 20 + 23 + 9 + 9）。
- 这是作者侧复评，不是赛事官方分。

90+ 的四条边界一条都没关闭：compile 多品类、0.5B 在环 ≥3/5、真机 GX10、视觉抬一档。所以不写 90+。

## 已知边界

- 只有两条真运行时：arena 与跑酷；compile 不是“任意品类生成器”。
- 塔防 / 弹幕是模板；跑酷只有横版。
- 闸门只证明“不至于没法玩”，不证明“好玩”。
- 没有物理 GX10；0.5B 在环仍 0/5；视觉仍是极简几何。
- 开源采用仍很少：1 star / 0 fork（截至 v4.1.0 发布时）。

## 利益冲突

作者是 ModelScope `mmjmmj` 账号持有人；正式参赛评审需回避自评。

## 许可

代码与文档以 MIT 协议开源，见 `LICENSE`。
