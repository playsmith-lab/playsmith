# 已知口径差异（页面 vs 仓库实物）

这张表只记“页面上写了、但和仓库实物对不上”的地方。4.1 起页面 `page/index.html` 已按仓库实测数字同步（只改文字，不改视觉 / 布局 / 交互）；仍对不上的逐条列出。

## 4.1 页面已同步 / 仍未同步

| # | 页面写法（旧） | 实物 | 4.1 处置 |
| --- | --- | --- | --- |
| A | “平台跳跃只有模板 + 行为探针” | 平台已走 `parkour-runtime`，8 条跑酷闸门 | 页面已改为“第二条运行时”；模板只保留作对照 |
| B | “只做单局竞技场 / 只覆盖 arena” | arena + 跑酷两条真运行时；塔防/弹幕模板；未知只出合同 | 页面已改为四路分区 |
| C | “22 次定向变异 / 10 个漏抓” | 23 个变异体 / 12 个拦下 / 11 个幸存 | 页面已改 23/11 |
| D | “20/20 briefs” | 6 条示例 + 1 条跑酷，逐条可复跑 | 页面已改“6 条 brief 全路由” |
| E | “0.5B 52 分 → 1.5B 100 分” | 52 是历史单次；N=5 复测 0/5 | 页面保留故事并加小字“历史单次 / N=5 0/5” |
| F | 跑酷“15.75–16.0s 完赛 / 新手推进 84%” | 9680px、330px/s；实跑 26.8–27.1s、新手 63% | 页面与 README 用实测值，不再引用旧数 |
| G | “固定 arena 引擎” | arena + 跑酷两条运行时 | 下载卡文案已改 |
| H | 视觉仍是极简几何 | 未变 | 页面不写“美术升级”；这是未关闭边界 |

## 旧条目（保留）

| # | 页面写法 | 实物 | 处置 |
| --- | --- | --- | --- |
| 1 | `gaze-2.0` “25 张症状卡” | `skills/gaze-2.0/cards/` 60 张卡（另 `index.json` 一份索引） | README 已写 60；页面文案已同步 60 |
| 2 | `gaze.py` “327 行” | 实际 491 行 | README 已写 491；页面文案已同步 491 |
| 3 | 页面导出报告写 `node tools/compile.mjs …` | v3.0.0 起该文件存在，`--preset` 路径 10 PASS，`--brief` 路径带难度标定 | 已补齐，不再死链 |
| 4 | 页面写 `node tools/probe.mjs --expect entities>0` | 文件存在，`--expect` 真解析；不认识或不成立非 0 退出 | 已补齐 |
| 5 | 页面写 `npm run perf -- --budget 60fps --drawcalls 200` | `tools/perf.mjs` 存在，package.json 有 `perf` 脚本 | 已补齐；浏览器 GPU 帧率仍记 `not_run` |
| 6 | 页面写 `node examples/templates/headless-check.mjs` | 文件存在，三模板 × 双种子 6/6 | 已补齐 |
| 7 | 页面写 `examples/templates/headless-check.mjs` 放在 templates 下 | 实际就在 `examples/templates/` | 与页面一致，无需改 |
| 8 | README 曾写“公开仓库已存在”，PUBLISH / 手记写“还没推” | 3.0 仓库已发布；4.1 仍是本地合流包，未推 | 文档统一为“3.0 已发布 / 4.1 未推” |

## 仍然不能算“通过”的

- **CI**：`.github/workflows/verify.yml` 已于 2026-12-04 入库（提交 `d92ce3c`），Actions run 47267949195 的 Node 18 / 20 两个矩阵均 success。这一项已从 `not_run` 变为有远端记录，其余未跑平台仍按各字段记 `not_run`。
- **页面内联 10 条判据文本**：尚未同步到 `gates.mjs` 收紧后的阈值，差异见 `evidence/page-parity.md`（VERIFY.md V8，部分一致）。
- **跨引擎**：Unity / UE / Godot / Three / Phaser 零工程文件，本仓库只交付“规格 → 单文件 HTML”。
- **真人可玩性**：闸门只证明“不至于没法玩”，不证明“好玩”。

## 复核命令

```bash
node tools/probe.mjs --expect entities>0
node tools/compile.mjs --preset neon-requiem --out dist/spec.json --html dist/game.html --verify
npm run verify
```
