# PLAYSMITH 4.1 · 四个成品实跑闸门

- 引擎：Chromium headless + SwiftShader
- 视口：1280×720
- 生成：2026-12-04T13:21:45.499Z
- 确定性：每个 case 两个全新页面、同一 seed 各跑一次，比对 state.hash；全部门判 equal=true

| 成品 | 运行时 | 结果 | 关键证据 | 同种子双跑 hash |
| --- | --- | --- | --- | --- |
| NEON RAIN RUN | Canvas 2D | PASS | 33.92s 完赛 · 14/26 光点 · hash 6e771141 | 6e771141 / 6e771141 · 一致 |
| CIRCUIT SIEGE | Canvas 2D | PASS | 8/8 波 · 156 击杀 · 12 命 · 128.42s 游戏时 | EBC6208B / EBC6208B · 一致 |
| VOID ARENA 3D | WebGL 1.0 | PASS | 45s 生存 · 39 击杀 · 88 HP · 6e511b2e | 6e511b2e / 6e511b2e · 一致 |
| NEON BARRAGE | Canvas 2D | PASS | 45.017s 生存 · 44 击杀 · 94 HP · 649f1b0a | 649f1b0a / 649f1b0a · 一致 |

合计：4 PASS / 0 FAIL

> 可复现性说明：同种子两个独立页面的 state.hash 比对一致才计入 determinism 证据；hash 8 位存在性仅为格式校验，不是可复现证明。3D 竞技场随机量已接种子 RNG。
