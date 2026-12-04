# 闸门体系（GATES）

PLAYSMITH 的闸门分两类：**通用闸门**（整链 10 道，任何 brief 都过）与**品类专属闸门**（按品类选择套件）。

## 1. 通用闸门（10 道）

| # | 阶段 | 闸门 | 判什么 | 证据 | 谁跑 |
| --- | --- | --- | --- | --- | --- |
| 1 | A 立项 | SCOPE | 品类、引擎、单局时长、三个非目标是什么？不支持时有没有说 `adapter-required`？ | `game-contract.md` 的 `scope` / `status` | 自动（`game-contract.mjs`） |
| 2 | A 立项 | FEASIBILITY | 时长 / 敌数 / 波数 / 掉落预算压得住吗？ | 预算公式表 | 自动 |
| 3 | A 立项 | HARDWARE | GX10 显存 / 上下文 / 速度预检过吗？ | `gx10-budget.md` | 自动 |
| 4 | B 建造 | ROUTE | 品类路由到哪条编译路径？未知品类有没有拒绝？ | `route-brief.mjs` | 自动 |
| 5 | B 建造 | COMPILE | 规格 → HTML 编译成功吗？ | 编译回执 | 自动 |
| 6 | B 建造 | RENDER | 页面无 `error`、画布存在、尺寸合法？ | 浏览器探针 | 浏览器 |
| 7 | B 建造 | SKELETON | 固定 1/60 步长、输入、重置、`__PS_PROBE__` 能跑吗？ | 模板 / `probe.mjs` 的 `PROBE_API` | 半自动 |
| 8 | C 试玩 | PLAYTEST | 自动多画像试玩跑满时长 / 波次？ | `trace.json` | 自动 |
| 9 | C 试玩 | REPAIR | 失败项数值修复是否被接受？ | `repair-loop.mjs` 轮次记录 | 自动 |
| 10 | D 交付 | DELIVER | 终局 `phase=won`、HP > 0、无 NaN / Infinity、指纹一致？ | 最终 `verdict.md` | 自动 |

**自动化程度**：

- **全自动**：SCOPE、FEASIBILITY、HARDWARE、ROUTE、COMPILE、PLAYTEST、REPAIR、DELIVER，共 8 道；
- **半自动**：RENDER、SKELETON，共 2 道；有 CLI / 探针，但仍要人判断结果是否可信。

## 2. 品类专属闸门套件（4 套）

| 品类 | 脚本 | 条数 | 判据 | 备注 |
| --- | --- | ---: | --- | --- |
| arena | `skills/playsmith-3.0/scripts/gates.mjs` | 10 | 存活、击杀、命中率、爆发掉血、指纹一致等 | 核心运行时；27 局基线 |
| 塔防 | `skills/playsmith-3.0/scripts/gates-td.mjs` | 4 | 波次推进、漏怪扣命、经济 / 成长、防御开火 | 不判任意塔防 brief 生成；模板参数化未接入 |
| 跑酷 | `skills/playsmith-3.0/scripts/gates-parkour.mjs` | 8 | 品类落地、完赛、加速带、落地冲击、关卡结构、确定性、未实现品类拒绝 | import `parkour-runtime.mjs`，与 `dist/parkour.html` 同一份源码 |
| 弹幕生存 | `skills/playsmith-3.0/scripts/gates-bh.mjs` | 7 | 品类落地、5 种子全 win、击杀达标、数值有限、Boss 压场、同种子指纹、单局时长 | import `bullet-hell-runtime.mjs`；浏览器深闸另见 `playables/gate-04.mjs`（10 条） |

跑酷与弹幕的 8 / 7 条不是“模板探针换名字”：闸门 import 的运行时与编译产物内联的是同一份源码；改运行时必须两边同时成立。

## 3. 变异验证纪律

模板副本上做定向破坏，被对应判据拦下，退出码 1；原模板不改动。变异记录见 `references/gates-td.md`、`references/gates-parkour.md`、`references/gates-bh.md`。

## 4. 当前边界

- **塔防仍是模板**：路径、波数、经济由模板自带；brief 数值由合同锁，参数化生成未接入。
- **三条 compiled 运行时**：arena、跑酷、弹幕；模板只保留作对照。
- 模板 ≠ “按任意 brief 生成的新关卡”；跑酷只有横版，攀爬 / 钩爪 / 重力反转未做。
- 冒烟页（Three.js / Phaser）只证明库能打进单文件跑起来，不是完整游戏。
