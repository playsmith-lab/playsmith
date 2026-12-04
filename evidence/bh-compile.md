# bullet-hell 编译链路实跑记录 · 4.1

## 1. 实跑命令

仓库根目录 `PLAYSMITH-4.1`，Node v22.23.2，零 npm 依赖、不联网。

### 1.1 默认编译（不跑闸门）

```
node tools/compile.mjs --brief "45秒弹幕生存，Boss扇形弹幕，冲刺无敌" --out dist/bh.html
```

控制台输出（原样）：

```
[compile] route  bullet-hell → bullet-hell-runtime（命中 3 个强信号（弹幕生存 / 弹幕 / 扇形弹幕）、1 个弱信号。）
[compile] spec  C:\...\dist\bh.spec.json  hash=c7f04e61
[compile] level  时长 45s · Boss 28s · 玩家 HP 100 · 击杀阈值由闸门判定
[compile] html  C:\...\dist\bh.html  36.6 KB（单文件，双击可玩）
[compile] verify not_run（加 --verify 才跑）
```

- 退出码：**0**
- 写出文件（实测字节）：
  - `dist/bh.html` — 37,484 B（36.61 KiB，单文件可玩 HTML）
  - `dist/bh.spec.json` — 1,640 B（编译后规格）

### 1.2 编译 + 闸门验收（--verify）

```
node tools/compile.mjs --brief "45秒弹幕生存，Boss扇形弹幕，冲刺无敌" --out dist/bh.html --verify
```

- 闸门：`skills/playsmith-3.0/scripts/gates-bh.mjs`（Node 零依赖，纯逻辑运行时，不开浏览器）。
- 退出码：**0**（7/7 PASS；任一 FAIL 则编译退出 1）。
- `gates-bh.mjs` 实跑摘要：

| 闸门 | 项目 | 结果 | 证据 |
| --- | --- | --- | --- |
| BH-01 | 品类落地 | PASS | genre=bullet-hell；时长 45s；Boss 血量 520；开火速率 0.15s；specHash=c7f04e61 |
| BH-02 | AI 存活满时长（5 种子） | PASS | seed 11/42/77/104/135 全 won，HP 88/100/26/88/88 |
| BH-03 | 击杀达标（≥30） | PASS | 击杀 33/33/30/31/31；命中 116/120/133/108/119；子弹 271×5 |
| BH-04 | 数值有限 | PASS | 坐标 / HP / 分数无 NaN、无 Infinity |
| BH-05 | 阶段变化 | PASS | Boss 按时出场；压场阶段场上敌弹 3 发；终局 won |
| BH-06 | 确定性 | PASS | seed42 三次 549d32d9 一致；seed104 5a5093d7 不同 |
| BH-07 | 单局时长合法 | PASS | 45.02s ×5，区间 [30, 60] |

## 2. 退出码语义（与 platformer 分支一致）

| 退出码 | 含义 | 本波实测 |
| --- | --- | --- |
| 0 | 编译成功；`--verify` 时闸门全 PASS | 默认编译 / `--verify` 均 0 |
| 1 | 参数、编译或验收失败（闸门有 FAIL） | 未触发 |
| 2 | brief 超出本包支持品类，adapter-required，不静默塞进 arena | 实测：`做一个联机 RPG，带剧情分支` → 退出 2，输出 `adapter-required` 与信号分 |

## 3. 链路说明

- brief → `bullet-hell-runtime.mjs` 的 `briefToSpec` → `renderBulletHellHtml`（`tools/bullet-hell-page.mjs`）→ 落 HTML / spec → `--verify` 调 `gates-bh.mjs`。
- 同一份 `bullet-hell-runtime.mjs`：既被 `bullet-hell-page.mjs` 内联生成 HTML，又被 `gates-bh.mjs`（Node）与 `playables/gate-04.mjs`（浏览器）import；不是 orbit-bullet 模板换皮。
- 按 `playables/04-bullet-hell.spec.json` 重渲染的 HTML 与已提交 `playables/04-bullet-hell.html` 字节数与 SHA-256 一致（`tests/test-bullet-hell.mjs` 第 3 组断言通过）。

## 4. CI 覆盖边界

### 在 CI 执行（ubuntu-latest，零依赖离线套件，见 `.github/workflows/ci.yml`）

- `npm test` — 离线测试分组，含弹幕运行时离线测试（spec/哈希稳定、5 种子全 win、页面可重复生成、探针字段契约）。
- `npm run verify` — 离线全量验收（arena / TD / 跑酷 / 弹幕 Node 闸门等）。
- `npm run parkour` — 跑酷 8 项闸门。
- `npm run verify:workbench` — Workbench 离线降级（无浏览器时走 fixture / 静态）。
- `gates-bh.mjs` — 弹幕生存 7 项 Node 闸门。
- 解包结构检查 — 4 个成品 HTML、04 spec、三条运行时、compile/route 工具、BH 闸门在位。

### 只在本地跑、CI 未跑（不在 CI 标绿色）

以下浏览器闸门依赖本机 Chromium + SwiftShader，CI 未安装浏览器，**本波未在远端执行**；其 PASS 证据仅来自本地 headless Chrome：

- `playables/gates.mjs` — 4 个主成品浏览器实跑闸门（证据 `evidence/playables-gate.json/.md/.log`）。
- `runtime-smoke/gate.mjs` — Three.js / Phaser 两条运行时冒烟（证据 `runtime-smoke/smoke.json`）。
- `playables/gate-04.mjs` — 弹幕成品 10 项浏览器深闸，同种子三跑 hash 比对（证据 `evidence/bh-gate.json/.md`）。

> 说明：CI workflow 文件已加，但本波没有 push / 触发远端运行；远端是否绿色以实际 workflow 执行为准，此处不写 “CI 通过”。

## 5. 本波重跑记录（本地）

| 命令 | 结果 |
| --- | --- |
| `node playables/gates.mjs` | 4 PASS / 0 FAIL（platformer / tower-defense / 3d-arena / bullet-hell，双页同种子 hash 一致） |
| `node playables/gate-04.mjs` | 10 PASS / 0 FAIL（同种子 42 三跑 `649f1b0a` 一致；异种子 104 `3a13c6c0`） |
| `node skills/playsmith-3.0/scripts/gates-bh.mjs` | 7 PASS / 0 FAIL |
| `npm run smoke:runtime` | 2 PASS / 0 FAIL（three 31 帧 / phaser 61 帧，无 console error） |
| `npm test` | 22/22 组通过，跳过 0 组 |
