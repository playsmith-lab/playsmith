# 十六道门：判据、证据与执行方式

这张表把 WORKBENCH 的 16 道门拆成可核对的三类：**自动执行**、**半自动**、**人工签署**。不要把“写了 16 条”当成“16 条都自动跑了”；这张表就是用来防止这种口径的。

## 四层十六门

| # | 层 | 门 | 要回答的问题 | 证据 / 命令 | 执行 |
|---:|---|---|---|---|---|
| 1 | A 立项 | INTENT | 玩家在什么压力下做什么，什么时候结束？ | `game-contract.md` 的 Loop / First minute | 人工签署 |
| 2 | A 立项 | SCOPE | 品类、引擎、单局时长、三个非目标是什么？不支持时有没有说 `adapter-required`？ | `game-contract.md` 的 `scope` / `status` | 自动（`game-contract.mjs`） |
| 3 | A 立项 | EVIDENCE | “完成”对应哪一个探针、哪一个 NPC 指标、哪一张截图、哪一个数？ | `route.json` + `evidence/` | 人工签署 |
| 4 | A 立项 | BUDGET | 模型、上下文、显存、时间够不够？ | `gx10-budget.mjs --all` | 自动（预算表） |
| 5 | B 建造 | RETRIEVE | 先查卡和引擎文档，还是先手写一套物理？ | `cards.mjs "<term>"` | 半自动 |
| 6 | B 建造 | CONTRACT | 循环、动词、非目标、锁定数值、探针钩子写清楚了吗？ | `design/game-contract.md` | 自动（`game-contract.mjs`） |
| 7 | B 建造 | SKELETON | 固定 1/60 步长、输入、重置、`__PS_PROBE__` 能跑吗？ | 模板 / `probe.mjs` 的 `PROBE_API` | 半自动 |
| 8 | B 建造 | SLICE | 有一个动词能从头玩到尾吗？ | 可玩的单文件 HTML | 人工签署 |
| 9 | C 验证 | PROBE | 3 个种子 × 1800 步，有没有异常、NaN、卡死、不可复现？ | `probe.mjs` + `gate.mjs --report probe.json` | 自动（8 条） |
| 10 | C 验证 | NPC | 攻击有前摇吗？覆盖 ≥ 3 个状态吗？卡住比例 < 12% 吗？ | `npc-sim.mjs` + `gate.mjs --report npc.json` | 自动（6 条） |
| 11 | C 验证 | COUNTERFACTUAL | 修复真的比基线好，还是只是换了一局运气？ | baseline / no-repair / random / oracle 四组对照 | 人工签署 |
| 12 | C 验证 | GATE | P0 是否一票否决？P1 是否写进 known-issues 而不是消失？ | `gate.mjs` 的 PASS / WARN / FAIL | 自动 |
| 13 | D 交付 | REPAIR | 只动数值吗？最多 4 轮吗？不升就回滚吗？ | `repair-ledger.md` / `repair-loop.mjs` | 半自动 |
| 14 | D 交付 | REPLAY | 原种子、新种子、玩家双击的 `file://` 入口都能跑吗？ | `headless-check.mjs` + 截图 + 哈希 | 半自动 |
| 15 | D 交付 | CLAIM | 每条 README 宣称都有 evidence 路径吗？ | `docs/CLAIMS.md` | 人工签署 |
| 16 | D 交付 | HANDOFF | 下一个人不看聊天记录能继续吗？ | README + contract + evidence + known issues + budget | 人工签署 |

## 真实执行数量

- **自动**：SCOPE、BUDGET、CONTRACT、PROBE（8 条子判据）、NPC（6 条子判据）、GATE，共 6 道门；`verify-workbench.mjs` 会把它们串起来跑。
- **半自动**：RETRIEVE、SKELETON、REPAIR、REPLAY，共 4 道门；有 CLI／模板，但仍要人判断结果是否可信。
- **人工签署**：INTENT、EVIDENCE、SLICE、COUNTERFACTUAL、CLAIM、HANDOFF，共 6 道门；这 6 道没有“跑一条命令就绿”的捷径。

## 三套专属闸门（别混成一套）

| 套件 | 文件 | 条数 | 判什么 | 不判什么 |
|---|---|---:|---|---|
| arena | `skills/playsmith-3.0/scripts/gates.mjs` | 10 | 编译、首屏非空、console、核心交互、软锁、同种子复现、难度带、成长曲线、TTK/命中率、1 秒爆发 | 不判跑酷的位移与落地；不判好玩 |
| 塔防 | `skills/playsmith-3.0/scripts/gates-td.mjs` | 4 | 波次推进、漏怪扣命、经济/成长、防御开火 | 不判任意塔防 brief 生成；模板参数化未接入 |
| 跑酷 | `skills/playsmith-3.0/scripts/gates-parkour.mjs` | 8 | 品类落地、5 种子完赛、加速带、落地冲击分级、新手不卡死、同种子复现、未实现品类拒绝、关卡几何可达 | 不判攀爬/钩爪/重力反转；PK-01/PK-03 要求 brief 含加速带 |

跑酷的 8 条不是“平台模板探针”换个名字：`gates-parkour.mjs` import 的 `parkour-runtime.mjs` 与 `dist/parkour.html` 内联的是同一份源码；改运行时必须两边同时成立。

## 不要这样用

- 不要把 `gate.mjs` 的 8/8 当成“游戏好玩”；它只证明探针能驱动、没有 P0。
- 不要把 `npc-sim` 的 PASS 当成“NPC 聪明”；它只证明行为不是黑盒、没有不公平前摇。
- 不要把模板当生成器；塔防 / 弹幕仍走可玩模板，平台的主路径已经是跑酷运行时。模板不等于“按任意 brief 生成的新关卡”。
- 不要把跑酷 8/8 当成“平台品类全支持”；只有横版跑酷，且 brief 要含加速带才适用 PK-01/PK-03。
- 不要把 `gx10-budget` 的估算当成实机帧率；它是预检，不是 benchmark。
