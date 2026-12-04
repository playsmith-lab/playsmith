# 六条示例 brief + 一条跑酷：每条走哪条路

这七条不是“全部都能生成”的承诺，而是可复跑的入口。每条都写清楚预期状态，避免把模板当生成器。

| # | brief | 品类 | 预期状态 | 命令 |
|---:|---|---|---|---|
| 1 | 一命弹幕竞技场，敌人会分裂，三十秒一局，新手也要能活过一分钟 | arena | `compiled`（27 局 + 10 闸门） | `node tools/compile.mjs --brief "…" --out dist/b1/spec.json --html dist/b1/game.html --verify` |
| 2 | 五分钟一局，敌人越来越快，死了回到检查点 | arena | `compiled` | 同上，换 brief |
| 3 | 双线交叉塔防：4 波、减速与输出两种塔、漏怪扣命、单局 150 秒 | tower-defense | `template-verified`（模板 + TD 4 闸门） | `node tools/route-brief.mjs --brief "…" --out dist/b3 --run` |
| 4 | 平台跳跃：重力、落地判定、缺口、金币与终点 | platformer | `compiled`（跑酷运行时；brief 无加速带，不套 PK-01/PK-03） | `node tools/route-brief.mjs --brief "…" --out dist/b4` |
| 4b | 雨夜跑酷，收集光点，躲无人机，有加速带和落地冲击 | platformer | `compiled-verified`（跑酷运行时 + 8 闸门） | `node tools/route-brief.mjs --brief "…" --out dist/b4b --run` |
| 5 | 环形弹幕、追踪弹、三命、60 秒 | bullet-hell | `template-ready`（模板 + 行为探针） | `node tools/route-brief.mjs --brief "…" --out dist/b5` |
| 6 | 做一个联机 RPG，带剧情分支 | unknown | `contract-only`（`adapter-required`） | `node tools/route-brief.mjs --brief "…" --out dist/b6` |

## 读法

- 第 1、2 条是“生成”：brief 进 arena 编译器，出 spec、HTML、27 局 trace 和 10 项闸门。
- 第 3 条是“合同 + 模板 + 专属闸门”：不是按这句话生成新塔防关卡，塔防模板的路径和数值仍是模板自带的。
- 第 4 条是“跑酷运行时生成，但不套全量闸门”：brief 没要加速带，PK-01/PK-03 不适用。
- 第 4b 条是“跑酷运行时生成 + 8 闸门”：brief 明确要加速带，老手 5/5 完赛、加速带 4 次、峰值 858px/s。
- 第 5 条是“合同 + 模板 + 通用探针”：弹幕没有专属硬闸门，只有行为探针和覆盖探针。
- 第 6 条是“诚实拒绝”：合同写 `adapter-required`，不把联机 RPG 偷换成 arena。

## 不要混口径

- `20/20 briefs` 是旧页面口径，仓库没有逐条记录；4.0 起以 `examples/briefs.md` 的 6 条可复跑入口为准。
- `22 次变异 / 10 个漏抓` 是旧页面口径；仓库实测是 **23 个变异体 / 12 个拦下 / 11 个幸存**，以 `skills/playsmith-3.0/evidence/mutation-report.md` 为准。
- `18 局 / 27 局 / totalRuns=27` 是三个不同口径，见 README 的“局数口径”一节。
