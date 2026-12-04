# PLAYSMITH 4.1 · 90 分证据账本

**日期**：2026-12-04（本地时间，UTC+8）
**基线**：官方评分表 PLAYSMITH 3.0 = **83.0 / 100**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；GSP 1.2 = **84.5 / 100**（实用 27 / AI 20 / 工程 20 / 开源 9 / 手记 8.5），是另一个作品的对照分。83 是另一份历史复核锚点，不是用户评分表里的 GSP 1.2；两者不要混用。
**本轮结论**：内部复评 **91.5 / 100**；保守口径 **90 / 100**；对外材料统一写 **91 / 保守 90**。91.5 是账本内部分项加总值，不作为对外分；不写 90+、不写 95。
**性质**：作者侧合流复核，不是第三方评委打分。作者是 PLAYSMITH 账号 `mmjmmj` 的持有人，正式参赛必须披露利益冲突并回避自评。

> 基线注记（只此一处）：81 是另一份 4.0 复核的旧基线，不是本次 83.0；两者并存属旧文档口径，已统一为 83.0。

> 记账纪律：每一分只对应一份能指到文件 / 命令的证据；没有路径的项不许计分。同一个改动只计一次，不在两个维度重复加分；没有证据的项保持原分，写进边界。本账本不改任何 evidence 里的数字，不重跑、不补写未实测的成绩。

---

## 1. 总览评分表（对外唯一口径）

| 维度 | 3.0 基线 | 4.1（内部复评） | 保守 | 满分 | 加分依据（证据路径） |
| --- | ---: | ---: | ---: | ---: | --- |
| 实用 | 24 | **27** / 30 | 27 | 30 | +3：第 4 个成品 NEON BARRAGE 是第三条真运行时（spec 生成 + 闸门 import）；`playables/gates.mjs` 4/4、`evidence/playables-gate.json`。塔防仍是模板，所以不满分。 |
| AI 原生 | 19 | **21** / 25 | 21 | 25 | +2：统一 brief→可玩 HTML 入口（`tools/brief-to-playable.mjs` 三路由 gate=true、`skills/playsmith-brief-to-playable/SKILL.md`）+ 负结果如实披露。负证据：0.5B raw 0/5（`evidence/model-inloop-local-05b-n5.json/.md`）；0.5B constrained v2 0/5，解析 5/5，`metric_invalid`×12 / `verb_invalid`×6 / `genre_mismatch`×4 / `title_invalid`×4，repair 5 次 0 救回（`evidence/model-inloop-local-05b-constrained.json/.md`）；1.5B v1 0/5、1.5B v2 1/5（`evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`）；v1 grammar 口径作废见 `evidence/model-inloop-grammar-fix.md`。**AI 加分来自统一 brief→HTML skill 与负结果披露，不来自模型通过率。** |
| 工程 | 22 | **25** / 25 | 25 | 25 | +3：3D 同种子三次 hash 一致（`6e511b2e`，`evidence/determinism-3d.md`）+ 22 组测试 / 10 项 verify（`docs/ACCEPTANCE-4.1.md`）+ 解包复跑（`docs/_evidence/package-unpack-check-4.1.json`）+ CI workflow（`.github/workflows/ci.yml`，**注明未执行**）。 |
| 开源 | 9 | **9** / 10 | 9 | 10 | 0：仍无外部采用证据。 |
| 创作手记 | 9 | **9.5** / 10 | 9.5 | 10 | +0.5：新增「4.1 vs 3.0 量化差异」与「90 分证据账本」两节（`PLAYSMITH-创作手记-v9.0.md`、本账本）。 |
| **合计** | **83.0** | **91.5** | **90** | 100 | `(27+21+25+9+9.5)=91.5`；保守 = 91.5 − 1.5（CI 未执行 0.5 + 无外部采用 1.0），不再重复扣。 |

### 1.1 保守口径说明（91.5 → 90 怎么扣）

- **扣 1.5，只扣两项**：CI 未执行 **0.5**（`.github/workflows/ci.yml` 已加，未 push、未在远端触发）；无外部采用证据 **1.0**（API 限流，star/fork 未复核）。
- **与更早版本的扣法不同**：旧口径在维度外另扣 3 分（CI、采用、真机 / 视觉等混在一起）；本轮把 0.5B 失败、无真机 GX10、视觉极简等风险项分别留在 AI、工程、实用维度内扣分，保守口径不再重复扣，只保留 CI 与采用两项共 1.5。
- 保守分项：实用 27 / AI 21 / 工程 25 / 开源 9 / 手记 9.5；合计 91.5 − 1.5 = **90**。
- 对外写 **91 / 保守 90**；91.5 只出现在账本内部，不进参赛稿、README、评审等对外材料。

---

## 2. 3.0 = 83.0 → 4.1 = 91.5 的增量分解

3.0 分项基线按官方评分表：实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9 = **83.0**。

| 维度 | 3.0 | 4.1 | 增量 | 改了什么 | 证据文件 | 为什么只算一次 |
| --- | ---: | ---: | ---: | --- | --- | --- |
| 实用 | 24 | **27** | **+3** | 见下 P1–P5 | 见下 | 五条各自落在不同交付面；同一运行时 / 同一验收面不在工程、AI 维度重复计 |
| AI 原生 | 19 | **21** | **+2** | P6 交付面 + 声明式规格、多画像试玩、有界修复闭环等沿用能力 | `evidence/model-inloop-local-05b-n5.json`、`evidence/model-inloop-local-05b-constrained.json` | 0.5B 0/5 不加分；负结果披露只支撑诚实口径，不换算成正向分数；constrained 与 1.5B 只作方法论证据 |
| 工程 | 22 | **25** | **+3** | 确定性可复现 + 验收面扩容 + 解包复跑 + CI workflow 落地（未执行） | `evidence/determinism-3d.md`、`docs/ACCEPTANCE-4.1.md`、`docs/_evidence/package-unpack-check-4.1.json`、`.github/workflows/ci.yml` | 确定性是质量修复，同一改动不在实用 / AI 重复计；测试 / verify 增量只在工程计一次，不在实用重复计 |
| 开源 | 9 | **9** | **0** | 无新增外部采用证据 | `README.md` 覆盖边界节 | 不重复加 |
| 手记 | 9 | **9.5** | **+0.5** | v9.0 新增量化差异章节与账本摘要 | `PLAYSMITH-创作手记-v9.0.md`、本账本 | 补章节不构成新交付面，只计 0.5 |
| **合计** | **83.0** | **91.5** | **+8.5** | | | |

### 2.1 实用维度 +3 的逐条记账（P1–P5）

| # | 改了什么 | 证据文件 | 为什么只算一次 |
| --- | --- | --- | --- |
| P1 | 跑酷从模板 + 探针升级为**第二条真运行时**：`parkour-runtime.mjs` 同一份源码既生成 `dist/parkour.html`，也被 8 条跑酷闸门 import；8/8 PASS，老手 5/5 完赛 26.78–27.05s、推进 99% | `evidence/parkour-verdict.md`、`docs/_evidence/parkour-4.1.log`、`skills/playsmith-3.0/lib/parkour-runtime.mjs` | 运行时与 8 门是同一件事的两端；验收面数量不在工程维度重复计 |
| P2 | 弹幕生存成为**第三条真运行时**：`bullet-hell-runtime.mjs` 同一份源码既由 `tools/bullet-hell-page.mjs` 内联生成 HTML，又被 `gates-bh.mjs`（Node）与 `playables/gate-04.mjs`（浏览器）import；不是 `orbit-bullet.html` 模板换皮 | `evidence/bh-compile.md`、`evidence/bh-verdict.md` / `.json`、`evidence/bh-gate.md` / `.json`、`playables/04-bullet-hell.html`、`playables/04-bullet-hell.spec.json` | 编译链路、7 条 Node 闸门、10 条浏览器深闸是同一运行时改动的两端，不拆成两分；不在工程维度重复计 |
| P3 | 四个单文件成品可离线双击即玩，零外链 / 零 CDN / 零模型 Key，Chromium headless + SwiftShader 实跑 **4/4 PASS** | `playables/gates.mjs`、`evidence/playables-gate.json`（4 PASS / 0 FAIL）、`playables/MATRIX.md`、`playables/matrix.json` | 第 4 个成品只在实用计一次；浏览器探针记录不在工程“测试数量”重复计 |
| P4 | Workbench 交付面落地：Game Contract → NPC 模拟 → 五函数探针 → GX10 预算预检 → 17 项验收，含 live 探针与 Creator Console 真浏览器自检 | `evidence/workbench/workbench-run-live.md`、`docs/_evidence/verify-workbench-4.1.log` | 17 项验收是同一交付面的自检清单，不在工程维度重复计 |
| P5 | 品类路由诚实出口：arena / 跑酷 / 弹幕走编译，塔防走模板 + 合同，未知品类只出合同并写 `adapter-required`，不映射成 arena 充数 | `tests/route-case.mjs`（5 条路由断言）、`tools/route-brief.mjs`、`docs/REPRODUCE.md` | 路由守卫只计一次；不把“拒绝错误品类”重复算作产品能力 |

### 2.2 AI 原生维度 +2（P6）

| # | 改了什么 | 证据文件 | 为什么只算一次 |
| --- | --- | --- | --- |
| P6 | 统一 brief→可玩 HTML 入口：`tools/brief-to-playable.mjs` 按品类路由到已验收成品之一，复制成单文件并跑浏览器硬条件；三路由回执均 `gate=true`；负结果如实披露，不粉饰：0.5B raw 0/5、0.5B constrained v2 0/5（`metric_invalid`×12 / `verb_invalid`×6 / `genre_mismatch`×4 / `title_invalid`×4，repair 5 次 0 救回）、1.5B v1 0/5、1.5B v2 1/5 | `tools/brief-to-playable.mjs`、`skills/playsmith-brief-to-playable/SKILL.md`、`evidence/brief/`、`evidence/model-inloop-local-05b-n5.json/.md`、`evidence/model-inloop-local-05b-constrained.json/.md`、`evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`、`evidence/model-inloop-grammar-fix.md` | 入口与负结果披露是同一诚实交付面；模型失败记录只支撑“如实披露”这一条，不换算成模型成绩；AI 加分不来自模型通过率；不在工程重复计 |

### 2.3 工程维度 +3 的逐条记账（E1–E4）

| # | 改了什么 | 证据文件 | 为什么只算一次 |
| --- | --- | --- | --- |
| E1 | 同种子可复现确定性：3D 竞技场 seed42 三次独立加载 hash 同为 `6e511b2e`，异种子 7 为 `16509515`；弹幕成品 seed42 三次 `649f1b0a`，seed104 `3a13c6c0` | `evidence/determinism-3d.md`、`evidence/bh-gate.md`、`evidence/playables-gate.json` | 确定性属质量修复，同一改动不在实用 / AI 维度重复计 |
| E2 | 验收面扩容：`npm run verify` **10 PASS / 0 FAIL**；`npm test` **22/22 组**；`verify:workbench` **17**；`parkour` **8**；`gates-bh` **7/7**；`gate-04` **10/10** | `docs/ACCEPTANCE-4.1.md`、`docs/_evidence/acceptance-runs-4.1.json`、`evidence/bh-compile.md` 第 5 节 | 测试 / verify 增量只在工程计一次，不在实用交付面重复计 |
| E3 | 解包复跑：`.skill` 不含 `node_modules` / `.git` / `page/` / `dist/`，解包后离线复跑通过 | `docs/_evidence/package-unpack-check-4.1.json` | 打包纪律只在工程计一次 |
| E4 | CI workflow 落地：`.github/workflows/ci.yml` 覆盖离线套件（test / verify / parkour / verify:workbench / gates-bh / 解包结构检查）；**未 push、未在远端执行** | `.github/workflows/ci.yml`、`evidence/bh-compile.md` 第 4 节 | workflow 存在性只计一次；未执行的 0.5 分在保守口径扣，不在工程维度内重复扣 |

### 2.4 实用维度为什么扣到 27（不满分）

- **塔防仍是模板**：路径、波数、经济仍是 `towerline.html` 模板自带；brief 数值由合同锁，参数化生成尚未接入。
- **未知品类只出合同**：RPG / 联机 / 剧情分支没有适配器，`adapter-required`。
- **视觉仍是极简几何**：没有美术资产管线；产出可用性因此受限。

---

## 3. 五维逐项：原始扣分点 → 本轮做了什么 → 分值变化 → 证据

### 3.1 实用（27/30，保守 27）

| 项 | 原始扣分点（3.0 / 4.0） | 本轮做了什么 | 分值变化 | 证据路径 |
| --- | --- | --- | --- | --- |
| 品类覆盖 | 3.0 只有 arena 可编译；平台 / 弹幕 / 塔防都是模板 + 探针 | 跑酷、弹幕先后成为 compiled 运行时；compile 覆盖 arena / 跑酷 / 弹幕三品类；塔防仍是模板 | 24 → 27（+3，见 P1–P5） | `skills/playsmith-3.0/lib/arena-runtime.mjs`、`parkour-runtime.mjs`、`bullet-hell-runtime.mjs`；`tools/compile.mjs` |
| 上手 / 部署 | 浏览器零 Key 可玩；Workbench 脚本只需 Node | 不变；四个成品断网可双击运行 | 不计增量 | `evidence/playables-gate.json` |
| 产出可用性 | 模板可玩但不是生成物；视觉网格 + 圆点 | 四成品含手写 WebGL 3D 与弹幕生存；仍无美术管线，不上调 | 保留扣分 | `playables/03-void-arena.html`、`playables/04-bullet-hell.html` |

### 3.2 AI 原生（21/25，保守 21）

| 项 | 原始扣分点 | 本轮做了什么 | 分值变化 | 证据路径 |
| --- | --- | --- | --- | --- |
| 在环模型成绩 | 本地 0.5B N=5 **0/5，verdict=FAIL**（raw 解析 3/5） | 未改善，照实保留；0.5B constrained v2 同样 **0/5**（解析 5/5，`metric_invalid`×12 / `verb_invalid`×6 / `genre_mismatch`×4 / `title_invalid`×4，repair 5 次 0 救回）；1.5B v1 **0/5**、1.5B v2 **1/5**（seed104 PASS，其余 `metric_invalid`：target 不含数字）。更大模型 + 同 grammar + 1 次 repair 仍只有 1/5，只能当负证据；**1.5B ≠ 0.5B，不能替 0.5B 的 0/5** | 不加分；继续扣 | `evidence/model-inloop-local-05b-n5.json/.md`、`evidence/model-inloop-local-05b-constrained.json/.md`、`evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`、`evidence/model-inloop-local-05b-compare.md`、`evidence/model-inloop-grammar-fix.md` |
| 闭环方法 | 品类路由、声明式规格、多画像试玩、有界修复、五函数探针 | 闭环结构沿用；统一 brief→HTML 入口补齐交付面；constrained grammar 修复只作为“方法论改进”证据，不换算成分数 | 19 → 21（+2，P6）；历史增量已计不重复 | `tools/model-loop.mjs`、`tools/brief-to-playable.mjs`、`scripts/repair-demo.mjs` |
| 学习环 | 无模型微调、无学习环 | 未做，保留扣分 | — | — |

### 3.3 工程（25/25，保守 25）

| 项 | 原始扣分点 | 本轮做了什么 | 分值变化 | 证据路径 |
| --- | --- | --- | --- | --- |
| 可复现性 | 3D 竞技场早期跨运行终态波动；hash 只做 8 位存在性校验 | 刷怪 / 弹道 / 粒子 / 掉落 / 震屏 / 音频噪声全部走 `mulberry32(seed)` 派生 RNG；seed42 三次独立加载 hash 同为 `6e511b2e`，异种子 7 为 `16509515`；弹幕成品 seed42 三次 `649f1b0a`，seed104 `3a13c6c0` | 计入 E1 | `evidence/determinism-3d.md`、`evidence/bh-gate.md`、`evidence/playables-gate.json` |
| 验收覆盖 | 3.0 验收面最窄 | `npm run verify` **10 PASS / 0 FAIL**；`npm test` **22/22 组**；`verify:workbench` **17 PASS**；`parkour` **8 PASS**；`playables:check` **4 成品 + 2 冒烟**；`gates-bh` **7/7**；`gate-04` **10/10** | 计入 E2 | `docs/ACCEPTANCE-4.1.md`、`docs/_evidence/acceptance-runs-4.1.json`、`evidence/bh-compile.md` 第 5 节 |
| 打包纪律 | 解包复跑未纳入收口 | `.skill` 解包无 `node_modules`，离线复跑通过 | 计入 E3 | `docs/_evidence/package-unpack-check-4.1.json` |
| CI | 远端 CI 未执行 | `.github/workflows/ci.yml` 已加（离线套件）；**未 push、未在远端触发运行**，不写成“CI 通过 / 已绿” | 计入 E4；未执行的 0.5 在保守口径扣 | `.github/workflows/ci.yml`、`evidence/bh-compile.md` 第 4 节 |
| 真机 | 无物理 GX10 benchmark | 未做；27.9GB / 100.1GB / 8.4 tok/s 仍是预算预检 | 保留边界 | `skills/playsmith-workbench/scripts/gx10-budget.mjs` |

### 3.4 开源（9/10，保守 9）

| 项 | 原始扣分点 | 本轮做了什么 | 分值变化 | 证据路径 |
| --- | --- | --- | --- | --- |
| 采用证据 | 无外部采用证据（API 限流，star/fork 未复核） | 未新增可核对的采用记录；MIT、公开仓库、Pages、Release（历史 v4.1.0）保留 | **0 增量**，继续扣 1.0（保守口径） | `README.md`、`docs/RELEASE-4.1.md` |

### 3.5 创作手记（9.5/10，保守 9.5）

| 项 | 原始扣分点 | 本轮做了什么 | 分值变化 | 证据路径 |
| --- | --- | --- | --- | --- |
| 手记质量 | 历史章节以 3.0 / 4.0 为主 | v9.0 新增「§4.1 vs 3.0 量化差异」表与「到 90 分的证据账本」摘要；不重写历史章节 | **+0.5** | `PLAYSMITH-创作手记-v9.0.md`、本账本 |

---

### 3.6 模型对照总表（本地在环，N=5）

| 组别 | 通过 / N | 解析 | repair 救回 | 主要失败码（最终轮计数） | 证据 |
| --- | ---: | ---: | ---: | --- | --- |
| 0.5B raw | **0/5** | 3/5 | 0/5 | `json_parse_error`×2、`metric_invalid`×9、`title_invalid`×3、`verb_invalid`×3、`first_minute_invalid`×3、`loop_shape`×2、`genre_mismatch`×2、`verbs_shape`×1 | `evidence/model-inloop-local-05b-n5.json/.md` |
| 0.5B constrained v2 | **0/5** | 5/5 | 0/5 | `metric_invalid`×12、`verb_invalid`×6、`genre_mismatch`×4、`title_invalid`×4 | `evidence/model-inloop-local-05b-constrained.json/.md` |
| 1.5B v1（constrained） | **0/5** | 5/5 | 0/5 | `title_invalid`×5（每行均含，英文标题）、`metric_invalid`×8、`verb_invalid`×4 | `evidence/model-inloop-local-15b-constrained.json/.md` |
| 1.5B v2（prompt v2） | **1/5** | 5/5 | 0/5 | seed104 PASS；`metric_invalid`×8、`title_invalid`×1（其余失败 target 不含数字） | `evidence/model-inloop-local-15b-v2.json/.md` |

口径备注：

- 0.5B constrained v1 因 grammar 与 validator 口径不一致已作废，结果见 `*.v1-deprecated.*`，不参与结论；见 `evidence/model-inloop-grammar-fix.md`。
- 1.5B 两组都是负证据：更大的本地模型 + 同 grammar + 1 次 repair 仍只有 1/5。不能写“本地小模型在环跑通”，更不能替 0.5B 的 0/5 计分。
- 历史云端两条 PASS（pollinations / openai）不是本地小模型样本，单列，不并入本表。

## 4. 四条 90+ 边界现状（哪条关了、哪条没关）

| # | 边界 | 现状 | 本轮证据 | 剩余缺口 |
| --- | --- | --- | --- | --- |
| 1 | compile 多品类（不只是 arena 一条编译路径） | **已关闭** | 三条 compiled 运行时：`arena-runtime.mjs`、`parkour-runtime.mjs`、`bullet-hell-runtime.mjs`；`tools/compile.mjs` 三品类编译；专属闸门 arena 10 / 跑酷 8 / 弹幕 7；四个成品实跑 4/4（`evidence/playables-gate.json`、`evidence/bh-compile.md`） | 塔防仍是模板 + 合同；跑酷只有横版（攀爬 / 钩爪 / 重力反转未做）；未知品类只出合同 |
| 2 | 本地 0.5B 在环 ≥3/5 | **未关闭** | raw N=5 **0/5 FAIL**（解析 3/5）；constrained v2 **0/5**（解析 5/5，repair 5/5 触发、0 次救回）；1.5B v1 **0/5**、v2 **1/5**（对照负证据） | 0.5B 内容级错误（genre 取值、标题汉字数、动词形态、metric target 缺数字）未消除；grammar 修复只解决形状类错误 |
| 3 | 真机 GX10 实机 benchmark | **未关闭** | 预算预检：32B / INT4 / 64k = 27.9GB，headroom 100.1GB，decode ≈8.4 tok/s | 没有在物理 GX10 上跑 exact runtime / model revision / KV precision；预检不是实测 |
| 4 | 视觉抬一档 / 真人可玩性数据 | **未关闭** | 成品仍为程序化霓虹 / 极简几何；闸门与自动试玩只压下限 | 无美术资产管线；无真人可玩性测试数据；闸门不证明“好玩” |

> 口径：四条边界里只有第 1 条（compile 多品类）被真正关闭；第 2、3、4 条照实写“仍未关闭”。边界状态以本表为准，任何对外材料不得把未关闭项写成已关闭。

---

## 5. 不写 90+ 的理由（保留）

1. **91.5 是作者侧复评，不是评委官方分**。本账本只证明 4.1 相对 3.0（81）的增量；正式参赛必须披露“作者兼评委”关系并回避自评。
2. **四条 90+ 边界只关了一条**。compile 多品类已关闭，但 0.5B 在环、真机 GX10、视觉 / 真人可玩性三条仍开着；拿“工程完整度”冒充“产品完成度”不成立。对外写保守 90，不写 90+。
3. **CI 只写了 workflow，没在远端跑过**。`.github/workflows/ci.yml` 未 push、未触发；材料里不得出现“CI 通过 / CI 已绿”。
4. **0.5B 的 0/5 一个字不改**。constrained 与 1.5B 是方法论 / 对照证据，不替 0.5B 换算成绩；历史单次样本不并入 N=5 复测结论。
5. **同一个改动只计一次**。跑酷 / 弹幕运行时、17 项 Workbench 验收、确定性修复都只在主维度计一次，不在工程、AI、实用之间重复加分。

---

## 6. 待补项（占位，不编数）

| 项 | 现状 | 占位口径 |
| --- | --- | --- |
| 0.5B constrained 复测 | grammar 修好后 v2 已跑：0/5，解析 5/5 | 证据 `evidence/model-inloop-local-05b-constrained.json/.md`；结论随 0.5B 整体记 0/5 |
| 1.5B 对照 | 已跑完：v1 0/5、v2 1/5 | 负证据，不替 0.5B 的 0/5 计分；明细见 §3.6 模型对照总表 |
| 远端 CI | workflow 已入库，未 push、未执行 | 远端是否绿色以实际 workflow 执行为准；本轮不写“CI 通过” |

---

## 7. 证据索引

### 7.1 成品与运行时

- `playables/gates.mjs` — 四个成品浏览器实跑闸门（4/4）。
- `evidence/playables-gate.json` — 四个成品浏览器实跑 4/4 PASS（含 NEON BARRAGE）。
- `evidence/determinism-3d.md` — VOID ARENA 3D 同种子复现：seed42 三次 `6e511b2e`，seed7 `16509515`。
- `evidence/bh-compile.md` — NEON BARRAGE 编译链路：`dist/bh.html` 37,484 B、`dist/bh.spec.json`，specHash `c7f04e61`，`--verify` 7/7。
- `evidence/bh-verdict.md` / `.json` — 弹幕 Node 闸门 7 PASS / 0 FAIL（五种子终态表）。
- `evidence/bh-gate.md` / `.json` — 弹幕成品浏览器深闸 10 PASS / 0 FAIL：seed42 三次 `649f1b0a`，seed104 `3a13c6c0`。
- `playables/04-bullet-hell.html`（37,537 B）、`playables/04-bullet-hell.spec.json`（2,108 B）。

### 7.2 验收套件

- `docs/ACCEPTANCE-4.1.md` — 本轮复跑命令、exit code、计数、耗时、Node 版本。
- `docs/_evidence/acceptance-runs-4.1.json` — 机器可读验收记录。
- `docs/_evidence/package-unpack-check-4.1.json` — 解包复跑记录。
- `evidence/parkour-verdict.md` — 跑酷 8 门与老手 / 新手实测。
- `evidence/workbench/workbench-run-live.md` — Workbench live 探针 17 项记录。

### 7.3 模型在环（FAIL，照实保留）

- `evidence/model-inloop-local-05b-n5.json` / `.md` — 0.5B raw N=5，0/5 FAIL。
- `evidence/model-inloop-local-05b-constrained.json` / `.md` — 0.5B constrained v2，0/5 FAIL。
- `evidence/model-inloop-local-15b-constrained.json` / `.md` — 1.5B v1，0/5 FAIL。
- `evidence/model-inloop-local-15b-v2.json` / `.md` — 1.5B v2（prompt v2），1/5（seed104 PASS，其余 FAIL）。
- `evidence/model-inloop-local-05b-compare.md` — raw vs constrained 对照。
- `evidence/model-inloop-grammar-fix.md` — v1 grammar 口径作废、v2 修正记录。

### 7.4 流程与边界

- `.github/workflows/ci.yml` — CI workflow（未 push、未执行）。
- `PLAYSMITH-4.1-合流评审.md` — 分项复核全文与基线说明。
- `docs/GATES.md` — 闸门分类与四条专属闸门套件。
- `docs/KNOWN-MISMATCHES.md` — 页面 vs 仓库实物差异清单。

## 8. 分项求和校验

| 实用 | AI | 工程 | 开源 | 手记 | 内部合计 | 保守 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 27 | 21 | 25 | 9 | 9.5 | **91.5** | **90** |

`(27+21+25+9+9.5)=91.5；91.5−1.5=90`。对照：4.1 保守 90 > GSP 1.2 84.5 > 3.0 83.0。对外写“保守 90”，不写 90+。
