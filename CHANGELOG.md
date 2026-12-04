# Changelog

本文件记录 PLAYSMITH 各版本的关键变化。命令与测试数字以当轮复跑记录为准；历史条目的数字是当时快照，不参与 4.1 现行计分。

## 4.1.0 · 2026-12-04（收口第二轮：文档统一 + 账本）

### 新增
- 第四条成品 **NEON BARRAGE**（弹幕生存）：`playables/04-bullet-hell.html`（37,537 B）+ `04-bullet-hell.spec.json`（2,108 B）；spec 驱动生成，45.017s / 44 击杀 / 94 HP，seed42 三次 `649f1b0a`、seed104 `3a13c6c0`。
- 第三条 compiled 运行时 `bullet-hell-runtime.mjs`；`tools/compile.mjs` 已支持 bullet-hell，实跑 `dist/bh.html`（37,484 B）+ `dist/bh.spec.json`，specHash `c7f04e61`，`--verify` 7/7；`playables/gate-04.mjs` 浏览器深闸 10/10。
- 新文档 `PLAYSMITH-4.1-90分证据账本.md`：83.0 → 91.5 的 +8.5 分解、五维逐项、四条边界现状。
- CI workflow `.github/workflows/ci.yml`（离线套件）；**未 push、未在远端执行**。

### 变更
- 3D 竞技场与弹幕成品接入种子 RNG：同种子多次加载 hash 一致，异种子换指纹（`evidence/determinism-3d.md`、`evidence/bh-gate.md`）。
- 现行验收口径：`npm run verify` **10 PASS / 0 FAIL**；`npm test` **22/22 组**；`verify:workbench` **17**；`parkour` **8**；`playables:check` **4 成品 + 2 冒烟**；`gates-bh` **7/7**；`gate-04` **10/10**。
- 评分口径：基线 3.0 = **83.0 / 100**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；4.1 内部复评 **91.5 / 100**，保守 **90**；对外 **91 / 保守 90**。边界第 1 条（compile 多品类）已关闭，第 2 / 3 / 4 条未关闭。
- 创作手记 v9.0 新增「§4.1 vs 3.0 量化差异」表与账本摘要，重新导出 docx。

### 未变 / 保留
- 本地 0.5B：raw N=5 **0/5 FAIL**（解析 3/5）；constrained v2 **0/5**；1.5B v1 0/5、v2 1/5，对照负证据，不替 0.5B 计分。
- 塔防仍是模板 + 合同；未知品类只出合同。
- 未推送、未发新 Release、未重新部署。

## 4.1.0 · 2026-12-04（合流首发，历史快照）

> 以下条目为合流当轮记录（旧口径，已更正），其中 `9 / 21 / 17 / 8`、`playables 3/3`、`89 / 保守 86` 是当时快照；现行口径以上一节为准。

### 新增
- 第四套技能包 `playsmith-brief-to-playable`：一条命令把 brief 路由到已验收成品之一，复制成单文件 HTML，浏览器闸门跑硬条件并落 JSON / PNG 回执。
- 三个可玩成品进仓库：`playables/01-neon-rain-run.html`、`02-circuit-siege.html`、`03-void-arena.html`，Chromium headless 实跑全过；`playables/MATRIX.md` 与 `matrix.json` 标注品类、运行时、成熟度与闸门。
- 公开页重构为四路分区：arena 工程链、Workbench、可玩成品、模板 / 冒烟。

### 变更
- 验收收口到仓库：`verify` 汇总项、`test` 21 组、`playables:check`、brief-to-playable 回执全部落仓库脚本与 `evidence/`。
- 跑酷从模板探针升级为第二条 compiled 运行时；8 条跑酷闸门与 `parkour-page.mjs` 进仓库。
- 页面 `</body>` 插入 bug 修复：`lastIndexOf` 命中真实文档末尾；1440 / 390 横向溢出 0。
- 3D 竞技场接入种子 RNG（同种子双跑 hash 一致）。

### 未变 / 保留
- 核心 arena 引擎、10 门判据、27 局基线不动；`--preset neon-requiem` 仍 10 PASS / `specHash 92938d38`。
- 0.5B 在环仍 0/5；GX10 仍是预算预检；无外部采用证据。

## 4.0 · 2026-12-04（历史版本）

### 新增
- 四类品类路由 `route-brief.mjs`：arena / 平台 / 塔防 / 弹幕 / 未知，unknown 只出合同，`adapter-required`。
- Workbench 进仓库：合同生成、NPC 模拟、五函数探针、GX10 预算预检、16 门 + 模板路由。
- 14 组离线测试、8 项离线验收；历史复评 87 / 100（旧口径，已更正为 83.0 基线口径）。

## 3.1(7) · 2026-12-04（历史版本）

### 变更
- 跑酷：`genre-router`、`parkour-runtime`、8 条闸门、`parkour-page`；历史自评 88（基线口径不同，不作现行分数）。

## 3.1(6) · 2026-12-04（历史版本）

### 新增
- Workbench 独立交付线：Studio 单文件、`repair-demo` 6 轮、预算预检；历史自评 95（自建基线，不作现行分数）。

## 3.0 · 2026-12-01（历史基线）

### 初始
- arena 编译链：声明式规格、27 局 runner、10 门闸门、有界修复循环；官方评分表基线 3.0 = 83.0 / 100（旧记 81 已更正）。
