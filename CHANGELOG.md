# 变更记录

只记“行为变了 / 链路加了”的事，不记错别字。日期为本地时间；证据以 `evidence/` 与 `skills/playsmith-3.0/evidence/` 下的原始文件为准。

## 2026-12-04 · 4.1 合流（Workbench + 跑酷 + Creator Console）

- 并入 `genre-router.mjs` / `parkour-runtime.mjs` / `gates-parkour.mjs` / `references/gates-parkour.md` / `tools/parkour-page.mjs`：platformer 从“模板 + 探针”升级为第二条真运行时，同一份源码既生成 `dist/parkour.html`，也被 8 条跑酷闸门 import。
- 并入 `workbench/studio.html`、`tools/studio-server.mjs`、`scripts/repair-demo.mjs`、`tests/workbench-tests.mjs`、`scripts/studio-selftest.mjs`：Creator Console 四 tab、有界修复演示、真浏览器自检。
- `tools/route-brief.mjs`：platformer 改为 `compiled-ready`；`--run` 编译后自动跑 8 门；brief 没要加速带时只标 `compiled`，不套用不适用的 PK-01/PK-03，也不冒充 8/8。
- `scripts/verify-all.mjs`：8 项 → 9 项，新增跑酷 8 门。
- `scripts/verify-workbench.mjs`：14 项 → 17 项，新增 live 探针、6 轮有界修复、Creator Console 自检。
- `tests/run-tests.mjs`：14 组 → 21 组，新增跑酷闸门、Workbench 离线测试、5 条品类路由断言。
- 实测：`verify 9/9`、`test 21/21`、`verify:workbench 17/17`、`parkour 8/8`、arena preset 10/10 且 specHash `92938d38` 不变。
- 修正交接单里的两个数字：跑酷老手完赛不是 15.75–16.0s，按 9680px / 330px/s 与实跑是 **26.8–27.1s**；新手平均推进是 **63%**，不是 84%（brief 不同，口径也不同）。
- 未改：`lib/arena-runtime.mjs`、`scripts/gates.mjs`、`scripts/runner.mjs`。
- 新增 `docs/TEST-REPORT-4.1.txt`（9 / 21 / 17 / 8 的原始 stdout + Studio file/http 双自检）、`PLAYSMITH-创作手记-v9.0.md` 与 `.docx`；页面构建修了一个真实 bug：第一次 `</body>` 位于 JS 模板字符串内，改用 `lastIndexOf` 命中真实文档末尾，页面才从 1533px 溢出恢复到 0。

## 2026-12-04 · 仓库化打包

- 新增 `package.json`：`type: module`、Node ≥18、`dependencies` 为空（零 npm 依赖是本包前提）；`npm run verify / playtest / gates / td / probe / coverage / bench` 对应各入口。
- 新增 `scripts/verify-all.mjs`：一条命令串跑离线验收（27 局试玩、可复现指纹、塔防闸门、行为探针、状态覆盖、实测台自检、gaze 自检），产物写系统临时目录，跑完清理；任一 FAIL 退 1。
- 新增 `examples/specs/`：`arena-basic.json`、`arena-hardcore.json`、`tower-defense.json` 三份可对照字段表的规格样例，文件头 `_meta` 写明对应 brief 类型与预期闸门。
- 新增 `.github/`：bug 报告 / 规格诉求两张 issue 模板、PR 模板、Node 18/20 矩阵的 `verify.yml`（CI 文件仅本地准备，未触发任何远端动作）。
- CI 真正入库并跑绿：`verify.yml` 提交 `d92ce3c`（同时从 `.gitignore` 移除），Actions run 47267949195 中 `verify (18)` / `verify (20)` 均 success；文档里 `CI not_run` 的口径同步改为实测记录。
- 修 R9 复核发现的四处口径问题：README 标定轮数 2→1（实跑 1 轮）；落地页文件数按 `git ls-files` 实数（352）；`tools/probe.mjs` 逐目标打 PASS/FAIL/N/A 并新增 `--strict`（默认仍要求「至少一个目标命中且无 FAIL」，但 n/a 不再显示成 PASS）；`gates.mjs --brief` 不带 `--out` 也默认落报告到 `.verify/brief-gate.md`。
- 重写根 `README.md`：快速开始、仓库结构、验收矩阵、局数口径与覆盖边界；新增 `CONTRIBUTING.md`。
- 新增 `tools/compile.mjs`：brief / `--preset neon-requiem` → `spec.json` → 单文件 HTML；`--verify` 直接调 runner 跑 27 局并过闸门。HTML 内联同一份 vendor 运行时，rookie 画像下同种子哈希与离线 `runGame` 逐位一致（seed 11/42/77：`b1752574` / `eb2608b7` / `6165a3f8`）。
- `compile.mjs` 增加难度标定：二分放宽系数（只动数值字段），把老手平均存活推进闸门 07 的 90–200s 带内；单局时长不足 210s 时抬到 210s 并打印；`--no-tune` 可关。验收改为对**标定后的规格文件**跑（`runner.mjs` 新增 `--spec`），不再拿 brief 现编译另一份。
- 新增 `tools/probe.mjs`：真正解析 `--expect <指标><比较符><数字>`，不认识的表达式非 0 退出；不再出现“参数被静默忽略”。
- 新增 `tools/perf.mjs`：headless 仿真预算（fps / drawcalls）；浏览器真实帧率统一记 `not_run`，不拿仿真数冒充 GPU 帧率。
- 新增 `examples/templates/headless-check.mjs`：三模板 × 双种子 6 次无浏览器冒烟，对应页面里那条命令。
- `gates.mjs` 新增 `--brief` 品类守卫：塔防 brief 实跑 exit 2 并输出 REJECT，`VERIFY.md` V6 从“文档写了、代码没有”变成可复跑。

## 2026-12-03 · 离线验收链路与塔防闸门

- **离线 runner**：`scripts/runner.mjs` 不开浏览器、不联网跑 27 局（3 画像 × 9 种子，baseSeed 42），落 `trace.json` 后交 `scripts/gates.mjs` 出 10 项闸门结论；`--verify` 验同参数两轮指纹一致、换 brief 指纹不同，落 `verify.json`。
- **塔防专属闸门**：`scripts/gates-td.mjs` 对 `examples/templates/towerline.html` 跑 4 条判据（TD-01 波次推进 / TD-02 漏怪扣命 / TD-03 经济成长 / TD-04 防御开火生效），防守局 1800 帧 × 种子 1/7/24，逼漏局 4200 帧 × 种子 1/7；产物 `evidence/td-verdict.md` / `.json`。
- **页面 × runner 对照**：`evidence/page-parity.md` 逐条核对页面内联判据与 `gates.mjs`，标出已同步 / 待同步项；final 规格 specHash `92938d38` 两边一致。
- **实测台状态如实记录**：`skills/playsmith-3.0/evidence/model-bench-result.json` 现为 `status: run`（2026-12-03，qwen2.5-0.5b-instruct-q4_k_m，端点 127.0.0.1:8082，N=5）：编译成功 0/5、闸门零 FAIL 0/0、平均修复 2.00 轮；未实测字段仍记 `not_run`，不写 0、不写估算。
- **创作手记 v6.0**：`docs/PLAYSMITH-创作手记-v6.0.docx`，补“人做了什么 / AI 做了什么”分工。

## 2026-12-01 · 小模型在环实测链路

- `tools/model-loop.mjs` 跑通“brief → 规格 JSON → 字段校验 → 一次修复机会 → 落原始记录”的闭环：远端 OpenAI 兼容端点一次尝试 PASS（`evidence/model-inloop.json`），修复轮 PASS（`evidence/model-inloop-repair.json`）。
- 本地 llama.cpp（q4_k_m）同 brief 两次真实运行留存：`model-inloop-local-05b.json`（0.5B，FAIL，genre 判成 survival、字段格式不符）、`model-inloop-local-15b.json`（1.5B，PASS）。两份为历史记录，本轮未复跑。

## 覆盖边界（一直有效，不随版本放宽）

- 有专属闸门：arena（`gates.mjs`，10 条）、tower-defense（`gates-td.mjs`，4 条）、platformer / 跑酷（`gates-parkour.mjs`，8 条；PK-01/PK-03 要求 brief 含加速带）。
- 只有行为探针、没有专属闸门：弹幕 `orbit-bullet.html`（`behavior-probe.mjs` / `behavior-coverage.mjs`）。任何材料不得把弹幕写成“已过专属闸门验收”。
- 有三模板但有生成路径的是平台：平台走 `parkour-runtime` 生成；`skyline-run.html` 只是模板对照，不是平台的主路径。
- 闸门只证明“不至于没法玩”，不证明“好玩”。
