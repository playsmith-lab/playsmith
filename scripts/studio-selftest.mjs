#!/usr/bin/env node
/**
 * studio-selftest.mjs — 用真浏览器跑 Creator Console 的 ?selftest=1。
 *
 * 退出码：0 = SELFTEST PASS；1 = FAIL；2 = 环境没有 playwright-core 或 Chromium（不是产品失败）。
 * 用法：node scripts/studio-selftest.mjs [--url file:///.../studio.html] [--json]
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..");
const args = process.argv.slice(2);
const get = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};
const JSON_OUT = args.includes("--json");
const STUDIO = path.resolve(get("html", path.join(ROOT, "workbench", "studio.html")));
const URL_ARG = get("url", pathToFileURL(STUDIO).href + "?selftest=1");

if (!fs.existsSync(STUDIO)) {
  console.error(`[studio] 缺文件 ${STUDIO}`);
  process.exit(1);
}

const require = createRequire(path.join(ROOT, "package.json"));
let chromium;
try {
  ({ chromium } = require("playwright-core"));
} catch {
  console.error("[studio] 没有 playwright-core；这是环境缺失，不是自检失败");
  process.exit(2);
}

const chromeCandidates = [
  process.env.CHROMIUM_PATH,
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
].filter(Boolean);
const chrome = chromeCandidates.find((p) => fs.existsSync(p));
if (!chrome) {
  console.error("[studio] 没有可用的 Chromium/Chrome；这是环境缺失，不是自检失败");
  process.exit(2);
}

const started = Date.now();
const browser = await chromium.launch({
  headless: true,
  executablePath: chrome,
  args: ["--no-sandbox", "--allow-file-access-from-files"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const pageErrors = [];
const consoleErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(m.text());
});

await page.goto(URL_ARG, { waitUntil: "load", timeout: 30_000 });
await page
  .waitForFunction(() => document.title.includes("SELFTEST"), null, { timeout: 30_000 })
  .catch(() => {});
const title = await page.title();
const detail = await page.locator("#selftest").innerText().catch(() => "");
const shot = path.join(ROOT, "dist", "studio-selftest.png");
if (args.includes("--shot")) {
  fs.mkdirSync(path.dirname(shot), { recursive: true });
  await page.screenshot({ path: shot, fullPage: false }).catch(() => {});
}
await browser.close();

const pass = title === "SELFTEST PASS" && pageErrors.length === 0;
const result = {
  tool: "studio-selftest",
  url: URL_ARG,
  title,
  pass,
  ms: Date.now() - started,
  chrome,
  pageErrors,
  consoleErrors,
  detail,
  shot: args.includes("--shot") ? shot : null,
};
if (JSON_OUT) console.log(JSON.stringify(result, null, 2));
else {
  console.log(`[studio] ${pass ? "SELFTEST PASS" : "SELFTEST FAIL"} · ${title} · ${result.ms}ms`);
  if (detail) console.log(detail);
  if (pageErrors.length) console.error(`pageerror: ${pageErrors.join(" | ")}`);
}
process.exit(pass ? 0 : 1);
