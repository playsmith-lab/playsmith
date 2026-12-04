# PLAYSMITH 4.1 · 品类 × 运行时矩阵

这张表回答一个评委问题：**“能不能直接拿去做项目？”** 四个主成品都是单文件、离线、可下载；Three.js 和 Phaser 是运行时冒烟，不冒充完整游戏。

| 品类 / 产出 | Canvas 2D | Three.js | Phaser | Workbench | 单局 |
| --- | --- | --- | --- | --- | --- |
| 2D 平台 · NEON RAIN RUN | **● 完整** | — | ○ 模板路由 | ○ 合同 | **33.92s** |
| 塔防 · CIRCUIT SIEGE | **● 完整** | — | — | **● 合同 / NPC / 预算 / 闸门** | 128.42s 游戏时（3× 推算约 42.8s，非墙钟） |
| 3D 竞技场 · VOID ARENA | — | **● 手写 WebGL 完整；Three.js 冒烟** | — | ○ 合同 | **45.0s**（同种子可复现：hash `6e511b2e`，seed 42，三次一致） |
| 弹幕生存 · NEON BARRAGE | **● 完整** | — | — | ○ 合同 | **45.0s**（同种子可复现：hash `649f1b0a`，seed 42，三次一致） |
| 运行时冒烟 · THREE CORE | — | **● r187** | — | — | 1.5s / 36 帧（随机器波动） |
| 运行时冒烟 · PHASER GRID | — | — | **● 3.90.0** | — | 1.5s / 58 帧（随机器波动） |

图例：**● 完整** = 可离线玩 + 有闸门；**○** = 合同/模板/路由级覆盖；— = 未覆盖。

## 四个主成品

### 1. NEON RAIN RUN · 2D 平台

- 文件：`playables/01-neon-rain-run.html`，1280×720，Canvas 2D，46,014 B（44.94 KiB）。
- 33.92 秒完赛，14/26 光点，4 次加速带，8 次落地冲击，100 HP，hash `6e771141`（单次记录；闸门只校验 hash 为 8 位存在，未做跨运行复现比对）。
- 8 项跑酷闸门：品类路由、老手 5 种子完赛、加速带生效、落地冲击分级、新手不卡死、确定性、未实现品类拒绝、关卡结构合法。
- 视觉：三层视差霓虹城、月亮、雨、霓虹招牌、金属平台、戴头盔跑者、旋翼无人机、六边形能量碎片、传送门。
- 控制：A/D 或 ←/→，空格跳，Shift 冲刺；2 秒无操作由老手 AI 接管。

### 2. CIRCUIT SIEGE · 塔防

- 文件：`playables/02-circuit-siege.html`，1280×720，Canvas 2D，31,464 B（30.73 KiB）。
- 8/8 波，156 击杀，12 命 0 漏，10 塔；128.42 秒游戏时；3× 自动演示约 42.8 秒（按倍速推算，**非墙钟实测**，无独立墙钟记录）；hash `EBC6208B`（单次记录；闸门只校验 hash 为 8 位存在，未做跨运行复现比对）。
- 四类塔：脉冲（单体快射）、霜环（范围减速）、磁轨（穿透）、迫击（落点溅射）；三级升级、出售、1×/2×/3×。
- 视觉：电路板地图、发光走线、六边形塔位、旋转炮管、无人机/坦克/幽灵/Boss、粒子、震屏、右侧建造面板。
- 控制：点塔位 → 右侧选塔；1–4 选塔，U 升级，S 出售，空格提前开波，A 自动。

### 3. VOID ARENA 3D · 3D 竞技场

- 文件：`playables/03-void-arena.html`，1280×720，手写 WebGL 1.0，41,050 B（40.09 KiB）。
- **同种子可复现**：刷怪 / 弹道散布 / 粒子 / 掉落 / 震屏 / 音频噪声的随机量全部走 `mulberry32(seed)` 派生 RNG（由 `start({ seed })` 初始化），不再调用原生 `Math.random()` 参与终态；同一 seed 连续三次独立页面加载，`state.hash` 完全一致。
- 本轮闸门证据 `evidence/playables-gate.json`：45 秒生存，**39 击杀，88 HP，127/190 命中（66.8%）**，seed 42，hash `6e511b2e`；同种子双跑 hash 一致，三次独立加载同为 `6e511b2e`，异种子 7 为 `16509515`（明细见 `evidence/determinism-3d.md`）。hash 8 位存在性仅作格式校验，可复现性以双跑 / 三次比对为准。修复前跨运行波动的旧数值（39/94/63.7%、38/94/66.0%、40/88/61.8%、37/88/69.8%、43/88）仅作历史基线，不代表当前构建。
- 真实 3D：透视相机、方向光、程序化网格地面、环形墙、18 根灯柱、飞船、无人机、Boss 核心、加色粒子、点精灵弹道。
- 自动瞄准，WASD 移动，空格/Shift 冲刺；第 32 秒 Boss 出现。
- 零依赖、零外部图片/字体/CDN；`__PS_PROBE__` 可固定步长驱动。

### 4. NEON BARRAGE · 弹幕生存

- 文件：`playables/04-bullet-hell.html`，1280×720，Canvas 2D，37,537 B（36.66 KiB）；规格 `playables/04-bullet-hell.spec.json`，2,108 B（2.06 KiB）。
- 45.017s 存活，44 击杀，94 HP，271 子弹，111 命中；seed 42 三个独立页面 hash 同为 `649f1b0a`，异种子 104 为 `3a13c6c0`（明细见 `evidence/bh-gate.md`）。
- 第三条真运行时：同一份 `bullet-hell-runtime.mjs` 既被 `tools/bullet-hell-page.mjs` 内联生成 HTML，又被 `gates-bh.mjs`（Node 零依赖）与 `playables/gate-04.mjs`（浏览器）import；不是 orbit-bullet 模板换皮。
- 视觉：霓虹竞技场网格、星点、扇形/追踪弹幕、六边形敌机、织网者、六芒 Boss、回血 orb、粒子与受击红闪。
- 控制：WASD / 方向键移动，鼠标瞄准，自动开火，Shift 冲刺；2 秒无操作由 AI 接管。

## 运行时冒烟

- `runtime-smoke/three-smoke.html`：Three.js r187 打进单文件，18 根灯柱 + 600 星点 + 旋转核心；36 帧 / 1.5s（`runtime-smoke/smoke.json`，帧数随机器波动），无 console error。
- `runtime-smoke/phaser-smoke.html`：Phaser 3.90.0 打进单文件，40 个实体 + 点击脉冲；58 帧 / 1.5s（`runtime-smoke/smoke.json`，帧数随机器波动），无 console error。
- 这两个不是完整游戏，只证明库/渲染路径能跑；矩阵里明确标 `smoke`，不冒充 `full`。

## 闸门日志

- `evidence/playables-gate.json` / `.md`：四个主成品 Chromium headless + SwiftShader 实跑，4 PASS / 0 FAIL。
- `runtime-smoke/smoke.json`：Three.js / Phaser 冒烟，2 PASS / 0 FAIL。
- 现行：`npm run verify` 10 PASS、`npm test` 22/22、`npm run verify:workbench` 17 PASS、跑酷 8/8。

## 诚实边界

- Three.js 列只有冒烟，没有完整 Three.js 游戏；3D 竞技场是手写 WebGL，不是 Three.js。
- Phaser 列只有冒烟和平台模板路由，没有完整 Phaser 游戏。
- 塔防 128.42 秒是游戏内时间；42.8 秒是按 3× 倍速推算的演示时长，**不是墙钟实测**；手动 2× 约 64 秒为同口径推算。
- 3D 竞技场随机量已接种子 RNG，同种子双跑与三次独立加载 hash 一致；闸门的 hash 8 位存在性仅作格式校验，可复现性以 `determinism.equal` 双跑比对为准。
- 冒烟帧数是 1.5s 内的采样计数，随机器性能波动，不作为性能指标。
- 弹幕生存是第三条真运行时（同一份 runtime 既生成 HTML 又被闸门 import，compiled-ready）；塔防仍是模板 + 合同，brief→塔防规格的编译器尚未接通。
- 视觉是程序化霓虹/几何，不是美术资产堆；闸门证明“不至于没法玩”，不证明“好玩”。
