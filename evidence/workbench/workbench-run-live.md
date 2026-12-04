# Workbench live probe 记录

- 日期：2026-12-04
- 环境：Windows 10 · Node v22.23.2 · 本机 Chrome · `playwright-core`
- 命令：

```powershell
$env:CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
node scripts/workbench-verify.mjs
```

- 结果：

```text
[05] probe/live   PASS  mode=live seeds=3 hash=91e1989a
PLAYSMITH WORKBENCH VERIFY · 9/9 PASS · 0 FAIL · probe=live
```

- 3 个种子的 trace hash：`91e1989a` / `70d4b696` / `8dee5776`
- 原始 JSON：`workbench-run-live.json`

> 本记录是“本机 Chrome + playwright-core”的 live 跑；`workbench-run.json` 是在没有 playwright 的机器上自动退回 fixture 的记录，两者都写明了 `probeMode`，不混用。
