# PLAYSMITH 创作手记 v9.0

**版本**：4.1.0  
**日期**：2026-12-04  
**一句话**：这一版没有把三条线“拼得更大”，而是把它们拼到**同一把尺子、同一套验收、同一个发布页**上；能复跑的留下，不能复跑的写进边界。

---

## 0. 为什么要写 v9.0

v8.0 写的是 4.0：四类路由、Workbench 并入、8 / 14 / 14 验收、GX10 预检、87 分复评。它解决的是“不同品类有诚实出口”。

但 4.0 之后，桌面上还躺着三份互相打架的材料：

- `new-chat-6` 的 v3.1 自评 **95**；
- `new-chat-7` 的 v3.1 自评 **88**；
- `new-chat-9` 的 4.0 自评 **87**。

三份都写了“相对上一版多了什么”，但同一把尺子下，PLAYSMITH 3.0 被记成 **88 / 79 / 81** 三种分，GAME SUPER POWER 被记成 **89 / 85 / 83** 三种分。把它们相加，等于把起点偷偷抬高；直接发 95，等于把自建基线当成原始评审。

4.1 要做的不是“再写一个版本”，而是回答三个问题：

1. **代码以谁为基线？** 以 4.0 为骨架，叠加 7 的跑酷、6 的 Workbench，再补弹幕第三条运行时；不反向覆盖 4.0 已经跑通的链路。
2. **分数以谁为锚？** 只认官方评分表 **3.0 = 83.0**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；GSP 1.2 = **84.5**（实用 27 / AI 20 / 工程 20 / 开源 9 / 手记 8.5），是另一个作品的对照分；旧记 83 为历史复核锚点，不混用。4.1 内部复评 **91.5**，保守 **90**，对外写 **91 / 保守 90**。
3. **页面怎么证明？** 不印自评分，只放可复跑的能力与数字；页面里的每个新板块都能指到仓库文件或命令。

这一版的数字，原始输出在 `docs/TEST-REPORT-4.1.txt` 与 `evidence/` 下的闸门记录。

---

## 1. 合流：三条线各拿什么

### 1.1 代码基线：4.0

4.0 的骨架最完整：`route-brief` 四类路由、Workbench、14 组测试、8 项验收。合流不从 3.1 反向覆盖，而是在 4.0 上做加法。

### 1.2 从 7 拿：第二条真运行时（跑酷）

`new-chat-7` 的跑酷不是“把 `skyline-run.html` 换个名字”，而是一套独立运行时：

- `genre-router.mjs`：先判品类，再选运行时；
- `parkour-runtime.mjs`：横版跑酷的物理、加速带、无人机、落地冲击；
- `gates-parkour.mjs`：8 条专属闸门；
- `parkour-page.mjs`：运行时 → 单文件 HTML，只去 export，不加逻辑。

关键不变量：跑酷闸门 import 的运行时，必须与 `dist/parkour.html` 内联的是同一份源码。否则“页面能玩”和“闸门能过”就是两套东西。

### 1.3 从 6 拿：Workbench 与 Creator Console

`new-chat-6` 的 Workbench 是一条独立交付线：

- `workbench/studio.html`：CONTRACT / PROBE / GX10 / 32 CARDS 四个 tab，单文件零依赖；
- `studio-server.mjs`：本地 HTTP 服务；
- `repair-demo.mjs`：6 轮有界修复，3 accepted / 3 rolled back；
- `verify-workbench.mjs`：17 项验收，含 live 探针与 Studio 真浏览器自检。

4.0 已经有 Workbench，但 4.0 的验收是 14 项；4.1 把 6 的 live 探针、修复演示、Studio 自检补进来，扩到 17 项。

### 1.4 本轮新增：第三条真运行时（弹幕生存）

弹幕不再是 `orbit-bullet.html` 模板 + 行为探针：

- `bullet-hell-runtime.mjs`：弹幕生存的刷怪、Boss 压场、子弹轨迹、HP / 击杀判定；
- `tools/bullet-hell-page.mjs`：运行时 → 单文件 HTML；
- `gates-bh.mjs`：7 条 Node 纯逻辑闸门；`playables/gate-04.mjs`：10 条浏览器深闸（同种子三跑 hash 比对）。

同一份 `bullet-hell-runtime.mjs` 既被页面内联生成 HTML，又被两套闸门 import；不是模板换皮。

### 1.5 没有动的核心

- `skills/playsmith-3.0/lib/arena-runtime.mjs`
- `skills/playsmith-3.0/scripts/gates.mjs`
- `skills/playsmith-3.0/scripts/runner.mjs`

arena 的 `--preset neon-requiem` 仍是 **10 PASS**、`specHash 92938d38`、HTML 463.5 KB。合流没有改核心引擎，也没有改 10 门判据。

---

## 2. 验收：从 4.0 的 8 / 14 / 14 到 4.1 的 10 / 22 / 17 / 8

### 2.0 §4.1 vs 3.0 量化差异

| 指标 | 3.0 基线 | 4.1 本轮 | 变化 | 证据 |
| --- | ---: | ---: | --- | --- |
| 真运行时 | 1（arena） | **3**（arena / 跑酷 / 弹幕） | 1 → 3 | `skills/playsmith-3.0/lib/` 三份 `*-runtime.mjs` |
| 可玩成品 | 0 | **4**（平台 / 塔防 / 3D 竞技场 / 弹幕生存） | 0 → 4 | `evidence/playables-gate.json`（4/4 PASS） |
| `npm run verify` 验收项 | 8 | **10** | 8 → 10 | `docs/ACCEPTANCE-4.1.md`、`docs/_evidence/acceptance-runs-4.1.json` |
| `npm test` 测试组 | 14 | **22** | 14 → 22 | `docs/ACCEPTANCE-4.1.md`、`evidence/bh-compile.md` 第 5 节 |
| 专属闸门套件 | 0（arena 10 门不算品类套件口径） | **4 套**（arena 10 / TD 4 / 跑酷 8 / 弹幕 7） | 0 → 4 | `docs/GATES.md` |
| 确定性 | 无同种子复现记录 | **同种子可复现**：3D 与弹幕成品同种子多次加载 hash 一致、异种子换指纹 | 无 → 有 | `evidence/determinism-3d.md`、`evidence/bh-gate.md` |
| compile 品类 | 1（仅 arena） | **3**（arena / 跑酷 / 弹幕） | 1 → 3 | `tools/compile.mjs`、`evidence/bh-compile.md` |
| 本地 0.5B 在环 | 0/5 | **0/5（未变）** | 未改善 | `evidence/model-inloop-local-05b-n5.json/.md`、`evidence/model-inloop-local-05b-constrained.json/.md`；1.5B 对照见 `evidence/model-inloop-local-15b-*.json/.md` |

### 2.1 本轮验收实测

| 入口 | 4.0 | 4.1 | 新增 |
|---|---:|---:|---|
| `npm run verify` | 8 项 | **10 项** | 跑酷 8 门、弹幕 Node 闸门等并入全量串跑 |
| `npm test` | 14 组 | **22 组** | 跑酷闸门、Workbench 7 项、弹幕运行时离线测试、brief 三路由 |
| `npm run verify:workbench` | 14 项 | **17 项** | live 探针、6 轮修复、Studio 自检 |
| `npm run parkour` | — | **8 门** | 跑酷专属闸门 |

实测：

- `npm run verify`：**10 PASS / 0 FAIL**。
- `npm test`：**22/22 组通过，0 跳过**。
- `npm run verify:workbench`：**17 PASS / 0 FAIL**，探针 `mode=live`，Studio `SELFTEST PASS`。
- `npm run parkour`：**8 PASS / 0 FAIL**。
- `npm run playables:check`：**4 成品 PASS + 2 冒烟 PASS**；`gates-bh.mjs` **7/7**；`gate-04.mjs` **10/10**。

跑酷关键数字：

- 老手 5/5 完赛，**26.78–27.05s**，推进 **99%**；
- 加速带每局 **4** 次，峰值 **858px/s**（基线 330px/s）；
- 重落 38 / 轻落 72；
- 新手平均推进 **63%**，最长停滞 2 tick；
- seed42 两次 `44841eec`；seed104 `d6a1ea69`；
- 最大缺口 162px、抬升 71px、满射程 247px；
- 关卡 9680px、seed 42；通用平台 brief `7e82892a`，成品 brief `a1d5a480`。

### 2.2 四个成品、两条冒烟、一条入口

收口这一轮又补了一个能被验收的交付面：

- `playables/` 四个单文件成品（平台 / 塔防 / 手写 WebGL 3D 竞技场 / 弹幕生存），Chromium headless 实跑 4/4 PASS；矩阵写清每个品类落在哪个运行时，`runtime-smoke/` 的 Three.js / Phaser 只标 `smoke`——证明库能打进单文件跑起来，**不是完整游戏**。
- `tools/brief-to-playable.mjs` 是一条命令入口：按品类路由到成品之一，复制成单文件，探针跑硬条件，落 HTML/JSON/PNG 回执。它不是第四个引擎，不生成新玩法；三条路由回执都 `gate=true`，记录在 `evidence/brief/`。
- 本轮全量复跑的命令、exit code、计数、耗时和原始日志汇总在 `docs/ACCEPTANCE-4.1.md`；每个数字都能指回一个日志或 JSON。

#### 四个成品实跑状态

| 成品 | 文件 | 运行时 | 终态 | 确定性 |
| --- | --- | --- | --- | --- |
| NEON RAIN RUN | `playables/01-neon-rain-run.html` | Canvas 2D | 33.92s 完赛，14/26 光点，HP 100 | 同种子双跑 hash `6e771141` 一致 |
| CIRCUIT SIEGE | `playables/02-circuit-siege.html` | Canvas 2D | 8/8 波，156 击杀，12 命 0 漏 | 同种子双跑 hash `EBC6208B` 一致 |
| VOID ARENA 3D | `playables/03-void-arena.html` | 手写 WebGL 1.0 | 45.0s 生存，39 击杀，88 HP，127/190 命中 | seed42 三次独立加载 `6e511b2e`；异种子 7 `16509515` |
| NEON BARRAGE | `playables/04-bullet-hell.html` | Canvas 2D | 45.017s，44 击杀，94 HP | seed42 三次 `649f1b0a`；异种子 104 `3a13c6c0` |

#### 3D 竞技场：种子 RNG 修复

3D 成品早期跨运行终态会波动；本轮把刷怪、弹道散布、粒子、掉落、震屏、音频噪声全部改走 `mulberry32(seed)` 派生 RNG，`__PS_PROBE__` 接口与 60Hz 固定步长未改。修复后：seed42 三次全新页面独立加载，hash 同为 `6e511b2e`，终态 39 击杀 / 88 HP / 190 发 127 命中逐项相同；异种子 7 为 `16509515`（明细 `evidence/determinism-3d.md`）。修复前跨运行波动的旧数值只作历史基线，不代表当前构建。

#### 弹幕成品：spec 驱动生成

NEON BARRAGE 由 spec 驱动生成：`playables/04-bullet-hell.html` 37,537 B，配套 `04-bullet-hell.spec.json` 2,108 B。编译链路实跑 `dist/bh.html`（37,484 B）+ `dist/bh.spec.json`，specHash `c7f04e61`，`--verify` 7/7；浏览器深闸 10/10（`evidence/bh-compile.md`、`evidence/bh-gate.md`）。按 spec 重渲染的 HTML 与已提交成品字节数与 SHA-256 一致（`tests/test-bullet-hell.mjs` 断言）。

---

## 3. 两个被修正的数字：不是“跑分”，是单位错了

### 3.1 跑酷老手 15.75–16.0s → 26.8–27.1s

`new-chat-7` 的交接单写“老手 15.75–16.0s 完赛”。按关卡 9680px、基础速度 330px/s，理论最短约 **29.3s**；实跑 26.8–27.1s 是因为有加速带。15.75s 在物理上不成立。

这类错误最危险：它看起来“更好”，但一复跑就露馅。修正后数字更慢，却可复跑。

### 3.2 新手推进 84% → 63%

`new-chat-7` 写“新手推进 84%”。当前完整跑酷 brief 实跑是 **63%**。84% 可能来自更短或更简单的 brief，不能跨 brief 引用。

这两处都不是“分数高低”，是关卡长度、brief、单位不同造成的口径错误。修正后统一写实测值。

---

## 4. 页面合流：一个真实的 `</body>` bug

4.1 页面以 4.0 页为底，新增 Workbench 黑底横条、跑酷浅底板块、三套闸门横条。构建脚本第一次跑出来时，页面出现两个问题：

- `pageerror: SyntaxError: Unexpected end of input`；
- 1440 宽下 `scrollWidth = 1533`，手机下更夸张。

一开始以为是 base64 太大或 CSS 溢出。逐段排查后发现，根因是**插入试玩脚本时用了 `html.replace("</body>", ...)`**。这个页面里第一个 `</body>` 不在真实文档末尾，而在一个 JS 模板字符串里：

```js
`</body></html>`;return{html:r,bytes:new Blob([r]).size}
```

替换命中了字符串里的 `</body>`，把 47KB 的试玩脚本插进了 JS 字符串中间。浏览器提前关闭 `<script>`，后面的脚本源码变成 HTML 文本，于是既报语法错误，又把页面撑宽。

修复：用 `lastIndexOf("</body>")` 命中真实文档末尾，再插入。修复后：

- `pageerror` 0；
- 1440 / 390 横向溢出 0；
- 跑酷 Blob 新标签可打开，标题 `NEON RAIN RUN · PLAYSMITH`，canvas 存在。

这个 bug 的教训：**不要对 4.6MB 的单文件页面做第一次 `replace`**。同名标签可能出现在模板字符串、示例代码、base64 之外的内联脚本里；必须用 `lastIndexOf` 或带上下文锚点。

---

## 5. 评分：内部复评 91.5，保守 90；对外 91 / 保守 90

按官方评分表同一把尺子（3.0 = 83.0；GSP 1.2 = 84.5 为另一作品对照分，勿混）：

| 维度 | 4.1（内部复评） | 保守 | 依据与证据路径 |
|---|---:|---:|---|
| 实用价值 | **27** / 30 | 27 | 3.0 基线 24 → 27（+3）：第 4 个成品 NEON BARRAGE 是第三条真运行时（spec 生成 + 闸门 import）；`playables/gates.mjs` 4/4、`evidence/playables-gate.json`。扣分：塔防仍是模板，未知品类只出合同，视觉极简。 |
| AI／Agent | **21** / 25 | 21 | 3.0 基线 19 → 21（+2）：统一 brief→可玩 HTML 入口（`tools/brief-to-playable.mjs` 三路由 gate=true、`skills/playsmith-brief-to-playable/SKILL.md`）+ 负结果如实披露。负证据：0.5B raw 0/5；0.5B constrained v2 0/5（`metric_invalid`×12 / `verb_invalid`×6 / `genre_mismatch`×4 / `title_invalid`×4，repair 5 次 0 救回）；1.5B v1 0/5、1.5B v2 1/5（`evidence/model-inloop-local-05b-n5.json/.md`、`evidence/model-inloop-local-05b-constrained.json/.md`、`evidence/model-inloop-local-15b-constrained.json/.md`、`evidence/model-inloop-local-15b-v2.json/.md`、`evidence/model-inloop-grammar-fix.md`）。**AI 加分来自统一 brief→HTML skill 与负结果披露，不来自模型通过率。** 扣分：0.5B 在环 0/5，没有学习环；1.5B 只作对照负证据。 |
| 工程完成度 | **25** / 25 | 25 | 3.0 基线 22 → 25（+3）：3D 同种子三次 hash 一致（`evidence/determinism-3d.md`）+ 22 组测试 / 10 项 verify（`docs/ACCEPTANCE-4.1.md`）+ 解包复跑（`docs/_evidence/package-unpack-check-4.1.json`）+ CI workflow（`.github/workflows/ci.yml`，注明未执行）。 |
| 开源与复用 | **9** / 10 | 9 | 3.0 基线 9 → 9（0）：仍无外部采用证据（API 限流，star/fork 未复核）；MIT、公开仓库、Pages、Release（历史 v4.1.0）保留。 |
| 创作手记 | **9.5** / 10 | 9.5 | 3.0 基线 9 → 9.5（+0.5）：新增「4.1 vs 3.0 量化差异」与「90 分证据账本」两节；历史章节未重写。 |
| **合计** | **91.5** | **90** | `(27+21+25+9+9.5)=91.5`；保守 = 91.5 − 1.5（CI 未执行 0.5 + 无外部采用 1.0），不再重复扣。 |

### 到 90 分的证据账本

逐条增量分解（改了什么 / 证据文件 / 为什么只算一次）、五维逐项扣分点、四条边界现状，完整落在仓库根 **`PLAYSMITH-4.1-90分证据账本.md`**；本节只是摘要。账本口径：同一个改动只在主维度计一次，不在实用、工程、AI 之间重复加分；没有证据的项不许计分。

保守口径只扣两项：CI 未执行 0.5、无外部采用 1.0；0.5B 失败、无真机、视觉极简已留在对应维度内扣分，不重复扣。对外写 **91 / 保守 90**，91.5 不作对外分。

为什么不是 95：95 的材料把 3.0 从 81 抬到 88、把对照作品从旧锚点抬到 89，再算增量；它在这套自建基线里自洽，但不能当 4.1 的对外总分。

---

## 6. 四条边界：哪条关了、哪条没关

| # | 边界 | 现状 | 说明 |
| --- | --- | --- | --- |
| 1 | compile 多品类 | **已关闭** | arena / 跑酷 / 弹幕三条 compiled 运行时，compile.mjs 三品类编译，闸门 10 / 8 / 7；塔防仍是模板。 |
| 2 | 0.5B 在环 ≥3/5 | **未关闭** | 本地 0.5B N=5 raw **0/5，verdict=FAIL**（解析 3/5）；constrained v2 同样 0/5；1.5B v1 0/5、v2 1/5，只作对照负证据，不替 0.5B 计分。历史单次样本不并入 N=5 复测结论。 |
| 3 | 真机 GX10 | **未关闭** | 27.9GB / 100.1GB / 8.4 tok/s 都是预算预检，没有物理机 benchmark。 |
| 4 | 视觉抬一档 / 真人可玩性 | **未关闭** | 仍是极简几何，没有美术资产管线，没有真人可玩性数据；闸门只压下限。 |

四条任意一条关闭，才有资格谈更高区间。现在写 90+ 是拿“工程完整度”冒充“产品完成度”。

---

## 7. 交接：页面之外还要做什么

4.1 的本地验收与重打包已完成；远端未推送：仓库、页面、`.skill`、评审、交接单、测试报告都在。

发布状态口径：`v4.1.0` 历史上已发布到远端，本轮只读核验 Pages / Release 可达；**本次验收收口重打包未推送、未发新 Release、未重新部署**。

- 本次重打包产物若要上线，需要作者登录推送；
- 远端 CI 需要重跑 Node 矩阵（当前 CI workflow `.github/workflows/ci.yml` 已加，但**未 push、未在远端执行**，不写成“已绿”）；
- GitHub Pages 历史上已把 4.1 页设为站点首页（线上 4,724,885 B、`6f21e315247067ba`）；
- Release 历史上已发 `v4.1.0`，附 `.skill` 与评审；本次重打包未发新 Release；
- 正式参赛必须披露“作者是 `mmjmmj` 账号持有人”，并回避自评。

这些动作需要账号与发布权限，不能由脚本代劳。交接单里按 P0 / P1 / P2 列了清单。

---

## 8. 利益冲突

我是 PLAYSMITH 创空间作者账号 `mmjmmj` 的持有人，同时在这里做评审式复盘。

所以这份 90 分是“作者侧合流复核”，用途是证明 4.1 相对 3.0 的增量，不替代评委独立评分。正式提交时应该：

- 在参赛材料里披露“作者兼评委”关系；
- 自评分数只作为改进对照，不作为官方得分；
- 如赛制要求，回避对本人作品的投票/打分环节。

---

## 9. 复现步骤

```powershell
cd "C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1"

npm run verify            # 10 项
npm test                  # 22 组
npm run verify:workbench  # 17 项
npm run parkour           # 8 门
npm run playables:check   # 四个成品闸门 + 两条运行时冒烟
npm run brief -- --genre arena-3d --brief "45 秒生存竞技场" --out dist/brief.html
```

页面重建：

```powershell
node docs/_evidence/build-page-4.1.mjs
node docs/_evidence/audit-page-4.1.mjs
```

看成品：

- 桌面 `C:\Users\Administrator\Desktop\index.html`
- 仓库 `page/index.html`
- 技能包 `..\playsmith-4.1.skill`

---

## 10. 版本记录

| 版本 | 日期 | 关键变化 |
|---|---|---|
| v5.0 | 2026-11 | 桌面短版，只有结论，没有原始输出 |
| v7.0 | 2026-12 | 3.0 详细版：27 局、10 门、TD 模板、0.5B 失败、23/12 口径（历史版本章节，数字不参与本轮计分） |
| v8.0 | 2026-12-04 | 4.0：四类路由、Workbench 并入、8/14/14 验收、GX10 预检、87 分复评（历史版本章节） |
| **v9.0** | **2026-12-04** | **4.1：跑酷 + 弹幕两条新运行时、Workbench 17 项、10/22/17/8 验收、四个成品、同种子确定性、内部 91.5 / 保守 90（对外 91）合流复核、页面 `</body>` bug** |

v9.0 的原则还是那一句：**能复跑的数字才写，不能复跑的写进边界。**
