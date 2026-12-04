# PLAYSMITH 4.1 · 玩匠

**一句话 → 先判品类 → 再选运行时 → 试玩 → 闸门 → 单文件游戏。不是所有 brief 都塞进竞技场。**

4.1 是把三条线合流后的版本：

1. **Foundry（锻造台）**：arena 的 brief → spec → 27 局试玩 → 10 项硬闸门 → 单文件 HTML。核心运行时与判据沿用 3.0，不改。
2. **第二条运行时（跑酷）**：platformer brief 走 `parkour-runtime`，同一份源码既生成 `parkour.html`，也被 8 条跑酷闸门 import；不是把 `skyline-run.html` 模板换个名字。
3. **Workbench（工作台）**：任何品类先写 Game Contract；NPC 行为在无渲染模拟器里先跑；五函数探针驱动任意 HTML / Canvas / Three.js / Phaser；16 道门、32 张卡、GX10 预算；`workbench/studio.html` 是零依赖 Creator Console。

零 npm 依赖；arena、跑酷、塔防、模板与 Workbench 的离线部分都能一条命令复跑。只有通用探针与 Creator Console 的浏览器自检需要可选的 `playwright-core` + Chromium。

## 30 秒快速开始

环境：Node 18+（本机 22.23.2）；Python 3.10+ 可选（只跑 GAZE 自检）；Playwright 可选（只跑通用探针 / Studio 自检）。

```bash
# 1. 全量离线验收 9 项
npm run verify

# 2. 分项：arena 27 局 + 10 闸门
npm run playtest

# 3. 跑酷 8 项闸门
npm run parkour

# 4. 一句 brief 先路由
node tools/route-brief.mjs --brief "塔防：4 波、两种塔、漏怪扣命" --out dist/route-td --run
node tools/route-brief.mjs --brief "雨夜跑酷，收集光点，躲无人机，有加速带和落地冲击" --out dist/route-parkour --run

# 5. 一句话 → 单文件游戏（arena 成品规格）
node tools/compile.mjs --preset neon-requiem --out dist/spec.json --html dist/game.html --verify

# 6. Workbench 17 项
npm run verify:workbench

# 7. Creator Console
npm run studio
# 打开 http://127.0.0.1:4173/workbench/studio.html
```

## 仓库结构

| 路径 | 是什么 | 怎么用 |
| --- | --- | --- |
| `page/index.html` | 线上页面源码，HTML/CSS/JS 单文件，无构建步骤 | 双击打开 |
| `skills/playsmith-3.0/` | Foundry + 跑酷运行时：规格编译、多画像试玩、arena / 塔防 / 跑酷闸门、行为探针、覆盖探针、模型实测台 | 脚本见下表；字段表见 `references/spec-fields.md` |
| `skills/playsmith-workbench/` | Workbench：Game Contract、NPC 模拟、通用五函数探针、16 门、32 卡、GX10 预算 | 读 `SKILL.md`；CLI 见 `docs/REPRODUCE.md` |
| `skills/gaze-2.0/` | GAZE 故障排查：60 张症状卡 + `gaze.py`（491 行）本地规则路由 | `python gaze.py --selftest` 自检 |
| `skills/delivery-discipline-3.0/` | 交付纪律：愿望回执 → 3+1−1 配成熟件 → 30 秒验货 | 读 `SKILL.md` 照做，或整个文件夹放进 Agent 技能目录 |
| `tools/route-brief.mjs` | 品类路由：arena / 平台走编译；塔防 / 弹幕出合同 + 可玩模板 + 验收命令；未知品类如实 `adapter-required` | `node tools/route-brief.mjs --brief "…" --out dist/route` |
| `tools/compile.mjs` | 品类路由 + arena / 跑酷 → spec → 单文件 HTML；`--verify` 直连对应闸门 | `node tools/compile.mjs --brief "…" --out spec.json --html game.html --verify` |
| `tools/parkour-page.mjs` | 跑酷运行时 → 单文件 HTML；只去 export，不加逻辑 | 由 `compile.mjs` 调用 |
| `workbench/studio.html` | Creator Console：CONTRACT / PROBE / GX10 / 32 CARDS 四个 tab，单文件零依赖 | `file://` 直接打开，或 `npm run studio` |
| `tools/model-loop.mjs` | 可选：brief → OpenAI 兼容端点 → 规格 JSON → 字段校验 → 一次修复机会 | `node tools/model-loop.mjs --endpoint <url> --model <name> --out evidence/local.json` |
| `examples/templates/` | `towerline.html`、`skyline-run.html`、`orbit-bullet.html` 三个可玩模板，统一五函数探针 | `node examples/templates/headless-check.mjs` |
| `examples/briefs.md` | 六条示例 brief：哪条走生成、哪条走模板、哪条只出合同 | 先读这张表，再看命令 |
| `docs/GATES.md` | 16 道门 + arena / 塔防 / 跑酷三套专属闸门 | 不要拿 8/8 当“好玩” |
| `docs/REPRODUCE.md` | 逐条复跑命令与预期输出 | 从 `npm run verify` 开始 |
| `docs/TEST-REPORT-4.1.txt` | 4.1 四套验收的原始 stdout（9 / 21 / 17 / 8） | 复核数字时先看这里 |
| `PLAYSMITH-创作手记-v9.0.md` | 4.1 合流的决策、两个数字修正、页面 `</body>` bug、未关闭边界 | 和评审报告一起读 |
| `docs/RELEASE-4.1.md` | 发布手册：本地已完成什么、你只需要做哪 5 步 | 推送 / Pages / Release 前先读 |
| `docs/RELEASE-NOTES-v4.1.0.md` | GitHub Release 描述 | 直接复制到 Release 页 |
| `docs/KNOWN-MISMATCHES.md` | 页面 vs 仓库实物的差异清单 | 页面已同步 4.1 文案，仍未同步项照实列 |
| `scripts/verify-all.mjs` | 全量验收串跑入口，汇总成表 | `node scripts/verify-all.mjs` |
| `scripts/verify-workbench.mjs` | Workbench 17 项验收（合同 / NPC / GX10 / 探针 / 修复 / 路由 / Studio） | `npm run verify:workbench` |
| `scripts/studio-selftest.mjs` | 真浏览器跑 `studio.html?selftest=1` | `npm run studio:selftest` |

## 验收矩阵

| # | 命令 | 验什么 | 预期输出 |
| --- | --- | --- | --- |
| 1 | `npm run playtest` | arena 27 局 + 10 项闸门 | `[GATES] 10 PASS / 0 FAIL / 0 SKIP`；specHash `92938d38` |
| 2 | `runner.mjs --verify` | 同参数两轮指纹一致；换 brief 指纹不同 | 两项 PASS，exit 0 |
| 3 | `npm run td` | 塔防 4 项专属闸门 | `4 PASS / 0 FAIL / 0 SKIP` |
| 4 | `npm run parkour` | 跑酷 8 项专属闸门 | `8 PASS / 0 FAIL`；老手 5/5 完赛 |
| 5 | `npm run probe` | 塔防 / 平台 / 弹幕三模板行为断言 + 同种子确定性 | 三行 PASS，18/18 |
| 6 | `npm run coverage` | 三模板状态格 / 状态转移覆盖下限 | 三行 PASS |
| 7 | `npm run bench` | 编译 → 27 局 → 闸门管线自检（不算模型成绩） | selftest 闸门全过 |
| 8 | `python skills/gaze-2.0/gaze.py --selftest` | 60 张症状卡路由自检 | `自测结果：5/5 通过` |
| 9 | `npm run verify:workbench` | 17 项：4 合同、NPC、GX10、8/8 探针、6/6 NPC、32 卡、4 路由、live 探针、有界修复、Studio 自检 | `17 PASS / 0 FAIL` |
| 10 | `npm test` | 21 组：物理、arena 闸门、塔防、跑酷、Workbench、5 条路由 | `21/21 组通过` |
| 11 | `npm run verify` | 9 项全量串跑 | `9 PASS / 0 FAIL / 0 SKIP` |
| 12 | `npm run studio:selftest` | Creator Console 真浏览器自检 | `SELFTEST PASS` |
| 13 | `npm run release:check` | 发布前本地预检：页面口径、包结构、验收记录、CI/Pages | `本地预检通过` |

## 品类路由矩阵（4.1 真实口径）

| 品类 | 路径 | 状态 | 专属闸门 |
| --- | --- | --- | --- |
| 单局竞技场（arena） | `compile.mjs` 生成 | `compiled` | 10 条（`gates.mjs`） |
| 平台跳跃 / 跑酷 | `parkour-runtime` 生成 | `compiled` / `compiled-verified` | 8 条（`gates-parkour.mjs`） |
| 塔防（tower-defense） | 模板 + 合同 | `template-verified` | 4 条（`gates-td.mjs`） |
| 弹幕（bullet-hell） | 模板 + 合同 | `template-ready` | 行为探针 / 覆盖探针 |
| RPG / 联机 / 剧情分支 | 只出合同 | `contract-only` + `adapter-required` | 无 |

跑酷 8 门里的 PK-01 / PK-03 默认 brief 要求“加速带、无人机、光点”。如果 brief 没要加速带，`route-brief --run` 只标 `compiled`，不会拿一套不适用的闸门判它失败，也不会冒充 8/8。

## 实测数字（4.1 复跑口径）

- `npm run verify`：**9 PASS / 0 FAIL / 0 SKIP**。
- `npm test`：**21/21 组通过**。
- `npm run verify:workbench`：**17 PASS / 0 FAIL**，其中探针 `mode=live`（本机 Chrome + playwright-core），Studio `SELFTEST PASS`。
- 跑酷 8 门：**8 PASS / 0 FAIL**；老手 5/5 完赛 **26.8–27.1s**、推进 **99%**；加速带每局 **4** 次、峰值 **858px/s**（基线 330）；重落 38 / 轻落 72；新手平均推进 **63%**、最长停滞 2 tick；seed42 两次 `44841eec`，seed104 `d6a1ea69`；最大缺口 162px、抬升 71px、满射程 247px。
- 跑酷关卡：9680px、seed 42；`npm run parkour` 的通用平台 brief 为 `7e82892a`，`dist/parkour.html` 的成品 brief 为 `a1d5a480`（见 `evidence/parkour-verdict.md`）。
- arena：`--preset neon-requiem` 10 PASS，specHash `92938d38`，HTML 463.5 KB。
- Workbench：NPC 60s PASS，playerDamage 56，trace `9bfb06f7`；GX10 32B/INT4/64k 27.9GB，headroom 100.1GB，decode ≈8.4 tok/s（预检）。
- 有界修复：`-216.6 → 100`，6 轮，3 accepted / 3 rolled back。

## 覆盖边界（4.1 的真实口径）

- **只有两条真运行时**：arena 与跑酷。compile 不是“任意品类生成器”。
- **塔防 / 弹幕是模板**：路径、波数、经济仍是模板自带的；brief 的数值由合同锁，参数化尚未接入。
- **跑酷只有横版**：攀爬、钩爪、重力反转仍走同一套平台/跳跃逻辑，不是新机制。
- **闸门只证明“不至于没法玩”**，不证明“好玩”；真人可玩性未测。
- **没有物理 GX10**：`gx10-budget.mjs` 是预检，不是实机 benchmark。
- **本地 0.5B 在环仍然失败**：`evidence/model-inloop-local-05b.json` 的 0/5 照实保留；页面上的 52 分是历史单次记录，不是 N=5 复测成绩。
- **视觉仍是极简几何**：没有美术资产管线。
- **开源采用仍是 0 star / 0 fork**：没有外部采用证据，开源项不拿满分。

## 4.1 相对 4.0 改了什么

- 并入 new-chat-7 的 `genre-router.mjs`、`parkour-runtime.mjs`、`gates-parkour.mjs`、`parkour-page.mjs`；platformer 从模板升级为第二条真运行时。
- 并入 new-chat-6 的 `workbench/studio.html`、`studio-server.mjs`、`repair-demo.mjs`、`workbench-tests.mjs`、live/fixture 双记录；Creator Console 回来了。
- `route-brief` 的 platformer 分支改为 `compiled-ready`；`--run` 自动编译并跑 8 门（前提是 brief 要求加速带）。
- `verify-all` 从 8 项扩到 9 项；`verify-workbench` 从 14 项扩到 17 项；`npm test` 从 14 组扩到 21 组。
- 修了一个真实边界：通用平台 brief 没要加速带时，不再被跑酷 8 门误判失败；只标 `compiled` 并写明原因。
- **未改**：`skills/playsmith-3.0/lib/arena-runtime.mjs`、`scripts/gates.mjs`、`scripts/runner.mjs`；arena 的 specHash 与 10 门判据不动。

## 远端仓库与 CI 状态

- 本目录是 **4.1 合流包**；远端仓库仍停在 3.0，尚未推送。
- 3.0 的远端记录保留：公开仓库 `https://github.com/playsmith-lab/playsmith-3.0`；Pages `https://playsmith-lab.github.io/playsmith-3.0/`；Release `v3.0.0`；CI Actions run 47267949195 的 Node 18 / 20 两个矩阵均 success。
- 4.1 推送后应重跑 `npm run verify` / `npm test` / `npm run verify:workbench`，再把 Release 换成 4.1。

## 评分复核（同一把尺子）

- 原始外部评审：PLAYSMITH 3.0 **81 / 100**，GAME SUPER POWER **83 / 100**。
- 作者侧复评：4.0 **87**（另一套 3.0=81 的基线）；3.1 跑酷线 **88**（该报告自己的 3.0=79 基线）；3.1 Workbench 线 **95**（该报告自己的 3.0=88、GSP=89 基线）。
- 4.1 合流版按原始评审口径重算：**89 / 100**，保守 **86 / 100**。提分只认“有文件或命令”的证据，同一个改动不重复计分。
- 90+ 的四条边界（compile 多品类、0.5B 在环 ≥3/5、真机 GX10、视觉抬一档）一条都没关闭，因此 4.1 不写 90+。
- 这不是“评委改分”。作者是 PLAYSMITH 账号 `mmjmmj` 的持有人，正式参赛必须披露利益冲突并回避自评。完整分项见 `PLAYSMITH-4.1-合流评审.md`。

## 许可与来源

MIT，见 `LICENSE`。页面、技能包、工具、文档均为原创，未使用第三方美术素材、图片或音频。
