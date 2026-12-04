# 复现步骤（REPRODUCE）

环境：Node 18+（本机 22.23.2）；Python 3.10+ 可选（只跑 GAZE 自检）；Playwright + Chromium 可选（只跑通用探针、成品闸门与 Studio 自检）。arena、跑酷、塔防、弹幕、模板、Workbench 的离线部分都不需要 npm 依赖。

## 1. 全量验收

```bash
npm run verify
```

串跑 10 项：arena 27 局 + 10 闸门、可复现指纹、塔防 4 闸门、跑酷 8 闸门、三模板行为探针、状态覆盖、模型台自检、GAZE 自检、Workbench 17 项、弹幕 Node 闸门。任一 FAIL 退 1；Python 缺失只记 SKIP。

## 2. 离线测试

```bash
npm test
```

22 组：物理、arena 10 门 + 5 反向、TD 4 门、三模板探针 18/18、覆盖 3/3、双种子冒烟 6/6、Workbench 合同 / NPC / GX10 / 探针、跑酷 8 门、弹幕运行时离线测试、brief 三路由。

## 3. Workbench

```bash
npm run verify:workbench
```

17 项：合同 5、NPC 6、GX10 4、探针 5 函数 live、有界修复 6 轮、Studio 自检。

## 4. 跑酷 8 项专属闸门

```bash
npm run parkour
```

品类落地、完赛、加速带、落地冲击、关卡结构、确定性、未实现品类拒绝、可达范围。

## 5. 三模板行为探针（塔防 / 平台 / 弹幕模板）

```bash
node examples/templates/headless-check.mjs
```

三模板 × 双种子 6/6。注意：模板探针只跑域指标与状态覆盖，不证明模板等于生成物；弹幕成品走 `bullet-hell-runtime`，不走 `orbit-bullet.html` 模板。

## 6. 三模板状态覆盖

```bash
node tools/behavior-coverage.mjs --dir examples/templates
```

## 7. 三模板 × 双种子 6 次无浏览器冒烟

```bash
node tools/route-brief.mjs --selftest
```

## 8. 模型实测台离线自检（不算模型成绩）

```bash
node tools/bench-local.mjs --selftest
```

## 9. GAZE 症状卡路由自检

```bash
node tools/gaze-cards.mjs --selftest
```

## 10. 22 组离线测试

见第 2 节。

## 11. 四个成品与冒烟

```bash
npm run playables:check
```

四个成品硬闸门 + Three/Phaser 运行时冒烟（需 playwright-core + Chrome）。

预期：playables **4/4 PASS**（`evidence/playables-gate.json`）；runtime-smoke **2/2 PASS**（`runtime-smoke/smoke.json`）。冒烟只证明库能打进单文件跑起来，不是完整游戏。

## 12. 编译链路

### arena

```bash
node tools/compile.mjs --preset neon-requiem --out dist/spec.json --html dist/game.html --verify
```

### 跑酷

```bash
node tools/compile.mjs --genre platformer --brief "做一个横版跑酷，三条路线，收集光点，避开无人机" --out dist/parkour.spec.json --html dist/parkour.html
```

### 弹幕生存

```bash
node tools/compile.mjs --genre bullet-hell --brief "弹幕生存：45 秒内在霓虹竞技场躲满屏弹幕，自动开火清怪，第 28 秒 Boss 压场" --out dist/bh.spec.json --html dist/bh.html --verify
```

### brief 路由

`--brief` 路径先做难度标定（只动数值）；`--no-tune` 可关闭。塔防 brief 走 `route-brief.mjs`，不要拿 arena 编译器的 exit 2 当成塔防验收。平台 / 跑酷与弹幕 brief 由 `compile.mjs` 路由到对应运行时，不走 `skyline-run.html` / `orbit-bullet.html` 模板。

## 13. 一条命令出成品

```bash
node tools/brief-to-playable.mjs --brief "做一个三条路线的塔防，5 波，两种塔，漏怪扣命" --out dist/my-td.html
```

回执 JSON 含 `route`、`bytes`、`gate`、`checks`、`errors`、`screenshot`。

## 边界

- 塔防是模板，不是任意 brief 的生成器；跑酷是横版运行时，不是全平台品类；弹幕是第三条 compiled 运行时。
- 未知品类只出合同，`adapter-required`，不映射成 arena 充数。
- 0.5B 在环 0/5；constrained / 1.5B 只作方法论证据。
- CI workflow 未 push、未在远端执行。
