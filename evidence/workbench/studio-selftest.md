# Studio 自检记录

- 日期：2026-12-04
- 文件：`workbench/studio.html`
- 浏览器：本机 Chrome（headless old mode）

## 1. `file://` 直接打开

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --headless=new --disable-gpu --no-sandbox --dump-dom `
  --virtual-time-budget=20000 `
  "file:///.../workbench/studio.html?selftest=1&v=10"
```

- 结果：`<title>SELFTEST PASS</title>`；`#selftest` 五项全 PASS。

## 2. `npm run studio` 本地服务

```powershell
npm run studio
# 另一个终端：
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --headless=old --disable-gpu --no-sandbox --no-proxy-server `
  --virtual-time-budget=60000 --dump-dom `
  "http://127.0.0.1:4173/workbench/studio.html?selftest=1&v=6"
```

- 结果：`<title>SELFTEST PASS</title>`；probe log 显示 `ps-bridge-ready hasApi=true` → `ps-result verdict=PASS`。
- 五项：contract/arena · contract/adapter · budget/32b · cards/32 · probe/demo（3 seeds，1800 steps）。

## 说明

- iframe 使用 `sandbox="allow-scripts allow-same-origin"`。`allow-same-origin` 是 Chrome 稳定执行 srcdoc 脚本的必要条件；代价是 iframe 能访问本页 DOM，所以只加载自己或信任的 HTML。
- `npm run studio` 只绑定 `127.0.0.1:4173`，降低的是启动门槛，不是权限隔离。
- 本记录只证明本机 Chrome headless 通过，不证明跨浏览器/跨机器。
