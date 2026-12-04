/**
 * parkour-page.mjs — 把 parkour-runtime 原样内联成单文件可玩 HTML
 *
 * 原则和 arena 页一致：Node 闸门跑的那份源码，就是浏览器里跑的那份。
 * 这里只加渲染壳与输入，不改物理、不改关卡生成。
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const RUNTIME = resolve(here, "../skills/playsmith-3.0/lib/parkour-runtime.mjs");

export function parkourRuntimeSource() {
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
  var W = 1280, H = 720;
  var canvas = document.getElementById("stage");
  var ctx = canvas.getContext("2d");
  var ending = document.getElementById("ending");
  var endingTitle = document.getElementById("ending-title");
  var endingText = document.getElementById("ending-text");
  var retry = document.getElementById("retry");
  var hudLine = document.getElementById("hud-line");
  var chip = document.getElementById("chip");

  var keys = Object.create(null);
  var lastHuman = -1e9;
  function mark() { lastHuman = performance.now(); }
  window.addEventListener("keydown", function (e) {
    var k = String(e.key).toLowerCase();
    keys[k] = true;
    if (k === " " || k === "arrowup" || k === "arrowdown") e.preventDefault();
    mark();
  });
  window.addEventListener("keyup", function (e) { keys[String(e.key).toLowerCase()] = false; mark(); });

  var touch = { left: false, right: false, jump: false, dash: false };
  function bindTouch(id, field) {
    var el = document.getElementById(id);
    if (!el) return;
    var on = function (ev) { ev.preventDefault(); touch[field] = true; mark(); };
    var off = function (ev) { ev.preventDefault(); touch[field] = false; mark(); };
    el.addEventListener("touchstart", on, { passive: false });
    el.addEventListener("touchend", off, { passive: false });
    el.addEventListener("mousedown", on);
    el.addEventListener("mouseup", off);
    el.addEventListener("mouseleave", off);
  }
  bindTouch("t-left", "left"); bindTouch("t-right", "right");
  bindTouch("t-jump", "jump"); bindTouch("t-dash", "dash");

  function humanInput() {
    return {
      left: !!(keys["a"] || keys["arrowleft"] || touch.left),
      right: !!(keys["d"] || keys["arrowright"] || touch.right),
      jump: !!(keys[" "] || keys["w"] || keys["arrowup"] || touch.jump),
      dash: !!(keys["shift"] || keys["j"] || touch.dash)
    };
  }

  var ST = null;
  var SEED = window.__PS_SEED__ || 42;
  var autoplay = true;

  function reset(seed) {
    SEED = seed == null ? SEED : seed;
    ST = createState(SPEC, "veteran", SEED);
    autoplay = true;
    lastHuman = -1e9;
    if (ending) ending.hidden = true;
    if (chip) chip.textContent = "GENRE " + SPEC.meta.genre.toUpperCase() + " · ADAPTER " + (window.__PS_ADAPTER__ || "parkour-runtime") + " · SEED " + SEED;
  }

  function input() {
    var idle = performance.now() - lastHuman > 2200;
    if (idle) { autoplay = true; return botInput(ST); }
    autoplay = false;
    return humanInput();
  }

  /* ---------- 画：雨夜霓虹 ---------- */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function drawBackground(cam) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#070b1a"); g.addColorStop(0.55, "#0b1024"); g.addColorStop(1, "#05070f");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // 远景楼：视差 0.25
    for (var i = 0; i < 26; i++) {
      var bw = 90 + rnd(i) * 120;
      var bh = 160 + rnd(i + 40) * 320;
      var bx = ((i * 173 - cam * 0.25) % (W + 400) + W + 400) % (W + 400) - 200;
      ctx.fillStyle = i % 3 === 0 ? "#0e1730" : "#0a1024";
      ctx.fillRect(bx, H - 120 - bh, bw, bh);
      for (var wy = 0; wy < 6; wy++) {
        for (var wx = 0; wx < 4; wx++) {
          if (rnd(i * 31 + wy * 7 + wx) > 0.55) {
            ctx.fillStyle = rnd(i + wy * 3 + wx) > 0.7 ? "rgba(255,120,190,.55)" : "rgba(90,200,255,.42)";
            ctx.fillRect(bx + 10 + wx * (bw / 4.6), H - 120 - bh + 16 + wy * 26, 8, 10);
          }
        }
      }
    }
    // 近景楼：视差 0.5，更暗
    for (var j = 0; j < 18; j++) {
      var w2 = 120 + rnd(j + 90) * 150;
      var h2 = 220 + rnd(j + 130) * 260;
      var x2 = ((j * 221 - cam * 0.5) % (W + 500) + W + 500) % (W + 500) - 250;
      ctx.fillStyle = "#070c18";
      ctx.fillRect(x2, H - 90 - h2, w2, h2);
    }
    // 雨
    ctx.strokeStyle = "rgba(150,210,255,.22)"; ctx.lineWidth = 1;
    for (var r = 0; r < 90; r++) {
      var rx = ((r * 97 + ST.tick * 6) % (W + 60)) - 30;
      var ry = ((r * 61 + ST.tick * 17) % (H + 40)) - 20;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 18); ctx.stroke();
    }
  }

  function drawWorld() {
    var cam = Math.max(0, Math.min(ST.player.x - 420, ST.level.length - W));
    drawBackground(cam);
    ctx.save();
    ctx.translate(-cam + (ST.shake ? (Math.random() - 0.5) * ST.shake : 0), (ST.shake ? (Math.random() - 0.5) * ST.shake : 0));

    // 平台
    for (var i = 0; i < ST.level.platforms.length; i++) {
      var p = ST.level.platforms[i];
      var top = p.y;
      var grad = ctx.createLinearGradient(0, top, 0, top + p.h);
      grad.addColorStop(0, p.kind === "goal" ? "#123a2e" : "#141a33");
      grad.addColorStop(1, "#080b16");
      ctx.fillStyle = grad;
      ctx.fillRect(p.x, top, p.w, p.h);
      ctx.fillStyle = p.kind === "goal" ? "#5cf2b0" : (p.kind === "start" ? "#8ef2ff" : "#4cc9ff");
      ctx.fillRect(p.x, top - 3, p.w, 3);
      ctx.fillStyle = "rgba(76,201,255,.05)";
      for (var gx = p.x + 16; gx < p.x + p.w - 8; gx += 44) ctx.fillRect(gx, top + 10, 2, p.h - 20);
    }

    // 终点光柱
    var goal = ST.level.goal;
    var gg = ctx.createLinearGradient(0, goal.y - 260, 0, goal.y);
    gg.addColorStop(0, "rgba(92,242,176,0)"); gg.addColorStop(1, "rgba(92,242,176,.45)");
    ctx.fillStyle = gg; ctx.fillRect(goal.x - 16, goal.y - 260, 32, 260);
    ctx.fillStyle = "#5cf2b0"; ctx.fillRect(goal.x - 2, goal.y - 120, 4, 120);

    // 加速带
    for (var k = 0; k < ST.level.pads.length; k++) {
      var pad = ST.level.pads[k];
      ctx.fillStyle = "rgba(255,209,102,.22)";
      ctx.fillRect(pad.x, pad.y - 12, pad.w, 12);
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
      for (var c = 0; c < 3; c++) {
        var cx = pad.x + 18 + c * 26 + ((ST.tick * 3) % 26);
        ctx.beginPath();
        ctx.moveTo(cx, pad.y - 9); ctx.lineTo(cx + 12, pad.y - 6); ctx.lineTo(cx, pad.y - 3);
        ctx.stroke();
      }
    }

    // 光点
    for (var m = 0; m < ST.level.coins.length; m++) {
      var coin = ST.level.coins[m];
      if (coin.got) continue;
      var pulse = 1 + Math.sin(ST.tick / 12 + m) * 0.12;
      ctx.beginPath();
      ctx.fillStyle = "rgba(142,242,255,.18)";
      ctx.arc(coin.x, coin.y, 18 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = "#8ef2ff";
      ctx.arc(coin.x, coin.y, 7, 0, Math.PI * 2); ctx.fill();
    }

    // 无人机
    for (var d = 0; d < ST.level.drones.length; d++) {
      var dr = ST.level.drones[d];
      ctx.strokeStyle = "rgba(255,84,112,.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(dr.x - 16, dr.y - 8); ctx.lineTo(dr.x + 16, dr.y - 8); ctx.stroke();
      ctx.beginPath(); ctx.fillStyle = "#ff5470";
      ctx.ellipse(dr.x, dr.y, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = "rgba(255,84,112,.25)";
      ctx.arc(dr.x, dr.y + 8, 26, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = "#ffd166";
      ctx.arc(dr.x, dr.y - 1, 2.6, 0, Math.PI * 2); ctx.fill();
    }

    // 玩家
    var pl = ST.player;
    ctx.save();
    ctx.translate(pl.x, pl.y);
    if (pl.iframe > 0 && Math.floor(ST.tick / 4) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.fillStyle = "rgba(76,201,255,.22)";
    ctx.beginPath(); ctx.ellipse(0, -18, 20, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4cc9ff";
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(-11, -40, 22, 40, 8); ctx.fill(); }
    else ctx.fillRect(-11, -40, 22, 40);
    ctx.fillStyle = "#eaf7ff";
    ctx.fillRect(pl.facing >= 0 ? 1 : -7, -34, 6, 5);
    if (pl.vy < -60) { ctx.fillStyle = "rgba(142,242,255,.5)"; ctx.fillRect(-8, 2, 16, 6); }
    ctx.restore();

    // 粒子
    for (var f = 0; f < ST.fx.length; f++) {
      var fx = ST.fx[f];
      var a = Math.max(0, fx.life) / 0.4;
      ctx.globalAlpha = a;
      ctx.fillStyle = fx.kind === "coin" ? "#8ef2ff" : fx.kind === "boost" ? "#ffd166" : fx.kind === "hit" ? "#ff5470" : "#9fb7d5";
      ctx.beginPath(); ctx.arc(fx.x, fx.y, fx.kind === "hit" ? 18 : 10, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // HUD
    if (hudLine) {
      var hp = Math.max(0, Math.round(pl.hp));
      hudLine.textContent =
        "光点 " + ST.coins + " / " + ST.level.coins.length +
        " · 加速 " + ST.boosts +
        " · 重落 " + ST.impacts.length +
        " · HP " + hp +
        " · " + ST.t.toFixed(1) + "s";
    }
  }

  var acc = 0, last = 0;
  function frame(now) {
    if (!last) last = now;
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    var guard = 0;
    while (acc >= DT && guard < 6) {
      if (ST.status === "running") stepGame(ST, DT, input());
      acc -= DT;
      guard += 1;
    }
    drawWorld();
    if (ST.status !== "running" && ending && ending.hidden) {
      ending.hidden = false;
      endingTitle.textContent = ST.status === "win" ? "跑完了" : ST.status === "timeout" ? "时间到" : "掉下去了";
      endingText.textContent =
        "用时 " + ST.t.toFixed(2) + "s · 光点 " + ST.coins + "/" + ST.level.coins.length +
        " · 加速带 " + ST.boosts + " 次 · 重落 " + ST.impacts.length +
        " 次 · 轻落 " + ST.softLandings + " 次 · 得分 " + Math.round(ST.score);
    }
    requestAnimationFrame(frame);
  }

  if (retry) retry.addEventListener("click", function () { reset((SEED * 7 + 13) % 100000); last = 0; acc = 0; });
  reset(SEED);
  requestAnimationFrame(frame);
})();
`;

export function renderParkourHtml(spec, { seed = 42, adapter = "parkour-runtime" } = {}) {
  const runtime = parkourRuntimeSource();
  const title = spec.meta?.title || "PARKOUR RUN";
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} · PLAYSMITH</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%234cc9ff'/%3E%3C/svg%3E">
<style>
  html,body{margin:0;height:100%;background:#05070f;color:#e8f2ff;font:14px/1.5 "Segoe UI",system-ui,-apple-system,"Microsoft YaHei",sans-serif;overflow:hidden;user-select:none}
  #wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
  canvas{width:min(100vw,calc(100vh * 16 / 9));height:auto;aspect-ratio:16/9;background:#05070f;box-shadow:0 0 80px rgba(60,140,255,.18)}
  #hud{position:fixed;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:12px 18px;font-size:13px;letter-spacing:.06em;pointer-events:none}
  #hud-line{background:rgba(8,14,28,.55);border:1px solid rgba(90,170,255,.25);border-radius:99px;padding:6px 14px}
  #chip{font-size:11px;opacity:.5;letter-spacing:.12em}
  #ending{position:fixed;inset:0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(3,6,12,.8);backdrop-filter:blur(6px)}
  #ending[hidden]{display:none}
  #ending h1{margin:0;font-size:30px;font-weight:650;letter-spacing:.04em}
  #ending-text{opacity:.8;font-size:14px}
  #retry{padding:10px 26px;border-radius:99px;border:1px solid rgba(120,200,255,.5);background:transparent;color:#cfeaff;cursor:pointer;font-size:14px}
  #retry:hover{background:rgba(80,170,255,.15)}
  #brand{position:fixed;right:18px;bottom:14px;opacity:.4;font-size:12px;letter-spacing:.14em}
  #hint{position:fixed;left:18px;bottom:14px;opacity:.55;font-size:12px;letter-spacing:.04em}
  #touch{position:fixed;inset:auto 0 0 0;display:none;justify-content:space-between;padding:18px;gap:12px}
  #touch div{width:64px;height:64px;border-radius:50%;border:1px solid rgba(120,200,255,.4);display:flex;align-items:center;justify-content:center;background:rgba(10,20,40,.5);font-size:12px}
  @media (hover:none){#touch{display:flex}#hint{display:none}}
</style>
</head>
<body>
<div id="wrap"><canvas id="stage" width="1280" height="720"></canvas></div>
<div id="hud"><div id="hud-line">光点 0</div><div id="chip"></div></div>
<div id="ending" hidden><h1 id="ending-title">跑完了</h1><div id="ending-text"></div><button id="retry">换个种子再来</button></div>
<div id="brand">PLAYSMITH · ${spec.meta?.id || "parkour"}</div>
<div id="hint">A / D 或 ← / → 移动 · 空格 跳跃 · Shift 冲刺 · 2 秒无操作由老手 AI 接管</div>
<div id="touch"><div id="t-left">左</div><div id="t-jump">跳</div><div id="t-dash">冲</div><div id="t-right">右</div></div>
<script>
window.__PS_SPEC__ = ${js(spec)};
window.__PS_SEED__ = ${seed};
window.__PS_ADAPTER__ = ${js(adapter)};
(function () {
/* ---- 运行时：与 gates-parkour.mjs 同一份源码 ---- */
${runtime}
/* ---- 渲染壳 ---- */
${RENDERER}
})();
</script>
</body>
</html>
`;
}

