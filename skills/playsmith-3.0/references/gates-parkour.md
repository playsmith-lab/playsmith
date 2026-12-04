# 跑酷闸门（PK-01 ~ PK-08）

`scripts/gates-parkour.mjs` 的判据说明。阈值为代码里的常量，改这里先改 `CFG`，两边必须同时改。

跑的门槛：同一份 `lib/parkour-runtime.mjs`，既被本脚本 import，也被 `tools/parkour-page.mjs` 内联进 HTML。**闸门跑的和玩家玩的是同一套逻辑**，不存在"验收版"和"发布版"两份。

| 编号 | 判据 | 阈值 | 为什么是这条 |
| --- | --- | --- | --- |
| PK-01 | 品类落地 | `routeBrief` 判 platformer；`spec.meta.genre === "platformer"`；关卡里加速带 / 无人机 / 光点都 > 0 | 防"跑酷 brief 被编译成 arena"重演：不是看文案，是看关卡字段里真的有这些东西 |
| PK-02 | 老手完赛 | 5 个种子（11/42/77/104/135）veteran 全部 `win` | 关卡必须可通；不通就是生成器的锅，不许用"难度高"糊过去 |
| PK-03 | 加速带生效 | 每局 `boosts >= 2` 且 `maxSpeed >= speed × 1.4`（330 → 462） | 有加速带物件但踩了不提速 = 装饰；必须同时有踩中计数和速度证据 |
| PK-04 | 落地冲击分级 | 5 局合计重落 `>= 2`、轻落 `>= 3`、冲击强度 `>= 2` 档 | 只有"震屏"没有"轻落"说明阈值失效（所有落地都算重落）；两级都要出现才算分级 |
| PK-05 | 新手不卡死 | rookie 平均推进 `>= 40%`，最长停滞 `<= 90 tick` | 新手可以死，但不能一开局就卡住不动；停滞按"连续 1 秒横向推进 < 4px"计 |
| PK-06 | 确定性 | 同 seed 两次 `hash` 相同；seed 42 与 seed 104 的 `hash` 不同 | 同种子必须逐帧一致（可复跑），换种子必须换关卡（不是固定一张图） |
| PK-07 | 未实现品类拒绝 | 塔防 brief → `tower-defense` + `adapterRequired`；模糊 brief → `unsupported` + `needs-genre-signal` | 宁可 exit 2，也不拿 arena 全绿冒充塔防 |
| PK-08 | 关卡结构合法 | 最大缺口 `<= gapMax`、最大抬升 `<= stepUp`、满速跳跃射程 > 最大缺口 | 生成器可能生成"跳不过去"的段；这条用几何直接卡死，不靠试玩碰运气 |

## 关键常量（与 `parkour-runtime.mjs` 的 `baseSpec()` 对齐）

- 玩家：`speed 330`、`jump 780`、`gravity 2400`、`coyote 0.09s`、`buffer 0.12s`、`dash 260`（cd 1.0s）
- 关卡：`gap 100–168`、`plat 190–330`、`stepUp 84`、`stepDown 96`、`groundBase 560`
- 规则：`landImpact.minVy 880`（重落）、`boost.time 0.5s`、`boost.cd 0.8s`
- 空中速度上限：`speed × 1.15 = 379.5`（加速带只在陆地生效，起跳后回收超额速度）

## 一条容易被误解的口径

"老手完赛"不等于"游戏好玩"。它只证明关卡在物理上可通、bot 不犯致命错。真人手感、镜头、音效不在闸门覆盖范围内，见 `docs/KNOWN-MISMATCHES.md` 的"仍然不能算通过的"。
