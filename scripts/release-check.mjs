#!/usr/bin/env node
/**
 * release-check.mjs — 发布前本地预检。不联网、不改文件，只读。
 *
 * 检查：页面口径、锚点、技能包结构、验收记录、CI/Pages workflow、git 状态。
 * 退出码：0 = 可以进入手动发布；1 = 有阻断项。
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..");
const results = [];
const add = (ok, name, detail = "") => results.push({ ok, name, detail });
const exists = (p) => fs.existsSync(p);
const read = (p) => fs.readFileSync(p, "utf8");

const PAGE = path.join(ROOT, "page", "index.html");
const SKILL = path.resolve(ROOT, "..", "playsmith-4.1.skill");
const REPORT = path.join(ROOT, "docs", "TEST-REPORT-4.1.txt");

/* 1. 页面 */
if (!exists(PAGE)) {
  add(false, "page/index.html", "缺文件");
} else {
  const html = read(PAGE);
  add(html.includes("PLAYSMITH 4.1"), "页面版本 4.1");
  add(html.includes('id="gates"'), "页面锚点 #gates");
  add(html.includes('id="parkourPlay"'), "页面跑酷试玩按钮");
  add(html.includes("specHash a1d5a480"), "页面成品跑酷 specHash");
  add(!html.includes("7e82892a"), "页面不残留通用 brief 哈希");
  add(!html.includes("20/20"), "页面不残留 20/20");
  add(!html.includes("只覆盖 arena"), "页面不残留“只覆盖 arena”");
  add(html.length > 4_000_000, "页面是内嵌单文件", `${html.length} B`);
}

/* 2. 技能包 */
if (!exists(SKILL)) {
  add(false, "playsmith-4.1.skill", "缺文件");
} else {
  const stat = fs.statSync(SKILL);
  add(stat.size > 1_500_000, "技能包体积", `${stat.size} B`);
  try {
    const list = execFileSync("tar", ["-tf", SKILL], { encoding: "utf8" })
      .split(/\r?\n/)
      .filter(Boolean);
    add(list.some((x) => x === "playsmith-4.1/SKILL.md"), "包内顶层 SKILL.md");
    add(list.some((x) => x === "playsmith-4.1/references/scoring.md"), "包内 references/scoring.md");
    add(list.some((x) => x === "playsmith-4.1/docs/TEST-REPORT-4.1.txt"), "包内验收记录");
    add(list.some((x) => x.endsWith("v9.0.md")), "包内 v9.0 手记");
    add(list.length > 450, "包内条目数", `${list.length}`);
  } catch (e) {
    add(false, "技能包可读", String(e.message || e));
  }
}

/* 3. 验收记录 */
if (!exists(REPORT)) {
  add(false, "docs/TEST-REPORT-4.1.txt", "缺文件");
} else {
  const t = read(REPORT);
  add(t.includes("10 PASS / 0 FAIL / 0 SKIP"), "记录 10/10");
  add(t.includes("22/22"), "记录 22/22");
  add(t.includes("17 PASS / 0 FAIL"), "记录 17/17");
  add(t.includes("8 PASS / 0 FAIL"), "记录 8/8");
}

/* 4. CI / Pages */
add(exists(path.join(ROOT, ".github", "workflows", "verify.yml")), "CI verify.yml");
add(exists(path.join(ROOT, ".github", "workflows", "pages.yml")), "Pages pages.yml");
add(exists(path.join(ROOT, "docs", "RELEASE-4.1.md")), "发布手册");
add(exists(path.join(ROOT, "docs", "RELEASE-NOTES-v4.1.0.md")), "Release notes");

/* 5. git 状态（只提示，不阻断） */
try {
  const status = execFileSync("git", ["status", "--porcelain"], { cwd: ROOT, encoding: "utf8" }).trim();
  add(true, "git 工作区", status ? `有未提交改动（提交后再发布）：\n${status}` : "干净");
} catch {
  add(false, "git 仓库", "不可用");
}

/* 输出 */
let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? "[OK]  " : "[FAIL]"} ${r.name}${r.detail ? ` · ${r.detail}` : ""}`);
}
console.log(`\n${failed ? `${failed} 项阻断` : "本地预检通过"} · 仍需手动：push / Pages / Release / 参赛页`);
process.exit(failed ? 1 : 0);
