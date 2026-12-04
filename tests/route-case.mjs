#!/usr/bin/env node
/**
 * route-case.mjs — 单条品类路由断言，供 npm test 分组成 5 条。
 *
 * 用法：
 *   node tests/route-case.mjs --brief "..." --genre platformer --status compiled-ready
 * 退出码：0 = 断言通过；1 = 不符；2 = 参数错误。
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "..");
const args = process.argv.slice(2);
const get = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};
const brief = get("brief", "");
const wantGenre = get("genre", "");
const wantStatus = get("status", "");
const wantAdapter = get("adapter", "");
if (!brief || !wantGenre || !wantStatus) {
  console.error("need --brief --genre --status");
  process.exit(2);
}

const out = mkdtempSync(join(tmpdir(), "playsmith-route-"));
const r = spawnSync(process.execPath, [join(ROOT, "tools", "route-brief.mjs"), "--brief", brief, "--out", out, "--json"], {
  cwd: ROOT,
  encoding: "utf8",
  timeout: 60_000,
});
let summary = null;
try {
  summary = JSON.parse(r.stdout);
} catch {
  /* handled below */
}

const routeFile = join(out, "route.json");
let route = summary;
if (!route) {
  try { route = JSON.parse(readFileSync(routeFile, "utf8")); } catch { /* handled below */ }
}

const errors = [];
if (r.status !== 0) errors.push(`exit=${r.status} ${(r.stderr || "").trim().slice(0, 300)}`);
if (!route) errors.push("no route.json and no JSON stdout");
else {
  if (route.genre !== wantGenre) errors.push(`genre=${route.genre} != ${wantGenre}`);
  if (route.status !== wantStatus) errors.push(`status=${route.status} != ${wantStatus}`);
  if (wantAdapter && route.adapter !== wantAdapter) errors.push(`adapter=${route.adapter} != ${wantAdapter}`);
}

rmSync(out, { recursive: true, force: true });
if (errors.length) {
  console.error(`[route-case] FAIL · ${brief}\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`[route-case] PASS · ${wantGenre}/${wantStatus}${wantAdapter ? "/" + wantAdapter : ""} · ${brief}`);
