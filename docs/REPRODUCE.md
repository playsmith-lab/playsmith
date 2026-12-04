# 复跑手册（PLAYSMITH 4.1）

环境：Node 18+（本机 22.23.2）；Python 3.10+ 可选（只跑 GAZE 自检）；Playwright + Chromium 可选（只跑通用探针与 Studio 自检）。arena、跑酷、塔防、模板、WORKBENCH 的离线部分都不需要 npm 依赖。

## 一条命令

```bash
npm run verify
```

串跑 9 项：arena 27 局 + 10 闸门、可复现指纹、塔防 4 闸门、跑酷 8 闸门、三模板行为探针、状态覆盖、模型台自检、GAZE 自检、WORKBENCH 17 项。任一 FAIL 退 1；Python 缺失只记 SKIP。

## 分项命令

```bash
# 1. arena 27 局 + 10 项闸门
npm run playtest

# 2. 可复现：同参数两轮指纹一致 / 换 brief 指纹不同
node skills/playsmith-3.0/scripts/runner.mjs --verify

# 3. 塔防 4 项专属闸门
npm run td

# 4. 跑酷 8 项专属闸门
npm run parkour

# 5. 三模板行为探针（塔防 / 平台 / 弹幕）
npm run probe

# 6. 三模板状态覆盖
npm run coverage

# 7. 三模板 × 双种子 6 次无浏览器冒烟
npm run headless

# 8. 模型台离线自检（不算任何模型成绩）
npm run bench

# 9. WORKBENCH：合同 / NPC / GX10 / 闸门 / 卡片 / 路由 / 修复 / Studio
npm run verify:workbench

# 10. 21 组离线测试
npm test
```

## 路由一句 brief

```bash
node tools/route-brief.mjs --brief "双线交叉塔防：4 波、减速与输出两种塔、漏怪扣命" --out dist/route-td --run
node tools/route-brief.mjs --brief "雨夜跑酷，收集光点，躲无人机，有加速带和落地冲击" --out dist/route-parkour --run
node tools/route-brief.mjs --brief "平台跳跃：重力、落地判定、缺口、金币与终点" --out dist/route-plat
node tools/route-brief.mjs --brief "做一个联机 RPG，带剧情分支" --out dist/route-rpg
```

预期：

- 塔防 → `template-verified`，合同 + `towerline.html` + TD 4 PASS。
- 跑酷（brief 含加速带）→ `compiled-verified`，`parkour.html` + 8 PASS。
- 平台（brief 不含加速带）→ `compiled`，合同 + `parkour.html`；不套用 PK-01/PK-03，不冒充 8/8。
- 未知 → `contract-only`，合同写 `adapter-required`，不映射成 arena。
- arena → `compiled-ready`，命令指向 `tools/compile.mjs`。

## 单文件游戏

```bash
node tools/compile.mjs --preset neon-requiem --out dist/spec.json --html dist/game.html --verify
node tools/compile.mjs --brief "一命弹幕竞技场，敌人会分裂，三十秒一局" --out dist/spec.json --html dist/game.html --verify
```

`--brief` 路径会先做难度标定：只动数值，把老手平均存活推进 90–200s 带内；`--no-tune` 可关闭。塔防 / 弹幕 brief 走 `route-brief.mjs`，不要拿 arena 编译器的 exit 2 当成塔防验收。平台 / 跑酷 brief 由 `compile.mjs` 路由到 `parkour-runtime`，不走 `skyline-run.html` 模板。

## WORKBENCH 单跑

```bash
node skills/playsmith-workbench/scripts/game-contract.mjs --brief "三人小队守一波波怪" --engine three --out dist/contract.md
node skills/playsmith-workbench/scripts/npc-sim.mjs --spec skills/playsmith-workbench/fixtures/npc-spec.json --seconds 60 --out dist/npc.json
node skills/playsmith-workbench/scripts/gx10-budget.mjs --all
node skills/playsmith-workbench/scripts/gate.mjs --report skills/playsmith-workbench/evidence/probe-report.json
node skills/playsmith-workbench/scripts/cards.mjs "telegraph"
```

通用探针需要 `playwright-core` + Chromium：

```bash
npm i -D playwright-core
npx playwright-core install chromium
node skills/playsmith-workbench/scripts/probe.mjs --html path/to/game.html --out evidence/probe-report.json
```

## Creator Console 自检

```bash
npm run studio
# 浏览器打开 http://127.0.0.1:4173/workbench/studio.html?selftest=1

# 或者直接用真浏览器跑（需要 playwright-core + Chrome/Edge）
npm run studio:selftest
```

预期：页面标题变成 `SELFTEST PASS`，输出 5 条：contract/arena、contract/adapter、budget/32b、cards/32、probe/demo。

## 不算通过的项

- 没有物理 GX10：所有显存 / decode 数字都是预检，不是实机 benchmark。
- 没有本地 27B 复跑：模型在环证据是 hosted 端点；本地 0.5B 的 0/5 失败照实保留。
- 没有真人好玩度：闸门只证明“不至于没法玩”，不证明“好玩”。
- 塔防 / 弹幕是模板，不是任意 brief 的生成器；平台 / 跑酷是横版运行时，不是全平台品类。
- 跑酷只有横版：攀爬、钩爪、重力反转仍走同一套跳跃逻辑。
