# PLAYSMITH 4.1 · 合流评审

**日期**：2026-12-04
**复核人**：作者侧合流复核（作者是 `mmjmmj` 账号持有人，非独立评委）
**基线**：官方评分表 PLAYSMITH 3.0 = **83.0 / 100**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；GSP 1.2 = **84.5 / 100**（实用 27 / AI 20 / 工程 20 / 开源 9 / 手记 8.5），是另一个作品的对照分；83 为历史复核旧锚点，不与 GSP 1.2 混用。4.0 = 87 / 100（旧口径，已更正）。
**结论**：内部复评 **91.5 / 100**，保守口径 **90 / 100**；对外材料统一写 **91 / 保守 90**。91.5 不作对外分，不写 90+、不写 95。

---

## 1. 复核范围

本次复核覆盖仓库内所有本地可跑链路：arena 编译 + 10 门闸门、跑酷运行时 + 8 门、弹幕运行时 + 7 Node 门 + 10 浏览器深闸、塔防模板 4 门、Workbench 合同 / NPC / 探针 / GX10 预检、22 组离线测试、四个成品实跑与两条运行时冒烟。

复核依据是本轮实测记录与仓库文件，不引用历史交接单里未经复跑的结论。

## 2. 三套专项验收 + 成品实跑

### 2.1 arena（沿用 3.0 核心，未改引擎）

`--preset neon-requiem` 27 局，10 PASS；`specHash 92938d38`，HTML 463.5 KB；老手平均存活 180s（带 90–200s），平均命中率 42.7%（带 30–75%），最大 1 秒掉血 22（上限 40）。

### 2.2 跑酷（第二条 compiled 运行时）

8 门全过；老手 5/5 完赛，26.78–27.05s，推进 99%；加速带 4 次 / 局，峰值 858px/s；新手平均推进 63%；确定性 seed42 两次 `44841eec`，seed104 `d6a1ea69`；最大缺口 162px、抬升 71px、满射程 247px。

### 2.3 弹幕生存（第三条 compiled 运行时）

- Node 闸门 `gates-bh.mjs` **7/7**：品类落地、5 种子全 win、击杀 ≥30、数值有限、Boss 28s 出场压场、同种子三跑同指纹、单局 30–60s。
- 浏览器深闸 `gate-04.mjs` **10/10**：seed42 三次 `649f1b0a`，seed104 `3a13c6c0`；终态 45.02s / 44 击杀 / 94 HP（seed42）。
- 编译链路：`dist/bh.html` 37,484 B + `dist/bh.spec.json`，specHash `c7f04e61`，`--verify` 7/7；成品 `playables/04-bullet-hell.html` 37,537 B，spec 2,108 B。

### 2.4 成品与冒烟

`playables:check`：四个成品 **4/4 PASS**（`playables/gates.mjs`、`evidence/playables-gate.json`）；`runtime-smoke/` Three.js r187 / Phaser 3.90.0 **2/2 PASS**（冒烟只证明库能打进单文件跑起来，不是完整游戏）。

### 2.5 全量串跑

| 入口 | 结果 |
| --- | --- |
| `npm run verify` | **10 PASS / 0 FAIL** |
| `npm test` | **22/22 组通过，0 跳过** |
| `npm run verify:workbench` | **17 PASS / 0 FAIL** |
| `npm run parkour` | **8 PASS / 0 FAIL** |

## 3. 本地 0.5B 在环：未改善，FAIL 照实保留

N=5 raw **0/5，verdict=FAIL**；解析 3/5，repair 5/5 触发、0 次救回；平均修复 2.00 轮。constrained v2（修好 grammar 后）同样 **0/5**：解析 5/5，repair 5/5 触发、0 次救回，平均修复 2.00 轮。

失败类型（对照记录）：

- **形状类（grammar 可约束）**：不可序列化控制字符、截断、undefined 键、未闭合括号、残留尾部逗号、层级错位；
- **内容类（grammar 压不住）**：genre 取值不在枚举、标题汉字数超限、动词形态错误、metric target 缺数字。

1.5B 对照：v1（constrained）**0/5**、v2（prompt v2）**1/5**（seed104 PASS）；1.5B ≠ 0.5B，不能替 0.5B 的 0/5 计分，只作对照负证据。历史云端两条 PASS 不并入本地模型统计。

## 4. Workbench

合同 5 条、NPC 6 条、GX10 4 条、探针 5 函数 live、有界修复 6 轮（3 accepted / 3 rolled back）、Creator Console 真浏览器自检，合计 **17 PASS / 0 FAIL**。NPC trace 56 帧 `9bfb06f7`；GX10 预算预检 32B / INT4 / 64k = 27.9GB，headroom 100.1GB，decode ≈8.4 tok/s（预检不是真机 benchmark）。

## 5. 评分复核

### 5.1 分项表

| 维度 | 4.1（内部复评） | 保守 | 满分 | 依据与证据路径 |
| --- | ---: | ---: | ---: | --- |
| 实用价值 | **27** / 30 | 27 | 30 | 3.0 基线 24 → 27（+3）：第 4 个成品 NEON BARRAGE 是第三条真运行时（spec 生成 + 闸门 import）；`playables/gates.mjs` 4/4、`evidence/playables-gate.json`、`evidence/bh-verdict.md`、`evidence/bh-gate.md`。扣分：塔防仍是模板，未知品类只出合同，视觉极简。 |
| AI／Agent | **21** / 25 | 21 | 25 | 3.0 基线 19 → 21（+2）：统一 brief→可玩 HTML 入口（`tools/brief-to-playable.mjs` 三路由 gate=true、`skills/playsmith-brief-to-playable/SKILL.md`）+ 负结果如实披露。负证据：0.5B raw 0/5（`evidence/model-inloop-local-05b-n5.json/.md`）；0.5B constrained v2 0/5（`evidence/model-inloop-local-05b-constrained.json/.md`）；1.5B v1 0/5、v2 1/5（`evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`）；v1 grammar 口径作废见 `evidence/model-inloop-grammar-fix.md`。**AI 加分来自统一 brief→HTML skill 与负结果披露，不来自模型通过率。** 扣分：0.5B 在环 0/5，无学习环；constrained 与 1.5B 只作方法论证据，不重复计分。 |
| 工程完成度 | **25** / 25 | 25 | 25 | 3.0 基线 22 → 25（+3）：3D 同种子三次 hash 一致（`6e511b2e`，`evidence/determinism-3d.md`）+ 22 组测试 / 10 项 verify（`docs/ACCEPTANCE-4.1.md`）+ 解包复跑（`docs/_evidence/package-unpack-check-4.1.json`）+ CI workflow（`.github/workflows/ci.yml`，注明未执行）。 |
| 开源与复用 | **9** / 10 | 9 | 10 | 3.0 基线 9 → 9（0）：仍无外部采用证据（star/fork 未复核）；MIT、公开仓库、Pages、Release（历史 v4.1.0）保留。 |
| 创作手记 | **9.5** / 10 | 9.5 | 10 | 3.0 基线 9 → 9.5（+0.5）：新增「4.1 vs 3.0 量化差异」与「90 分证据账本」两节（`PLAYSMITH-创作手记-v9.0.md`、`PLAYSMITH-4.1-90分证据账本.md`）。 |
| **合计** | **91.5** | **90** | 100 | `(27+21+25+9+9.5)=91.5`；保守 = 91.5 − 1.5（CI 未执行 0.5 + 无外部采用 1.0），不再重复扣。 |

### 5.2 保守口径：91.5 → 90 怎么扣

- 扣 1.5 只扣两项：CI 未执行 **0.5**（workflow 未 push、未在远端触发）；无外部采用证据 **1.0**。
- 与更早版本的扣法不同：旧口径在维度外另扣 3 分；本轮 0.5B 失败、无真机、视觉极简等风险项已留在 AI / 工程 / 实用维度内扣分，保守口径不重复扣。
- 对外写 **91 / 保守 90**；91.5 只出现在账本与本节内部，不进参赛稿。

### 5.3 83.0 → 91.5 的增量分解

3.0 基线（官方评分表）：实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9 = **83.0**。4.1：实用 27（+3）/ AI 21（+2）/ 工程 25（+3）/ 开源 9（0）/ 手记 9.5（+0.5）= **91.5**，总增量 **+8.5**。对照：3.0 83.0 → 4.1 91.5，已超过 GSP 1.2 的 84.5。每一分对应改了什么、证据文件、为什么只算一次，见 `PLAYSMITH-4.1-90分证据账本.md` 第 2 节。

### 5.4 哪条边界关了、哪条没关

| # | 边界 | 现状 | 证据 | 剩余缺口 |
| --- | --- | --- | --- | --- |
| 1 | compile 多品类 | **已关闭** | arena / 跑酷 / 弹幕三条 compiled runtime；`tools/compile.mjs` 三品类；闸门 10 / 8 / 7；成品 4/4 | 塔防仍模板；跑酷只有横版；未知品类只出合同 |
| 2 | 0.5B 在环 ≥3/5 | **未关闭** | raw 0/5；constrained v2 0/5；1.5B v1 0/5、v2 1/5（对照负证据） | 内容类错误未消除；grammar 只解决形状类 |
| 3 | 真机 GX10 | **未关闭** | 仅 27.9GB / 100.1GB / 8.4 tok/s 预算预检 | 无物理机 exact runtime 实测 |
| 4 | 视觉 / 真人可玩性 | **未关闭** | 极简几何；无真人测试数据 | 无美术管线；闸门不证明“好玩” |

### 5.5 为什么不写 90+

四条 90+ 边界只关闭了第 1 条；第 2、3、4 条仍开着。91.5 是作者侧复评，不是评委官方分；拿“工程完整度”冒充“产品完成度”不成立。CI workflow 未 push、未在远端执行，不计 CI 通过；0.5B 的 0/5 不改写。对外按 **91 / 保守 90** 写。

## 6. 未推送 / 未发布

仓库未 push；页面、`.skill`、评审、交接单、测试报告均在本地。远端 CI 未跑；历史 3.0 CI run 47267949195 是旧基线记录。历史 v4.1.0 Release 与 Pages 只读核验，本轮收口未发新 Release、未重新部署。

## 7. 口径纪律

- 不把模板写成生成物；塔防仍是模板 + 合同。
- 不把冒烟页写成完整游戏。
- 不把 constrained / 1.5B 证据换算成 0.5B 成绩。
- 不把预算预检写成真机 benchmark。
- 同一个改动只在主维度计一次，不跨维度重复加分。
- 不推送、不发布、不发文章。

## 8. 结论

4.1 相对 3.0（83.0）的增量可逐条对上证据：三条 compiled 运行时、四个成品、10 / 22 / 17 / 8 验收、同种子确定性。内部复评 **91.5**，保守 **90**，对外 **91 / 保守 90**。要继续上调，先关闭 0.5B 在环、真机 GX10、视觉 / 真人可玩性三条边界；在那之前，材料里不出现 95、不出现“任意品类生成器”、不出现“真机已验证”。
