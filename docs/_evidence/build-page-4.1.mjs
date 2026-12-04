#!/usr/bin/env node
/**
 * build-page-4.1.mjs — 把 4.0 页面（只改过文字）合并成 4.1 发布页。
 *
 * 只做四件事：
 *   1) 替换旧口径文字（4.0 / 只做 arena / 固定引擎 / 0.5B 无脚注）；
 *   2) 插入 Workbench 与跑酷两个板块（同设计语言，data-no-i18n）；
 *   3) 把跑酷实跑截图、dist/parkour.html、playsmith-4.1.skill 内嵌进单文件；
 *   4) 同步 i18n 字典里被改动的中文键，避免切英文时残留旧句。
 *
 * 视觉 / 布局 / 交互不改；新增板块用独立 class，不改旧规则。
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..", "..");
const SRC = path.join(ROOT, "page", "index-4.0.html");
const OUT = path.join(ROOT, "page", "index.html");
const SHOT = path.resolve(ROOT, "..", "..", "new-chat-7", "ego", "parkour-run-mid.png");
const PARKOUR = path.join(ROOT, "dist", "parkour.html");
const SKILL = path.resolve(ROOT, "..", "playsmith-4.1.skill");

function read(p) {
  if (!fs.existsSync(p)) throw new Error(`缺文件：${p}`);
  return fs.readFileSync(p);
}
function b64(p, mime) {
  return `data:${mime};base64,${read(p).toString("base64")}`;
}
function must(text, needle, label) {
  if (!text.includes(needle)) throw new Error(`找不到锚点：${label}\n${needle.slice(0, 160)}`);
}

let html = read(SRC).toString("utf8");
const originalBytes = Buffer.byteLength(html, "utf8");
const REPO_URL = (process.env.PLAYSMITH_REPO_URL || "https://github.com/playsmith-lab/playsmith").replace(/\/+$/, "");
html = html.split("https://github.com/playsmith-lab/playsmith").join(REPO_URL);

/* ---------- 1. 旧口径替换 ---------- */

const replacements = [
  {
    label: "dossier 4.0",
    from: "所以 PLAYSMITH 4.0 把“生成”和“模板”分开：竞技场继续走一句话生成，塔防/平台/弹幕走模板 + 合同 + 专属闸门；未知品类只出合同，不冒充。",
    to: "所以 PLAYSMITH 4.1 把生成、模板、合同分开：竞技场与横版跑酷走一句话生成，各自有专属闸门；塔防/弹幕走模板 + 合同 + 探针；未知品类只出合同，不冒充。",
  },
  {
    label: "dossier 不治段",
    from: "PLAYSMITH 不做塔防、平台跳跃、完整 RPG、联机和剧情分支。不是做不到，是做了就验不深：塔防的寻路要单独一套可达性验证，平台跳跃的手感要逐帧看输入缓冲，RPG 的分支会指数级膨胀。一个工具如果什么都能做，最后一定是什么都只做了一层。",
    to: "PLAYSMITH 不生成完整 RPG、联机、3D 和剧情分支。不是做不到，是做了就验不深：RPG 的分支会指数级膨胀，联机没有服务器与同步链路，3D 没有资产管道。塔防与跑酷已经有各自的验证路径，但塔防仍是模板，不是任意 brief 生成。",
  },
  {
    label: "不治行",
    from: `<div class="td-row"><span class="k">不治</span><span class="v">塔防、平台跳跃、完整 RPG、联机、剧情分支</span></div>`,
    to: `<div class="td-row"><span class="k">不治</span><span class="v">3D、联机、完整 RPG、剧情分支；塔防/弹幕仍是模板</span></div>`,
  },
  {
    label: "证据行",
    from: `<div class="td-row"><span class="k">证据</span><span class="v">0.5B 52 分 → 1.5B 100 分；23 次定向变异；6 条 brief 全路由</span></div>`,
    to: `<div class="td-row"><span class="k">证据</span><span class="v">0.5B 52 分（历史单次，N=5 复测 0/5）→ 1.5B 100 分；23 个变异体 / 11 幸存；6 条 brief 全路由</span></div>`,
  },
  {
    label: "4/4 fact",
    from: `<div class="td-fact"><b>4/4</b><span>品类路由有合同/模板</span></div>`,
    to: `<div class="td-fact"><b>2</b><span>条真运行时（arena / 跑酷）</span></div>`,
  },
  {
    label: "盲区补 0.5B 脚注",
    from: `难度带只压下限、没有上限。这套闸门能证明“不至于没法玩”，不能证明“好玩”。</div>`,
    to: `难度带只压下限、没有上限。这套闸门能证明“不至于没法玩”，不能证明“好玩”。0.5B 的 52 分是历史单次，N=5 复测 0/5，不拿它当通过证据。</div>`,
  },
  {
    label: "1.5B 段后补口径",
    from: `我们把这个故事放在这里，不是自黑；一个工具敢不敢展示自己被拒绝的那一版，比它展示多少次成功更能说明问题。</p>`,
    to: `我们把这个故事放在这里，不是自黑；一个工具敢不敢展示自己被拒绝的那一版，比它展示多少次成功更能说明问题。</p>
        <p><b>口径补充：</b>52 分是历史单次记录；同一链路 N=5 复测是 0/5。一次好看的数字，不等于模型在环已经通过。</p>`,
  },
  {
    label: "下载卡描述",
    from: `给 0.5B–3B：只写声明式规格，固定 arena 引擎。六步闭环，27 局三画像试玩，10 项硬闸门，最多 4 轮有界修复。`,
    to: `给 0.5B–3B：只写声明式规格；arena 与横版跑酷两条真运行时，塔防/弹幕模板 + 合同。六步闭环，27 局三画像试玩，10 + 8 项硬闸门，最多 4 轮有界修复。`,
  },
  {
    label: "meta description",
    from: `<meta name="description" content="三个 Skill，分别对应 0.5B–3B、7B–32B、强模型：PLAYSMITH 收结构，GAZE 找证据，交付纪律做取舍。这个页面只是演示一句话如何编译成可验证的游戏。" />`,
    to: `<meta name="description" content="三个 Skill，分别对应 0.5B–3B、7B–32B、强模型：PLAYSMITH 收结构，GAZE 找证据，交付纪律做取舍。这个页面演示一句话如何编译成可验证的游戏：arena 与跑酷两条真运行时，塔防/弹幕模板 + 合同。" />`,
  },
];
for (const r of replacements) {
  must(html, r.from, r.label);
  html = html.replace(r.from, r.to);
}

/* ---------- 2. 新增 CSS ---------- */

const CSS = `
<style id="ps41-extra">
/* 4.1 新增两个板块；不改旧规则 */
.workbench-band{background:var(--ink);color:var(--paper);border-top:var(--bd);border-bottom:var(--bd);padding:clamp(30px,5vw,66px) var(--pad)}
.workbench-band .wb-in{max-width:var(--max);margin:0 auto;display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(24px,4vw,56px);align-items:center}
.workbench-band .sec-kicker{color:var(--mint);font-family:var(--mono);font-size:12px;letter-spacing:.14em;margin-bottom:14px;display:block}
.workbench-band h2{font-family:var(--display);font-size:clamp(30px,4.4vw,58px);line-height:.95;margin:0 0 18px;letter-spacing:-.03em}
.workbench-band h2 em{font-style:normal;color:var(--mint)}
.workbench-band p{color:#D8D2C4;max-width:58ch;margin:0 0 22px;font-size:15px}
.workbench-band .wb-actions{display:flex;gap:12px;flex-wrap:wrap}
.workbench-band .btn-line{border-color:var(--paper);background:var(--paper);color:var(--ink);box-shadow:5px 5px 0 var(--ink)}
.workbench-band .btn-line:hover{background:var(--paper);color:var(--ink)}
.workbench-band .wb-metrics{display:flex;gap:20px;flex-wrap:wrap;margin-top:24px;font-family:var(--mono);font-size:11px;color:#B9B2A4}
.workbench-band .wb-metrics b{color:var(--mint);font-size:18px;display:block;line-height:1.1}
.wb-ui{border:3px solid var(--paper);background:#111;box-shadow:10px 10px 0 var(--mint)}
.wb-ui-bar{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:2px solid #333;font-family:var(--mono);font-size:10px;color:#B9B2A4;letter-spacing:.08em}
.wb-ui-body{padding:14px}
.wb-ui-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px dashed #333;font-family:var(--mono);font-size:11px;color:#E8E2D4}
.wb-ui-row:last-child{border:0}
.wb-ui-row em{margin-left:auto;color:var(--mint);font-style:normal;white-space:nowrap}
.wb-dot{width:7px;height:7px;background:var(--mint);border-radius:50%;box-shadow:0 0 8px var(--mint);flex:none}
.wb-ui-foot{display:flex;justify-content:space-between;margin-top:10px;font-family:var(--mono);font-size:10px;color:#8B8578}

.parkour-band{background:var(--paper-2);border-bottom:var(--bd);padding:clamp(30px,5vw,66px) var(--pad)}
.parkour-band .pk-in{max-width:var(--max);margin:0 auto;display:grid;grid-template-columns:1.02fr .98fr;gap:clamp(24px,4vw,52px);align-items:center}
.parkour-band .sec-kicker{color:var(--blue);font-family:var(--mono);font-size:12px;letter-spacing:.14em;margin-bottom:14px;display:block}
.parkour-band h2{font-family:var(--display);font-size:clamp(30px,4.4vw,58px);line-height:.95;margin:0 0 18px;letter-spacing:-.03em}
.parkour-band h2 em{font-style:normal;color:var(--blue)}
.parkour-band p{color:var(--body);max-width:58ch;margin:0 0 18px;font-size:15px}
.parkour-band .pk-metrics{display:flex;gap:20px;flex-wrap:wrap;margin:20px 0;font-family:var(--mono);font-size:11px;color:var(--muted)}
.parkour-band .pk-metrics b{display:block;font-size:20px;color:var(--ink);line-height:1.1}
.parkour-band .pk-actions{display:flex;gap:12px;flex-wrap:wrap}
.parkour-band .pk-note{font-size:12px;color:var(--muted);max-width:56ch;margin-top:16px}
.pk-shot{margin:0;border:3px solid var(--ink);background:var(--ink);box-shadow:10px 10px 0 var(--blue)}
.pk-bar{display:flex;justify-content:space-between;gap:10px;padding:9px 12px;color:var(--cyan);font-family:var(--mono);font-size:10px;letter-spacing:.08em;border-bottom:2px solid #333}
.pk-shot img{display:block;width:100%;height:auto}
.pk-shot figcaption{display:flex;justify-content:space-between;gap:10px;padding:9px 12px;color:#B9B2A4;font-family:var(--mono);font-size:10px}

.gate-strip{background:var(--paper);border-bottom:var(--bd);padding:clamp(24px,3.4vw,46px) var(--pad)}
.gate-strip .gs-in{max-width:var(--max);margin:0 auto}
.gs-head{display:flex;justify-content:space-between;align-items:baseline;gap:16px;margin-bottom:18px;flex-wrap:wrap}
.gs-head h3{font-family:var(--display);font-size:clamp(22px,2.6vw,36px);margin:0;letter-spacing:-.02em}
.gs-head span{font-family:var(--mono);font-size:11px;color:var(--muted)}
.gs-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.gs-card{border:3px solid var(--ink);background:var(--white);box-shadow:5px 5px 0 var(--ink);padding:14px}
.gs-card b{display:block;font-family:var(--display);font-size:27px;line-height:1}
.gs-card strong{display:block;margin:6px 0 4px;font-size:13px}
.gs-card p{margin:0;font-size:11px;color:var(--muted);line-height:1.45}
@media(max-width:820px){.workbench-band .wb-in{grid-template-columns:1fr}.workbench-band .wb-metrics{gap:14px}.parkour-band .pk-in{grid-template-columns:1fr}.gs-grid{grid-template-columns:1fr 1fr}}
</style>
`;

must(html, "</head>", "head close");
html = html.replace("</head>", `${CSS}</head>`);

/* ---------- 3. 两个新板块 ---------- */

const shotB64 = b64(SHOT, "image/png").replace(/^data:image\/png;base64,/, "");
const SECTIONS = `
  <section class="workbench-band" id="workbench" aria-label="PLAYSMITH 4.1 Workbench 通用 AI 游戏创作工作台" data-no-i18n>
    <div class="wb-in">
      <div class="wb-copy">
        <span class="sec-kicker">4.1 / WORKBENCH · 通用 AI 游戏创作工作台</span>
        <h2>不是另一个游戏，<br/><em>是一张桌子</em>。</h2>
        <p>契约先写死，NPC 先预演，探针再跑 3 seeds × 1800 步；GATE 判，修复只动数值，不升就回滚。塔防、弹幕不硬套 arena——先标 <span class="mono">adapter-required</span>，补五函数适配器，再谈验收。</p>
        <div class="wb-actions">
          <a class="btn btn-acid" href="#gates">看 16 道门 <span class="arr">→</span></a>
          <a class="btn btn-line" href="#download">拿走 4.1 包 <span class="arr">↓</span></a>
        </div>
        <div class="wb-metrics">
          <span><b>17/17</b> Workbench 验收</span>
          <span><b>16</b> gates</span>
          <span><b>32</b> cards</span>
          <span><b>6</b> 轮修复 · 3 回滚</span>
        </div>
      </div>
      <div class="wb-ui" aria-label="Workbench 4.1 验收输出">
        <div class="wb-ui-bar"><span>STUDIO 4.1</span><span>CONTRACT / PROBE / GX10 / 32 CARDS</span></div>
        <div class="wb-ui-body">
          <div class="wb-ui-row"><span class="wb-dot"></span><span>contract/arena</span><em>PASS · single-session</em></div>
          <div class="wb-ui-row"><span class="wb-dot"></span><span>npc/60s · 3 NPC</span><em>PASS · damage 56</em></div>
          <div class="wb-ui-row"><span class="wb-dot"></span><span>probe/live · 3 seeds</span><em>PASS · 8/8 gates</em></div>
          <div class="wb-ui-row"><span class="wb-dot"></span><span>repair/bounded</span><em>-216.6 → 100 · 3 rollback</em></div>
          <div class="wb-ui-row"><span class="wb-dot"></span><span>studio/selftest</span><em>PASS · 4 tabs</em></div>
          <div class="wb-ui-foot"><span>probe = live (this machine)</span><span>17/17 PASS · 0 FAIL</span></div>
        </div>
      </div>
    </div>
  </section>

  <section class="parkour-band" id="parkour" aria-label="PLAYSMITH 4.1 第二条运行时：横版跑酷" data-no-i18n>
    <div class="pk-in">
      <div class="pk-copy">
        <span class="sec-kicker">4.1 / SECOND RUNTIME · 横版跑酷</span>
        <h2>第二条运行时，<br/><em>不是第二张皮</em>。</h2>
        <p>先判品类，再选运行时。platformer 走 <span class="mono">parkour-runtime</span>：同一份源码既生成 <span class="mono">parkour.html</span>，也被 8 条专属闸门 import。塔防、弹幕仍是模板 + 合同；未知品类只出合同，不默认塞 arena。</p>
        <div class="pk-metrics">
          <span><b>8/8</b> 跑酷闸门</span>
          <span><b>5/5</b> 老手完赛</span>
          <span><b>858</b> px/s 峰值</span>
          <span><b>162</b> px 最大缺口</span>
        </div>
        <div class="pk-actions">
          <a class="btn btn-acid" href="#" id="parkourPlay">试玩这一局 <span class="arr">→</span></a>
          <a class="btn btn-line" href="#gates">看 8 条判据 <span class="arr">↘</span></a>
        </div>
        <p class="pk-note">老手 5 种子 26.8–27.1s 完赛，推进 99%；加速带每局 4 次，重落 38 / 轻落 72；同种子两次指纹一致。闸门只证明“不至于没法玩”，不证明“好玩”。</p>
      </div>
      <figure class="pk-shot">
        <div class="pk-bar"><span>LIVE RUN · seed 42</span><span>PARKOUR / VETERAN</span></div>
        <img src="data:image/png;base64,${shotB64}" alt="跑酷运行时实跑截图：霓虹横版关卡、光点、无人机与加速带" loading="lazy" decoding="async">
        <figcaption><span>t+23.7s · 光点 12/26 · 加速 4</span><span>specHash a1d5a480</span></figcaption>
      </figure>
    </div>
  </section>

  <section class="gate-strip" id="gates" aria-label="三套专属闸门与 Workbench 十六道门" data-no-i18n>
    <div class="gs-in">
      <div class="gs-head">
        <h3>三套闸门，<em>别混成一套</em>。</h3>
        <span>GATES / 每条都能指到文件，不靠一句“已验收”</span>
      </div>
      <div class="gs-grid">
        <div class="gs-card"><b>10</b><strong>ARENA</strong><p>编译 / 首屏 / console / 核心交互 / 软锁 / 同种子复现 / 难度带 / 成长曲线 / TTK 与命中 / 1 秒爆发。</p></div>
        <div class="gs-card"><b>8</b><strong>PARKOUR</strong><p>品类落地 / 5 种子完赛 / 加速带 / 落地冲击 / 新手不卡死 / 复现 / 拒绝未实现 / 关卡几何可达。</p></div>
        <div class="gs-card"><b>4</b><strong>TOWER DEFENSE</strong><p>波次推进 / 漏怪扣命 / 经济成长 / 防御开火。模板仍是模板，不是任意 brief 生成。</p></div>
        <div class="gs-card"><b>16</b><strong>WORKBENCH</strong><p>6 道自动、4 道半自动、6 道必须人签。16 门全过，也不等于好玩。</p></div>
      </div>
    </div>
  </section>
`;

const anchor = `  </section>

  <!-- ============ THE STACK / 3 SKILLS ============ -->`;
must(html, anchor, "hero end");
html = html.replace(anchor, `  </section>\n${SECTIONS}\n  <!-- ============ THE STACK / 3 SKILLS ============ -->`);

/* ---------- 4. 下载卡：把 3.0 的 base64 换成 4.1 ---------- */

const skillB64 = read(SKILL).toString("base64");
const dlRe = /<a class="btn btn-acid" download="playsmith-3\.0\.skill" href="data:application\/zip;base64,[^"]+">下载 playsmith-3\.0\.skill ↓<\/a>/;
if (!dlRe.test(html)) throw new Error("找不到 3.0 下载按钮");
html = html.replace(
  dlRe,
  `<a class="btn btn-acid" download="playsmith-4.1.skill" href="data:application/zip;base64,${skillB64}">下载 playsmith-4.1.skill ↓</a>`
);

/* ---------- 5. 试玩按钮：把 parkour.html 塞进 Blob ---------- */

const parkourB64 = read(PARKOUR).toString("base64");
const PLAY_SCRIPT = `
<script id="ps41-parkour-play">
(function(){
  var B64 = "${parkourB64}";
  var btn = document.getElementById("parkourPlay");
  if (!btn) return;
  btn.addEventListener("click", function(e){
    e.preventDefault();
    try {
      var bin = atob(B64), len = bin.length, bytes = new Uint8Array(len);
      for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      var url = URL.createObjectURL(new Blob([bytes], { type: "text/html;charset=utf-8" }));
      var w = window.open(url, "_blank");
      if (w) w.opener = null;
      setTimeout(function(){ URL.revokeObjectURL(url); }, 60000);
    } catch (err) {
      alert("试玩包没能打开：" + err.message);
    }
  });
})();
</script>
`;
must(html, "</body>", "body close");
const bodyClose = html.lastIndexOf("</body>");
html = html.slice(0, bodyClose) + PLAY_SCRIPT + html.slice(bodyClose);

/* ---------- 6. i18n 字典同步 ---------- */

const i18nRe = /(<script id="psI18nData" type="application\/json">)([\s\S]*?)(<\/script>)/;
const m = html.match(i18nRe);
if (!m) throw new Error("找不到 i18n JSON");
const dict = JSON.parse(m[2]);
const text = dict.text || {};

const i18nPairs = [
  {
    find: "真正交付的是三个 Skill：",
    key: "真正交付的是三个 Skill：0.5B–3B 用 PLAYSMITH 收结构，7B–32B 用 GAZE 找证据，强模型用交付纪律做取舍。这个页面只是演示：一句话 → 声明式规格 → 27 局试玩 → 一局能跑、能测、能验收的游戏；arena 走生成，塔防/平台/弹幕走模板，未知品类只出合同。",
    value: "What is actually delivered are three skills: 0.5B–3B uses PLAYSMITH to hold structure, 7B–32B uses GAZE to find evidence, strong models use Delivery Discipline to make trade-offs. This page only demonstrates the loop: one sentence → declarative spec → 27 test runs → a game that runs, tests and verifies; arena and side-scrolling parkour are generated, tower defense / bullet-hell use templates + contracts, unknown genres get a contract only.",
  },
  {
    find: "所以 PLAYSMITH 4.0 把“生成”和“模板”分开",
    key: "所以 PLAYSMITH 4.0 把“生成”和“模板”分开：竞技场继续走一句话生成，塔防/平台/弹幕走模板 + 合同 + 专属闸门；未知品类只出合同，不冒充。",
    value: "So PLAYSMITH 4.1 separates generation, templates and contracts: arena and side-scrolling parkour are generated from one sentence, each with its own gate suite; tower defense / bullet-hell use templates + contracts + probes; unknown genres get a contract only, never a fake arena.",
  },
  {
    find: "0.5B 52 分 → 1.5B 100 分",
    key: "0.5B 52 分 → 1.5B 100 分；23 次定向变异；6 条 brief 全路由",
    value: "0.5B 52 pts (historical single run; N=5 retest 0/5) → 1.5B 100 pts; 23 mutants / 11 survivors; 6 briefs fully routed",
  },
  {
    find: "不同 brief 全部到 100",
    key: "不同 brief 全部到 100",
    value: "real runtimes (arena / parkour)",
  },
  {
    find: "23 次定向变异里有 11 个没被闸门抓住",
    key: "23 次定向变异里有 11 个没被闸门抓住——7 个让人死得更快，4 个让游戏更简单。难度带只压下限、没有上限。这套闸门能证明“不至于没法玩”，不能证明“好玩”。",
    value: "Known blind spots, not hidden: 11 of 23 mutants were not caught by the gates — 7 make the game kill you faster, 4 make it easier. The difficulty band only has a floor, no ceiling. These gates prove 'not unplayable', not 'fun'. The 52-point 0.5B run is a single historical record; the N=5 retest is 0/5, and is not used as passing evidence.",
  },
  {
    find: "给 0.5B–3B：只写声明式规格，固定 arena 引擎",
    key: "给 0.5B–3B：只写声明式规格，固定 arena 引擎。六步闭环，27 局三画像试玩，10 项硬闸门，最多 4 轮有界修复。",
    value: "For 0.5B–3B: write the declarative spec only; arena and side-scrolling parkour are two real runtimes, tower defense / bullet-hell are templates + contracts. Six-step loop, 27 runs across three personas, 10 + 8 hard gates, up to 4 bounded repair rounds.",
  },
];

const changedKeys = [];
for (const pair of i18nPairs) {
  const key = Object.keys(text).find((k) => k.includes(pair.find));
  if (!key) {
    console.warn(`[i18n] MISS · ${pair.find}`);
    continue;
  }
  delete text[key];
  text[pair.key] = pair.value;
  changedKeys.push(pair.key);
}
dict.text = text;
html = html.replace(i18nRe, `$1${JSON.stringify(dict)}$3`);

/* ---------- 7. 写盘 ---------- */

fs.writeFileSync(OUT, html, "utf8");
const bytes = Buffer.byteLength(html, "utf8");
const hash = crypto.createHash("sha256").update(html).digest("hex").slice(0, 16);
const report = {
  source: SRC,
  output: OUT,
  originalBytes,
  outputBytes: bytes,
  sha256_16: hash,
  embedded: {
    parkourScreenshotKB: Math.round(read(SHOT).length / 1024),
    parkourHtmlKB: Math.round(read(PARKOUR).length / 1024),
    skillKB: Math.round(read(SKILL).length / 1024),
  },
  i18nChangedKeys: changedKeys,
};
fs.writeFileSync(path.join(ROOT, "page", "BUILD-4.1.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
