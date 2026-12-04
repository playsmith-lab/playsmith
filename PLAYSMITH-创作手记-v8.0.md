# PLAYSMITH 创作手记 v8.0

> **历史快照（旧口径，已更正）**：本卷为 4.0 记录，沿用旧基线 3.0 = 81；官方评分表现行基线已更正为 **83.0**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）。卷内 81 / 87 / 83 为当时快照，不参与 4.1 现行计分。

**版本**：4.0.0
**日期**：2026-12-04
**一句话**：这一版没有把 PLAYSMITH 变成“什么都能生成”的工具；它把“能验证的边界”画清楚了，然后把边界内的事做到可复跑。

---

## 0. 为什么要写 v8.0

v7.0 写的是 3.0：一句话 brief → 声明式规格 → 27 局试玩 → 10 项闸门 → 单文件游戏。那套东西是真的，但它有一个天花板：**只生成竞技场**。塔防有模板、有 4 条闸门，却没接进 `--brief`；平台和弹幕连入口都没有。页面还留着“20/20 briefs 全 100”“22 次变异、10 个漏抓”的旧数字，仓库里对不上。

4.0 要解决的不是“再加一个品类”这么简单，而是三件事：

1. **让不同品类有诚实的出口**：能生成的就生成，只有模板的就给模板，只有合同的就写合同，不能把 RPG 硬映射成 arena 充数。
2. **让“验收”覆盖到模板和 NPC**：不只竞技场 10 门，还有塔防 4 门、NPC 6 门、Workbench 14 项。
3. **让页面、文档、仓库说同一句话**：旧口径要么补证，要么改掉；改不掉的，写进“已知边界”。

这一版的所有数字，都能在 `docs/TEST-REPORT.txt` 里找到原始输出。

---

## 1. 4.0 到底改了什么

### 1.1 品类路由：从“一律 exit 2”到“四类有出口”

新增 `tools/route-brief.mjs`。它不是生成器，是**分诊台**：

- 塔防关键词 → `tower-defense`：出合同，复制 `towerline.html`，跑 TD 4 门；实测 `template-verified`。
- 平台/跑酷/重力 → `platformer`：出合同，复制 `skyline-run.html`；实测 `template-ready`。
- 弹幕地狱/环形弹幕 → `bullet-hell`：出合同，复制 `orbit-bullet.html`。
- 竞技场/割草/生存/一命 → `arena`：走原来的 `compile.mjs`；实测 `compiled-ready`。
- 其余 → `unknown`：只出合同，写 `adapter-required`，**禁止映射成 arena**。

这条改动的价值不在“多识别了几个词”，而在**拒绝冒充**。一个工具最容易犯的错，是遇到不认识的 brief 就偷偷套最熟的模板；4.0 把这条路堵死了。

### 1.2 Workbench 并入：16 门、32 卡、NPC 模拟、GX10 预检

桌面上的 `PLAYSMITH-WORKBENCH` 是一个独立技能包，之前和主仓库是两张皮。4.0 把它并进 `skills/playsmith-workbench/`，27 个文件、92.7 KB。并的时候发现一个 Windows bug：

```js
// 旧代码：Windows 下永远不执行
if (import.meta.url === `file://${process.argv[1]}`) main();
```

在 Windows 上，`import.meta.url` 是 `file:///C:/...`，而 `file://${process.argv[1]}` 是 `file://C:\...`，两者永远不相等。所以 `gx10-budget.mjs` 直接跑会静默空跑，不报错、不出结果。改成：

```js
import { pathToFileURL } from "node:url";
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
```

修完之后，GX10 预算表才真的能出数：

| 模型 | 量化 | 上下文 | 权重 | KV | 总计 | 余量 | decode | 判定 |
|---|---|---|---:|---:|---:|---:|---:|---|
| Qwen3 8B | INT4 | 32k | 4.4 GB | 2.4 GB | 8.4 GB | 119.6 GB | 33.6 tok/s | FIT |
| Qwen3 32B | INT4 | 64k | 17.7 GB | 8.6 GB | 27.9 GB | 100.1 GB | 8.4 tok/s | FIT |
| Qwen3 32B | INT8 | 64k | 35.4 GB | 8.6 GB | 45.6 GB | 82.4 GB | 4.3 tok/s | FIT |
| Llama 3.3 70B | INT4 | 32k | 38.1 GB | 5.4 GB | 45.1 GB | 82.9 GB | 4.1 tok/s | FIT |
| Dense 200B（参照） | INT4 | 8k | 108.0 GB | 1.6 GB | 111.2 GB | 16.8 GB | 1.5 tok/s | FIT |

**这不是真机跑分。** 没有物理 GX10，所有数字都是带宽/容量预检；decode 是保守估算，不是 tokens/s 承诺。手记里必须把这句话写死，否则就是拿预检冒充实测。

### 1.3 验收：8 项、14 组、14 项

4.0 的验收分三层：

- `npm run verify`：8 项全量验收，**8 PASS / 0 FAIL / 0 SKIP**。包含竞技场 27 局、可复现指纹、塔防 4 门、三模板行为探针、覆盖探针、模型台自检、Workbench、GAZE。
- `npm test`：14 组单元/集成测试，**14/14 通过，跳过 0 组**。
- `npm run verify:workbench`：14 项 Workbench 验收，**14 PASS / 0 FAIL**。

另外还有：

- 三模板行为探针：**18/18 PASS**（塔防 6/6、平台 6/6、弹幕 6/6）。
- 无浏览器 headless：**6/6 PASS**（3 模板 × 2 种子）。
- 状态覆盖：塔防 31 状态 / 32 转移 / 重复率 0.828；平台 46 / 45 / 0.744；弹幕 38 / 56 / 0.789，全部 PASS。
- 通用五函数探针：3 种子 PASS，`stuck=0`、`nan=false`、`deterministic=true`，哈希 `91e1989a / 70d4b696 / 8dee5776`。

这些数字不是“页面写得好”，是脚本跑出来的。`docs/TEST-REPORT.txt` 里有每一节的原始输出。

### 1.4 文档：把“不可复核”改成“可复核”

- `docs/GATES.md`：16 门拆成 **6 自动 / 4 半自动 / 6 人工签署**。明确写“8/8 不等于好玩”，闸门只能证明“不至于没法玩”。
- `docs/REPRODUCE.md`：逐条命令、预期输出、常见失败。
- `examples/briefs.md`：6 条 brief 的路由；明确 **20/20、22 次是旧口径，以 23 个变异体 / 12 个拦下 / 11 个幸存为准**。
- `README.md`：4.0 相对 3.0 改了什么、覆盖边界、未改核心引擎。
- 根 `SKILL.md`：`playsmith-4.0` 路由型技能，六步：路由 → 合同 → NPC → 探针 → GX10 → 跑门。

---

## 2. 失败清单（比成功清单更重要）

4.0 不是“全绿”。以下四条仍然是硬边界：

### 2.1 `compile.mjs` 仍只生成 arena

`route-brief.mjs` 只是旁路。塔防/平台/弹幕是“模板 + 合同 + 闸门”，不是“按这句话生成一套新关卡”。brief 里的数值由合同锁，模板参数化还没接。所以：

- `compile.mjs --brief "塔防"` 仍然 exit 2；
- 不能对外说“任意 brief 都能生成塔防/平台”；
- 场景覆盖只能从 4 给到 6，不能给 7–8。

### 2.2 0.5B 在环仍 0/5

`model-loop` 有 TD 合同 7 errors → 0 的修复记录，这是一次真实修复，但不能外推成“模型稳定在环”。0.5B 的实测仍是 **编译成功 0/5**；1.5B 只有历史单次 PASS，本轮未复测。AI 任务执行和反馈修正因此只能各加 1 分，不能加 2。

### 2.3 没有物理 GX10

所有显存/decode 都是预检。没有在物理 GX10 上跑过 exact runtime / model revision / KV precision。这一条不解决，部署可用性就不能吹成“真机验证”。

### 2.4 视觉仍是极简几何

三个模板比 arena 的网格＋圆点好，但离 GSP 的 3D/2D 成品仍有差距。产出可用性保持 3/5，不因为“模板能玩”就抬到 4。

### 2.5 页面旧口径还没完全同步

桌面 `index.html` 里仍有“20/20 briefs”“22 次变异、10 个漏抓”的旧文案。4.0 文档已经改成 23/12/11，但页面是 2 MB 的视觉成品，不能为了改几个数字动布局。本轮另出了“仅改文字”的页面修正版，原文件不动。

---

## 3. 一次真实修复：Windows 下的静默空跑

这是 4.0 里最像“工程”的一件事，值得单独写。

**症状**：在 Windows 上直接跑 `node skills/playsmith-workbench/scripts/gx10-budget.mjs --all`，进程 exit 0，但什么都不输出。没有报错，没有表格，像是“跑完了但没结果”。

**定位**：脚本末尾用 `import.meta.url === \`file://${process.argv[1]}\`` 判断是否作为 CLI 执行。Windows 的 `process.argv[1]` 是 `C:\...`，拼出来是 `file://C:\...`；而 `import.meta.url` 是 `file:///C:/...`。两者永远不相等，`main()` 永远不执行。Linux/macOS 上路径以 `/` 开头，拼出来刚好是 `file:///...`，所以这个 bug 只在 Windows 暴露。

**修复**：改用 `pathToFileURL(process.argv[1]).href`，让两边都走同一套 URL 规范化。

**验证**：修复前 exit 0 无输出；修复后输出 5 行预算表，Qwen3-32B/INT4/64k 为 weights 17.7 / KV 8.6 / total 27.9 / headroom 100.1 / decode 8.4 / FIT。

**教训**：跨平台 CLI 的“入口判断”不能手拼 `file://`。这类 bug 不会让 CI 红，只会让用户以为“工具没反应”。4.0 把它写进 `docs/KNOWN-MISMATCHES.md` 的同级问题清单，避免再犯。

---

## 4. 评分复核：87 / 100

按上一轮同一把尺子（实用 30 + AI 25 + 工程 25 + 开源 10 + 手记 10）：

| 维度 | 3.0 | 4.0 | GSP |
|---|---:|---:|---:|
| 实用价值 | 22 | **24** | 25 |
| AI／Agent | 18 | **20** | 20 |
| 工程完成度 | 23 | **24** | 20 |
| 开源与复用 | 9 | **9** | 9 |
| 创作手记 | 9 | **10** | 9 |
| **合计** | **81** | **87** | **83** |

87 比 81 高 6，比 GSP 的 83 高 4。提分点全部对应本轮新增证据：

- 场景覆盖 4→6：四类路由 + 三模板 + TD 4 门 + 18/18 行为探针；但 `compile.mjs` 仍只生成 arena，所以不到 7–8。
- 任务执行 5→6：Workbench 六步流水线 + 32 卡 + GX10 预检；仍是确定性编译器，不是自主规划。
- 反馈修正 2→3：NPC 模拟 60 秒 3 NPC 全 PASS、NPC 闸门 6/6、model-loop 7→0；0.5B 仍 0/5，所以不到 4。
- 功能完整性 6→7：14 项 Workbench + 8 项 verify + 14 组 tests + 四类路由；核心编译器仍单品类，所以不到 8。
- 手记 9→10：旧口径改掉、边界写清、失败项不藏、每条数字有原始输出。

**为什么不是 90+**：四个硬边界（compile 单品类、0.5B 0/5、无真机 GX10、视觉极简）任意一个不解决，90+ 都是虚的。把塔防真正接进 `--brief`、把 0.5B 拉到 ≥3/5、把生成物视觉抬一档、在真机 GX10 上跑一次，才有 90+ 的讨论空间。

---

## 5. 复现步骤

```powershell
cd "C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0"

npm run verify            # 8 项，约 100 秒
npm test                  # 14 组
npm run verify:workbench  # 14 项

node tools/route-brief.mjs --brief "双线交叉塔防：4 波、减速与输出两种塔、漏怪扣命、单局 150 秒" --out dist/route-td --run
node tools/route-brief.mjs --brief "平台跳跃：重力、落地判定、三段跳、尖刺即死" --out dist/route-plat
node tools/route-brief.mjs --brief "一命弹幕竞技场：敌人会分…" --out dist/route-arena
node tools/route-brief.mjs --brief "做一个联机 RPG，带剧情分支" --out dist/route-rpg

node skills/playsmith-workbench/scripts/gx10-budget.mjs --all
```

如果只想看“能不能玩”，不用装模型：

- `dist/route-td/towerline.html`
- `dist/route-plat/skyline-run.html`
- `skills/playsmith-3.0/examples/templates/orbit-bullet.html`

三个都是单文件，浏览器直接打开。

---

## 6. 利益冲突：作者不能给自己发奖

我是 PLAYSMITH 创空间作者账号 `mmjmmj` 的持有人，同时在这里做评审式复盘。上一轮报告已经提示：**作者不能给自己的作品打官方分**。

所以这份 87 分是“作者侧改进后的复评”，用途是证明 4.0 相对 3.0 的增量，不替代评委独立评分。正式提交时应该：

- 在参赛材料里披露“作者兼评委”关系；
- 自评分数只作为改进对照，不作为官方得分；
- 如赛制要求，回避对本人作品的投票/打分环节。

这句话不是客套。一个工具的价值，不靠自评分数证明；靠别人按同一把尺子复跑，也能得到接近的结论。

---

## 7. 下一步：什么才配 90+

4.0 之后，最值得做的四件事，按性价比排序：

1. **把塔防接进 `--brief`**：现在 `route-brief` 只复制模板；下一步要让 brief 里的波次、塔种、漏怪扣命真正参数化模板。这一步做成，场景覆盖可以从 6 到 7。
2. **把 0.5B 在环拉到 ≥3/5**：不是换更大的模型，而是把“合同→代码→闸门→修复”的反馈回路缩短，让小模型只负责它擅长的局部。这一步做成，任务执行/反馈修正可以各加 1。
3. **生成物视觉抬一档**：不是加贴图，而是给 arena 一个可选的“视觉层”合同（调色板、粒子、屏幕震动、命中反馈），让生成物从“能玩”到“愿意玩”。这一步做成，产出可用性可以从 3 到 4。
4. **真机 GX10 跑一次**：把预检表换成实测表，记录 exact runtime / model revision / KV precision / tokens/s。这一步做成，部署可用性可以从 5 到 5+（满分只有 5，但可信度不同）。

这四件事都不在 4.0 里假装完成。它们写在 `README.md` 的“下一步”里，也写在这份手记里。

---

## 8. 版本记录

| 版本 | 日期 | 关键变化 |
|---|---|---|
| v5.0 | 2026-11 | 桌面短版，只有结论，没有原始输出 |
| v7.0 | 2026-12 | 3.0 详细版：27 局、10 门、TD 模板、0.5B 失败、23/12 口径 |
| **v8.0** | **2026-12-04** | **4.0：四类路由、Workbench 并入、8/14/14 验收、GX10 预检、87 分复评、失败清单** |

v8.0 的原则只有一条：**能复跑的数字才写，不能复跑的写进边界。**
