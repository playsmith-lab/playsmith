# PLAYSMITH 4.1 · 交接单

**日期**：2026-12-04（本地时间，UTC+8）
**仓库**：`C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1`
**作者账号**：`mmjmmj`（作者兼评审，参赛须披露并回避自评）
**本轮性质**：90 分冲刺收口——03 随机源种子化、新增 04 弹幕成品、补确定性 / brief / 负证据、重打包；不改 `page/**` 前端，不改 01 / 02 / 04 玩法规则；既有 arena / 跑酷核心引擎逻辑未改，为接入第 4 个运行时新增 `bullet-hell-runtime.mjs` 及 `compile / route-brief / genre-router` 的弹幕分支。

---

## 1. 本轮验收现状（全部已实测，直接引用）

| 命令 | 结果 | 证据 |
| --- | --- | --- |
| `npm run verify` | **10 PASS / 0 FAIL** | `docs/_evidence/verify-4.1.log`、`docs/ACCEPTANCE-4.1.md` |
| `npm test` | **22/22 组通过，0 跳过** | `docs/_evidence/test-4.1.log`、`docs/ACCEPTANCE-4.1.md` |
| `npm run verify:workbench` | **17 PASS / 0 FAIL**（探针 live，Studio `SELFTEST PASS`） | `evidence/workbench/workbench-run-live.md` |
| `npm run parkour` | **8 PASS / 0 FAIL** | `evidence/parkour-verdict.md` |
| `npm run playables:check` | **4 成品 PASS + 2 冒烟 PASS** | `evidence/playables-gate.json`、`runtime-smoke/smoke.json` |
| `gates-bh.mjs` | **7/7 PASS** | `evidence/bh-verdict.md` / `.json` |
| `gate-04.mjs` | **10/10 PASS** | `evidence/bh-gate.md` / `.json` |

环境：Windows 11 / Node v22.23.2 / npm 10.9.8 / Python 3.13.18 / Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe`；全程离线，无新增运行时 npm 依赖。

### 1.1 三条 compiled 运行时

| 运行时 | 路径 | 专属闸门 |
| --- | --- | --- |
| arena | `skills/playsmith-3.0/lib/arena-runtime.mjs` | 10 门 |
| 跑酷 | `skills/playsmith-3.0/lib/parkour-runtime.mjs` | 8 门 |
| 弹幕生存 | `skills/playsmith-3.0/lib/bullet-hell-runtime.mjs` | 7 Node 门 + 10 浏览器深闸 |

塔防仍是模板 + 合同；未知品类只出合同，`adapter-required`。

## 2. 四个可玩成品

| 成品 | 文件 | 运行时 | 终态 | 确定性 |
| --- | --- | --- | --- | --- |
| NEON RAIN RUN | `playables/01-neon-rain-run.html` | Canvas 2D | 33.92s 完赛，14/26 光点，HP 100 | 双跑 `6e771141` 一致 |
| CIRCUIT SIEGE | `playables/02-circuit-siege.html` | Canvas 2D | 8/8 波，156 击杀，12 命 0 漏 | 双跑 `EBC6208B` 一致 |
| VOID ARENA 3D | `playables/03-void-arena.html` | 手写 WebGL 1.0 | 45.0s，39 击杀，88 HP，127/190 命中 | seed42 三次 `6e511b2e`；seed7 `16509515` |
| NEON BARRAGE | `playables/04-bullet-hell.html`（37,537 B） | Canvas 2D | 45.017s，44 击杀，94 HP | seed42 三次 `649f1b0a`；seed104 `3a13c6c0` |

配套 spec：`playables/04-bullet-hell.spec.json`（2,108 B）；编译产物 `dist/bh.html`（37,484 B）+ `dist/bh.spec.json`，specHash `c7f04e61`，`--verify` 7/7。

## 3. 本地模型在环（FAIL，照实保留）

| 模型 | 口径 | 结果 | 证据 |
| --- | --- | --- | --- |
| qwen2.5-0.5b q4_k_m | raw N=5 | **0/5 FAIL**（解析 3/5） | `evidence/model-inloop-local-05b-n5.json` / `.md` |
| qwen2.5-0.5b q4_k_m | constrained v2（修好 grammar 后） | **0/5 FAIL**（解析 5/5，repair 5/5 触发、0 次救回） | `evidence/model-inloop-local-05b-constrained.json` / `.md` |
| 1.5B 对照 | 已跑完：v1（constrained）**0/5**；v2（prompt v2）**1/5**，seed104 PASS | 对照负证据；1.5B ≠ 0.5B，不能替 0.5B 计分 | `evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md` |

历史云端记录（pollinations / openai）：1 轮 PASS、2 轮 PASS，不是本地小模型样本，单列不并入本地统计。

## 4. 未推送 / 未发布

- 仓库未 push；页面、`.skill`、评审、交接单、测试报告均在本地。
- `.github/workflows/ci.yml` 已加，**未 push、未在远端触发运行**；不写成“CI 通过 / 已绿”。
- 历史 3.0 CI run 47267949195（Node 18 / 20 矩阵 success）是旧基线记录，不代表 4.1 远端状态。
- 历史 v4.1.0 Release 与 Pages 部署只读核验；本轮收口重打包未发新 Release、未重新部署。

## 5. 评分口径：内部复评 91.5，保守 90；对外 91 / 保守 90

| 维度 | 3.0 基线 | 4.1（内部复评） | 保守 | 依据与证据路径 |
| --- | ---: | ---: | ---: | --- |
| 实用 | 24 | 27 / 30 | 27 | +3：第 4 个成品 NEON BARRAGE 是第三条真运行时（spec 生成 + 闸门 import）；`playables/gates.mjs` 4/4、`evidence/playables-gate.json`。塔防仍是模板，不满分 |
| AI 原生 | 19 | 21 / 25 | 21 | +2：brief→HTML 统一入口（`tools/brief-to-playable.mjs` 三路由、`skills/playsmith-brief-to-playable/SKILL.md`）+ 负结果披露（`evidence/model-inloop-local-05b-n5.json/.md`、`evidence/model-inloop-local-05b-constrained.json/.md`、`evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`、`evidence/model-inloop-grammar-fix.md`）；0.5B 仍 0/5；AI 加分不来自模型通过率 |
| 工程 | 22 | 25 / 25 | 25 | +3：3D 确定性（`evidence/determinism-3d.md`）+ 22 组测试 / 10 项 verify（`docs/ACCEPTANCE-4.1.md`）+ 解包复跑（`docs/_evidence/package-unpack-check-4.1.json`）+ CI workflow（`.github/workflows/ci.yml`，未执行） |
| 开源 | 9 | 9 / 10 | 9 | 0：仍无外部采用证据 |
| 创作手记 | 9 | 9.5 / 10 | 9.5 | +0.5：量化差异节 + 账本摘要（`PLAYSMITH-创作手记-v9.0.md`、账本 md） |
| **合计** | **83.0** | **91.5** | **90** | `(27+21+25+9+9.5)=91.5`；保守 = 91.5 − 1.5（CI 未执行 0.5 + 无外部采用 1.0），不再重复扣 |

逐条分解（改了什么 / 证据文件 / 为什么只算一次）见 `PLAYSMITH-4.1-90分证据账本.md`。对外材料写 **91 / 保守 90**；91.5 不作对外分，不写 90+。

### 四条 90+ 边界

| # | 边界 | 现状 |
| --- | --- | --- |
| 1 | compile 多品类 | **已关闭**（arena / 跑酷 / 弹幕三条 compiled runtime） |
| 2 | 0.5B 在环 ≥3/5 | **未关闭**（raw 0/5；constrained v2 0/5；1.5B v1 0/5、v2 1/5 为对照负证据） |
| 3 | 真机 GX10 benchmark | **未关闭**（仅预算预检） |
| 4 | 视觉抬一档 / 真人可玩性 | **未关闭**（极简几何，无真人测试数据） |

## 6. 证据索引

### 6.1 本轮新增 / 更新

- `PLAYSMITH-4.1-90分证据账本.md` — 83.0 → 91.5 的 +8.5 分解、五维逐项、边界现状。
- `evidence/bh-compile.md` — 弹幕编译链路、产物字节、specHash、7/7 verify。
- `evidence/bh-verdict.md` / `.json` — 弹幕 Node 闸门 7 PASS / 0 FAIL。
- `evidence/bh-gate.md` / `.json` — 弹幕浏览器深闸 10/10，同种子三跑 hash。
- `evidence/determinism-3d.md` — 3D 同种子复现记录。
- `evidence/playables-gate.json` — 四成品 4/4。

### 6.2 既有证据（冻结，不改数字）

- `evidence/parkour-verdict.md` — 跑酷 8 门。
- `evidence/workbench/workbench-run-live.md` — Workbench 17 项 live 记录。
- `evidence/model-inloop-local-05b-n5.json` / `.md`、`evidence/model-inloop-local-05b-constrained.json` / `.md`、`evidence/model-inloop-local-05b-compare.md`、`evidence/model-inloop-grammar-fix.md`。
- `docs/_evidence/acceptance-runs-4.1.json`、`docs/_evidence/package-unpack-check-4.1.json`。

## 7. 复跑命令

```powershell
cd "C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1"
npm run verify
npm test
npm run verify:workbench
npm run parkour
npm run playables:check
node tools/compile.mjs --brief "一命弹幕竞技场，敌人会分裂，三十秒一局" --out dist/bh.spec.json --html dist/bh.html --verify
```

## 8. 交接注意

- 0.5B 的 0/5 一个字不许改；constrained / 1.5B 不替 0.5B 换算成绩。
- CI 只写了 workflow，没在远端跑过；对外材料不得写“CI 通过”。
- 90 分是作者侧复评，不是评委官方分；正式参赛披露利益冲突并回避自评。
- 历史版本章节（v5 / v7 / v8、3.0 / 4.0 记录）里的旧数字保留作基线，不参与本轮计分。
