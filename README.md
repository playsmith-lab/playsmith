# PLAYSMITH 4.1

> 本地优先的 AI 游戏工具链：一句话 brief → 声明式规格 → 可玩单文件 HTML → 自动试玩 → 闸门拒绝交付。
> 三个品类走 compiled 运行时（arena / 跑酷 / 弹幕生存），塔防走模板 + 合同；未知品类只出合同。

- **在线入口**：https://playsmith-lab.github.io/playsmith/ （GitHub Pages，只读核验）
- **在线 API**：https://playsmith-lab.fly.dev （历史记录；API 限流，star/fork 未复核）
- **离线工作区**：`work-arena/`、`workbench/`、`playables/`、`runtime-smoke/`
- **本地模型**：`qwen2.5-0.5b`（llama.cpp，N=5 **0/5 FAIL**，照实保留）

## 快速开始

```bash
npm install          # 无生产依赖；playwright-core 仅浏览器闸门可选
npm run verify       # 10 项离线验收
npm test             # 22 组离线测试
```

```bash
# 一句话 brief → 规格 → 可玩 HTML
node tools/compile.mjs --brief "做一个一命弹幕竞技场，敌人会分裂，三十秒一局" \
  --out dist/spec.json --html dist/game.html --verify

# 一条命令出成品 HTML（按品类路由到已验收成品之一）
node tools/brief-to-playable.mjs --brief "做一个三条路线的塔防，5 波，两种塔，漏怪扣命" \
  --out dist/my-td.html
```

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| `skills/playsmith-3.0/` | 3.0 技能包：arena 运行时、10 门闸门、27 局 runner、规格 / 探针 / 修复循环、arena 页面镜像 |
| `skills/playsmith-brief-to-playable/` | 4.1 路由技能：brief 选型 → 复制成品 → 浏览器闸门回执 |
| `skills/playsmith-workbench/` | 4.1 Workbench：合同 / NPC / 探针 / GX10 预检 / 16 门 / 模板路由 |
| `tools/` | 编译、探针、模型台、路由、打包、页面构建等脚本 |
| `page/` | 参赛落地页（单文件，构建产物） |
| `playables/` | 四个可玩成品 + 两条运行时冒烟（Three.js / Phaser） |
| `work-arena/` | 27 局试玩轨迹、有界修复演示、规格基线对照 |
| `workbench/` | Creator Console、NPC 模拟、trace 回放、预算预检 |
| `docs/` | 闸门口径、复现步骤、验收记录、已知差异、发布说明 |
| `evidence/` | 本轮实测证据（闸门 verdict、模型台 JSON、解包复跑记录） |
| `references/` | 原始评审基线、闸门判据、变异验证记录 |

## 四个可玩成品（playables/）

Chromium headless + SwiftShader 实跑，**4/4 PASS**；矩阵见 `playables/MATRIX.md` 与 `playables/matrix.json`。

| 成品 | 文件 | 运行时 | 实跑终态 |
| --- | --- | --- | --- |
| NEON RAIN RUN | `playables/01-neon-rain-run.html` | Canvas 2D 横版跑酷 | 33.92s 完赛，14/26 光点，HP 100 |
| CIRCUIT SIEGE | `playables/02-circuit-siege.html` | Canvas 2D 塔防 | 8/8 波，156 击杀，12 命 0 漏 |
| VOID ARENA 3D | `playables/03-void-arena.html` | 手写 WebGL 1.0 | 45.0s 生存，39 击杀，88 HP，127/190 命中；seed42 三次 `6e511b2e`，seed7 `16509515` |
| NEON BARRAGE | `playables/04-bullet-hell.html` | Canvas 2D 弹幕生存 | 45.017s，44 击杀，94 HP；seed42 三次 `649f1b0a`，seed104 `3a13c6c0` |

`runtime-smoke/` 的 Three.js r187 / Phaser 3.90.0 只证明对应库能打进单文件跑起来，**不是完整游戏**，矩阵里明确标 `smoke`。

## 验收矩阵

| 入口 | 覆盖 | 结果 |
| --- | --- | --- |
| `npm test` | 物理、arena 10 门 + 5 反向、TD 4 门、三模板探针 18/18、覆盖 3/3、双种子冒烟 6/6、Workbench 合同/NPC/GX10/探针、跑酷 8 门、弹幕运行时离线测试、brief 三路由 | **22/22 组通过，0 跳过** |
| `npm run verify` | arena 27 局 + 10 门、可复现指纹、TD 4 门、跑酷 8 门、三模板行为探针、状态覆盖、模型台自检、Workbench 17 项、GAZE 自检、弹幕 Node 闸门 | **10 PASS / 0 FAIL** |
| `npm run verify:workbench` | 合同 5 条、NPC 6 条、GX10 4 条、探针 5 函数、有界修复、Studio 自检 | **17 PASS / 0 FAIL** |
| `npm run parkour` | 跑酷 8 条专属闸门 | **8 PASS / 0 FAIL** |
| `npm run playables:check` | 四个成品硬闸门 + Three/Phaser 冒烟 | **4 成品 PASS + 2 冒烟 PASS** |
| `gates-bh.mjs` | 弹幕 7 条 Node 闸门 | **7/7 PASS** |
| `gate-04.mjs` | 弹幕成品浏览器深闸（同种子三跑 hash 比对） | **10/10 PASS** |

原始 stdout：`docs/TEST-REPORT-4.1.txt`；机器可读记录：`docs/_evidence/acceptance-runs-4.1.json`。

## 品类路由矩阵

| brief 命中 | 编译路径 | 专属闸门 | 状态 |
| --- | --- | --- | --- |
| 竞技场 / 生存 / 射击 / 冲刺 | `arena-runtime`（compile.mjs） | 10 门 | compiled 运行时 |
| 平台 / 跳跃 / 跑酷 / 收集 / 加速带 | `parkour-runtime`（compile.mjs 路由） | 8 门 | compiled 运行时 |
| 弹幕 / 躲弹 / 清怪 / Boss 压场 | `bullet-hell-runtime`（compile.mjs 路由） | 7 门 + 10 浏览器深闸 | compiled 运行时 |
| 塔防 / 波 / 漏怪 / 防线 | 模板 + 合同（`towerline.html`）；成品 `02-circuit-siege.html` 已交付并过闸 | 4 门 | compile 链路仍是模板参数化，未接入 compiled 运行时 |
| RPG / 联机 / 剧情分支 / 未知 | 只出合同，`adapter-required` | — | 诚实拒绝 |

## 实测数字（本轮复跑）

- **arena**：`--preset neon-requiem` 27 局，**10 PASS**，`specHash 92938d38`，HTML 463.5 KB；老手平均存活 180s（带 90–200s），平均命中率 42.7%（带 30–75%），最大 1 秒掉血 22（上限 40）。
- **跑酷**：老手 5/5 完赛，26.78–27.05s，推进 99%；加速带 4 次 / 局，峰值 858px/s；新手平均推进 63%；seed42 两次 `44841eec`，seed104 `d6a1ea69`。
- **Workbench**：NPC 56 帧 trace `9bfb06f7`；GX10 预算预检 32B / INT4 / 64k = 27.9GB，headroom 100.1GB，decode ≈8.4 tok/s；有界修复 6 轮（3 accepted / 3 rolled back），`-216.6 → 100`。
- **弹幕**：五种子 45.02s 全 win，击杀 46/44/44/46/45；seed42 三次 `649f1b0a`，seed104 `3a13c6c0`；编译产物 `dist/bh.html` 37,484 B，specHash `c7f04e61`。
- **本地 0.5B**：N=5 **0/5 FAIL**（解析 3/5）；constrained v2 **0/5**；1.5B v1 **0/5**、v2 **1/5**（对照负证据，不替 0.5B 计分）。证据 `evidence/model-inloop-local-05b-n5.json`、`evidence/model-inloop-local-05b-constrained.json`、`evidence/model-inloop-local-15b-constrained.json`、`evidence/model-inloop-local-15b-v2.json`。

**评分口径**：基线 3.0 = **83.0 / 100**（实用 24 / AI 19 / 工程 22 / 开源 9 / 手记 9）；4.1 内部复评 **91.5 / 100**，保守 **90 / 100**；对外材料写 **91 / 保守 90**（91.5 不作对外分，不写 90+）。分项证据指针见 `PLAYSMITH-4.1-90分证据账本.md`。

## 覆盖边界（不要越界宣传）

- 三条 compiled 运行时：arena、跑酷、弹幕；塔防仍是模板，不是任意 brief 的生成器。
- 未知品类只出合同，不映射成 arena 充数。
- 页面 / 成品是程序化霓虹 + 极简几何，没有美术资产管线；闸门只压下限，不证明“好玩”。
- 0.5B 在环未跑通；constrained 与 1.5B 只作方法论证据，不换算成绩。
- 真机 GX10 只有预算预检，没有物理机 benchmark。
- 远端 CI：`.github/workflows/ci.yml` 已加，**未 push、未在远端执行**；历史 3.0 CI run 47267949195 为旧基线记录，不代表 4.1 远端已绿。

## 4.1 相对 4.0 改了什么

- 跑酷从模板 + 探针升级为第二条 compiled 运行时（8 门）；弹幕升级为第三条 compiled 运行时（7 Node 门 + 10 浏览器深闸）。
- Workbench 验收 14 → 17 项（live 探针、6 轮修复、Studio 自检）。
- 测试 14 → 22 组；验收 8 → 10 项；成品 3 → 4 个。
- 3D 竞技场与弹幕成品接入种子 RNG：同种子多次加载 hash 一致，异种子换指纹。
- 页面 `</body>` 插入 bug 修复（`lastIndexOf` 命中真实文档末尾）。
- 0.5B 在环成绩未改善，照实记 0/5。

## 文档导航

| 文档 | 内容 |
| --- | --- |
| `docs/GATES.md` | 闸门分类、四条专属闸门套件、变异验证纪律 |
| `docs/REPRODUCE.md` | 逐条复现命令与预期输出 |
| `docs/VERIFY.md` | 验收矩阵与环境说明 |
| `docs/ACCEPTANCE-4.1.md` | 本轮复跑命令、exit code、计数、耗时、日志路径 |
| `docs/KNOWN-MISMATCHES.md` | 页面 vs 仓库实物差异清单 |
| `docs/RELEASE-4.1.md` | 发布状态、产物清单、对外口径 |
| `PLAYSMITH-4.1-合流评审.md` | 分项复核与基线说明 |
| `PLAYSMITH-4.1-90分证据账本.md` | 81 → 91.5 的增量分解、五维逐项、四条边界现状 |
| `PLAYSMITH-创作手记-v9.0.md` | 创作手记（含 4.1 vs 3.0 量化差异） |
| `docs/TEST-REPORT-4.1.txt` | 验收原始 stdout 快照（上一轮记录，未二次改写） |

## 4.1 最终技能包

- 文件：`playsmith-4.1.skill`
- 大小：2,930,598 B（2.93 MB）
- 条目：559
- SHA256：`C1E72B3256ACE4D8BF5E7DBCA0A781CF9785E59AABC0F75EB34C4C10F27FDC4D`
- 逐文件对账：`PLAYSMITH-4.1-MANIFEST.json`

## 许可与来源

MIT。页面、三个技能包、工具、文档均为原创手写；未使用第三方美术素材、图片或音频。Three.js r187 / Phaser 3.90.0 仅出现在 `runtime-smoke/` 冒烟页，不进主成品。
