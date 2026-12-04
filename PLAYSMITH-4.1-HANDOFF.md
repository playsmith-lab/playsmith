# PLAYSMITH 4.1 · 交接单

日期：2026-12-04  
交付人：作者侧（PLAYSMITH 账号 `mmjmmj` 持有人）  
接收人：发布执行人 / 下一位维护者  
配套评审：`PLAYSMITH-4.1-合流评审.md`

---

## 0. 一句话

把 `new-chat-6`（Workbench 线 95）、`new-chat-7`（跑酷线 88）、`new-chat-9`（4.0 线 87）三份材料合成了一个**以 4.0 为代码基线、叠加跑酷与 Workbench、统一命名为 4.1** 的仓库；arena 核心引擎未改，新增的两条交付面都有可复跑证据。对外评分统一为 **89 / 100（保守 86）**，不直接发布 95，也不写 90+。

---

## 1. 交付物在哪

| 交付物 | 路径 | 说明 |
| --- | --- | --- |
| 合并仓库 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1` | 代码、文档、测试、证据、页面源码 |
| 发布页 | `...\PLAYSMITH-4.1\page\index.html` | 单文件，图片 / 跑酷试玩 / 4.1 技能包全部内嵌 |
| 页面构建脚本 | `...\PLAYSMITH-4.1\docs\_evidence\build-page-4.1.mjs` | 改页面内容请改这里后重跑，不手改 4.6MB 单文件 |
| 页面构建记录 | `...\PLAYSMITH-4.1\page\BUILD-4.1.json` | 尺寸、sha256_16、内嵌体积、i18n 改动键 |
| 技能包 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\playsmith-4.1.skill` | ZIP，顶层 `playsmith-4.1/` + `SKILL.md` + `references/` |
| 打包暂存 | `...\new-chat-11\pkg\playsmith-4.1` | 重打包时先更新这里 |
| 桌面交付页 | `C:\Users\Administrator\Desktop\index.html` | 已按用户指令覆盖；原 3.0 页备份在 `...\new-chat-11\backup\index-3.0.html` |
| 合流评审 | `...\PLAYSMITH-4.1\PLAYSMITH-4.1-合流评审.md` | 89 / 保守 86 的完整分项与基线说明 |
| 验收原始记录 | `...\PLAYSMITH-4.1\docs\TEST-REPORT-4.1.txt` | 9 / 21 / 17 / 8 的原始 stdout + Studio file/http 双自检 |
| 创作手记 | `...\PLAYSMITH-4.1\PLAYSMITH-创作手记-v9.0.md` / `.docx` | 4.1 的决策、数字修正、页面 bug、未关闭边界 |
| 发布手册 | `...\PLAYSMITH-4.1\docs\RELEASE-4.1.md` | 本地已完成什么、你只需要做哪 5 步 |
| Release notes | `...\PLAYSMITH-4.1\docs\RELEASE-NOTES-v4.1.0.md` | 直接复制到 GitHub Release |

仓库根还有：`README.md`、`SKILL.md`、`CHANGELOG.md`、`PLAYSMITH-4.1-合流评审.md`、`PLAYSMITH-4.1-交接单.md`、`PLAYSMITH-创作手记-v9.0.md`、`references/scoring.md`。

---

## 2. 合并决策（为什么是 4.1，不是 3.2 / 5.0）

1. **版本号 4.1**：4.0 是 `new-chat-9` 的基线，合流是增量，不是重写；避免把 3.1 的两条支线混成 3.2。
2. **代码基线选 4.0**：Workbench、`route-brief`、14 组测试、8 项验收最完整；跑酷与 Workbench 线作为叠加，不反向覆盖 4.0 的骨架。
3. **核心引擎冻结**：`arena-runtime.mjs`、`gates.mjs`、`runner.mjs` 不动；arena 的 `specHash 92938d38` 与 10 门判据不变。
4. **跑酷是第二条真运行时**：`platformer` 从 `template-ready` 改为 `compiled-ready`；同一份 `parkour-runtime` 源码既生成 HTML，也被 8 条闸门 import。
5. **不把三份分数相加**：只认原始外部评审的 3.0 = 81 / GSP = 83 作为公共锚点，4.1 重算为 89 / 保守 86。

---

## 3. 验收结果（本机复跑）

| 命令 | 结果 | 备注 |
| --- | --- | --- |
| `npm run verify` | **9 PASS / 0 FAIL / 0 SKIP** | 新增跑酷 8 门 |
| `npm test` | **21/21 组通过** | 新增跑酷、Workbench 7 项、5 条路由 |
| `npm run verify:workbench` | **17 PASS / 0 FAIL** | live 探针 + 6 轮修复 + Studio 自检 |
| `npm run parkour` | **8 PASS / 0 FAIL** | 老手 5/5、26.8–27.1s、新手 63% |
| `npm run playtest` | 27 局 + 10 门 PASS | arena，`specHash 92938d38` |

关键数字：

- arena：`--preset neon-requiem` 10 PASS，HTML 463.5 KB。
- 跑酷：9680px、seed 42；通用平台 brief `specHash 7e82892a`，成品 brief `specHash a1d5a480`；加速带每局 4 次，峰值 858px/s。
- Workbench：NPC 60s PASS，`playerDamage 56`；有界修复 `-216.6 → 100`，6 轮，3 accepted / 3 rolled back。
- GX10：32B / INT4 / 64k = 27.9GB，headroom 100.1GB，decode ≈8.4 tok/s（**预检，不是实机**）。

---

## 4. 页面与桌面覆盖

### 页面做了什么

以 4.0 页（2,141,494 B / 7,190 行）为底，只改必要口径，新增三块：

1. **Workbench 黑底横条**：17/17、16 门、32 卡、6 轮修复；右侧 Studio 验收输出。
2. **跑酷浅底板块**：8/8、5/5、858px/s、162px；实跑截图 + “试玩这一局” Blob 按钮。
3. **三套闸门横条**：arena 10 / parkour 8 / TD 4 / Workbench 16，作为 `#gates` 的落点。

页面内嵌：

- 跑酷截图 112.9KB；
- `dist/parkour.html` 34.3KB（Blob 打开，不依赖外部文件）；
- `playsmith-4.1.skill`（最终大小以 `BUILD-4.1.json` 为准）。

### 桌面覆盖

- 原桌面页：2,141,437 B（3.0 页），sha256_16 `030501e9d595f3c9`。
- 备份：`...\new-chat-11\backup\index-3.0.html`（覆盖前复制，hash 一致；不在桌面新增文件）。
- 覆盖：原子替换为 4.1 页；覆盖后与仓库 `page/index.html` 逐字节一致，具体大小与 sha256_16 见 `page/BUILD-4.1.json`。
- 用户已明确要求覆盖；三份旧交接单里“不要覆盖桌面原页”的约束已被本轮指令覆盖。

### 页面验收

- `pageerror`：0；`console.error`：0；失败请求：0。
- 横向溢出：1440 / 390 均为 0。
- 锚点：`#workbench`、`#parkour`、`#gates`、`#download`、`#parkourPlay` 均存在。
- 跑酷试玩：Blob 新标签可打开，标题 `NEON RAIN RUN · PLAYSMITH`，canvas 存在，HUD 正常。
- 截图：`dist/page-4.1-1440.png`、`dist/page-4.1-390.png`、`dist/page-4.1-1440-en.png`。

---

## 5. 发布前还需要补充什么

### P0：不补就不能对外说“已发布”

> 这 5 步都需要你登录 GitHub / ModelScope 才能做；本地能准备的 workflow、release notes、手册都已放好，见 `docs/RELEASE-4.1.md`。

- [ ] **推送远端**：新建空仓库 `playsmith-lab/playsmith`，推本地 `main`；不要把 4.1 force push 到 3.0 仓库（历史不相干）。
- [ ] **跑一次远端 CI**：`.github/workflows/verify.yml` 已改为 Node 18/20 矩阵 + `verify` + `test` + `verify:workbench`；推上去后看 Actions 是否全绿。
- [ ] **GitHub Pages**：`.github/workflows/pages.yml` 已准备，Settings → Pages → Source 选 **GitHub Actions**；站点根是 `page/`，不是仓库根那个 2.4KB 跳转页。
- [ ] **Release**：`v4.1.0`；描述复制 `docs/RELEASE-NOTES-v4.1.0.md`；附 `playsmith-4.1.skill`、`PLAYSMITH-4.1-合流评审.md`、`docs/TEST-REPORT-4.1.txt`。
- [ ] **披露利益冲突**：作者是 `mmjmmj` 账号持有人，正式参赛必须回避自评；页面 / 报名表要写清。

### P1：影响可信度，建议发布前补

- [ ] **0.5B 在环 N=5**：当前 0/5；如果要在页面上讲小模型故事，补一次可复跑的 5 次记录，或把 52 分明确标成“历史单次”。
- [ ] **真机 GX10**：所有预算数字是预检；没有机器就继续写“预检”，不要写“实测”。
- [x] **跑酷完整 brief 的 specHash**：页面已改为成品 brief 的 `a1d5a480`；`npm run parkour` 的通用平台 brief 仍是 `7e82892a`，两者在 README 与评审里分开写。
- [x] **英文版新板块**：按计划给新增板块加 `data-no-i18n`，保持中文，不冒充完整双语；页面英文切换只覆盖旧板块，这一点已在交接单写明。
- [ ] **外部采用**：0 star / 0 fork；开源项 9 分已按“有仓库、无采用”扣过，不要再写满分。

### P2：可以做，但不影响本次发布

- [ ] 塔防 / 弹幕从模板升级为参数化生成（当前明确不是生成器）。
- [ ] 跑酷扩展攀爬 / 钩爪 / 重力反转（当前只有横版）。
- [ ] 视觉资产管线（当前极简几何）。
- [ ] 真人可玩性测试（当前只有自动试玩与闸门）。

---

## 6. 怎么复跑

```bash
cd C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1

npm run verify            # 9 项
npm test                  # 21 组
npm run verify:workbench  # 17 项
npm run parkour           # 8 门
```

无 `node_modules` 时：

- `npm test` 仍可跑（零 npm 依赖）。
- `npm run verify:workbench` 会自动降级为 fixture / static，并在输出里标注；live 探针需要 `playwright-core` + Chrome。
- `npm run studio:selftest` 需要 `playwright-core` + Chrome；没有就跳过，不要写“已跑”。

页面重建：

```bash
node docs/_evidence/build-page-4.1.mjs
node docs/_evidence/audit-page-4.1.mjs
```

---

## 7. 怎么重打包 `.skill`

标准结构（用户明确要求）：

```
playsmith-4.1/
  SKILL.md
  references/
    scoring.md
    ...
  skills/
  tools/
  scripts/
  tests/
  docs/
  examples/
  workbench/
  page/            # 可选；发布页源码
```

步骤：

1. 先把仓库根新增的 `PLAYSMITH-4.1-合流评审.md`、`PLAYSMITH-4.1-交接单.md`、`references/scoring.md` 同步到暂存 `pkg\playsmith-4.1`。
2. 用 `robocopy` 同步（排除 `node_modules`、`.git`、`dist` 大截图可选）。
3. `Compress-Archive` 打 ZIP，扩展名改成 `.skill`。
4. 解包到临时目录，删 / 不装 `node_modules`，复跑 `npm test` 与 `npm run verify:workbench`。
5. 用新包重建页面（页面内嵌 base64），再跑页面审计。

当前包：1.94MB、490 个条目（含合流评审、交接单、验收原始记录、v9.0 手记、`references/scoring.md`；最终以 `BUILD-4.1.json` 为准）。

---

## 8. 版本与评分对照

| 版本 | 分数 | 基线 | 对外能不能用 |
| --- | ---: | --- | --- |
| 3.0 | 81 | 原始外部评审 | 能，历史 |
| GSP | 83 | 原始外部评审 | 能，对照 |
| 4.0 | 87 | 3.0 = 81 | 能，历史 |
| 3.1（7 线） | 88 | 3.0 = 79 | 只能标基线 |
| 3.1（6 线） | 95 | 3.0 = 88、GSP = 89 | 只能标基线，不能当 4.1 总分 |
| **4.1** | **89 / 保守 86** | **3.0 = 81** | **对外唯一口径** |

---

## 9. 已知边界（不要写成已完成）

- 只有两条真运行时：arena、跑酷；塔防 / 弹幕是模板；未知品类只出合同。
- 跑酷只有横版；没有攀爬 / 钩爪 / 重力反转。
- 0.5B 在环 0/5；页面 52 分是历史单次。
- GX10 是预算预检，不是实机。
- 视觉是极简几何，没有美术管线。
- 闸门只证明“不至于没法玩”，不证明“好玩”。
- 4.1 尚未推送；CI / Pages / Release 仍待执行。
- 开源 0 star / 0 fork；开源项 9 分已扣“无外部采用”。

---

## 10. 交接检查清单

- [x] 合并仓库可跑：9 / 21 / 17 / 8 全过。
- [x] arena 核心未改：10 门、`specHash 92938d38`。
- [x] 跑酷第二条运行时：8 门、同种子复现。
- [x] Workbench：17 项、Studio 自检、6 轮有界修复。
- [x] 页面：0 pageerror、0 横向溢出、跑酷 Blob 可玩。
- [x] 桌面原页已备份、4.1 页已覆盖。
- [x] 合流评审、交接单、scoring 已落盘。
- [x] `.skill` 标准结构、解包复跑。
- [ ] 远端推送 / CI / Pages / Release（发布执行人）。
- [ ] 利益冲突披露（参赛必填）。

