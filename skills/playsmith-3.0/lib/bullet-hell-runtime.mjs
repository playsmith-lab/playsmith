/**
 * bullet-hell-runtime.mjs — 确定性弹幕/生存运行时（PLAYSMITH 4.1 · 第 4 品类）
 *
 * 原则与 parkour-runtime / arena-runtime 相同：
 *   - 固定步长 1/60，纯逻辑状态机，不碰 DOM、不联网、不用 Math.random；
 *   - 同一份源码既给 Node 闸门（gates-bh.mjs）import，也被原样内联进单文件
 *     HTML 给浏览器玩，"验收说能玩"和"玩家真的能玩"是同一套逻辑；
 *   - 所有随机都来自这一局的 seed：同 seed 必须同指纹，换 seed 必须换指纹。
 *
 * 真人输入与内置 AI 走同一个 tick 接口：botInput(sim) 产出 input，
 * applyInput(sim, input) 消费；页面壳只负责把键盘/鼠标翻译成同样的 input。
 *
 * 纯 Node ≥18，零依赖。
 */

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DT = 1 / 60;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** 可移植距离：用 sqrt(平方和) 而非 Math.hypot，避免不同引擎 libm 尾差累积。 */
const dist = (ax, ay, bx, by) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
const DAMP = Math.pow(0.0015, DT);

/** 小固定种子随机；同一 seed 序列完全一致。 */
export function mulberry32(a) {
  let s = a >>> 0;
  return function rand() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 8 位 FNV 指纹：给"同种子必须一致、换 brief 必须不同"用。 */
export function hashNumbers(nums) {
  let h = 2166136261 >>> 0;
  for (const n of nums) {
    h ^= n >>> 0;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return ("0000000" + h.toString(16)).slice(-8);
}

export function specHash(spec) {
  const s = JSON.stringify(spec);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return ("0000000" + h.toString(16)).slice(-8);
}

/** 默认规格：一局 45 秒的弹幕生存。 */
export function baseSpec() {
  return {
    specVersion: "1.0",
    meta: {
      id: "neon-barrage",
      title: "NEON BARRAGE",
      cn: "霓虹弹幕",
      genre: "bullet-hell",
      tagline: "45 秒，在弹幕里活下来。",
      seed: 42,
      duration: 45,
      palette: "neon",
      intent: "",
    },
    player: {
      hp: 100,
      speed: 268,
      radius: 12,
      iframe: 0.55,
      dash: { impulse: 440, cd: 1.6, time: 0.16, iframe: 0.22 },
      fire: { rate: 0.15, speed: 660, dmg: 1, life: 1.1, spread: 0.05 },
    },
    field: { w: VIEW_W, h: VIEW_H, margin: 26 },
    enemy: {
      drone: { hp: 2, speed: 122, radius: 13, dmg: 12, score: 100, fire: { rate: 2.6, speed: 250, dmg: 6, count: 1 } },
      weaver: { hp: 3, speed: 98, radius: 14, dmg: 10, score: 180, fire: { rate: 1.9, speed: 285, dmg: 6, count: 2, spread: 0.3 } },
      boss: { hp: 520, speed: 54, radius: 34, dmg: 22, score: 2000, fire: { rate: 1.5, speed: 235, dmg: 7, count: 14 } },
    },
    spawn: {
      first: 1.0,
      weaverAfter: 12,
      gapEarly: [1.1, 1.6],
      gapLate: [0.7, 1.1],
      lateAfter: 24,
      maxAlive: 14,
      orbChance: 0.12,
    },
    boss: { at: 28 },
  };
}

function num(v, d, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return d;
  return clamp(n, lo, hi);
}

/** 规格落地：把外部传进来的值压回可用区间，缺什么补什么。 */
export function compile(raw = {}) {
  const base = baseSpec();
  const spec = {
    ...base,
    ...raw,
    meta: { ...base.meta, ...(raw.meta || {}) },
    player: { ...base.player, ...(raw.player || {}) },
    field: { ...base.field, ...(raw.field || {}) },
    enemy: { ...base.enemy, ...(raw.enemy || {}) },
    spawn: { ...base.spawn, ...(raw.spawn || {}) },
    boss: { ...base.boss, ...(raw.boss || {}) },
  };
  spec.meta.genre = "bullet-hell";
  spec.meta.duration = num(spec.meta.duration, 45, 30, 60);
  spec.meta.seed = Math.round(num(spec.meta.seed, 42, 1, 1e9));
  spec.player.hp = Math.round(num(spec.player.hp, 100, 40, 300));
  spec.player.speed = num(spec.player.speed, 268, 160, 420);
  spec.player.radius = Math.round(num(spec.player.radius, 12, 8, 22));
  spec.player.fire.rate = num(spec.player.fire.rate, 0.15, 0.07, 0.4);
  spec.player.fire.speed = num(spec.player.fire.speed, 660, 380, 1100);
  spec.player.fire.dmg = Math.round(num(spec.player.fire.dmg, 1, 1, 6));
  spec.boss.at = num(spec.boss.at, 28, 15, 55);
  spec.spawn.maxAlive = Math.round(num(spec.spawn.maxAlive, 14, 6, 24));
  return spec;
}

/** 生成一局的初始状态。seed 覆盖 spec.meta.seed；RNG 全部来自这一局。 */
export function createSim(spec, opts = {}) {
  const seed = (opts.seed == null ? spec.meta.seed : opts.seed) >>> 0;
  const s = compile(spec);
  const sim = {
    spec: s,
    seed,
    t: 0,
    tick: 0,
    phase: "playing", // playing | won | dead
    score: 0,
    kills: 0,
    shots: 0,
    hits: 0,
    combo: 1,
    streak: 0,
    comboT: 0,
    player: {
      x: s.field.w / 2,
      y: s.field.h - 150,
      vx: 0,
      vy: 0,
      aim: -Math.PI / 2,
      hp: s.player.hp,
      iframe: 0,
      dashCd: 0,
      dashT: 0,
      dashIframe: 0,
      fireCd: 0,
    },
    enemies: [],
    bullets: [],
    ebullets: [],
    orbs: [],
    fx: [],
    spawnT: s.spawn.first,
    boss: null,
    bossSpawned: false,
    shake: 0,
    flash: 0,
    trace: [],
    rng: mulberry32(seed),
    botRand: mulberry32((seed ^ 0x51ab9c3d) >>> 0),
    nextId: 1,
  };
  return sim;
}

/* ---------------- 输入 ---------------- */

/** 内置 AI：走位躲弹 + 瞄最近目标 + 险况冲刺。返回与真人相同的 input。 */
export function botInput(sim) {
  const p = sim.player;
  const rng = sim.botRand;

  // 找最近的威胁（敌弹 / 贴脸敌机）
  let threat = null;
  let td = Infinity;
  for (const b of sim.ebullets) {
    const d = dist(b.x, b.y, p.x, p.y);
    if (d < td) { td = d; threat = { x: b.x, y: b.y, vx: b.vx, vy: b.vy }; }
  }
  for (const e of sim.enemies) {
    const d = dist(e.x, e.y, p.x, p.y);
    if (d < td) { td = d; threat = { x: e.x, y: e.y, vx: 0, vy: 0 }; }
  }

  let mx = 0, my = 0;
  const cx = sim.spec.field.w / 2;
  const cy = sim.spec.field.h / 2;

  if (threat && td < 150) {
    // 远离威胁；若弹丸有速度，沿其垂直方向切走更稳
    const dx = p.x - threat.x;
    const dy = p.y - threat.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    mx = dx / d; my = dy / d;
    if (threat.vx || threat.vy) {
      const sp = Math.sqrt(threat.vx * threat.vx + threat.vy * threat.vy) || 1;
      const px = -threat.vy / sp, py = threat.vx / sp;
      mx = mx * 0.6 + px * 0.8;
      my = my * 0.6 + py * 0.8;
    }
  } else {
    // 没威胁时绕中心做小幅度环绕，避免站在一条直线上吃弹幕
    const a = sim.t * 0.55 + p.x * 0.001;
    mx = Math.cos(a) * 0.55 + (cx - p.x) * 0.0012;
    my = Math.sin(a) * 0.55 + (cy - p.y) * 0.0012;
  }
  const ml = Math.sqrt(mx * mx + my * my);
  if (ml > 1) { mx /= ml; my /= ml; }

  // 瞄准最近敌机；没有就朝上方
  let aim = p.aim;
  let near = null, nd = Infinity;
  for (const e of sim.enemies) {
    const d = dist(e.x, e.y, p.x, p.y);
    if (d < nd) { nd = d; near = e; }
  }
  if (near) aim = Math.atan2(near.y - p.y, near.x - p.x);

  // 险况冲刺：威胁压到近身且冷却好
  let dash = false;
  if (td < 72 && p.dashCd <= 0) dash = true;

  // 偶尔随机微调，避免 AI 轨迹完全对称被弹幕预判
  if (rng() < 0.06) { mx += (rng() - 0.5) * 0.5; my += (rng() - 0.5) * 0.5; }

  return { mx, my, aim, dash, fire: true };
}

export function applyInput(sim, input) {
  const p = sim.player;
  const S = sim.spec.player;
  const inp = input || { mx: 0, my: 0, aim: p.aim, dash: false, fire: true };

  if (inp.aim != null) p.aim = inp.aim;

  let mx = clamp(inp.mx || 0, -1, 1);
  let my = clamp(inp.my || 0, -1, 1);
  const ml = Math.sqrt(mx * mx + my * my);
  if (ml > 1) { mx /= ml; my /= ml; }

  const accel = 1500;
  p.vx += mx * accel * DT;
  p.vy += my * accel * DT;
  p.vx *= DAMP;
  p.vy *= DAMP;
  const v = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
  if (v > S.speed) { p.vx = (p.vx / v) * S.speed; p.vy = (p.vy / v) * S.speed; }

  // 冲刺：短时间高速 + 无敌帧
  if (inp.dash && p.dashCd <= 0) {
    const dir = ml > 0.1 ? { x: mx, y: my } : { x: Math.cos(p.aim), y: Math.sin(p.aim) };
    p.vx = dir.x * S.dash.impulse;
    p.vy = dir.y * S.dash.impulse;
    p.dashT = S.dash.time;
    p.dashCd = S.dash.cd;
    p.dashIframe = S.dash.iframe;
    sim.fx.push({ kind: "dash", x: p.x, y: p.y, vx: 0, vy: 0, life: 0.25, max: 0.25, size: 18, color: [0.4, 0.9, 1] });
  }
  if (p.dashCd > 0) p.dashCd -= DT;
  if (p.dashT > 0) p.dashT -= DT;
  if (p.dashIframe > 0) p.dashIframe -= DT;

  p.x += p.vx * DT;
  p.y += p.vy * DT;
  const f = sim.spec.field;
  p.x = clamp(p.x, f.margin, f.w - f.margin);
  p.y = clamp(p.y, f.margin, f.h - f.margin);

  // 开火（自动）
  p.fireCd -= DT;
  if (inp.fire !== false && p.fireCd <= 0) {
    const spread = (sim.rng() - 0.5) * 2 * S.fire.spread;
    const a = p.aim + spread;
    sim.bullets.push({
      x: p.x + Math.cos(p.aim) * (S.radius + 4),
      y: p.y + Math.sin(p.aim) * (S.radius + 4),
      vx: Math.cos(a) * S.fire.speed,
      vy: Math.sin(a) * S.fire.speed,
      life: S.fire.life,
      dmg: S.fire.dmg,
    });
    sim.shots += 1;
    p.fireCd = S.fire.rate;
  }
}

/* ---------------- 生成 / 战斗 ---------------- */

function edgeSpawn(sim) {
  const f = sim.spec.field;
  const r = sim.rng();
  const side = Math.floor(r * 4);
  const m = f.margin + 10;
  let x, y;
  if (side === 0) { x = m + r * (f.w - m * 2); y = m; }
  else if (side === 1) { x = f.w - m; y = m + r * (f.h - m * 2); }
  else if (side === 2) { x = m + r * (f.w - m * 2); y = f.h - m; }
  else { x = m; y = m + r * (f.h - m * 2); }
  return { x, y };
}

function spawnEnemy(sim, kind, x, y) {
  const E = sim.spec.enemy[kind];
  const e = {
    id: sim.nextId++,
    kind,
    x, y,
    vx: 0, vy: 0,
    hp: E.hp,
    maxHp: E.hp,
    r: E.radius,
    speed: E.speed,
    dmg: E.dmg,
    score: E.score,
    cool: E.fire.rate * (0.6 + sim.rng() * 0.8),
    phase: sim.rng() * Math.PI * 2,
    flash: 0,
    boss: kind === "boss",
  };
  sim.enemies.push(e);
  if (kind === "boss") sim.boss = e;
  return e;
}

function spawnWave(sim) {
  const sp = sim.spec.spawn;
  const alive = sim.enemies.length;
  if (alive >= sp.maxAlive) return;
  const late = sim.t >= sp.lateAfter;
  const gap = late ? sp.gapLate : sp.gapEarly;
  const kind = sim.t >= sp.weaverAfter && sim.rng() < 0.4 ? "weaver" : "drone";
  const pos = edgeSpawn(sim);
  spawnEnemy(sim, kind, pos.x, pos.y);
  sim.spawnT = gap[0] + sim.rng() * (gap[1] - gap[0]);
}

function burst(sim, x, y, color, n, speed, size) {
  for (let i = 0; i < n; i += 1) {
    if (sim.fx.length > 220) sim.fx.shift();
    const a = sim.rng() * Math.PI * 2;
    const s = (0.3 + sim.rng()) * speed;
    sim.fx.push({
      kind: "burst",
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0,
      max: 0.3 + sim.rng() * 0.35,
      size: (size || 5) * (0.7 + sim.rng()),
      color,
    });
  }
}

function killEnemy(sim, e, idx) {
  sim.kills += 1;
  if (sim.comboT > 0) sim.streak += 1; else sim.streak = 1;
  sim.combo = Math.min(8, 1 + Math.floor(sim.streak / 4));
  sim.comboT = 2.6;
  sim.score += e.score * sim.combo;
  const col = e.boss ? [1, 0.35, 0.75] : e.kind === "weaver" ? [1, 0.62, 0.25] : [1, 0.32, 0.55];
  burst(sim, e.x, e.y, col, e.boss ? 42 : 14, e.boss ? 260 : 150, e.boss ? 9 : 5);
  if (e.boss) {
    sim.boss = null;
    sim.shake = 1;
    sim.flash = 0.4;
  } else {
    sim.shake = Math.max(sim.shake, 0.25);
  }
  // 概率掉回血 orb
  if (!e.boss && sim.rng() < sim.spec.spawn.orbChance) {
    sim.orbs.push({ x: e.x, y: e.y, life: 10, phase: sim.rng() * Math.PI * 2 });
  }
  sim.enemies.splice(idx, 1);
}

function damagePlayer(sim, amount) {
  const p = sim.player;
  if (sim.phase !== "playing") return;
  if (p.iframe > 0 || p.dashIframe > 0) return;
  p.hp -= amount;
  p.iframe = sim.spec.player.iframe;
  sim.flash = 1;
  sim.shake = Math.max(sim.shake, 0.55);
  burst(sim, p.x, p.y, [1, 0.3, 0.35], 10, 160, 5);
  if (p.hp <= 0) {
    p.hp = 0;
    sim.phase = "dead";
  }
}

function enemyFire(sim, e) {
  const p = sim.player;
  const E = sim.spec.enemy[e.kind];
  const fx = E.fire;
  if (!fx) return;
  const base = Math.atan2(p.y - e.y, p.x - e.x);
  if (e.boss) {
    // 扇形弹幕 + 随时间旋转
    const n = fx.count;
    for (let k = 0; k < n; k += 1) {
      const a = base + (k / n - 0.5) * 1.5 + sim.t * 0.25;
      sim.ebullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * fx.speed, vy: Math.sin(a) * fx.speed, life: 3.4, dmg: fx.dmg, r: 6 });
    }
  } else if (fx.count > 1) {
    for (let k = 0; k < fx.count; k += 1) {
      const off = (k - (fx.count - 1) / 2) * (fx.spread || 0.25);
      sim.ebullets.push({ x: e.x, y: e.y, vx: Math.cos(base + off) * fx.speed, vy: Math.sin(base + off) * fx.speed, life: 2.4, dmg: fx.dmg, r: 5 });
    }
  } else {
    sim.ebullets.push({ x: e.x, y: e.y, vx: Math.cos(base) * fx.speed, vy: Math.sin(base) * fx.speed, life: 2.4, dmg: fx.dmg, r: 5 });
  }
}

/** 推进一步。dt 固定 1/60；input 缺省走内置 AI。 */
export function stepGame(sim, dt = DT, input) {
  if (sim.phase !== "playing") return sim;
  const p = sim.player;
  const S = sim.spec;

  sim.tick += 1;
  sim.t += dt;

  if (p.iframe > 0) p.iframe -= dt;
  if (sim.comboT > 0) sim.comboT -= dt; else { sim.streak = 0; sim.combo = 1; }

  applyInput(sim, input == null ? botInput(sim) : input);

  // 刷怪
  sim.spawnT -= dt;
  if (sim.spawnT <= 0) spawnWave(sim);
  if (!sim.bossSpawned && sim.t >= S.boss.at) {
    sim.bossSpawned = true;
    spawnEnemy(sim, "boss", S.field.w / 2, 130);
    sim.shake = Math.max(sim.shake, 0.5);
  }

  // 敌机行为
  for (let i = sim.enemies.length - 1; i >= 0; i -= 1) {
    const e = sim.enemies[i];
    if (e.flash > 0) e.flash -= dt;
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;

    if (e.boss) {
      // 悬停在上方，缓慢横向漂移
      const tx = S.field.w / 2 + Math.sin(sim.t * 0.5) * 220;
      const ty = 150;
      e.vx += ((tx - e.x) * 1.4 - e.vx) * 2.2 * dt;
      e.vy += ((ty - e.y) * 1.4 - e.vy) * 2.2 * dt;
      e.cool -= dt;
      if (e.cool <= 0) { e.cool = S.enemy.boss.fire.rate; enemyFire(sim, e); sim.shake = Math.max(sim.shake, 0.3); }
    } else if (e.kind === "weaver") {
      // 环绕玩家
      const ang = Math.atan2(dy, dx) + Math.PI / 2;
      const want = 250;
      const radial = d > want ? 1 : -0.6;
      e.vx = Math.cos(ang) * e.speed * 0.9 + (dx / d) * e.speed * 0.5 * radial;
      e.vy = Math.sin(ang) * e.speed * 0.9 + (dy / d) * e.speed * 0.5 * radial;
      e.cool -= dt;
      if (e.cool <= 0 && d < 460) { e.cool = S.enemy.weaver.fire.rate; enemyFire(sim, e); }
    } else {
      // 直扑玩家，带一点正弦摆动
      e.phase += dt * 2.2;
      const wob = Math.sin(e.phase) * 0.35;
      e.vx = (dx / d) * e.speed + (-dy / d) * wob * e.speed;
      e.vy = (dy / d) * e.speed + (dx / d) * wob * e.speed;
      e.cool -= dt;
      if (e.cool <= 0 && d < 420) { e.cool = S.enemy.drone.fire.rate; enemyFire(sim, e); }
    }
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    const f = S.field;
    e.x = clamp(e.x, f.margin, f.w - f.margin);
    e.y = clamp(e.y, f.margin, f.h - f.margin);

    // 贴脸撞玩家
    if (d < e.r + S.player.radius) {
      damagePlayer(sim, e.dmg);
      const push = (e.r + S.player.radius - d) + 0.01;
      e.x -= (dx / d) * push * 0.3;
      e.y -= (dy / d) * push * 0.3;
    }
  }

  // 玩家子弹
  for (let i = sim.bullets.length - 1; i >= 0; i -= 1) {
    const b = sim.bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    const f = S.field;
    if (b.life <= 0 || b.x < f.margin - 20 || b.x > f.w - f.margin + 20 || b.y < f.margin - 20 || b.y > f.h - f.margin + 20) {
      sim.bullets.splice(i, 1);
      continue;
    }
    let hit = false;
    for (let j = sim.enemies.length - 1; j >= 0; j -= 1) {
      const e = sim.enemies[j];
      const rr = e.r + 5;
      if (dist(b.x, b.y, e.x, e.y) < rr) {
        e.hp -= b.dmg;
        e.flash = 0.12;
        sim.hits += 1;
        burst(sim, b.x, b.y, [0.6, 1, 1], 3, 120, 3);
        if (e.hp <= 0) killEnemy(sim, e, j);
        hit = true;
        break;
      }
    }
    if (hit) sim.bullets.splice(i, 1);
  }

  // 敌弹
  for (let i = sim.ebullets.length - 1; i >= 0; i -= 1) {
    const b = sim.ebullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    const f = S.field;
    if (b.life <= 0 || b.x < f.margin - 24 || b.x > f.w - f.margin + 24 || b.y < f.margin - 24 || b.y > f.h - f.margin + 24) {
      sim.ebullets.splice(i, 1);
      continue;
    }
    if (dist(b.x, b.y, p.x, p.y) < b.r + S.player.radius - 3) {
      damagePlayer(sim, b.dmg);
      sim.ebullets.splice(i, 1);
    }
  }

  // 回血 orb
  for (let i = sim.orbs.length - 1; i >= 0; i -= 1) {
    const o = sim.orbs[i];
    o.life -= dt;
    o.phase += dt * 3;
    const d = dist(o.x, o.y, p.x, p.y);
    if (d < 120) { o.x += (p.x - o.x) * 3 * dt; o.y += (p.y - o.y) * 3 * dt; }
    if (d < S.player.radius + 10) {
      p.hp = Math.min(S.player.hp, p.hp + 14);
      burst(sim, p.x, p.y, [0.4, 1, 0.6], 10, 130, 4);
      sim.orbs.splice(i, 1);
    } else if (o.life <= 0) {
      sim.orbs.splice(i, 1);
    }
  }

  // 粒子
  for (let i = sim.fx.length - 1; i >= 0; i -= 1) {
    const fx = sim.fx[i];
    fx.life += dt;
    if (fx.life >= fx.max) { sim.fx.splice(i, 1); continue; }
    fx.x += fx.vx * dt;
    fx.y += fx.vy * dt;
    fx.vx *= 1 - 2.4 * dt;
    fx.vy *= 1 - 2.4 * dt;
  }

  if (sim.shake > 0) sim.shake = Math.max(0, sim.shake - dt * 2.4);
  if (sim.flash > 0) sim.flash = Math.max(0, sim.flash - dt * 3.2);

  // 胜负
  if (sim.phase === "playing" && sim.t >= S.meta.duration) {
    sim.phase = "won";
    sim.score += Math.max(0, Math.round((S.meta.duration - sim.t) * 2));
  }

  if (sim.tick % 12 === 0) {
    sim.trace.push(((Math.round(p.x) * 7 + Math.round(p.y) * 13 + sim.kills * 131 + sim.tick) % 65536) >>> 0);
  }
  return sim;
}

/* ---------------- 指纹 / 探针 / 跑局 ---------------- */

export function stateHash(sim) {
  const p = sim.player;
  const nums = [
    Math.round(p.hp * 10),
    Math.round(sim.t * 1000),
    sim.score,
    Math.round(p.x * 10),
    Math.round(p.y * 10),
    sim.kills,
    sim.shots,
    sim.hits,
    sim.enemies.length,
    sim.bullets.length,
    sim.ebullets.length,
  ];
  for (let i = 0; i < Math.min(sim.enemies.length, 12); i += 1) {
    nums.push(Math.round(sim.enemies[i].x * 10), Math.round(sim.enemies[i].y * 10), sim.enemies[i].hp);
  }
  for (const n of sim.trace) nums.push(n);
  return hashNumbers(nums);
}

export function probeState(sim) {
  const p = sim.player;
  return {
    phase: sim.phase,
    t: +sim.t.toFixed(3),
    hp: Math.round(p.hp),
    maxHp: sim.spec.player.hp,
    score: sim.score,
    kills: sim.kills,
    shots: sim.shots,
    hits: sim.hits,
    combo: sim.combo,
    enemies: sim.enemies.length,
    ebullets: sim.ebullets.length,
    x: +p.x.toFixed(2),
    y: +p.y.toFixed(2),
    aim: +p.aim.toFixed(3),
    boss: !!sim.boss,
    seed: sim.seed,
    hash: stateHash(sim),
    ticks: sim.tick,
  };
}

/** 自动跑一局。opts.maxTime 可截断（难度标定用）。 */
export function runGame(spec, seed, opts = {}) {
  const sim = createSim(spec, { seed });
  const maxT = opts.maxTime || sim.spec.meta.duration;
  let guard = 0;
  while (sim.phase === "playing" && sim.t < maxT && guard < 60 * 320) {
    stepGame(sim, DT, botInput(sim));
    guard += 1;
  }
  if (sim.phase === "playing") { sim.phase = sim.t >= sim.spec.meta.duration ? "won" : sim.phase; }
  return {
    seed: sim.seed,
    phase: sim.phase,
    time: +sim.t.toFixed(2),
    x: Math.round(sim.player.x),
    y: Math.round(sim.player.y),
    hp: Math.round(sim.player.hp),
    score: sim.score,
    kills: sim.kills,
    shots: sim.shots,
    hits: sim.hits,
    enemies: sim.enemies.length,
    hash: stateHash(sim),
    steps: sim.tick,
  };
}

export function seeds(base = 42, count = 5) {
  const list = [11, 42, 77, 104, 135, 166, 197, 228, 259];
  return list.map((s) => s + (base - 42)).slice(0, count);
}

/* ------------------------------------------------------------------ *
 * brief → 弹幕生存规格
 * 只解析能落到字段上的诉求；解析不到的不硬编，记进 meta.intent。
 * ------------------------------------------------------------------ */

function pickNumber(text, unitWords, fallback, lo, hi) {
  for (const w of unitWords) {
    const m = text.match(new RegExp(`(\\d+)\\s*${w}`));
    if (m) return clamp(Number(m[1]), lo, hi);
  }
  return fallback;
}

export function briefToSpec(brief, opts = {}) {
  const text = String(brief || "");
  const spec = baseSpec();
  const seed = opts.seed || (specHash({ b: text }).slice(-6) | 0) || 42;

  const secs = text.match(/(\d+)\s*秒/);
  let duration = 45;
  if (secs) duration = clamp(Number(secs[1]), 30, 60);

  const hp = /血厚|高血量|硬核/.test(text) ? 140 : /脆皮|低血量/.test(text) ? 70 : 100;
  const bossAt = pickNumber(text, ["boss在", "首领在", "boss"], 28, 15, 55);
  const aggro = /密集|高密度|满屏弹幕/.test(text);

  spec.meta.seed = seed;
  spec.meta.duration = duration;
  spec.meta.intent = text;
  spec.meta.id = "neon-barrage";
  spec.meta.title = "NEON BARRAGE";
  spec.meta.cn = "霓虹弹幕";
  spec.player.hp = hp;
  spec.boss.at = bossAt;
  if (aggro) {
    spec.spawn.gapEarly = [0.8, 1.2];
    spec.spawn.gapLate = [0.5, 0.85];
  }
  return compile(spec);
}
