# PLAYSMITH 4.1 · 发布手册

这份手册只回答一件事：**本地已经全部做完，剩下哪些必须你本人登录后才能做。**

---

## 0. 30 秒版

你已经不需要再改代码、再跑测试、再打包。你只需要：

1. 在 GitHub 建一个空仓库 `playsmith`（建议 `playsmith-lab/playsmith`）。
2. 把本地 `main` 推上去。
3. 在仓库 Settings → Pages 里把 Source 选成 **GitHub Actions**。
4. 发一个 `v4.1.0` Release，上传 `playsmith-4.1.skill`。
5. 把 GitHub / Pages 链接填进 ModelScope 参赛页，并写利益冲突披露。

做完这 5 步，页面、仓库、Release、CI 就都是公开可点的了。

---

## 1. 本地已经做完的东西

| 东西 | 路径 | 状态 |
| --- | --- | --- |
| 合并仓库 | `C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1` | commit `1b52336` 起可复跑 |
| 发布页 | `page/index.html` + 桌面 `index.html` | 4,713,845 B，sha256_16 `fd8c1ab7de9ee342` |
| 技能包 | `..\playsmith-4.1.skill` | 2.93MB / 559 条目 |
| 合流评审 | `PLAYSMITH-4.1-合流评审.md` | 内部 91.5 / 保守 90（对外 91 / 保守 90） |
| 交接单 | `PLAYSMITH-4.1-交接单.md` | P0/P1/P2 清单 |
| 验收记录 | `docs/TEST-REPORT-4.1.txt` | 10 / 22 / 17 / 8 + 解包复跑 |
| 手记 | `PLAYSMITH-创作手记-v9.0.md` / `.docx` | 4.1 决策与边界 |
| CI | `.github/workflows/ci.yml` | 离线套件；**未 push、未在远端执行** |
| Pages | `.github/workflows/pages.yml` | 自动部署 `page/` |

本地验证结果（本轮实测口径）：

- `npm run verify`：10 PASS / 0 FAIL / 0 SKIP
- `npm test`：22/22
- `npm run verify:workbench`：17 PASS / 0 FAIL
- `npm run parkour`：8 PASS / 0 FAIL
- `npm run playables:check`：4 成品 + 2 冒烟 PASS；`gates-bh` 7/7；`gate-04` 10/10
- 页面：0 pageerror、0 横向溢出、跑酷 Blob 可玩

---

## 2. 你只需要做的 5 步

### 第 1 步：建空仓库

打开 <https://github.com/new>：

- Owner 选 `playsmith-lab`（页面里的仓库链接就是它；换账号也可以，见第 6 节）。
- Repository name：`playsmith`
- Public
- **不要**勾 README、.gitignore、license——本地已有，勾了会冲突。

### 第 2 步：推送本地 main

在 PowerShell 里：

```powershell
cd "C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1"

git remote add origin https://github.com/playsmith-lab/playsmith.git
git push -u origin main
```

如果提示 `remote origin already exists`：

```powershell
git remote set-url origin https://github.com/playsmith-lab/playsmith.git
git push -u origin main
```

如果远端已有 3.0 的历史（例如 `playsmith-3.0`），**不要 force push**。4.1 是独立仓库、独立历史；建议新建 `playsmith`，把 3.0 留在 `playsmith-3.0`。

### 第 3 步：开 Pages

推上去后：

1. 进仓库 **Settings → Pages**。
2. Build and deployment → Source 选 **GitHub Actions**。
3. 打开 **Actions**，等 `pages` 这个 workflow 变绿。
4. 页面地址通常是：

```text
https://playsmith-lab.github.io/playsmith/
```

如果 404，检查 Settings → Pages 里是否显示 “Your site is live at …”，以及 `pages` workflow 是否成功。

### 第 4 步：发 Release

```powershell
cd "C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1"

git tag -a v4.1.0 -m "PLAYSMITH 4.1"
git push origin v4.1.0
```

然后打开：

```text
https://github.com/playsmith-lab/playsmith/releases/new?tag=v4.1.0
```

- Title：`PLAYSMITH 4.1 · 玩匠`
- 描述：直接复制 `docs/RELEASE-NOTES-v4.1.0.md`
- 上传附件：
  - `..\playsmith-4.1.skill`
  - `PLAYSMITH-4.1-合流评审.md`
  - `docs/TEST-REPORT-4.1.txt`
  - 可选：`PLAYSMITH-创作手记-v9.0.docx`

### 第 5 步：填参赛页 / 创空间

把下面几项填进 ModelScope 参赛页或创空间 README：

- GitHub：`https://github.com/playsmith-lab/playsmith`
- Pages：`https://playsmith-lab.github.io/playsmith/`
- Release：`https://github.com/playsmith-lab/playsmith/releases/tag/v4.1.0`
- 技能包：Release 里的 `playsmith-4.1.skill`
- 评分口径：**内部复评 91.5 / 100，保守 90；对外 91 / 保守 90**；不写 95，不写 90+
- 利益冲突：作者是 `mmjmmj` 账号持有人，正式参赛披露并回避自评

---

## 3. 发布后 3 分钟自检

打开 Pages 页面，逐条点：

- [ ] 首屏正常，无白屏 / 无横向滚动条
- [ ] 点“试玩这一局”，新标签能跑跑酷，canvas 有画面
- [ ] 点“下载 4.1 包”，下载文件名是 `playsmith-4.1.skill`
- [ ] 点页内“源码仓库”，能到 GitHub 仓库
- [ ] GitHub Actions 里 `verify` 的 Node 18 / 20 都是绿色
- [ ] Release 页面能看到 `.skill` 附件
- [ ] 手机宽度 390px 下不溢出

如果第 4 条 404：说明页面里的仓库链接和你实际仓库不一致，见第 6 节。

---

## 4. CI 会跑什么

`.github/workflows/ci.yml`（本轮新增；**未 push、未在远端触发运行**，不写成“CI 已绿”）：

- `npm test`：22 组
- `npm run verify`：10 项
- `npm run parkour`：8 门
- `npm run verify:workbench`：17 项；CI 没有 Chromium，会自动降级为 fixture/static，并在输出里标注
- `gates-bh`：7/7；解包结构检查

旧 `.github/workflows/verify.yml` 对应 3.0 基线历史 run 47267949195，不代表 4.1 远端状态。

不需要 `npm install`，因为仓库零 npm 依赖。

`.github/workflows/pages.yml`：

- 把 `page/` 作为 Pages artifact 发布
- 页面里的图片、跑酷试玩、`.skill` 下载都已内嵌，不依赖额外静态文件

---

## 5. 哪些话不能写

- 不能写“95 分”：95 是 new-chat-6 线在自建基线上的自评（旧口径，已更正）。
- 不能写“90+”：四条边界只关闭第 1 条（compile 多品类），第 2 / 3 / 4 条仍未关闭。
- 不能写“任意品类生成器”：arena + 跑酷 + 弹幕三条真运行时，塔防仍是模板。
- 不能写“真机 GX10 已验证”：只有预算预检。
- 不能写“0.5B 已跑通”：N=5 仍是 0/5。
- 不能写“评委官方分”：91（内部 91.5）是作者侧复评，正式参赛要回避自评。

---

## 6. 如果你不用 `playsmith-lab/playsmith`

页面里的仓库链接是构建时写死的。换仓库时，重新构建一次页面：

```powershell
cd "C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1"

$env:PLAYSMITH_REPO_URL = "https://github.com/<你的账号>/<你的仓库>"
node docs/_evidence/build-page-4.1.mjs
node docs/_evidence/audit-page-4.1.mjs

# 覆盖桌面同名文件（先备份到项目目录，不在桌面新增文件）
Copy-Item "page\index.html" "C:\Users\Administrator\Desktop\index.html" -Force
```

然后把新的 `page/index.html` 一起提交：

```powershell
git add page/index.html page/BUILD-4.1.json
git commit -m "chore: point page to release repo"
git push
```

---

## 7. 我为什么不能替你点“发布”

这台机器上：

- 没有 `gh` CLI；
- 仓库没有配置 remote；
- 没有你的 GitHub / ModelScope 登录态。

所以推送、开 Pages、发 Release、提交参赛页，必须你本人登录后操作。代码、页面、包、CI、Pages workflow、Release notes、验收记录都已经准备好，你只需要点 5 步。

---

## 8. 最后一张清单

- [ ] 建空仓库 `playsmith-lab/playsmith`
- [ ] `git push -u origin main`
- [ ] Settings → Pages → Source: GitHub Actions
- [ ] 等 `pages` workflow 绿
- [ ] `git tag v4.1.0` + push tag
- [ ] Release 上传 `.skill` 与评审
- [ ] ModelScope 参赛页填 GitHub / Pages / Release
- [ ] 写利益冲突披露
- [ ] 按第 3 节做 3 分钟自检

做完这些，对外就可以写：

> PLAYSMITH 4.1：内部复评 91.5，保守 90，对外 91 / 保守 90；三条真运行时，一套 Workbench，10 / 22 / 17 / 8 验收可复跑。

不能写：

> 95 分 / 90+ / 任意品类生成器 / 真机 GX10 已验证 / 0.5B 已跑通。

