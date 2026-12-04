---
name: playsmith-brief-to-playable
description: 一条命令把游戏 brief 变成可玩单文件 HTML：自动在 2D 平台、3D 竞技场、塔防三个已验收成品之间选型，复制成单文件，再用 Chromium 的 __PS_PROBE__ 跑硬闸门并输出 JSON 回执。弹幕成品由 spec 编译链路交付，不经本入口路由。用于“别给我方案，直接给我能玩的 HTML”的场景。
license: MIT
compatibility: Node.js >= 18；浏览器闸门需要 playwright-core 与本机 Chrome/Edge；没有浏览器时只产出 HTML 并标记 static-only。
metadata:
  version: "4.1.0"
---

# brief → 可玩 HTML

这是一条**统一入口**，不是第四个游戏引擎。它只做四件事：判定品类、选一个已经过闸门的成品、复制成单文件、实跑验收。

## 一条命令

```bash
node tools/brief-to-playable.mjs \
  --brief "做一个三条路线的塔防，5 波，两种塔，漏怪扣命" \
  --out dist/my-td.html
```

输出：

- `dist/my-td.html`：单文件成品，可直接双击打开
- `dist/my-td.json`：路由、字节数、闸门 checks、浏览器错误、截图路径
- `dist/my-td.png`：闸门跑到终局时的截图（有浏览器时）

## 路由表

| brief 命中 | 路由 | 使用的成品 | 闸门判据 |
|---|---|---|---|
| 塔防、波、漏怪、防线、升级、Boss | `tower-defense` | `playables/02-circuit-siege.html` | 8/8 波、`phase=won`、命 > 0、无 console error |
| 平台、跳跃、跑酷、收集、加速带、落地 | `platformer` | `playables/01-neon-rain-run.html` | 完赛、25–60 秒、HP > 0、无 console error |
| 3D、竞技场、生存、射击、冲刺、霓虹 | `arena-3d` | `playables/03-void-arena.html` | 45 秒、`phase=won`、HP > 0、坐标/分数有限、无 console error |

多个词同时命中时按命中数取最高；仍不确定时默认 `arena-3d`，并在回执里写 `route`。要强制指定，加 `--genre tower-defense|platformer|arena-3d`。

## 四个已验收成品（本入口路由前三个）

- `01-neon-rain-run.html`：Canvas 2D 横版跑酷，12,000 长度，三层视差霓虹城，实跑 33.92 秒完赛。
- `02-circuit-siege.html`：1280×720 塔防，8 波、4 类塔、三级升级、Boss；128.42s 游戏时，3× 推算约 42.8s（非墙钟实测）。
- `03-void-arena.html`：手写 WebGL 1.0 的 3D 竞技场，45 秒生存、自动瞄准、冲刺、Boss；随机量走 `mulberry32(seed)` 种子 RNG，同 seed 42 三次独立加载 hash 同为 `6e511b2e`（39 击杀 / 88 HP / 127/190 命中），异种子指纹不同。
- `04-bullet-hell.html`：Canvas 2D 弹幕生存，45.017s、44 击杀、94 HP；seed42 三次 `649f1b0a`，seed104 `3a13c6c0`；spec 驱动生成，配套 `04-bullet-hell.spec.json`。它由 spec 编译链路 + 弹幕闸门交付，不经本 brief 入口路由。

四个都是**单文件、无外链、无 CDN、无模型 Key**。它们证明“能玩、能跑完、能被探针驱动”，不证明“好玩”或“美术达到商业级”。

## 回执怎么读

```json
{
  "route": "tower-defense",
  "file": "C:\\...\\dist\\my-td.html",
  "bytes": 48321,
  "gate": true,
  "checks": { "finish": true, "waves": true, "alive": true, "noErrors": true }
}
```

`gate=true` 只代表这 4 条硬条件过了。它不是评审分数，也不能替代人看画面。

没有 `playwright-core` 或本机没有 Chrome/Edge 时：

```json
{ "gate": null, "mode": "static-only", "reason": "..." }
```

这时 HTML 仍然产出，但不要在报告里写“已实跑验收”。

## 边界

- 不生成新玩法；本入口只路由到上述三个已验证成品，04 弹幕成品走 spec 编译链路。要新品类，先走 `tools/route-brief.mjs`，unknown 就如实写 `adapter-required`。
- 不把 Three.js / Phaser 的冒烟页冒充完整游戏；它们只证明运行时能打包成单文件。
- 不改 `page/` 下的任何前端页面；本命令只写 `--out` 指定的路径。
- 不调用云模型；P2 的本地 0.5B 证据在 `evidence/model-inloop-local-05b-n5.json`，结果 0/5，不冒充在环跑通。

## 复跑全部验收

```bash
npm run brief -- --brief "做一个3D竞技场，45秒生存" --out dist/brief-arena.html
npm run playables:check
npm test
```
