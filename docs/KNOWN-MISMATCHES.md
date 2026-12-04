# KNOWN-MISMATCHES（页面 vs 仓库实物）

页面初稿与仓库实物对不上的地方，逐条列出。改页面时按这张表核；改了仓库也要回来改这里。

| # | 页面旧说法 | 仓库实物 | 处置 |
| --- | --- | --- | --- |
| A | “平台跳跃只有模板 + 行为探针” | 平台已走 `parkour-runtime`，8 条跑酷闸门（第二条 compiled 运行时） | 页面改为“跑酷是第二条运行时”；模板只保留作对照 |
| B | “只做单局竞技场 / 只覆盖 arena” | arena + 跑酷 + 弹幕三条 compiled 运行时；塔防模板；未知只出合同 | 页面改为四路分区 |
| C | “22 次定向变异 / 10 个漏抓” | 23 个变异体 / 12 个拦下 / 11 个幸存 | 页面已改 23/11 |
| D | “27 局随机” | 27 局 = 3 画像 × 9 种子，baseSeed 42 派生；固定步长、可复现 | 页面按局数口径表写 |
| E | “命中率 51%” | 页面 51.3% / runner 48.0%，种子集与采样份数不同；汇总指标只看方向 | 页面标注口径差异 |
| F | “0.5B 已在环跑通” | 本地 0.5B N=5 **0/5 FAIL**；constrained v2 **0/5**；1.5B v1 0/5、v2 1/5（对照负证据） | 页面必须写 0/5，不写成跑通 |
| G | “固定 arena 引擎” | arena + 跑酷 + 弹幕三条运行时 | 下载卡文案已改 |

## 解包复跑清单

| # | 页面写 | 仓库实物 | 处置 |
| --- | --- | --- | --- |
| 1 | 成品可离线双击运行 | 四个成品单文件、零外链 / 零 CDN / 零 Key；`playables:check` 4/4 | 已补齐 |
| 2 | 验收可复跑 | `npm run verify` 10 PASS、`npm test` 22/22、Workbench 17、跑酷 8、成品 4/4 + 冒烟 2/2 | 命令与日志路径见 `docs/REPRODUCE.md` |
| 3 | 解包无 `node_modules` | `.skill` 不含 `node_modules` / `.git` / `page/` / `dist/`；浏览器闸门所需 playwright-core 复跑时从仓库 `node_modules` 复制 | `evidence/package-unpack-check.json` |
| 4 | 0.5B 本机可跑 | llama.cpp 进程须手动起；模型文件不打包；`tools/bench-local.mjs` 读本地 endpoint | 页面写前置条件 |
| 5 | 浏览器闸门可跑 | 需 `playwright-core` + 本机 Chrome/Edge；缺失时回执 `static-only` | 已在技能边界写明 |
| 6 | 页面写 `node examples/templates/headless-check.mjs` | 文件存在，三模板 × 双种子 6/6 | 已补齐 |

## 平台 / 浏览器 / 真机

| 项 | 状态 | 说明 |
| --- | --- | --- |
| Web（Chrome / Edge / Firefox / Safari） | 部分 | 本地成品与 Workbench 在本机 Chrome 跑通；未在 Firefox / Safari 复测 |
| Windows / macOS / Linux | 部分 | 脚本纯 Node，跨平台可跑；本机只在 Windows 11 复核 |
| 移动端 | 未测 | 未做触屏适配，未在手机浏览器验收 |
| 真机 GX10 | 未跑 | 27.9GB / 100.1GB / 8.4 tok/s 是预算预检，不是物理机 benchmark |
| CI | 未执行 | `.github/workflows/ci.yml` 已加，**未 push、未在远端触发**；历史 3.0 CI run 47267949195（Node 18 / 20 success）是旧基线记录，不代表 4.1 远端已绿。其余未跑平台仍按各字段记 `not_run` |

## 不越界宣传清单

- 不写“任意品类生成器”：三条 compiled 运行时，塔防模板，未知只出合同。
- 不写“0.5B 跑通”：0/5。
- 不写“真机 GX10 已验证”：只有预检。
- 不写“视觉 / 商业级美术”：极简几何，无美术资产管线。
- 不写“CI 通过”：workflow 未在远端执行。
