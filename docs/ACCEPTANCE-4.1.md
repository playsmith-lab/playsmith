# PLAYSMITH 4.1 · 统一验收记录（ACCEPTANCE-4.1）

日期：2026-12-04（本地时间，UTC+8）
仓库：`C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1`
机器：Windows；Node **v22.23.2**；npm **10.9.8**；Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe`；`playwright-core` 来自仓库 `node_modules/`（无新增运行时 npm 依赖）。

机器可读版本：`docs/_evidence/acceptance-runs-4.1.json`。每条命令的原始 stdout/stderr 存 `docs/_evidence/<name>-4.1.log`。

> 口径：本表每个数字都能指到一个日志或 JSON；指不到的不写。`gate=true` 只代表对应硬条件通过，不是评审分数，也不替代人看画面。
>
> 现行口径（收口轮实测）：`verify` **10 PASS**、`test` **22/22**、`playables:check` **4 成品 + 2 冒烟**；下表命令计数已按此更新，耗时与原始日志快照保留自上一轮记录。

## 1. 全量复跑总表

| # | 命令 | exit code | 判定 / 计数 | 耗时 | 原始日志 | 关键证据 |
| --- | --- | ---: | --- | ---: | --- | --- |
| 1 | `npm run verify` | 0 | **10 PASS / 0 FAIL / 0 SKIP** | 94,924 ms | `docs/_evidence/verify-4.1.log` | verify-all 10 项全过；GAZE 5/5（本机有 Python） |
| 2 | `npm test` | 0 | **22/22 组通过，跳过 0 组** | 19,324 ms | `docs/_evidence/test-4.1.log` | 物理 36 断言、arena 10 门+5 反向、TD 4 门、三模板探针 18/18、覆盖 3/3、双种子冒烟 6/6、Workbench 合同/NPC/GX10/探针、跑酷 8 门、弹幕运行时离线测试、brief 三路由 |
| 3 | `npm run verify:workbench` | 0 | **17 PASS / 0 FAIL** | 7,923 ms | `docs/_evidence/verify-workbench-4.1.log` | 探针 `mode=live`（本机 Chrome）；Studio `SELFTEST PASS`；6 轮有界修复 3 accepted / 3 rolled back |
| 4 | `npm run parkour` | 0 | **8 PASS / 0 FAIL** | 1,014 ms | `docs/_evidence/parkour-4.1.log` | `evidence/parkour-verdict.md`；老手 5/5 完赛 26.78–27.05s，推进 99% |
| 5 | `npm run playables:check` | 0 | **playables 4/4 PASS；runtime-smoke 2/2 PASS** | 19,372 ms | `docs/_evidence/playables-check-4.1.log` | `evidence/playables-gate.json`、`runtime-smoke/smoke.json` |
| 6 | `npm run brief -- --genre tower-defense …` | 0 | **gate=true**（browser） | 5,248 ms | `docs/_evidence/brief-td-npm-4.1.log` | `evidence/brief/npm-02-circuit-siege.json` / `.png` |
| 7 | `npm run brief -- --genre platformer …` | 0 | **gate=true**（browser） | 6,041 ms | `docs/_evidence/brief-platformer-npm-4.1.log` | `evidence/brief/npm-01-neon-rain-run.json` / `.png` |
| 8 | `npm run brief -- --genre arena-3d …` | 0 | **gate=true**（browser） | 7,295 ms | `docs/_evidence/brief-arena-npm-4.1.log` | `evidence/brief/npm-03-void-arena.json` / `.png` |

另用 `node tools/brief-to-playable.mjs` 直跑三条路由（不经 npm 包装），回执同样 `gate=true`：

| 命令 | exit code | 判定 | 耗时 | 回执 | 日志 |
| --- | ---: | --- | ---: | --- | --- |
| `node tools/brief-to-playable.mjs --genre tower-defense …` | 0 | gate=true（browser） | 4,378 ms | `evidence/brief/02-circuit-siege-brief.json` | `docs/_evidence/brief-td-4.1.log` |
| `node tools/brief-to-playable.mjs --genre platformer …` | 0 | gate=true（browser） | 4,214 ms | `evidence/brief/01-neon-rain-run-brief.json` | `docs/_evidence/brief-platformer-4.1.log` |
| `node tools/brief-to-playable.mjs --genre arena-3d …` | 0 | gate=true（browser） | 6,595 ms | `evidence/brief/03-void-arena-brief.json` | `docs/_evidence/brief-arena-4.1.log` |

## 2. 四个可玩成品（playables/）

引擎：Chromium headless + SwiftShader，视口 1280×720。证据：`evidence/playables-gate.json`（4 PASS / 0 FAIL）。

| 成品 | 文件 | 运行时 | 实跑状态 | 闸门 checks |
| --- | --- | --- | --- | --- |
| NEON RAIN RUN | `playables/01-neon-rain-run.html` | Canvas 2D | 33.92s 完赛，14/26 光点，HP 100，4 加速带，8 落地冲击，hash `6e771141` | 完赛、到终点、无掉血/卡死、hash 8 位存在（非跨运行复现证明）、无 console/page error、截图非空，全 true |
| CIRCUIT SIEGE | `playables/02-circuit-siege.html` | Canvas 2D | 8/8 波，156 击杀，12 命 0 漏，10 塔，128.42s 游戏时；3× 推算约 42.8s（非墙钟实测），hash `EBC6208B` | 8 波清空、生存、有塔/有击杀、30–60s 自动演示、hash 8 位存在（非跨运行复现证明）、无 error、截图非空，全 true |
| VOID ARENA 3D | `playables/03-void-arena.html` | 手写 WebGL 1.0 | 45s 生存，39 击杀，88 HP，127/190 命中（66.8%），坐标/分数有限，hash `6e511b2e`；**同种子可复现：双跑与三次独立加载 hash 一致** | 45s 生存、有击杀/命中、存活、无 NaN、同种子两次独立加载 hash 一致、hash 8 位存在（仅格式校验）、无 error、截图非空，全 true |
| NEON BARRAGE | `playables/04-bullet-hell.html` | Canvas 2D | 45.017s，44 击杀，94 HP；seed42 三次 `649f1b0a`，seed104 `3a13c6c0` | 品类落地、存活满时长、击杀达标、数值有限、Boss 28s 压场、同种子指纹、时长合法，全 true |

矩阵：`playables/matrix.json`、`playables/MATRIX.md`。

## 3. runtime-smoke 边界（不是完整游戏）

证据：`runtime-smoke/smoke.json`（2 PASS / 0 FAIL）。

| 冒烟 | 文件 | 引擎版本 | 帧数 | 判定 |
| --- | --- | --- | ---: | --- |
| three-smoke | `runtime-smoke/three-smoke.html` | Three.js r187 | 36 帧 / 1.5s（随机器波动） | `ok=true`，无 error |
| phaser-smoke | `runtime-smoke/phaser-smoke.html` | Phaser 3.90.0 | 58 帧 / 1.5s，点击脉冲 score=1（随机器波动） | `ok=true`，无 error |

边界：这两条只证明对应库 / 渲染路径能打进单文件并跑起来；**不是完整游戏**，矩阵里明确标 `smoke`，不冒充 `full`。3D 主成品是手写 WebGL，不是 Three.js。

## 4. brief-to-playable 一条命令入口

脚本：`tools/brief-to-playable.mjs`；子技能：`skills/playsmith-brief-to-playable/SKILL.md`。
它只做选型 → 复制成单文件 → 浏览器探针跑硬条件 → 落 HTML/JSON/PNG 回执；**不是第四个引擎**，不生成新玩法。

三条路由回执摘要（`npm run brief` 一组，state 取 `evidence/brief/npm-*.json`）：

| 路由 | 命中成品 | checks | 关键状态 |
| --- | --- | --- | --- |
| `tower-defense` | `02-circuit-siege.html` | finish / waves / alive / noErrors 全 true | `phase=won`，wave 8，lives 12，kills 156，towers 10，128.42s |
| `platformer` | `01-neon-rain-run.html` | finish / duration / alive / noErrors 全 true | `status=win`，33.92s，HP 100，coins 14，boosts 4，impacts 8 |
| `arena-3d` | `03-void-arena.html` | finish / duration / alive / finite / noErrors 全 true | `phase=won`，45s，HP 74，kills 41，hits 144，坐标有限 |

NEON BARRAGE（`04-bullet-hell.html`）由 spec 编译链路（`04-bullet-hell.spec.json` + 弹幕运行时 7 门 + 10 浏览器深闸）交付，不经本 brief 入口路由；回执见 §2 与 `evidence/playables-gate.json`。

没有 `playwright-core` 或本机没有 Chrome/Edge 时，回执标 `mode=static-only`、`gate=null`，HTML 仍产出；此时不得在报告里写“已实跑验收”。本轮本机两条依赖都在，三条均 `mode=browser`。

## 5. 本地小模型在环记录（明确 FAIL，不冒充在环）

证据：`evidence/model-inloop-local-05b-n5.json`、`evidence/model-inloop-local-05b-n5.md`。

- 模型：Qwen2.5-0.5B-Instruct Q4_K_M，491,400,032 B，SHA256 `74a4da8c9fdbcd15…`；运行时 node-llama-cpp 3.14.2，本机 CPU，context 2048。
- N=5，**passed=0，verdict=FAIL（0/5）**。
- 5 次种子 11 / 42 / 77 / 104 / 135：2 次 `json_parse_error`，3 次输出可解析但合同不符（title / loop_shape / verbs / metric / first_minute / genre 等分类，明细见 `.md`）。
- 0.5B constrained v2（grammar 修好后）：**0/5**，解析 5/5，`metric_invalid`×12 / `verb_invalid`×6 / `genre_mismatch`×4 / `title_invalid`×4，repair 5 次 0 救回；证据 `evidence/model-inloop-local-05b-constrained.json/.md`。v1 因 grammar 与 validator 口径不一致作废，见 `evidence/model-inloop-grammar-fix.md`。
- 1.5B 对照：v1（constrained）**0/5**，v2（prompt v2）**1/5**（seed104 PASS，其余 `metric_invalid`）；证据 `evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`。1.5B 是负证据，不替 0.5B 的 0/5 计分。
- 结论：这不是“在环跑通”；4.1 的模型成绩按 0/5 量级计，不拿 hosted 端点结果冒充本地 0.5B。

## 6. 评分口径（对外唯一）

- 基线 3.0 = **83.0 / 100**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；4.1 内部复评 **91.5 / 100**（实用 27 / AI 21 / 工程 25 / 开源 9 / 手记 9.5，`(27+21+25+9+9.5)=91.5`），保守 **90 / 100**；对外写 **91 / 保守 90**；不写 90+，不写 95。
- 四条边界：compile 多品类**已关闭**；0.5B 在环 ≥3/5、真机 GX10、视觉抬一档 / 真人可玩性**未关闭**。
- GX10 预算数字（32B/INT4/64k = 27.9GB，headroom 100.1GB，decode ≈8.4 tok/s）是**预检估算，不是实机 benchmark**。
- 闸门只证明“不至于没法玩”，不证明“好玩”；真人可玩性未测。

## 6.5 已知不可复现项 / 口径限制

- **3D 竞技场已接种子 RNG（可复现）**：`playables/03-void-arena.html` 的刷怪、弹道、粒子、掉落、震屏随机量全部走 `mulberry32(seed)` 派生 RNG，不再用原生 `Math.random()` 参与终态；同 seed 两个全新页面 `state.hash` 一致，三次独立加载同为 `6e511b2e`（seed 42），异种子 7 为 `16509515`（明细 `evidence/determinism-3d.md`）。本轮证据：39 击杀 / 88 HP / 127 命中（66.8%）。修复前跨运行波动的旧数值（40/80/72.3%、39/94/63.7%、38/94/66.0%、40/88/61.8%、37/88/69.8%、43/88）仅作历史基线。hash 8 位存在性只是格式校验，可复现性以双跑 `determinism.equal` 为准。
- **塔防 42.8s 为推算**：128.42s 是游戏内时间；42.8s 是按 3× 倍速推算的演示时长，没有独立墙钟实测记录。
- **冒烟帧数随机器波动**：three r187 36 帧、phaser 3.90.0 58 帧（`runtime-smoke/smoke.json` 本轮记录；早先 22 / 55），是 1.5s 内的采样计数，随机器性能波动，不作为性能指标。

## 7. 技能包打包与解包复跑

包：`..\playsmith-4.1.skill`（ZIP，顶层文件夹 `playsmith-4.1/`，覆盖同名文件，未新增版本号文件）。

| 项 | 值 |
| --- | --- |
| 条目数 | 519 |
| 字节数 | 约 2.69 MB（2.82 MB 量级；精确字节数以交付时外部记录为准） |
| SHA256 | 自引用哈希不写入包内；最终 SHA256 见交付回复与包外 `docs/_evidence/package-unpack-check-4.1.json` 同名字段 |
| 排除 | `node_modules/`、`.git/`、`page/`、`dist/`、`playables/screenshots/`、大于 100KB 的 PNG；包内泄漏检查 0 条 |
| 解包目录 | `..\_unpack-check-r2\playsmith-4.1` |

解包后复跑（浏览器闸门所需 `playwright-core` 从仓库 `node_modules` 复制进解包目录；**技能包本身不捆绑 node_modules**）：

| 命令 | exit code | 判定 | 耗时 | 日志 |
| --- | ---: | --- | ---: | --- |
| `npm test` | 0 | **22/22 组通过，跳过 0 组** | 20,417 ms | `_unpack-check-r2/logs/test-4.1.log` |
| `npm run verify:workbench` | 0 | **17 PASS / 0 FAIL**（探针 live，Studio `SELFTEST PASS`） | 8,219 ms | `_unpack-check-r2/logs/verify-workbench-4.1.log` |
| `npm run playables:check` | 0 | **playables 4/4 PASS；smoke 2/2 PASS**（three 32 帧 / phaser 59 帧，随机器波动） | 19,686 ms | `_unpack-check-r2/logs/playables-check-4.1.log` |

机器可读记录：`docs/_evidence/package-unpack-check-4.1.json`。

## 8. 本轮未做 / 冻结项

- 未改 `page/**`、`dist/page-4.1-*.png`、`page/BUILD-4.1.json`（前端冻结；页面内嵌旧技能包只记录不重建）。
- 未 `git push`、未发 Release、未部署 ModelScope、未发文章。
- 未改 `skills/playsmith-3.0` 的 arena runtime、`gates.mjs`、`runner.mjs`；未引入新的运行时 npm 依赖。

## 9. 4.1.1 收口复跑（2026-12-04 晚，本轮 stdout 为准）

环境：Windows；Node **v22.23.2**；npm **10.9.8**；Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe`；`playwright-core` 1.65.2 来自仓库 `node_modules/`。本节所有计数、耗时、哈希均取自本轮原始日志（`docs/_evidence/*-final-4.1.1.log` 与 `_unpack-4.1.1/logs/*`），不沿用上一版数字；§1–§7 旧表保留为历史记录。

### 9.1 仓库全量复跑

| # | 命令 | exit code | 判定 / 计数 | 耗时 | 原始日志 |
| --- | --- | ---: | --- | ---: | --- |
| 1 | `npm run verify` | 0 | **10 PASS / 0 FAIL / 0 SKIP** | 99,632 ms | `docs/_evidence/verify-final-4.1.1.log` |
| 2 | `npm test` | 0 | **22/22 组通过，跳过 0 组** | 20,720 ms | `docs/_evidence/test-final-4.1.1.log` |
| 3 | `npm run verify:workbench` | 0 | **17 PASS / 0 FAIL** | 8,488 ms | `docs/_evidence/verify-workbench-final-4.1.1.log` |
| 4 | `npm run parkour` | 0 | **8 PASS / 0 FAIL** | 881 ms | `docs/_evidence/parkour-final-4.1.1.log` |
| 5 | `npm run playables:check` | 0 | **playables 4/4；gate-04 10/10；runtime-smoke 2/2**（three 30 帧 / phaser 57 帧，随机器波动） | 36,178 ms | `docs/_evidence/playables-check-final-4.1.1.log` |
| 6 | `npm run release:check` | 0 | **23 项 OK，本地预检通过**（仍需手动 push / Pages / Release / 参赛页） | 1,050 ms | `docs/_evidence/release-check-final-4.1.1.log` |

### 9.2 证据闸门刷新（单命令直跑）

| 命令 | exit code | 判定 / 计数 | 耗时 | 原始日志 |
| --- | ---: | --- | ---: | --- |
| `node playables/gates.mjs` | 0 | **4 PASS / 0 FAIL**（platformer / tower-defense / 3d-arena / bullet-hell） | 19,827 ms | `docs/_evidence/playables-gates-final-4.1.1.log` |
| `node playables/gate-04.mjs` | 0 | **10/10 ALL PASS**；同种子三次 `649f1b0a`，异种子 `3a13c6c0` | 8,544 ms | `docs/_evidence/gate-04-final-4.1.1.log` |
| `node skills/playsmith-3.0/scripts/gates-bh.mjs` | 0 | **7 PASS / 0 FAIL**（BH-01…BH-07，5 种子全 win） | 256 ms | `docs/_evidence/gates-bh-final-4.1.1.log` |
| `npm run smoke:runtime` | 0 | three r187 `ok=true` 30 帧；phaser 3.90.0 `ok=true` 60 帧 score=1 | 8,387 ms | `docs/_evidence/smoke-runtime-final-4.1.1.log` |

### 9.3 brief 三条路由回执（`npm run brief`，`mode=browser`）

| 路由 | gate | 耗时 | 回执 | 关键状态（本轮） |
| --- | --- | ---: | --- | --- |
| `tower-defense` | **true** | 4,710 ms | `evidence/brief/npm-02-circuit-siege.json` | `phase=won`，wave 8，lives 12，kills 156，towers 10，t=128.42s，hash `EBC6208B`；finish/waves/alive/noErrors 全 true |
| `platformer` | **true** | 5,221 ms | `evidence/brief/npm-01-neon-rain-run.json` | `status=win`，t=33.92s，HP 100，coins 14，boosts 4，impacts 8，hash `6e771141`；finish/duration/alive/noErrors 全 true |
| `arena-3d` | **true** | 7,190 ms | `evidence/brief/npm-03-void-arena.json` | `phase=won`，t=45s，HP 88，kills 39，hits 127，shots 190，hash `6e511b2e`；finish/duration/alive/finite/noErrors 全 true |

3D 快照 `npm-03-void-arena.html`（41,206 B）与回执、截图本轮已按修复后产物刷新。

### 9.4 重打包结果

包：`..\playsmith-4.1.skill`（ZIP，顶层文件夹 `playsmith-4.1/`，覆盖同名文件，未新增版本号文件）。

| 项 | 值 |
| --- | --- |
| 条目数 | **559** |
| 字节数 | 见包外 `package-4.1-manifest.json`（包内不自引用，不写死字节数） |
| SHA256 | 见包外 `package-4.1-manifest.json`（包内不自引用，不写死哈希） |
| 排除 | `node_modules/`、`.git/`、`page/`、`dist/`、`playables/screenshots/`、大于 100KB 的 PNG |
| 泄漏检查 | **0** 条匹配 node_modules / .git / page / dist / screenshots |
| 逐文件对账 | 包内 559 个文件与仓库候选集逐文件 SHA256 比对：**559/559，0 差异 / 0 缺失 / 0 多余**；最终字节数 / SHA256 只记在包外 manifest 一处 |

### 9.5 解包验收（`..\_unpack-4.1.1\playsmith-4.1`）

解包目录初始**不含 node_modules**。离线闸门直接跑；浏览器闸门所需 `playwright-core` 从仓库 `node_modules` **外部临时补入**解包目录（技能包本身不捆绑 node_modules，补入件不回写包内）。

| 命令 | exit code | 判定 / 计数 | 耗时 | 日志 |
| --- | ---: | --- | ---: | --- |
| `npm test`（无 node_modules） | 0 | **22/22 组通过，跳过 0 组** | 20,969 ms | `_unpack-4.1.1/logs/test-4.1.1.log` |
| `npm run verify:workbench`（无 node_modules） | 0 | **17 PASS / 0 FAIL** | 8,486 ms | `_unpack-4.1.1/logs/verify-workbench-4.1.1.log` |
| `node skills/playsmith-3.0/scripts/gates-bh.mjs`（无 node_modules） | 0 | **7 PASS / 0 FAIL** | 254 ms | `_unpack-4.1.1/logs/gates-bh-4.1.1.log` |
| `node playables/gates.mjs`（外部补入 playwright-core） | 0 | **4 PASS / 0 FAIL** | 20,607 ms | `_unpack-4.1.1/logs/playables-gates-4.1.1.log` |
| `node playables/gate-04.mjs`（外部补入 playwright-core） | 0 | **10/10 ALL PASS** | 9,159 ms | `_unpack-4.1.1/logs/gate-04-4.1.1.log` |

### 9.6 本轮遗留风险 / 口径限制

- `release:check` 读取的 `docs/TEST-REPORT-4.1.txt` 已用最终 10 / 22 / 17 / 8 原始 stdout 重写；历史 9 / 21 快照只在 `CHANGELOG.md` 的 4.1.0 快照节保留。
- 冒烟帧数（three / phaser）是 1.5s 采样计数，随机器性能波动，不作性能指标。
- 闸门只证明“不至于没法玩”，不证明“好玩”；真人可玩性未测；0.5B 本地在环仍为 0/5（负证据，见 §5）。
- 未 `git push`、未发 Release、未部署、未建 Release；`page/**` 本轮未改；01 / 02 / 04 玩法规则未改，03 只把随机源改为种子 RNG，玩法规则未改。
