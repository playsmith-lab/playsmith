# 评分口径（scoring）

本文件是 PLAYSMITH 4.1 对外 / 对内打分的唯一口径。所有页面、参赛稿、交接单、评审引用这里的数字；分项证据指针见 `../PLAYSMITH-4.1-90分证据账本.md`。

## 1. 4.1 分项

| 维度 | 4.1（内部复评） | 保守 | 满分 | 加分依据（证据路径） |
| --- | ---: | ---: | ---: | --- |
| 实用 | 27 / 30 | 27 | 30 | 3.0 基线 24 → 27（+3）：第 4 个成品 NEON BARRAGE 是第三条真运行时（spec 生成 + 闸门 import）；`playables/gates.mjs` 4/4、`evidence/playables-gate.json` |
| AI 原生 | 21 / 25 | 21 | 25 | 3.0 基线 19 → 21（+2）：brief→HTML 统一入口（`tools/brief-to-playable.mjs` 三路由、`skills/playsmith-brief-to-playable/SKILL.md`）+ 负结果披露（`evidence/model-inloop-local-05b-n5.json/.md`、`evidence/model-inloop-local-05b-constrained.json/.md`、`evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`、`evidence/model-inloop-grammar-fix.md`）。AI 加分不来自模型通过率 |
| 工程 | 25 / 25 | 25 | 25 | 3.0 基线 22 → 25（+3）：3D 确定性（`evidence/determinism-3d.md`）+ 22 组测试 / 10 项 verify（`docs/ACCEPTANCE-4.1.md`）+ 解包复跑（`docs/_evidence/package-unpack-check-4.1.json`）+ CI workflow（`.github/workflows/ci.yml`，未执行） |
| 开源 | 9 / 10 | 9 | 10 | 3.0 基线 9 → 9（0）：仍无外部采用证据 |
| 创作手记 | 9.5 / 10 | 9.5 | 10 | 3.0 基线 9 → 9.5（+0.5）：量化差异节 + 账本摘要（`PLAYSMITH-创作手记-v9.0.md`、账本 md） |
| **合计** | **91.5** | **90** | 100 | `(27+21+25+9+9.5)=91.5`；保守 = 91.5 − 1.5（CI 未执行 0.5 + 无外部采用 1.0），不再重复扣 |

- **对外口径**：写 **91 / 保守 90**；91.5 只在账本与评审内部出现，不作对外分。
- **保守扣法**：只扣 CI 未执行 0.5、无外部采用 1.0；0.5B 失败、无真机、视觉极简已在维度内扣分，不重复扣。
- 不写 95，不写 90+。

## 2. 历史基线（只作锚点，不参与本轮计分）

| 版本 | 分数 | 说明 |
| --- | --- | --- |
| PLAYSMITH 3.0 | **83.0**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9） | 官方评分表基线；旧文档误记 81，已更正为 83.0 |
| GSP 1.2 | **84.5**（实用 27 / AI 20 / 工程 20 / 开源 9 / 手记 8.5） | 另一个作品的对照分，不是 PLAYSMITH 3.0 的 83.0；旧记 GSP=83 已更正，两者勿混 |
| PLAYSMITH 4.0 | 87 | 历史复评（旧口径，已更正） |
| 3.1（new-chat-7 线） | 88 | 自建基线（旧口径，已更正），不作现行分数 |
| 3.1（new-chat-6 线） | 95 | 自建基线（旧口径，已更正），不作现行分数 |

## 3. 90+ 的四条边界

以下任意一条未关闭，不写 90+：

| # | 边界 | 现状 |
| --- | --- | --- |
| 1 | compile 多品类 | **已关闭**（arena / 跑酷 / 弹幕三条 compiled runtime） |
| 2 | 0.5B 在环 ≥3/5 | **未关闭**（raw 0/5；constrained v2 0/5；1.5B v1 0/5、v2 1/5 为对照负证据） |
| 3 | 真机 GX10 benchmark | **未关闭**（仅预算预检） |
| 4 | 视觉抬一档 / 真人可玩性 | **未关闭**（极简几何，无真人测试数据） |

## 4. 禁止表述

- “90+”“95 分”“任意品类生成器”“真机 GX10 已验证”“0.5B 已跑通”“CI 通过”。
- 把 constrained / 1.5B 结果换算成 0.5B 成绩。
- 把预算预检写成真机 benchmark。
