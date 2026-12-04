# PLAYSMITH 4.0 · 交接单（给另一个 AI 做融合）

**用途**：把本轮做出来的东西、证据、地址、边界一次讲清，方便另一个 AI 把它自己的“补分版”与这份 4.0 合并。  
**原则**：先对齐评分尺子和证据，再谈总分；不要把两份总分直接相加。

---

## 0. 一句话结论

> 本节为 4.0 历史复核快照（旧口径，已更正）：3.0 基线旧记 81，官方评分表已更正为 **83.0**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；下列 4.0 = 87 为历史复评，不参与 4.1 现行计分。

按上一轮同一把尺子（实用 30 + AI 25 + 工程 25 + 开源 10 + 手记 10）：

- PLAYSMITH 3.0：**81 / 100**（旧口径，已更正为 83.0）
- PLAYSMITH 4.0：**87 / 100**（历史复评）
- GAME SUPER POWER：**83 / 100**（另一个作品的对照分，不是本轮重跑）

4.0 比 3.0 高 6，比 GSP 高 4。**这是作者侧复评，不是评委改分。** 作者是 PLAYSMITH 账号 `mmjmmj` 持有人，正式参赛必须披露利益冲突并回避自评。

---

## 1. 本轮实际做了什么

### 1.1 把桌面 WORKBENCH 并进主仓库

- 来源：`C:\Users\Administrator\Desktop\PLAYSMITH\PLAYSMITH-WORKBENCH`
- 并入：`C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0\skills\playsmith-workbench\`
- 27 个文件、约 92.7 KB，含 16 门、32 卡、NPC 模拟、五函数通用探针、GX10 预算。
- 修了一个 Windows bug：`gx10-budget.mjs` 用 `file://${process.argv[1]}` 判断 CLI 入口，Windows 下 `file://C:\...` 与 `file:///C:/...` 永远不相等，导致静默空跑。改成 `pathToFileURL(process.argv[1]).href` 后正常输出。

### 1.2 新增品类路由，不再“一律 exit 2”

- 新增：`PLAYSMITH-4.0\tools\route-brief.mjs`
- 规则：塔防 → `tower-defense`；平台/跑酷/重力 → `platformer`；弹幕地狱/环形弹幕 → `bullet-hell`；竞技场/割草/生存/一命 → `arena`；其它 → `unknown`。
- 实测：
  - 塔防 brief → `template-verified` + TD 4 PASS；
  - 平台 brief → `template-ready`；
  - 竞技场 brief → `compiled-ready`；
  - RPG brief → `contract-only`，写 `adapter-required`，不映射成 arena。
- **边界**：`compile.mjs` 本身仍只生成 arena。塔防/平台/弹幕是“模板 + 合同 + 探针”，不是任意 brief 参数化生成。

### 1.3 补验收与文档

- 新增 `scripts/verify-workbench.mjs`：14 项 Workbench 验收。
- 扩展 `scripts/verify-all.mjs`：`npm run verify` 从 7 项变 8 项。
- 扩展 `tests/run-tests.mjs`：4 组变 14 组。
- 新增 `docs/GATES.md`：16 门拆成 6 自动 / 4 半自动 / 6 人工签署，明确“8/8 不等于好玩”。
- 新增 `docs/REPRODUCE.md`：逐条命令与预期输出。
- 新增 `examples/briefs.md`：6 条 brief 的路由；明确 20/20、22 次是旧口径，以 23 个变异体 / 12 个拦下 / 11 个幸存为准。
- 重写 `README.md`、新增根 `SKILL.md`、`package.json` 升 4.0.0。
- 新增 `docs/TEST-REPORT.txt`：本轮全部验收原始输出（不是摘要）。

### 1.4 评分复核与创作手记

- `PLAYSMITH-4.0-评分复核.md`：同一把尺子的逐项复评，含总分表、子项表、边界、复跑命令、利益冲突声明。
- `PLAYSMITH-创作手记-v8.0.md` / `.docx`：4.0 的决策、失败清单、Windows 修复案例、87 分理由、下一步。

### 1.5 页面旧口径修正（仅文字）

- 原桌面页：`C:\Users\Administrator\Desktop\index.html`，**未覆盖**。
- 修正版：`PLAYSMITH-4.0\page\index-4.0.html`。
- 已清零：`20/20`、`22 次变异/10 个漏抓`、`只做单局竞技场`、`只覆盖 arena`。
- 无头 Chromium 实测：标题 `PLAYSMITH · 玩匠`，`23 次定向变异` / `6 条 brief 全路由` 可见，旧口径不可见，`pageerror` 为空。
- 页面只改文字，视觉、布局、交互没动；英文 i18n 只同步了数字，未逐条重译。

### 1.6 打包

- `playsmith-4.0.skill`：完整 4.0 包，标准结构（ZIP + 顶层 `playsmith-4.0/` + `SKILL.md` + `references/`）。
- `playsmith-workbench-2.0.skill`：独立 Workbench 2.0 包。
- 解包 `playsmith-4.0.skill` 后复跑：`tests/run-tests.mjs` **14/14**，`scripts/verify-workbench.mjs` **14/14**。

---

## 2. 全部地址（可直接复制）

### 2.1 根目录与包

| 内容 | 绝对路径 |
|---|---|
| 4.0 升级包根目录 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0` |
| 完整 4.0 技能包 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\playsmith-4.0.skill` |
| 独立 Workbench 包 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\playsmith-workbench-2.0.skill` |

### 2.2 评分、手记、证据

| 内容 | 绝对路径 |
|---|---|
| 评分复核（87/100） | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0\PLAYSMITH-4.0-评分复核.md` |
| 创作手记 v8.0（Markdown） | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0\PLAYSMITH-创作手记-v8.0.md` |
| 创作手记 v8.0（DOCX） | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0\PLAYSMITH-创作手记-v8.0.docx` |
| 全量验收原始记录 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0\docs\TEST-REPORT.txt` |
| 页面修正版 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0\page\index-4.0.html` |
| 页面首屏截图 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0\dist\page-4.0.png` |
| 原桌面页（未改） | `C:\Users\Administrator\Desktop\index.html` |
| 桌面 WORKBENCH 原始来源 | `C:\Users\Administrator\Desktop\PLAYSMITH\PLAYSMITH-WORKBENCH` |

### 2.3 关键实现文件

| 内容 | 绝对路径 |
|---|---|
| 品类路由 | `...\PLAYSMITH-4.0\tools\route-brief.mjs` |
| Workbench 验收 | `...\PLAYSMITH-4.0\scripts\verify-workbench.mjs` |
| 全量验收 | `...\PLAYSMITH-4.0\scripts\verify-all.mjs` |
| 测试 | `...\PLAYSMITH-4.0\tests\run-tests.mjs` |
| 16 门说明 | `...\PLAYSMITH-4.0\docs\GATES.md` |
| 复跑手册 | `...\PLAYSMITH-4.0\docs\REPRODUCE.md` |
| 6 条 brief 路由 | `...\PLAYSMITH-4.0\examples\briefs.md` |
| 4.0 总说明 | `...\PLAYSMITH-4.0\README.md` |
| 根技能 | `...\PLAYSMITH-4.0\SKILL.md` |
| Workbench 技能 | `...\PLAYSMITH-4.0\skills\playsmith-workbench\SKILL.md` |
| Windows 修复的预算脚本 | `...\PLAYSMITH-4.0\skills\playsmith-workbench\scripts\gx10-budget.mjs` |

### 2.4 上一轮评审基线（仍在项目目录）

- `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\AI原生游戏工具评审报告.md`
- `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\评审结论一页纸.md`
- `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\评分表.csv`
- `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\证据\`

---

## 3. 评分明细（给融合 AI 对齐用）

### 3.1 总分

| 维度 | 满分 | 3.0 | 4.0 | GSP |
|---|---:|---:|---:|---:|
| 实用价值 | 30 | 22 | **24** | 25 |
| AI／Agent | 25 | 18 | **20** | 20 |
| 工程完成度 | 25 | 23 | **24** | 20 |
| 开源与复用 | 10 | 9 | **9** | 9 |
| 创作手记 | 10 | 9 | **10** | 9 |
| **合计** | **100** | **81** | **87** | **83** |

### 3.2 子项（4.0）

| 子项 | 满分 | 4.0 | 理由（简） |
|---|---:|---:|---|
| 问题真实性 | 10 | 9 | 不变，仍打“小模型写得出来、跑不起来、验收不了” |
| 场景覆盖 | 8 | 6 | +2：四类路由 + 三模板 + TD 4 门 + 18/18 探针；仍非任意 brief 生成 |
| 上手／部署 | 7 | 6 | 不变，浏览器零 Key |
| 产出可用性 | 5 | 3 | 不变，模板可玩但生成物仍极简几何 |
| 任务执行 | 7 | 6 | +1：Workbench 六步 + 32 卡 + GX10 预检；仍确定性 |
| 状态感知 | 6 | 5 | 不变，trace/哈希有，但局限自家运行时 |
| 结果验证 | 7 | 6 | 不变，新增 TD/NPC 门，但 16 门含人工签署 |
| 反馈修正 | 5 | 3 | +1：NPC 60s 3 NPC PASS、6/6 门、model-loop 7→0；0.5B 仍 0/5 |
| 功能完整性 | 8 | 7 | +1：14 项 Workbench + 8 项 verify + 14 组 tests + 四类路由；核心仍 arena |
| 运行稳定性 | 8 | 8 | 不变，CI 全绿、可复跑 |
| 部署可用性 | 5 | 5 | 不变，零依赖 |
| 可维护性 | 4 | 4 | 不变，文档/测试齐 |

---

## 4. 硬证据（对方质疑时直接给）

- `npm run verify`：**8 PASS / 0 FAIL / 0 SKIP**（arena 27 局 10 门、复现、TD、三模板探针、覆盖、模型台、Workbench、GAZE）。
- `npm test`：**14/14 组通过，跳过 0 组**。
- `npm run verify:workbench`：**14 PASS / 0 FAIL**。
- 三模板行为探针：**18/18 PASS**（塔防 6/6、平台 6/6、弹幕 6/6）。
- 无浏览器 headless：**6/6 PASS**（3 模板 × 2 种子）。
- 覆盖探针：塔防 31 状态 / 32 转移 / 0.828；平台 46 / 45 / 0.744；弹幕 38 / 56 / 0.789，全部 PASS。
- 通用五函数探针：3 种子 PASS，`stuck=0`、`nan=false`、`deterministic=true`，哈希 `91e1989a / 70d4b696 / 8dee5776`。
- 塔防：**4/4 PASS**（波次推进、漏怪扣命、经济曲线、防御开火）。
- 解包 `.skill` 后复跑：测试 **14/14**、Workbench **14/14**。

---

## 5. 边界（合并时不要被“补分版”带跑）

1. **`compile.mjs` 仍只生成 arena**。塔防/平台/弹幕是模板 + 合同 + 探针，不是“任意 brief 生成新关卡”。
2. **0.5B 在环仍 0/5**。`model-loop` 的 7 errors → 0 是一次真实修复，不能外推成“模型稳定在环”。
3. **没有物理 GX10**。所有显存/decode 是预检，不是真机 benchmark。
4. **视觉仍是极简几何**。三个模板比 arena 的网格＋圆点好，但离 GSP 的 3D/2D 成品仍有差距。
5. **16 门不是 16 门全自动**。6 自动 / 4 半自动 / 6 人工签署；“8/8 不等于好玩”。
6. **页面旧口径已改，但英文 i18n 未逐条重译**。中文可见文案以 `page/index-4.0.html` 为准。

---

## 6. 给另一个 AI 的融合指令（可直接复制）

```text
你现在拿到的是 PLAYSMITH 4.0 的完整交接材料。请把你自己那份“补分版”与这份 4.0 融合，但遵守以下规则：

1. 先对齐评分尺子：实用 30 + AI 25 + 工程 25 + 开源 10 + 手记 10；子项以 PLAYSMITH-4.0-评分复核.md 为准。不要直接相加两份总分。
2. 每个子项只取“有证据的最高分”，且证据标准一致；同一个改动不能在两份里重复计分。
3. 如果对方也改了 README / SKILL.md / 页面：核心引擎冻结（skills/playsmith-3.0/lib/*、gates.mjs、runner.mjs 不动）；文字可合并；页面只改文字，视觉/布局/交互不动。
4. 任何 90+ 的结论，必须逐条关闭四个边界：compile.mjs 多品类、0.5B 在环 ≥3/5、真机 GX10、视觉抬一档。缺一条就写“未关闭”，不要给 90+。
5. 任何分数必须能指向 docs/TEST-REPORT.txt 或一条可复跑命令；没有输出的数字，降级为“待证”。
6. 保留利益冲突声明：作者是 mmjmmj，作者侧复评不是评委改分；正式参赛披露并回避自评。
7. 输出格式：先给“融合后总分 + 五项 + 子项变化”，再给“新增证据”，最后给“仍未关闭的边界”。不要只给总分。
```

---

## 7. 建议的融合顺序

1. 读 `PLAYSMITH-4.0-评分复核.md`，把两边的子项并排。
2. 读 `docs/TEST-REPORT.txt`，把对方新增的证据逐条标注“有输出/无输出”。
3. 先合并“证据”，再合并“分数”；分数只跟着证据走。
4. 合并后的页面只保留一个版本：`page/index-4.0.html`；原桌面 `index.html` 不动。
5. 合并后的包按标准 `.skill` 重打：ZIP + 顶层同名文件夹 + `SKILL.md` + `references/`。
6. 重跑 `npm run verify` / `npm test` / `npm run verify:workbench`；全绿才交付。

---

## 8. 一句话交接

**4.0 的价值不是“又加了几个功能”，是把“哪些能生成、哪些只是模板、哪些只能出合同”写清楚，并且每一条都能复跑。融合时请保留这条边界；谁把模板说成生成器，谁就把 87 分打回 81。**
