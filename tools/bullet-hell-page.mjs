/**
 * bullet-hell-page.mjs — 把 bullet-hell-runtime 原样内联成单文件可玩 HTML
 *
 * 原则和 parkour-page 一致：Node 闸门跑的那份源码，就是浏览器里跑的那份。
 * 这里只加渲染壳与输入（WASD/方向键移动、鼠标瞄准、自动开火、Shift 冲刺），
 * 不改物理、不改刷怪、不改胜负判定。
 *
 * CLI（从 spec 生成成品，不是手写死 HTML）：
 *   node tools/bullet-hell-page.mjs --seed 42 \
 *     --out playables/04-bullet-hell.html \
 *     --spec-out playables/04-bullet-hell.spec.json
 */
import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { briefToSpec } from "../skills/playsmith-3.0/lib/bullet-hell-runtime.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "..");
const RUNTIME = resolve(here, "../skills/playsmith-3.0/lib/bullet-hell-runtime.mjs");

export function bulletHellRuntimeSource() {
  let src = readFileSync(RUNTIME, "utf8");
  // 去模块语法，保留函数体：浏览器里当普通脚本跑。
  src = src.replace(/^export\s*\{[^}]*\};?\s*$/gm, "");
  src = src.replace(/^export\s+/gm, "");
  return src;
}

const js = (v) =>
  JSON.stringify(v).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

const RENDERER = String.raw`
(function () {
  var SPEC = window.__PS_SPEC__;
  var SEED = window.__PS_SEED__ || 42;
  var W = 1280, H = 720;
  var canvas = document.getElementById("stage");
  var ctx = canvas.getContext("2d");
  var ending = document.getElementById("ending");
  var endingTitle = document.getElementById("ending-title");
  var endingText = document.getElementById("ending-text");
  var retry = document.getElementById("retry");
  var hudLine = document.getElementById("hud-line");
  var hpFill = document.getElementById("hp-fill");
  var timerEl = document.getElementById("timer");
  var scoreEl = document.getElementById("score");
  var comboEl = document.getElementById("combo");
  var bossWrap = document.getElementById("boss-wrap");
  var bossFill = document.getElementById("boss-fill");
  var chip = document.getElementById("chip");

  var keys = Object.create(null);
  var mouse = { x: W / 2, y: H / 2, down: false };
  var lastHuman = -1e9;
  function mark() { lastHuman = performance.now(); }

  window.addEventListener("keydown", function (e) {
    var k = String(e.key).toLowerCase();
    keys[k] = true;
    if (k === " " || k === "arrowup" || k === "arrowdown" || k === "arrowleft" || k === "arrowright") e.preventDefault();
    if (ST) ST.auto = false;
    mark();
  });
  window.addEventListener("keyup", function (e) { keys[String(e.key).toLowerCase()] = false; });
  canvas.addEventListener("mousemove", function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (W / r.width);
    mouse.y = (e.clientY - r.top) * (H / r.height);
    if (ST) ST.auto = false;
    mark();
  });
  canvas.addEventListener("mousedown", function () { mouse.down = true; mark(); });
  window.addEventListener("mouseup", function () { mouse.down = false; });

  function humanInput() {
    var mx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
    var my = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
    var aim = Math.atan2(mouse.y - ST.player.y, mouse.x - ST.player.x);
    return { mx: mx, my: my, aim: aim, dash: !!keys["shift"], fire: true };
  }

  var ST = null;
  // 探针接管（闸门/脚本驱动）时，页面 rAF 只渲染、不步进，避免双步进。
  var probeDriven = false;

  function reset(seed, autoFlag) {
    SEED = seed == null ? SEED : seed;
    ST = createSim(SPEC, { seed: SEED });
    ST.auto = !!autoFlag;
    lastHuman = -1e9;
    if (ending) { ending.hidden = true; endingTitle.textContent = ""; endingText.textContent = ""; }
    if (chip) chip.textContent = "GENRE " + SPEC.meta.genre.toUpperCase() + " · ADAPTER " + (window.__PS_ADAPTER__ || "bullet-hell-runtime") + " · SEED " + SEED;
  }

  function currentInput() {
    var idle = performance.now() - lastHuman > 2200;
    if (ST.auto || idle) return botInput(ST);
    return humanInput();
  }

  /* ---------- 装饰性确定性伪随机（只给背景，不进模拟） ---------- */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function drawBackground() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#070b1c"); g.addColorStop(0.55, "#0a1026"); g.addColorStop(1, "#05070f");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 网格
    ctx.strokeStyle = "rgba(90,170,255,.07)"; ctx.lineWidth = 1;
    for (var gx = 0; gx <= W; gx += 64) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (var gy = 0; gy <= H; gy += 64) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    // 星点
    for (var i = 0; i < 70; i += 1) {
      var sx = rnd(i) * W, sy = rnd(i + 90) * H;
      var tw = 0.35 + 0.3 * Math.sin(ST.tick / 30 + i);
      ctx.fillStyle = "rgba(150,210,255," + tw.toFixed(3) + ")";
      ctx.fillRect(sx, sy, 2, 2);
    }
    // 边界
    var m = SPEC.field.margin;
    ctx.strokeStyle = "rgba(103,232,255,.25)"; ctx.lineWidth = 2;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);
  }

  function drawWorld() {
    var shakeX = ST.shake > 0 ? (rnd(ST.tick) - 0.5) * ST.shake * 14 : 0;
    var shakeY = ST.shake > 0 ? (rnd(ST.tick + 7) - 0.5) * ST.shake * 14 : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 回血 orb
    for (var o = 0; o < ST.orbs.length; o += 1) {
      var orb = ST.orbs[o];
      var pulse = 1 + Math.sin(orb.phase) * 0.15;
      ctx.fillStyle = "rgba(92,242,176,.18)";
      ctx.beginPath(); ctx.arc(orb.x, orb.y, 14 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5cf2b0";
      ctx.beginPath(); ctx.arc(orb.x, orb.y, 6, 0, Math.PI * 2); ctx.fill();
    }

    // 敌机
    for (var e = 0; e < ST.enemies.length; e += 1) {
      var en = ST.enemies[e];
      var col = en.boss ? "#ff5fd2" : en.kind === "weaver" ? "#ff9f43" : "#ff416c";
      ctx.save();
      ctx.translate(en.x, en.y);
      ctx.rotate(Math.atan2(ST.player.y - en.y, ST.player.x - en.x));
      if (en.flash > 0) ctx.globalAlpha = 0.6;
      ctx.fillStyle = col;
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (en.boss) {
        for (var k = 0; k < 6; k += 1) {
          var aa = k / 6 * Math.PI * 2;
          var px = Math.cos(aa) * en.r, py = Math.sin(aa) * en.r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else if (en.kind === "weaver") {
        ctx.moveTo(en.r, 0); ctx.lineTo(0, en.r); ctx.lineTo(-en.r, 0); ctx.lineTo(0, -en.r); ctx.closePath();
      } else {
        ctx.moveTo(en.r + 3, 0); ctx.lineTo(-en.r, en.r * 0.8); ctx.lineTo(-en.r * 0.4, 0); ctx.lineTo(-en.r, -en.r * 0.8); ctx.closePath();
      }
      ctx.fill(); ctx.stroke();
      ctx.restore();
      // Boss 血条
      if (en.boss) {
        ctx.fillStyle = "rgba(0,0,0,.5)";
        ctx.fillRect(en.x - 34, en.y - en.r - 14, 68, 5);
        ctx.fillStyle = "#ff5fd2";
        ctx.fillRect(en.x - 34, en.y - en.r - 14, 68 * Math.max(0, en.hp / en.maxHp), 5);
      }
    }

    // 玩家子弹
    ctx.fillStyle = "#67e8ff";
    for (var b = 0; b < ST.bullets.length; b += 1) {
      var bl = ST.bullets[b];
      ctx.beginPath(); ctx.arc(bl.x, bl.y, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(103,232,255,.35)";
      ctx.beginPath(); ctx.moveTo(bl.x, bl.y); ctx.lineTo(bl.x - bl.vx * 0.012, bl.y - bl.vy * 0.012); ctx.stroke();
    }

    // 敌弹
    for (var q = 0; q < ST.ebullets.length; q += 1) {
      var eb = ST.ebullets[q];
      ctx.fillStyle = "rgba(255,95,210,.22)";
      ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.r + 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff5fd2";
      ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2); ctx.fill();
    }

    // 玩家
    var pl = ST.player;
    var blink = pl.iframe > 0 && Math.floor(ST.tick / 4) % 2 === 0;
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.rotate(pl.aim);
    ctx.globalAlpha = blink ? 0.4 : 1;
    ctx.fillStyle = "rgba(103,232,255,.2)";
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4cc9ff";
    ctx.beginPath();
    ctx.moveTo(15, 0); ctx.lineTo(-10, 10); ctx.lineTo(-5, 0); ctx.lineTo(-10, -10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#eaf7ff";
    ctx.fillRect(4, -2, 6, 4);
    ctx.restore();

    // 粒子
    for (var f = 0; f < ST.fx.length; f += 1) {
      var fx = ST.fx[f];
      var a = Math.max(0, 1 - fx.life / fx.max);
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgb(" + Math.round(fx.color[0] * 255) + "," + Math.round(fx.color[1] * 255) + "," + Math.round(fx.color[2] * 255) + ")";
      ctx.beginPath(); ctx.arc(fx.x, fx.y, fx.size, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 受击红闪
    if (ST.flash > 0) {
      ctx.fillStyle = "rgba(255,40,70," + (ST.flash * 0.18).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }

  function hud() {
    if (!ST) return;
    var hpPct = Math.max(0, ST.player.hp / SPEC.player.hp);
    if (hpFill) hpFill.style.width = (hpPct * 100) + "%";
    if (timerEl) timerEl.textContent = Math.max(0, SPEC.meta.duration - ST.t).toFixed(1);
    if (scoreEl) scoreEl.textContent = String(ST.score);
    if (comboEl) comboEl.textContent = "COMBO x" + ST.combo + " · 击杀 " + ST.kills;
    if (hudLine) {
      hudLine.textContent = "HP " + Math.round(ST.player.hp) + "/" + SPEC.player.hp +
        " · 弹幕 " + ST.ebullets.length + " · 敌机 " + ST.enemies.length;
    }
    if (bossWrap) {
      if (ST.boss) {
        bossWrap.style.display = "block";
        bossFill.style.width = (Math.max(0, ST.boss.hp / ST.boss.maxHp) * 100) + "%";
      } else {
        bossWrap.style.display = "none";
      }
    }
  }

  function showEnding() {
    if (!ending || !ending.hidden) return;
    ending.hidden = false;
    var won = ST.phase === "won";
    endingTitle.textContent = won ? "存活下来了" : "弹幕吞没了你";
    endingText.textContent =
      "用时 " + ST.t.toFixed(2) + "s · 击杀 " + ST.kills + " · 命中 " + ST.hits +
      " · 得分 " + ST.score + " · HP " + Math.round(ST.player.hp) + " · hash " + probeState(ST).hash;
  }

  var acc = 0, last = 0;
  function frame(now) {
    if (!last) last = now;
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    var guard = 0;
    while (acc >= DT && guard < 6) {
      if (!probeDriven && ST.phase === "playing") stepGame(ST, DT, currentInput());
      acc -= DT; guard += 1;
    }
    drawBackground(); drawWorld(); hud();
    if (!probeDriven) showEnding();
    requestAnimationFrame(frame);
  }

  if (retry) retry.addEventListener("click", function () { probeDriven = false; reset((SEED * 7 + 13) % 100000, true); last = 0; acc = 0; });

  reset(SEED, true);
  requestAnimationFrame(frame);

  /* ---------- 探针 ---------- */
  window.__PS_PROBE__ = {
    version: "playsmith.probe/1",
    start: function (opts) {
      opts = opts || {};
      probeDriven = true;
      reset(opts.seed == null ? SEED : opts.seed, !!opts.auto);
      return this.state();
    },
    step: function (ms) {
      ms = Math.max(1, ms || 16.6667);
      var n = Math.max(1, Math.round(ms / (1000 / 60)));
      for (var i = 0; i < n; i += 1) {
        if (ST.phase === "playing") stepGame(ST, DT, ST.auto ? botInput(ST) : humanInput());
      }
      drawBackground(); drawWorld(); hud();
      return this.state();
    },
    state: function () { return probeState(ST); },
    render: function () { drawBackground(); drawWorld(); hud(); return this.state(); },
    input: function (o) { if (!o) return; Object.keys(o).forEach(function (k) { keys[k] = !!o[k]; }); }
  };
  window.__PS_STATE__ = window.__PS_PROBE__.state;
})();
`;

export function renderBulletHellHtml(spec, { seed = 42, adapter = "bullet-hell-runtime" } = {}) {
  const runtime = bulletHellRuntimeSource();
  const title = spec.meta?.title || "NEON BARRAGE";
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} · PLAYSMITH</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23ff5fd2'/%3E%3C/svg%3E">
<style>
  html,body{margin:0;height:100%;background:#05070f;color:#e8f2ff;font:14px/1.5 "Segoe UI",system-ui,-apple-system,"Microsoft YaHei",sans-serif;overflow:hidden;user-select:none}
  #wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
  canvas{width:min(100vw,calc(100vh * 16 / 9));height:auto;aspect-ratio:16/9;background:#05070f;box-shadow:0 0 80px rgba(255,95,210,.16);cursor:crosshair}
  #hud{position:fixed;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding:12px 18px;font-size:13px;letter-spacing:.06em;pointer-events:none}
  .panel{background:rgba(8,14,28,.6);border:1px solid rgba(103,232,255,.22);border-radius:8px;padding:8px 12px;min-width:150px}
  .label{font-size:10px;letter-spacing:.22em;color:#7e9cb4;text-transform:uppercase}
  #hp-fill{display:block;height:100%;width:100%;background:linear-gradient(90deg,#4ff0a5,#67e8ff)}
  #hp-bar{height:7px;background:#0b1725;border:1px solid #1d3850;margin-top:6px;overflow:hidden}
  #timer{font-size:30px;font-weight:700;line-height:1}
  #score{font-size:20px;font-weight:700}
  #combo{font-size:11px;color:#ffd166;margin-top:2px}
  #hud-line{font-size:11px;opacity:.75;margin-top:4px}
  #boss-wrap{position:fixed;left:50%;top:74px;transform:translateX(-50%);width:min(420,56vw);display:none}
  #boss-wrap .label{text-align:center;margin-bottom:4px;color:#ff9de7}
  #boss-bar{height:8px;background:#160b18;border:1px solid #5a204d;overflow:hidden}
  #boss-fill{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff5fd2,#ffd166)}
  #chip{position:fixed;right:18px;bottom:14px;opacity:.4;font-size:11px;letter-spacing:.14em}
  #hint{position:fixed;left:18px;bottom:14px;opacity:.55;font-size:12px;letter-spacing:.04em}
  #ending{position:fixed;inset:0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(3,6,12,.82);backdrop-filter:blur(6px);z-index:5}
  #ending[hidden]{display:none}
  #ending h1{margin:0;font-size:30px;font-weight:650;letter-spacing:.04em}
  #ending-text{opacity:.8;font-size:14px}
  #retry{padding:10px 26px;border-radius:99px;border:1px solid rgba(255,150,220,.5);background:transparent;color:#ffd7f1;cursor:pointer;font-size:14px}
  #retry:hover{background:rgba(255,95,210,.15)}
</style>
</head>
<body>
<div id="wrap"><canvas id="stage" width="1280" height="720"></canvas></div>
<div id="hud">
  <div class="panel"><div class="label">Hull</div><div id="hp-bar"><i id="hp-fill"></i></div><div id="hud-line"></div></div>
  <div class="panel" style="text-align:center"><div id="timer">45.0</div><div id="combo">COMBO x1 · 击杀 0</div></div>
  <div class="panel" style="text-align:right"><div class="label">Score</div><div id="score">0</div></div>
</div>
<div id="boss-wrap"><div class="label">BARRAGE CORE · BOSS</div><div id="boss-bar"><i id="boss-fill"></i></div></div>
<div id="ending" hidden><h1 id="ending-title">存活下来了</h1><div id="ending-text"></div><button id="retry">换个种子再来</button></div>
<div id="chip">PLAYSMITH · ${spec.meta?.id || "bullet-hell"}</div>
<div id="hint">WASD / 方向键移动 · 鼠标瞄准 · 自动开火 · Shift 冲刺 · 2 秒无操作由 AI 接管</div>
<script>
window.__PS_SPEC__ = ${js(spec)};
window.__PS_SEED__ = ${seed};
window.__PS_ADAPTER__ = ${js(adapter)};
(function () {
/* ---- 运行时：与 gates-bh.mjs 同一份源码 ---- */
${runtime}
/* ---- 渲染壳 ---- */
${RENDERER}
})();
</script>
</body>
</html>
`;
}

/* ---------------- CLI：从 spec 生成成品 ---------------- */

function parseArgs() {
  const args = process.argv.slice(2);
  const get = (k, d) => {
    const i = args.indexOf(`--${k}`);
    return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d;
  };
  return {
    brief: get("brief", "弹幕生存：45 秒内在霓虹竞技场躲满屏弹幕，自动开火清怪，第 28 秒 Boss 压场"),
    seed: Number(get("seed", "42")) || 42,
    out: resolve(get("out", join(ROOT, "playables", "04-bullet-hell.html"))),
    specOut: resolve(get("spec-out", join(ROOT, "playables", "04-bullet-hell.spec.json"))),
  };
}

function main() {
  const args = parseArgs();
  const spec = briefToSpec(args.brief, { seed: args.seed });
  const html = renderBulletHellHtml(spec, { seed: args.seed, adapter: "bullet-hell-runtime" });
  mkdirSync(dirname(args.out), { recursive: true });
  mkdirSync(dirname(args.specOut), { recursive: true });
  writeFileSync(args.out, html, "utf8");
  writeFileSync(args.specOut, JSON.stringify({
    schema: "playsmith.bullet-hell-spec/1",
    generatedAt: new Date().toISOString(),
    brief: args.brief,
    spec,
  }, null, 2) + "\n", "utf8");
  console.log(`[bh-page] spec → ${args.specOut}`);
  console.log(`[bh-page] html  → ${args.out} (${statSync(args.out).size} B)`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
