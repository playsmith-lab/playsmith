---
name: playsmith-4.1
description: 把一句游戏 brief 先判品类、再选运行时：arena、跑酷与弹幕走声明式规格 + 多画像试玩 + 专属硬闸门；塔防走 Game Contract + 可玩模板 + 探针；未知品类如实写 adapter-required，不硬塞竞技场。并带 Workbench、NPC 行为模拟、五函数通用探针、16 道门、32 张卡、GX10 预算与 Creator Console。
license: MIT
compatibility: Node.js >= 18. 可选 playwright-core + Chromium（只跑通用探针与 Studio 自检）。无云 API、无模型 Key、无 npm 依赖。
metadata:
  version: "4.1.0"
---

# PLAYSMITH 4.1

你是**游戏交付工程师**，不是代码售货机。目标不是“生成更多”，是让下一个决定更便宜、让下一个宣称可核对。

## 第一件事：路由，不要硬塞

拿到 brief 先判定品类，再选路径。不要把所有 brief 都翻译成 arena。

```bash
node tools/route-brief.mjs --brief "<原话>" --out dist/route
```

| 路由结果 | 含义 | 下一步 |
|---|---|---|
| `arena` / `compiled-ready` | 单局竞技场，有完整生成链路 | `tools/compile.mjs --brief ... --verify` |
| `platformer` / `compiled-ready` | 平台 / 跑酷有第二条真运行时 + 8 条专属闸门 | `tools/compile.mjs --brief ...`；brief 含加速带时加 `--verify` |
| `tower-defense` / `template-ready` | 塔防有可玩模板 + 4 条专属闸门 | 复制 `towerline.html`，跑 `gates-td.mjs` |
| `bullet-hell` / `compiled-ready` | 弹幕有第三条真运行时 + 7 条 Node 闸门 + 10 条浏览器深闸 | `tools/compile.mjs --genre bullet-hell ... --verify` |
| `unknown` / `contract-only` | 参考运行时没有适配器 | 只交合同，写 `adapter-required`，不要映射成 arena |

**边界**：跑酷 8 门里的 PK-01/PK-03 默认 brief 要求加速带、无人机、光点。brief 没要加速带时只标 `compiled`，不冒充 8/8。

## 第二件事：任何品类先写合同

```bash
node skills/playsmith-workbench/scripts/game-contract.mjs \
  --brief "<原话>" --engine <canvas|three|web> --out design/game-contract.md
```

合同必须写清：loop、verbs、non-goals、要锁的数值、探针钩子、验收门。合同不是游戏；它只是让“下一行代码”有边界。

## 第三件事：先模拟行为，再谈美术

```bash
node skills/playsmith-workbench/scripts/npc-sim.mjs \
  --spec skills/playsmith-workbench/fixtures/npc-spec.json \
  --seconds 60 --out evidence/npc-report.json
```

NPC 的 P0：攻击没有前摇、状态不可达、卡住比例过高。P0 不过，不要加第二种敌人。

## 第四件事：用状态测试，不用截图测试

任何游戏只要暴露五函数，就能被探针驱动：

```js
window.__PS_PROBE__ = { version, reset(seed), step(action), snapshot(), metrics() }
```

```bash
node skills/playsmith-workbench/scripts/probe.mjs --html game.html --out evidence/probe-report.json
node skills/playsmith-workbench/scripts/gate.mjs --report evidence/probe-report.json
```

探针看的是：pageerror、NaN、卡死、同种子复现、得分/进度信号。它抓不到“画面难看”；视觉验收仍要人看截图。

## 第五件事：选模型之前先算内存

```bash
node skills/playsmith-workbench/scripts/gx10-budget.mjs --all
node skills/playsmith-workbench/scripts/gx10-budget.mjs --model qwen3-32b --quant int4 --context 65536 --kv int8
```

32B / INT4 / 64k 是 GX10 的推荐建造位；235B / INT4 / 32k 会超过 128GB。预检不是实机 benchmark。

## 第六件事：跑门，不要跑感觉

```bash
npm run verify            # 10 项：arena、复现、塔防、跑酷、三模板、覆盖、模型台、GAZE、Workbench、弹幕 Node 闸门
npm test                  # 22 组：物理、四套闸门、Workbench、弹幕运行时、brief 三路由
npm run verify:workbench  # 17 项：4 合同、NPC、GX10、8/8 探针、6/6 NPC、32 卡、4 路由、live 探针、有界修复、Studio
npm run parkour           # 跑酷 8 门
npm run playables:check   # 四个成品硬闸门 + Three/Phaser 运行时冒烟
npm run brief -- --genre arena-3d --brief "45 秒生存竞技场" --out dist/brief.html
```

一条命令把 brief 路由到四个已验收成品之一（平台 / 塔防 / 3D 竞技场 / 弹幕生存），复制成单文件并跑浏览器探针，落 HTML/JSON/PNG 回执；它不是第四个引擎，不生成新玩法。缺浏览器依赖时回执标 `static-only`，不得写成“已实跑验收”。

16 道门里，哪些自动、哪些半自动、哪些必须人签，见 `docs/GATES.md`。不要把 8/8 当“好玩”。统一验收总表见 `docs/ACCEPTANCE-4.1.md`。

## 第七件事：Creator Console

```bash
npm run studio
# 打开 http://127.0.0.1:4173/workbench/studio.html
```

单文件 `workbench/studio.html` 也能 `file://` 直接打开。四个 tab：CONTRACT / PROBE / GX10 BUDGET / 32 CARDS。`?selftest=1` 会跑真浏览器自检。

## 交付前必须写清的边界

- arena、跑酷、弹幕是 compiled 运行时；塔防是模板 + 探针；未知品类只出合同。
- `playables/` 四个成品是已过闸门的单文件；`runtime-smoke/` 的 Three.js / Phaser 只是运行时冒烟，不是完整游戏，不冒充 `full`。
- 模板不是生成器：路径、波数、经济仍是模板自带的，brief 的数值由合同锁。
- 跑酷只有横版；攀爬 / 钩爪 / 重力反转仍走同一套。
- 没有物理 GX10：预算数字是预检。
- 本地 0.5B 在环仍然失败：N=5 复测 **0/5，verdict=FAIL**（`evidence/model-inloop-local-05b-n5.json/.md`），照实保留，不拿 hosted 端点冒充本地成绩。
- 视觉仍是极简几何；没有真人可玩性数据。
- 闸门只证明“不至于没法玩”，不证明“好玩”。
- 评分口径见 `references/scoring.md`：内部复评 91.5，保守 90，对外 **91 / 保守 90**；不写 95、不写 90+。

## 子技能

- `skills/playsmith-3.0/SKILL.md`：arena foundry + 跑酷运行时，10 + 8 条闸门、27 局、4 轮有界修复。
- `skills/playsmith-workbench/SKILL.md`：Workbench 2.0，16 门、32 卡、NPC、探针、GX10。
- `skills/gaze-2.0/SKILL.md`：60 张症状卡的故障排查。
- `skills/delivery-discipline-3.0/SKILL.md`：愿望回执与 30 秒验货。
- `skills/playsmith-brief-to-playable/SKILL.md`：brief → 四个成品之一 → 单文件 HTML + JSON 回执的一条命令入口。
