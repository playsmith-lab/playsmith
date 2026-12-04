#!/usr/bin/env node
/**
 * route-brief.mjs — 把一句 brief 路由到正确的交付路径，而不是一律塞进 arena。
 *
 * 这不是一个新的游戏生成器，也不改 arena 核心。它只做三件事：
 *   1) 判定 brief 属于哪个品类；
 *   2) 产出该品类的 Game Contract（任何品类都有）；
 *   3) 有模板的品类复制可玩模板并给出验收命令；没有适配器的品类如实写
 *      adapter-required，不把塔防偷换成竞技场。
 *
 * 用法:
 *   node tools/route-brief.mjs --brief "做一个塔防，4 波，漏怪扣命"
 *   node tools/route-brief.mjs --brief "做一个平台跳跃" --out dist/platformer --run
 *   node tools/route-brief.mjs --brief "做一个联机 RPG" --json
 *
 * 退出码: 0 产出了合同/可玩模板；2 参数错误。
 */
import { mkdirSync, copyFileSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "..");
const args = process.argv.slice(2);
const get = (k, d) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
};
const has = (k) => args.includes(`--${k}`);

const BRIEF = get("brief", "");
const OUT = resolve(get("out", "dist/route"));
const ENGINE = get("engine", "");
const JSON_OUT = has("json");
if (!BRIEF.trim()) {
  console.error('[route] 缺 --brief "一句话需求"');
  process.exit(2);
}

const CONTRACT = join(ROOT, "skills/playsmith-workbench/scripts/game-contract.mjs");
const COMPILE = join(ROOT, "tools/compile.mjs");
const TD_GATES = join(ROOT, "skills/playsmith-3.0/scripts/gates-td.mjs");
const BEHAVIOR = join(ROOT, "skills/playsmith-3.0/scripts/behavior-probe.mjs");
const TEMPLATES = join(ROOT, "skills/playsmith-3.0/examples/templates");

/** 品类判定：只认明确词，不靠模糊联想。 */
export function detectGenre(brief) {
  const s = String(brief);
  if (/塔防|防线|炮塔|减速塔|漏怪|tower\s*defen[cs]e/i.test(s)) return "tower-defense";
  if (/平台跳跃|跑酷|重力|落地判定|platformer|skyline/i.test(s)) return "platformer";
  if (/弹幕地狱|弹幕生存|扇形弹幕|环形弹幕|弹幕\s*boss|bullet\s*hell|bullet-hell|orbit\s*bullet/i.test(s)) return "bullet-hell";
  if (/竞技场|割草|生存|一命|arena|roguelike|wave/i.test(s)) return "arena";
  return "unknown";
}

const GENRE = detectGenre(BRIEF);
const ENGINE_USED =
  ENGINE ||
  (GENRE === "tower-defense" ? "three" : GENRE === "platformer" ? "canvas" : GENRE === "arena" ? "canvas" : "web");

mkdirSync(OUT, { recursive: true });

/* ---------- 1. 任何品类先出一份合同 ---------- */

const contractPath = join(OUT, "game-contract.md");
const contractRun = spawnSync(
  process.execPath,
  [CONTRACT, "--brief", BRIEF, "--engine", ENGINE_USED, "--out", contractPath],
  { cwd: ROOT, encoding: "utf8" }
);
if (contractRun.status !== 0) {
  console.error(`[route] 合同生成失败：${(contractRun.stderr || contractRun.stdout || "").trim()}`);
  process.exit(1);
}

/* ---------- 2. 有模板的品类：复制可玩模板，不冒充“按 brief 生成” ---------- */

const TEMPLATE_BY_GENRE = {
  "tower-defense": "towerline.html",
};

/** 有真运行时的品类：走 compile.mjs，不拿模板冒充生成。 */
const COMPILED_GENRES = new Set(["arena", "platformer", "bullet-hell"]);

let status = "contract-only";
let template = null;
let html = null;
let commands = [];
let notes = [];

if (COMPILED_GENRES.has(GENRE)) {
  status = "compiled-ready";
  const htmlName = GENRE === "platformer" ? "parkour.html" : GENRE === "bullet-hell" ? "bh.html" : "game.html";
  const specName = GENRE === "platformer" ? "parkour-spec.json" : GENRE === "bullet-hell" ? "bh-spec.json" : "spec.json";
  html = join(OUT, htmlName);
  commands.push(
    `node tools/compile.mjs --brief ${JSON.stringify(BRIEF)} --out ${join(OUT, specName)} --html ${html}${has("verify") ? " --verify" : ""}`
  );
  notes.push(
    GENRE === "platformer"
      ? "platformer 走 parkour-runtime：同一份运行时既生成 HTML，也被 8 条跑酷闸门 import；不是 skyline 模板换皮。"
      : GENRE === "bullet-hell"
        ? "bullet-hell 走 bullet-hell-runtime：同一份运行时既生成 HTML，也被 gates-bh.mjs 与浏览器闸门 import；不是 orbit-bullet 模板换皮。"
        : "arena 走原有 compile.mjs；核心运行时与 10 项闸门不动。"
  );
  if (GENRE === "platformer") {
    commands.push(`node skills/playsmith-3.0/scripts/gates-parkour.mjs --brief ${JSON.stringify(BRIEF)} --out ${join(OUT, "parkour-verdict.md")}`);
  }
  if (GENRE === "bullet-hell") {
    commands.push(`node skills/playsmith-3.0/scripts/gates-bh.mjs --brief ${JSON.stringify(BRIEF)} --out ${join(OUT, "bh-verdict.md")}`);
  }
  // 跑酷 8 门里有两门（品类落地 / 加速带）默认 brief 要求加速带与无人机；
  // brief 没要加速带时，不拿一套不适用的闸门判它失败，只标 compiled。
  const FULL_PARKOUR = /加速带|boost|跳板|弹射/i.test(BRIEF);
  if (has("run")) {
    const compileArgs = [COMPILE, "--brief", BRIEF, "--out", join(OUT, specName), "--html", html];
    if (has("verify")) compileArgs.push("--verify");
    const r = spawnSync(process.execPath, compileArgs, { cwd: ROOT, stdio: "inherit" });
    status = r.status === 0 ? "compiled" : "compile-failed";
    if (r.status === 0 && GENRE === "platformer" && FULL_PARKOUR) {
      const gates = join(ROOT, "skills/playsmith-3.0/scripts/gates-parkour.mjs");
      const g = spawnSync(
        process.execPath,
        [gates, "--brief", BRIEF, "--out", join(OUT, "parkour-verdict.md")],
        { cwd: ROOT, stdio: "inherit" }
      );
      status = g.status === 0 ? "compiled-verified" : "parkour-failed";
    } else if (r.status === 0 && GENRE === "platformer") {
      notes.push(
        "brief 未要求加速带/跳板：跑酷 8 门里的 PK-01/PK-03 不适用，因此只标 compiled，不冒充 8/8。"
      );
    } else if (r.status === 0 && GENRE === "bullet-hell") {
      const gates = join(ROOT, "skills/playsmith-3.0/scripts/gates-bh.mjs");
      const g = spawnSync(
        process.execPath,
        [gates, "--brief", BRIEF, "--out", join(OUT, "bh-verdict.md")],
        { cwd: ROOT, stdio: "inherit" }
      );
      status = g.status === 0 ? "compiled-verified" : "bh-failed";
    }
  }
} else if (TEMPLATE_BY_GENRE[GENRE]) {
  status = "template-ready";
  template = join(TEMPLATES, TEMPLATE_BY_GENRE[GENRE]);
  html = join(OUT, TEMPLATE_BY_GENRE[GENRE]);
  if (!existsSync(template)) {
    console.error(`[route] 模板缺失：${template}`);
    process.exit(1);
  }
  copyFileSync(template, html);
  if (GENRE === "tower-defense") {
    commands.push(`node skills/playsmith-3.0/scripts/gates-td.mjs --template ${html} --out ${join(OUT, "td-verdict.md")}`);
  } else {
    commands.push(`node skills/playsmith-3.0/scripts/behavior-probe.mjs`);
  }
  notes.push(
    `本包提供的是可玩 ${GENRE} 模板 + 通用探针，不是“按这句话生成了一套新 ${GENRE} 关卡”；` +
      `brief 里的数值由合同锁，模板参数化尚未接入，别把模板说成生成器。`
  );
  if (has("run")) {
    const cmd = GENRE === "tower-defense" ? TD_GATES : BEHAVIOR;
    const cmdArgs =
      GENRE === "tower-defense" ? [cmd, "--template", html, "--out", join(OUT, "td-verdict.md")] : [cmd];
    const r = spawnSync(process.execPath, cmdArgs, { cwd: ROOT, stdio: "inherit" });
    status = r.status === 0 ? "template-verified" : "template-failed";
  }
} else {
  status = "contract-only";
  notes.push("当前参考运行时没有该品类适配器；合同已写明 adapter-required，禁止映射成 arena 充数。");
}

/* ---------- 3. 输出 ---------- */

const summary = {
  schema: "playsmith.route/1",
  brief: BRIEF,
  genre: GENRE,
  engine: ENGINE_USED,
  status,
  contract: contractPath,
  template,
  html,
  commands,
  notes,
  policy: "A template is a starting point, not a generated game. A contract is not a shipped game.",
};

if (JSON_OUT) console.log(JSON.stringify(summary, null, 2));
else {
  console.log("");
  console.log(`PLAYSMITH ROUTE · ${GENRE} · ${status}`);
  console.log(`brief: ${BRIEF}`);
  console.log(`contract: ${contractPath}`);
  if (template) console.log(`template: ${template}`);
  if (html) console.log(`html: ${html}`);
  for (const c of commands) console.log(`next: ${c}`);
  for (const n of notes) console.log(`note: ${n}`);
  console.log("");
}

writeFileSync(join(OUT, "route.json"), JSON.stringify(summary, null, 2) + "\n", "utf8");
