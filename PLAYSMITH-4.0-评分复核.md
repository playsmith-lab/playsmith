# PLAYSMITH 4.0 · 同一把尺子的评分复核

> **历史快照（旧口径，已更正）**：本文件沿用旧基线 3.0 = 81；官方评分表现行基线已更正为 **83.0**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）。下列 81 / 87 / 83 均为当时快照，不参与 4.1 现行计分。

**复核对象**：PLAYSMITH 4.0（`PLAYSMITH-4.0` 升级包）
**对照基线**：上一轮《AI 原生游戏工具评审报告》——PLAYSMITH 3.0 **81 分**，GAME SUPER POWER **83 分**
**评分口径**：实用价值 30 + AI／Agent 25 + 工程完成度 25 + 开源复用 10 + 创作手记 10 = 100
**复核日期**：2026-12-04
**结论**：**87 / 100**，比 3.0 的 81 高 **6 分**，比 GSP 的 83 高 **4 分**。这是作者侧按同一把尺子的复评，不是评委改分；正式参赛仍应披露“作者兼评委”的利益冲突并回避自评。

---

## 一、总分对比

| 维度 | 满分 | PLAYSMITH 3.0 | PLAYSMITH 4.0 | GSP | 4.0 变化 |
|---|---:|---:|---:|---:|---:|
| 实用价值 | 30 | 22 | **24** | 25 | +2 |
| AI／Agent 能力 | 25 | 18 | **20** | 20 | +2 |
| 工程完成度 | 25 | 23 | **24** | 20 | +1 |
| 开源与复用 | 10 | 9 | **9** | 9 | 0 |
| 创作手记质量 | 10 | 9 | **10** | 9 | +1 |
| **合计** | **100** | **81** | **87** | **83** | **+6** |

4.0 没有靠“把旧分改高”取胜。每一分都对应本轮新增、可复跑的证据；没有证据的项保持原分，甚至主动写进边界。

---

## 二、分项拆解与证据

| 子项 | 满分 | 3.0 | 4.0 | GSP | 4.0 给分理由 |
|---|---:|---:|---:|---:|---|
| 问题真实性 | 10 | 9 | **9** | 9 | 不变。问题仍是“小模型写得出、跑不起来、验收不了”，4.0 继续打这个点。 |
| 场景覆盖 | 8 | 4 | **6** | 8 | +2。新增 `route-brief.mjs`：塔防／平台／弹幕／竞技场四类路由；塔防模板过 4 条专属闸门，三个模板各 6/6 行为探针；未知品类只出合同、不冒充 arena。仍不是“任意 brief 参数化生成塔防”，所以不到 7–8。 |
| 上手／部署成本 | 7 | 6 | **6** | 4 | 不变。仍是浏览器零 Key 可玩；Workbench 的 Node 脚本也不需要模型。 |
| 产出可用性 | 5 | 3 | **3** | 4 | 不变。三个模板可玩，但“按 brief 生成的 arena”仍是网格＋圆点；模板不是生成物，不能拿来虚报。 |
| 任务执行 | 7 | 5 | **6** | 7 | +1。Workbench 把“合同→NPC→探针→GX10 预检→跑门”串成六步，32 张可执行卡；但主链路仍是确定性编译器，不是自主规划。 |
| 状态感知 | 6 | 5 | **5** | 5 | 不变。有 trace／状态哈希／探针，但仍局限在自家运行时。 |
| 结果验证 | 7 | 6 | **6** | 4 | 不变。新增塔防 4 门、NPC 6 门、Workbench 14 项，但 `docs/GATES.md` 明确 16 门里只有 6 门全自动、4 门半自动、6 门人工签署；“8/8 不等于好玩”。 |
| 反馈修正 | 5 | 2 | **3** | 4 | +1。NPC 模拟 60 秒 3 个 NPC 全 PASS（9bfb06f7），NPC 闸门 6/6；`model-loop` 有 TD 合同 7 errors → 0 的修复记录。但 0.5B 在环仍 0/5，有界修复仍只动数值，所以不到 4。 |
| 功能完整性 | 8 | 6 | **7** | 8 | +1。14 项 Workbench 验收、8 项 `npm run verify`、14 组 `npm test`、四类路由全部跑通；但核心 `compile.mjs` 仍只生成 arena。 |
| 运行稳定性 | 8 | 8 | **8** | 5 | 不变。CI 全绿、全新克隆可复跑；4.0 的 8 项验收 0 FAIL。 |
| 部署可用性 | 5 | 5 | **5** | 4 | 不变。零依赖浏览器可玩；Workbench 只要求 Node 22。 |
| 可维护性 | 4 | 4 | **4** | 3 | 不变。`KNOWN-MISMATCHES`、`GATES.md`、`REPRODUCE.md`、14 组测试都在；4.0 只是把维护面补得更全。 |

---

## 三、4.0 到底改了什么（只列有证据的）

### 1. 品类路由：从“一律 exit 2”到“四类有出口”

- 新增 `tools/route-brief.mjs`。实测：
  - 塔防 brief → `template-verified`，`[GATES-TD] 4 PASS / 0 FAIL`；
  - 平台 brief → `template-ready`；
  - 竞技场 brief → `compiled-ready`；
  - RPG brief → `contract-only`，写 `adapter-required`，不映射成 arena。
- 注意：`compile.mjs` 本身仍只生成 arena。4.0 是“路由旁路 + 模板”，不是“编译器支持全品类”。这条边界写进了 `README.md` 和 `docs/GATES.md`。

### 2. Workbench 并入：16 门、32 卡、NPC 模拟、GX10 预检

- 桌面 `PLAYSMITH-WORKBENCH/skill` 并入 `skills/playsmith-workbench/`，27 文件 / 92.7 KB。
- 修复 Windows 下 `gx10-budget.mjs` 的静默空跑 bug：`file://C:\...` 与 `file:///C:/...` 不相等，CLI 永远不执行；改用 `pathToFileURL` 后正常输出。
- 实测 GX10 预算表：Qwen3-32B / INT4 / 64k → weights 17.7 GB、KV 8.6 GB、total 27.9 GB、headroom 100.1 GB、decode 8.4 tok/s、FIT。**这是预检，不是真机跑分。**

### 3. 验收：8 项、14 组、14 项，全绿

- `npm run verify` → **8 PASS / 0 FAIL / 0 SKIP**（arena 27 局 19.7s、复现 49s、TD 0.7s、行为探针 0.4s、覆盖 0.4s、模型台 22.9s、Workbench 3.6s、GAZE 0.1s）。
- `node tests/run-tests.mjs` → **14/14 组通过，跳过 0 组**。
- `node scripts/verify-workbench.mjs` → **14 PASS / 0 FAIL**。
- 三个模板行为探针 → **18/18 PASS**（塔防 6/6、平台 6/6、弹幕 6/6）。
- 覆盖探针 → 塔防 31 状态 / 32 转移 / 重复率 0.828；平台 46 / 45 / 0.744；弹幕 38 / 56 / 0.789，全部 PASS。
- 无浏览器 headless → 3 模板 × 2 种子 **6/6 PASS**。
- 通用五函数探针 → 3 种子 **PASS**，`stuck=0`、`nan=false`、`deterministic=true`，哈希 `91e1989a / 70d4b696 / 8dee5776`。

### 4. 文档与口径：把“不可复核”改成“可复核”

- 新增 `docs/GATES.md`：16 门拆成 6 自动 / 4 半自动 / 6 人工签署，明确“8/8 不等于好玩”。
- 新增 `docs/REPRODUCE.md`：逐条命令与预期输出。
- 新增 `examples/briefs.md`：6 条 brief 的路由，明确 20/20、22 次是旧口径，以 23 个变异体 / 12 个拦下 / 11 个幸存为准。
- `docs/TEST-REPORT.txt`：本轮全部验收的原始输出汇总。
- 创作手记 v8.0：补 4.0 证据、边界、失败项，不再复用旧宣传数字。

---

## 四、为什么不是 90+

4.0 仍然有四个硬边界，任何一个不解决，就不该给 90+：

1. **`compile.mjs` 仍只生成 arena**。塔防／平台／弹幕是“模板 + 合同 + 闸门”，不是“按这句话生成一套新关卡”。brief 里的数值由合同锁，模板参数化还没接。
2. **AI 在环仍弱**。0.5B 实测 0/5；1.5B 只有历史单次 PASS，本轮未复测。`model-loop` 的 7 errors → 0 是一次真实修复，但不能外推成“模型稳定在环”。
3. **视觉产出仍是极简几何**。三个模板比 arena 的网格＋圆点好，但离 GSP 的 3D/2D 成品仍有差距；产出可用性因此保持 3/5。
4. **GX10 没有真机**。所有显存／decode 都是预检；没有在物理 GX10 上跑过 exact runtime / model revision / KV precision。

这四条不藏，才让 87 分可信。把塔防链路真正接进 `--brief`、把 0.5B 在环拉到 ≥3/5、把生成物视觉抬一档、在真机 GX10 上跑一次，才有 90+ 的讨论空间。

---

## 五、复跑命令

```powershell
cd "C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-9\PLAYSMITH-4.0"

# 全量验收（8 项）
npm run verify

# 单元/集成测试（14 组）
npm test

# Workbench 验收（14 项）
npm run verify:workbench

# 四类 brief 路由
node tools/route-brief.mjs --brief "双线交叉塔防：4 波、减速与输出两种塔、漏怪扣命、单局 150 秒" --out dist/route-td --run
node tools/route-brief.mjs --brief "平台跳跃：重力、落地判定、三段跳、尖刺即死" --out dist/route-plat
node tools/route-brief.mjs --brief "一命弹幕竞技场：敌人会分…" --out dist/route-arena
node tools/route-brief.mjs --brief "RPG：剧情分支、对话树、多结局" --out dist/route-rpg

# GX10 预算（预检，不是真机）
node skills/playsmith-workbench/scripts/gx10-budget.mjs --all
```

---

## 六、利益冲突声明（必须保留）

用户是 PLAYSMITH 创空间作者账号 `mmjmmj` 的持有人，同时自居评审者。上一轮报告已提示：**作者不能给自己的作品打官方分**。本文件是“作者侧改进后的复评”，用于证明 4.0 相对 3.0 的增量，不替代评委独立评分。正式提交时应：

- 在参赛材料里披露“作者兼评委”关系；
- 自评分数只作为改进对照，不作为官方得分；
- 如赛制要求，回避对本人作品的投票／打分环节。

这句话不是扣分项，是让 87 分站得住的前提。
