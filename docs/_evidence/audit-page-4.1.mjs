#!/usr/bin/env node
/**
 * audit-page-4.1.mjs — 发布前页面质检：桌面/手机/英文三张截图 + pageerror + 横向溢出 + 跑酷试玩按钮。
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..", "..");
const PAGE = path.join(ROOT, "page", "index.html");
const OUT = path.join(ROOT, "dist");
fs.mkdirSync(OUT, { recursive: true });

const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright-core");
const chromeCandidates = [
  process.env.CHROMIUM_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
].filter(Boolean);
const chrome = chromeCandidates.find((p) => fs.existsSync(p));
if (!chrome) {
  console.error("no chrome");
  process.exit(2);
}

const browser = await chromium.launch({
  headless: true,
  executablePath: chrome,
  args: ["--no-sandbox", "--allow-file-access-from-files"],
});

const errors = [];
const consoleErrors = [];
const failedRequests = [];

const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(m.text());
});
page.on("requestfailed", (r) => failedRequests.push(`${r.url()} :: ${r.failure()?.errorText}`));

await page.goto(pathToFileURL(PAGE).href, { waitUntil: "load", timeout: 60_000 });
await page.waitForTimeout(3500);

const title = await page.title();
const metrics = await page.evaluate(() => {
  const sw = document.documentElement.scrollWidth;
  const cw = document.documentElement.clientWidth;
  const imgs = Array.from(document.images).map((i) => ({ src: i.src.slice(0, 60), w: i.naturalWidth, h: i.naturalHeight }));
  return {
    scrollWidth: sw,
    clientWidth: cw,
    overflowX: sw - cw,
    height: document.documentElement.scrollHeight,
    images: imgs.length,
    brokenImages: imgs.filter((i) => i.w === 0).length,
    sections: ["workbench", "parkour", "gates", "download"].map((id) => ({ id, exists: !!document.getElementById(id) })),
  };
});

await page.screenshot({ path: path.join(OUT, "page-4.1-1440.png"), fullPage: true, timeout: 60_000 });

/* 手机截图 */
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1200);
const mobile = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
}));
await page.screenshot({ path: path.join(OUT, "page-4.1-390.png"), fullPage: true, timeout: 60_000 });

/* 英文切换 */
await page.setViewportSize({ width: 1440, height: 900 });
const lang = page.locator("#langSwitch");
let langText = null;
if (await lang.count()) {
  await lang.click();
  await page.waitForTimeout(1200);
  langText = await page.locator(".hero .lede").innerText().catch(() => null);
  await page.screenshot({ path: path.join(OUT, "page-4.1-1440-en.png"), fullPage: true, timeout: 60_000 });
}

/* 跑酷试玩按钮：Blob 新标签 */
let parkourTab = null;
const popupPromise = page.waitForEvent("popup", { timeout: 15_000 }).catch(() => null);
await page.locator("#parkourPlay").click();
parkourTab = await popupPromise;
let parkourResult = null;
if (parkourTab) {
  await parkourTab.waitForLoadState("load", { timeout: 30_000 }).catch(() => {});
  await parkourTab.waitForTimeout(1500);
  parkourResult = {
    urlPrefix: parkourTab.url().slice(0, 24),
    title: await parkourTab.title().catch(() => null),
    canvas: await parkourTab.locator("canvas").count().catch(() => 0),
    text: (await parkourTab.locator("body").innerText().catch(() => "")).slice(0, 120),
  };
  await parkourTab.close().catch(() => {});
}

const result = {
  title,
  metrics,
  mobile,
  langText,
  parkourResult,
  errors,
  consoleErrors,
  failedRequests,
  screenshots: ["page-4.1-1440.png", "page-4.1-390.png", "page-4.1-1440-en.png"],
};
fs.writeFileSync(path.join(OUT, "page-audit-4.1.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));

await browser.close();
const bad = errors.length || consoleErrors.length || metrics.overflowX > 2 || mobile.overflowX > 2 || !parkourResult;
process.exit(bad ? 1 : 0);
