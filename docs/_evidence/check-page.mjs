import { chromium } from "playwright-core";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

const url = "file:///C:/Users/Administrator/Doubao/chats/2026-12-04/new-chat-9/PLAYSMITH-4.0/page/index-4.0.html";
await page.goto(url, { waitUntil: "load", timeout: 90000 });
await page.waitForTimeout(2500);
const info = await page.evaluate(() => {
  const t = document.body.innerText;
  return {
    title: document.title,
    has23: t.includes("23 次定向变异"),
    has6: t.includes("6 条 brief 全路由"),
    hasOld2020: t.includes("20/20"),
    hasOldArenaOnly: t.includes("只做单局竞技场"),
    textLength: t.length
  };
});
await page.screenshot({ path: "dist/page-4.0.png", fullPage: false });
console.log(JSON.stringify({ info, errors: errors.slice(0, 10) }, null, 2));
await browser.close();
