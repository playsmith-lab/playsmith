/**
 * parkour-runtime.mjs — 确定性横版跑酷运行时（PLAYSMITH 3.1）
 *
 * 为什么单独写一份：
 *   3.0 只有 arena 一份运行时，任何 brief 都被压进竞技场。跑酷需要的是
 *   水平位移、跳跃弧线、加速带、落地冲击这些 arena 里根本没有的状态，
 *   在旧运行时里加开关只会得到一份两边都不像的东西。
 *
 * 这一份的原则和 arena 相同：
 *   - 固定步长 1/60，纯函数式状态机，不碰 DOM、不联网、不用 Math.random；
 *   - 同一份源码既给 Node 跑闸门，也被原样内联进单文件 HTML 给浏览器玩，
 *     所以"验收说能玩"和"玩家真的能玩"是同一套逻辑；
 *   - 所有随机都来自 spec.meta.seed，换 seed 必须换指纹。
 *
 * 纯 Node ≥18，零依赖。
 */

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DT = 1 / 60;
export const PERSONAS = ["rookie", "veteran", "chaos"];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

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

/** 默认规格：一句普通的跑酷 brief 也能落到一份能跑的关卡。 */
export function baseSpec() {
  return {
    specVersion: "1.0",
    meta: {
      id: "neon-run",
      title: "NEON RUN",
      cn: "霓虹疾行",
      genre: "platformer",
      tagline: "在雨夜的霓虹城里跑到终点。",
      seed: 42,
      duration: 90,
      palette: "neon-rain",
      intent: "",
    },
    player: {
      hp: 100,
      speed: 330,
      jump: 780,
      gravity: 2400,
      halfW: 13,
      halfH: 20,
      coyote: 0.09,
      buffer: 0.12,
      dash: { impulse: 260, cd: 1.0 },
      iframe: 0.9,
    },
    level: {
      length: 5200,
      gapMin: 100,
      gapMax: 168,
      platMin: 190,
      platMax: 330,
      stepDown: 96,
      stepUp: 84,
      pads: 4,
      padPower: 1.85,
      coins: 24,
      drones: 4,
      groundBase: 560,
    },
    rules: {
      landImpact: { minVy: 880, shake: 8, dust: 12 },
      boost: { time: 0.5, cd: 0.8 },
    },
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
    level: { ...base.level, ...(raw.level || {}) },
    rules: {
      ...base.rules,
      ...(raw.rules || {}),
      landImpact: { ...base.rules.landImpact, ...(raw.rules?.landImpact || {}) },
      boost: { ...base.rules.boost, ...(raw.rules?.boost || {}) },
    },
  };
  const L = spec.level;
  L.length = Math.round(num(L.length, 5200, 1800, 12000));
  L.gapMin = Math.round(num(L.gapMin, 110, 80, 200));
  L.gapMax = Math.round(num(L.gapMax, 185, L.gapMin + 10, 200));
  L.platMin = Math.round(num(L.platMin, 170, 160, 400));
  L.platMax = Math.round(num(L.platMax, 320, L.platMin + 20, 600));
  L.stepDown = Math.round(num(L.stepDown, 120, 60, 160));
  L.stepUp = Math.round(num(L.stepUp, 100, 60, 120));
  L.pads = Math.round(num(L.pads, 4, 0, 12));
  L.coins = Math.round(num(L.coins, 24, 0, 80));
  L.drones = Math.round(num(L.drones, 4, 0, 12));
  L.padPower = num(L.padPower, 1.85, 1.2, 3);
  L.groundBase = Math.round(num(L.groundBase, 560, 480, 620));
  spec.player.speed = num(spec.player.speed, 330, 200, 520);
  spec.player.jump = num(spec.player.jump, 780, 560, 980);
  spec.player.gravity = num(spec.player.gravity, 2400, 1600, 3200);
  spec.player.hp = Math.round(num(spec.player.hp, 100, 30, 300));
  spec.meta.duration = num(spec.meta.duration, 90, 20, 300);
  spec.meta.seed = Math.round(num(spec.meta.seed, 42, 1, 1e9));
  spec.meta.genre = "platformer";
  return spec;
}

/**
 * 由 seed 生成关卡。结构写死在三段式里（起跳台 → 连续平台 → 终点台），
 * 参数只影响间距、高度、加速带与收集物，不影响"能不能通关"这件事本身。
 */
export function buildLevel(spec, seed = spec.meta.seed) {
  const L = spec.level;
  // 关卡随机来自"这一局的 seed"：换种子必须换关卡，同一 seed 必须一模一样。
  const rand = mulberry32((seed ^ 0x9e3779b9) >>> 0);
  const baseY = L.groundBase;
  const platforms = [{ x: 0, y: baseY, w: 700, h: 240, kind: "start" }];
  let x = 700;
  let y = baseY;
  let i = 0;

  while (x < L.length - 420) {
    const gap = L.gapMin + rand() * (L.gapMax - L.gapMin);
    x += gap;
    const w = L.platMin + rand() * (L.platMax - L.platMin);
    const drift = (rand() * 2 - 1) * L.stepDown;
    const nextY = clamp(y + drift, baseY - 200, baseY + 40);
    // 只允许向上跨一步；向下随便掉，但不超过 stepDown，避免出现"跳不上去也掉不死"的台阶。
    y = nextY < y ? Math.max(nextY, y - L.stepUp) : nextY;
    platforms.push({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: 240, kind: "plat" });
    x += w;
    i += 1;
  }

  // 终点台：接在最后一块之后，保证有一段完整的助跑。
  const goalX = L.length - 120;
  platforms.push({ x: Math.round(x), y: Math.round(y), w: Math.max(320, goalX - x + 120), h: 240, kind: "goal" });

  // 加速带：从第 2 块台子开始，按数量均匀铺，避开起点与终点台。
  const pads = [];
  const mid = platforms.filter((p) => p.kind === "plat");
  if (mid.length && L.pads > 0) {
    const step = Math.max(1, Math.floor(mid.length / L.pads));
    for (let k = 0; k < L.pads; k += 1) {
      const p = mid[Math.min(mid.length - 1, 1 + k * step)];
      if (!p) break;
      pads.push({ x: Math.round(p.x + Math.min(72, p.w * 0.3)), y: p.y, w: 96, power: L.padPower });
    }
  }

  // 金币：缺口上方一段抛物线 + 平台上方零散几枚。
  const coins = [];
  const totalGaps = platforms.length - 1;
  const perGap = totalGaps > 0 ? Math.max(1, Math.round(L.coins / totalGaps)) : 0;
  for (let k = 1; k < platforms.length && coins.length < L.coins; k += 1) {
    const a = platforms[k - 1];
    const b = platforms[k];
    const gx = a.x + a.w;
    const gw = b.x - gx;
    const top = Math.min(a.y, b.y);
    for (let j = 0; j < perGap && coins.length < L.coins; j += 1) {
      const t = (j + 0.5) / perGap;
      coins.push({
        x: Math.round(gx + gw * t),
        y: Math.round(top - 74 - Math.sin(Math.PI * t) * 46),
        got: false,
      });
    }
    if (coins.length < L.coins && b.kind === "plat") {
      coins.push({ x: Math.round(b.x + b.w * 0.7), y: Math.round(b.y - 54), got: false });
    }
  }

  // 无人机：在平台中段上方巡航，上下摆动，撞到扣血。
  // 放在中段而不是随机比例处：贴着缺口放会正好卡在跳跃弧线上，
  // 一撞就把玩家打回缺口（实测死点 3794）。
  const drones = [];
  for (let k = 0; k < L.drones; k += 1) {
    const t = (k + 1) / (L.drones + 1);
    const host = platforms[Math.min(platforms.length - 2, 1 + Math.floor((platforms.length - 2) * t))];
    drones.push({
      x: Math.round(host.x + host.w * 0.5),
      y: Math.round(host.y - 170),
      baseY: Math.round(host.y - 170),
      amp: 36 + Math.round(rand() * 22),
      speed: 1.1 + rand() * 0.7,
      phase: rand() * Math.PI * 2,
      r: 20,
    });
  }

  const goal = { x: goalX, y: platforms[platforms.length - 1].y, w: 60, h: 120 };

  return { platforms, pads, coins, drones, goal, length: L.length };
}

export function createState(spec, persona = "veteran", seed = spec.meta.seed) {
  const level = buildLevel(spec, seed);
  const start = level.platforms[0];
  return {
    spec,
    level,
    persona,
    seed,
    t: 0,
    tick: 0,
    status: "running",
    time: 0,
    player: {
      x: 120,
      y: start.y,
      vx: 0,
      vy: 0,
      onGround: true,
      hp: spec.player.hp,
      facing: 1,
      iframe: 0,
      coyote: 0,
      buffer: 0,
      jumpHeld: false,
      dashCd: 0,
      dashT: 0,
    },
    boostT: 0,
    boostCd: 0,
    coins: 0,
    score: 0,
    boosts: 0,
    jumps: 0,
    hits: 0,
    impacts: [],
    softLandings: 0,
    maxVy: 0,
    maxSpeed: 0,
    stuckTicks: 0,
    maxStuckTicks: 0,
    lastX: 120,
    trace: [],
    fx: [],
    shake: 0,
    botRand: mulberry32((seed * 2654435761 + persona.length * 97) >>> 0),
    rng: null,
  };
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/** 脚下有没有可站的台面；返回台面对象或 null。 */
export function groundAt(level, x, feetY, tol = 8) {
  for (const p of level.platforms) {
    if (x >= p.x && x <= p.x + p.w && Math.abs(p.y - feetY) <= tol) return p;
  }
  return null;
}

/** 前方 look 像素内有没有落点（含更低的台面）。 */
export function groundAhead(level, x, feetY, look) {
  for (const p of level.platforms) {
    if (x + look >= p.x && x + look <= p.x + p.w && p.y >= feetY - 240 && p.y <= feetY + 260) return p;
  }
  return null;
}

function nearestDrone(level, x, y) {
  let best = null;
  let bd = Infinity;
  for (const d of level.drones) {
    const dd = Math.hypot(d.x - x, d.y - y);
    if (dd < bd) {
      bd = dd;
      best = d;
    }
  }
  return { drone: best, dist: bd };
}

/**
 * 三画像的输入。画像只改"看不看得见、来不来得及"，不改物理，
 * 所以同一份规格下三画像的差别是可解释的。
 */
export function botInput(st) {
  const s = st.spec;
  const p = st.player;
  const L = st.level;
  const persona = st.persona;
  const rand = st.botRand;

  // 起跳点必须贴着台沿：提前 130px 起跳，落点还在缺口里（实测 veteran 死在 861px）。
  // 画像差别放在"反应距离"和"偶尔失误"上，不放在物理上。
  const edgeLead = persona === "veteran" ? 26 : persona === "rookie" ? 9 : 18;
  const here = groundAt(L, p.x, p.y, 14);
  const edge = here ? here.x + here.w - p.x : 999;
  // 要看台沿之外有没有地，而不是看脚下 10px —— 那还是当前这块台子。
  const beyondX = here ? here.x + here.w + 6 : p.x + 20;
  const lipClear = !groundAhead(L, beyondX, p.y, 26);
  const drone = nearestDrone(L, p.x, p.y - 20);
  // 只有无人机真的压到身体高度才躲；它在头顶 150px 处巡航时不要起跳。
  const droneThreat =
    drone.drone &&
    drone.dist < 80 &&
    drone.drone.x > p.x &&
    drone.drone.y > p.y - 62 &&
    drone.drone.y < p.y + 16;
  // 离台沿 120px 以内时，缺口优先：为躲无人机提前起跳会直接落进缺口（实测死点 4515）。
  const nearEdge = !!here && edge < 120;

  let jump = false;
  let right = true;
  let left = false;
  let dash = false;

  if (p.onGround) {
    if (here && edge <= edgeLead && lipClear) jump = true;
    else if (!nearEdge && droneThreat) jump = true;
    if (persona === "chaos" && rand() < 0.05) jump = true;
    if (persona === "rookie" && rand() < 0.035) jump = false;
    if (persona === "rookie" && rand() < 0.04) right = false;
  } else if (persona === "chaos" && rand() < 0.03) {
    dash = true;
  }

  // 老手会在加速带上补一次冲刺，把速度顶到闸门能看见的区间。
  if (persona === "veteran" && p.onGround && st.boostT > 0 && p.dashCd <= 0) dash = true;

  return { right, left, jump, dash };
}

export function applyInput(st, input) {
  const p = st.player;
  const S = st.spec.player;
  const target = input.left ? -S.speed : input.right ? S.speed : 0;

  if (st.boostT > 0) {
    // 加速带期间不主动减速，只保留方向微调。
    if (input.left) p.vx -= 240 * DT;
    if (input.right) p.vx += 240 * DT;
  } else {
    const accel = p.onGround ? 2600 : 1500;
    if (p.vx < target) p.vx = Math.min(target, p.vx + accel * DT);
    else if (p.vx > target) p.vx = Math.max(target, p.vx - accel * DT);
  }
  p.vx = clamp(p.vx, -S.speed * 2.4, S.speed * 2.4);

  if (input.jump && !p.jumpHeld) p.buffer = S.buffer;
  p.jumpHeld = !!input.jump;
  if (p.buffer > 0) p.buffer -= DT;
  if (p.coyote > 0) p.coyote -= DT;

  if (p.buffer > 0 && (p.onGround || p.coyote > 0)) {
    p.vy = -S.jump;
    p.onGround = false;
    p.coyote = 0;
    p.buffer = 0;
    st.jumps += 1;
  }

  if (input.dash && p.dashCd <= 0) {
    p.vx = clamp(p.vx + S.dash.impulse, -S.speed * 2.6, S.speed * 2.6);
    p.dashCd = S.dash.cd;
    p.dashT = 0.12;
  }
  if (p.dashCd > 0) p.dashCd -= DT;
  if (p.dashT > 0) p.dashT -= DT;
}

export function stepGame(st, dt = DT, input) {
  if (st.status !== "running") return st;
  const s = st.spec;
  const p = st.player;
  const L = st.level;

  st.tick += 1;
  st.t += dt;

  if (p.iframe > 0) p.iframe -= dt;
  if (st.boostT > 0) st.boostT -= dt;
  if (st.boostCd > 0) st.boostCd -= dt;

  applyInput(st, input || { right: true, jump: false, dash: false });

  const prevY = p.y;
  const wasGround = p.onGround;
  // 空中速度上限：加速带只在陆地上生效。起跳后把超额速度收回来，
  // 否则一次加速带起跳能飞 500px 以上，直接越过下一整块平台掉进缺口
  //（实测 veteran 在 x=4515 就是这样死的）。
  if (!p.onGround) {
    const cap = s.player.speed * 1.15;
    if (p.vx > cap) p.vx = Math.max(cap, p.vx - 2400 * dt);
    if (p.vx < -cap) p.vx = Math.min(-cap, p.vx + 2400 * dt);
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.vy += s.player.gravity * dt;
  if (p.vy > 1600) p.vy = 1600;
  if (p.vy > st.maxVy) st.maxVy = p.vy;
  p.onGround = false;

  // 竖直解算：只认从上方落到台面。
  for (const plat of L.platforms) {
    const overlapX = p.x + s.player.halfW > plat.x && p.x - s.player.halfW < plat.x + plat.w;
    if (!overlapX) continue;
    if (prevY <= plat.y + 1 && p.y >= plat.y) {
      p.y = plat.y;
      const landingVy = p.vy;
      p.vy = 0;
      p.onGround = true;
      if (!wasGround) {
        if (landingVy > s.rules.landImpact.minVy) {
          st.impacts.push({ t: +st.t.toFixed(2), vy: Math.round(landingVy), x: Math.round(p.x) });
          st.shake = Math.min(s.rules.landImpact.shake, landingVy / 120);
          st.fx.push({ kind: "dust", x: p.x, y: p.y, n: s.rules.landImpact.dust, life: 0.4 });
        } else if (landingVy > 60) {
          st.softLandings += 1;
        }
      }
      break;
    }
  }

  // 水平阻挡：撞到台面侧面就停住，不穿墙。
  if (!p.onGround) {
    for (const plat of L.platforms) {
      const overlapY = p.y > plat.y + 2 && p.y - s.player.halfH * 2 < plat.y + plat.h;
      const overlapX = p.x + s.player.halfW > plat.x && p.x - s.player.halfW < plat.x + plat.w;
      if (!overlapY || !overlapX) continue;
      if (p.vy > 0) continue;
      if (p.x < plat.x) {
        p.x = plat.x - s.player.halfW;
        p.vx = Math.min(0, p.vx);
      } else if (p.x > plat.x + plat.w) {
        p.x = plat.x + plat.w + s.player.halfW;
        p.vx = Math.max(0, p.vx);
      }
    }
  }

  if (p.onGround) p.coyote = s.player.coyote;

  // 加速带
  for (const pad of L.pads) {
    if (st.boostCd > 0) break;
    if (p.onGround && rectsOverlap(p.x - 10, p.y - 6, 20, 14, pad.x, pad.y - 14, pad.w, 16)) {
      p.vx = Math.max(p.vx, s.player.speed * pad.power);
      st.boostT = s.rules.boost.time;
      st.boostCd = s.rules.boost.cd;
      st.boosts += 1;
      st.fx.push({ kind: "boost", x: p.x, y: p.y, life: 0.3 });
    }
  }
  if (Math.abs(p.vx) > st.maxSpeed) st.maxSpeed = Math.abs(p.vx);

  // 金币
  for (const c of L.coins) {
    if (c.got) continue;
    if (Math.hypot(c.x - p.x, c.y - (p.y - 18)) < 30) {
      c.got = true;
      st.coins += 1;
      st.score += 10;
      st.fx.push({ kind: "coin", x: c.x, y: c.y, life: 0.25 });
    }
  }

  // 无人机（按 tick 确定性摆动）
  for (const d of L.drones) {
    d.y = d.baseY + Math.sin(st.tick / 60 * d.speed + d.phase) * d.amp;
    if (p.iframe <= 0 && Math.hypot(d.x - p.x, d.y - (p.y - 18)) < d.r + 16) {
      p.hp -= 16;
      p.iframe = s.player.iframe;
      st.hits += 1;
      // 只减速、轻微上抬，不反向击退：反向会把人直接送回缺口。
      p.vx *= 0.55;
      p.vy = Math.min(p.vy, -120);
      st.shake = 6;
      st.fx.push({ kind: "hit", x: p.x, y: p.y - 18, life: 0.3 });
    }
  }

  // 掉出世界
  if (p.y > 760) {
    st.status = "dead";
    st.time = +st.t.toFixed(2);
    return st;
  }
  if (p.hp <= 0) {
    st.status = "dead";
    st.time = +st.t.toFixed(2);
    return st;
  }
  if (p.x >= L.goal.x) {
    st.status = "win";
    st.time = +st.t.toFixed(2);
    st.score += 100 + Math.max(0, Math.round((s.meta.duration - st.t) * 2));
    return st;
  }
  if (st.t >= s.meta.duration) {
    st.status = "timeout";
    st.time = +st.t.toFixed(2);
    return st;
  }

  // 卡死判定：连续 1 秒横向推进不足 4px 记一次。
  if (Math.abs(p.x - st.lastX) < 4) {
    st.stuckTicks += 1;
    if (st.stuckTicks > st.maxStuckTicks) st.maxStuckTicks = st.stuckTicks;
  } else {
    st.stuckTicks = 0;
  }
  if (st.tick % 60 === 0) st.lastX = p.x;

  if (st.tick % 12 === 0) {
    st.trace.push((Math.round(p.x) * 7 + st.coins * 131 + Math.round(p.y) * 3 + st.tick) % 65536);
  }
  if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 26);
  st.fx = st.fx.filter((f) => (f.life -= dt) > 0);

  return st;
}

export function probeState(st) {
  return {
    t: +st.t.toFixed(2),
    phase: st.status,
    x: Math.round(st.player.x),
    y: Math.round(st.player.y),
    hp: Math.round(st.player.hp),
    coins: st.coins,
    score: st.score,
    boosts: st.boosts,
    impacts: st.impacts.length,
    hash: hashNumbers(st.trace),
  };
}

/** 跑一局。opts.maxTime 可截断（给难度标定用）。 */
export function runGame(spec, persona = "veteran", seed = spec.meta.seed, opts = {}) {
  const st = createState(spec, persona, seed);
  const maxT = opts.maxTime || spec.meta.duration;
  let guard = 0;
  while (st.status === "running" && st.t < maxT && guard < 60 * 320) {
    stepGame(st, DT, botInput(st));
    guard += 1;
  }
  if (st.status === "running") {
    st.status = "timeout";
    st.time = +st.t.toFixed(2);
  }
  return {
    persona,
    seed,
    status: st.status,
    time: st.time,
    x: Math.round(st.player.x),
    length: st.level.length,
    coins: st.coins,
    score: st.score,
    boosts: st.boosts,
    jumps: st.jumps,
    hits: st.hits,
    impacts: st.impacts,
    softLandings: st.softLandings,
    maxVy: Math.round(st.maxVy),
    maxSpeed: Math.round(st.maxSpeed),
    maxStuckTicks: st.maxStuckTicks,
    hp: Math.round(st.player.hp),
    hash: hashNumbers(st.trace),
    samples: st.trace.length,
    steps: st.tick,
  };
}

export function seeds(base = 42, count = 9) {
  const list = [11, 42, 77, 104, 135, 166, 197, 228, 259];
  return list.map((s) => s + (base - 42)).slice(0, count);
}

/* ------------------------------------------------------------------ *
 * brief → 跑酷规格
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

  const mins = text.match(/(\d+)\s*分钟/);
  const secs = text.match(/(\d+)\s*秒/);
  let duration = 90;
  if (mins) duration = clamp(Number(mins[1]) * 60, 30, 240);
  else if (secs) duration = clamp(Number(secs[1]) * 2, 30, 240);

  const padCount = text.includes("加速带") ? pickNumber(text, ["个加速带", "条加速带", "加速带"], 4, 0, 10) : 0;
  const droneCount = /无人机|敌机|飞行怪|障碍/.test(text) ? pickNumber(text, ["个无人机", "架无人机", "个障碍"], 4, 0, 10) : 2;
  const coinCount = /收集|光点|金币|宝石|能量/.test(text) ? pickNumber(text, ["个光点", "个金币", "枚金币"], 26, 6, 60) : 18;

  const rain = /雨夜|下雨|霓虹|赛博|夜色/.test(text);
  const forest = /森林|丛林|自然/.test(text);
  const palette = rain ? "neon-rain" : forest ? "forest" : "neon-rain";

  spec.meta.seed = seed;
  spec.meta.duration = duration;
  spec.meta.palette = palette;
  spec.meta.intent = text;
  spec.meta.id = rain ? "neon-rain-run" : "parkour-run";
  spec.meta.title = rain ? "NEON RAIN RUN" : "PARKOUR RUN";
  spec.meta.cn = rain ? "雨夜疾行" : "疾行";
  spec.meta.tagline = rain ? "在雨夜的霓虹城里跑到终点。" : "跑到终点，别掉下去。";
  spec.level.length = Math.round(clamp(3200 + duration * 72, 4200, 12000));
  spec.level.pads = padCount;
  spec.level.drones = droneCount;
  spec.level.coins = coinCount;
  return compile(spec);
}



