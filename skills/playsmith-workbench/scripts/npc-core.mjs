/**
 * PLAYSMITH NPC behavior simulator.
 * Pure, deterministic, engine-agnostic. No DOM, no canvas, no dependencies.
 *
 * The point is not to prove an NPC is "smart". The point is to make behavior
 * measurable before it is pretty: stuck, oscillation, state collapse, unfair
 * telegraphs, passive opening, determinism.
 */
export const VERSION = "1.0.0";
export const DT = 1 / 60;

export function simulate(spec) {
  const world = spec.world || {};
  const W = world.width || 960;
  const H = world.height || 540;
  const obstacles = (world.obstacles || []).map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h }));
  const playerSpec = spec.player || {};
  const path = playerSpec.path || defaultPath(W, H);
  const player = {
    x: path[0][0], y: path[0][1], r: playerSpec.radius || 10,
    speed: playerSpec.speed || 120, hp: playerSpec.hp || 100, maxHp: playerSpec.hp || 100,
    path, seg: 0, pathT: 0,
  };
  const npcs = (spec.npcs || defaultNpcs(W, H)).map((n, i) => ({
    ...n,
    id: n.id || `npc-${i}`,
    x: n.x, y: n.y, r: n.r || 12, hp: n.hp || 100,
    speed: n.speed || 90,
    perception: { range: 260, fov: 150, memory: 2.5, ...(n.perception || {}) },
    attack: { range: 44, damage: 8, cooldown: 1.2, telegraph: 0.42, ...(n.attack || {}) },
    state: "patrol", prevState: "patrol", stateT: 0, cooldown: 0, windup: 0,
    lastSeen: null, memoryT: 0, patrolI: 0, waypoints: n.waypoints || patrolPoints(n, W, H),
    stuck: 0, movedWindow: 0, windowT: 0, elapsed: 0, attacks: 0, damage: 0,
    stateTime: {}, transitions: 0, telegraphs: [], unfair: 0,
    lastX: n.x, lastY: n.y, trace: [],
  }));
  const duration = Number(spec.duration || 60);
  const ticks = Math.round(duration / DT);
  const trace = [];

  for (let t = 0; t < ticks; t++) {
    const time = t * DT;
    movePlayer(player, DT);
    for (const n of npcs) stepNpc(n, player, obstacles, DT, time, W, H);
    // Damage resolution: attacks apply on the windup->attack transition only.
    if (t % 5 === 0) {
      trace.push({
        t: round(time, 2),
        player: { x: round(player.x, 1), y: round(player.y, 1), hp: round(player.hp, 1) },
        npcs: npcs.map((n) => ({
          id: n.id, state: n.state, x: round(n.x, 1), y: round(n.y, 1), hp: round(n.hp, 1),
        })),
      });
    }
  }

  const metrics = {
    version: VERSION,
    duration,
    ticks,
    playerHp: round(Math.max(0, player.hp), 1),
    playerDamage: round(player.maxHp - Math.max(0, player.hp), 1),
    npcs: npcs.map((n) => {
      const total = Object.values(n.stateTime).reduce((a, b) => a + b, 0) || 1;
      const telegraphs = n.telegraphs;
      return {
        id: n.id,
        role: n.role,
        attacks: n.attacks,
        damage: round(n.damage, 1),
        firstAttackAt: n.firstAttackAt == null ? null : round(n.firstAttackAt, 2),
        stuckRatio: round(n.stuck / Math.max(1, n.elapsed), 3),
        stateFlips: n.transitions,
        stateFlipsPerMin: round((n.transitions / duration) * 60, 1),
        coverage: round(Object.keys(n.stateTime).length / 6, 2),
        stateTime: Object.fromEntries(Object.entries(n.stateTime).map(([k, v]) => [k, round(v / total, 3)])),
        telegraphMin: telegraphs.length ? round(Math.min(...telegraphs), 3) : null,
        telegraphAvg: telegraphs.length ? round(telegraphs.reduce((a, b) => a + b, 0) / telegraphs.length, 3) : null,
        unfairAttacks: n.unfair,
      };
    }),
    traceHash: hashTrace(trace),
  };
  metrics.diagnosis = diagnose(metrics);
  metrics.trace = trace;
  return metrics;
}

function stepNpc(n, player, obstacles, dt, time, W, H) {
  n.stateT += dt;
  n.cooldown = Math.max(0, n.cooldown - dt);
  n.memoryT = Math.max(0, n.memoryT - dt);
  const see = canSee(n, player, obstacles);
  if (see) {
    n.lastSeen = { x: player.x, y: player.y };
    n.memoryT = n.perception.memory;
  }
  switch (n.state) {
    case "patrol": {
      const wp = n.waypoints[n.patrolI % n.waypoints.length];
      const d = dist(n, wp);
      if (d < 8) n.patrolI++;
      else moveToward(n, wp[0], wp[1], n.speed * 0.55, obstacles, dt, W, H);
      if (see) transition(n, "chase");
      break;
    }
    case "chase": {
      if (n.lastSeen) moveToward(n, n.lastSeen.x, n.lastSeen.y, n.speed, obstacles, dt, W, H);
      if (see && dist(n, player) <= n.attack.range * 1.25) transition(n, "windup");
      else if (!see && n.memoryT <= 0) transition(n, "search");
      break;
    }
    case "windup": {
      n.windup += dt;
      if (!see) transition(n, "chase");
      else if (n.windup >= n.attack.telegraph) {
        n.telegraphs.push(n.attack.telegraph);
        if (n.attack.telegraph < 0.25) n.unfair++;
        if (dist(n, player) <= n.attack.range * 1.3) {
                player.hp = Math.max(0, player.hp - n.attack.damage);
          n.damage += n.attack.damage;
          n.attacks++;
          if (n.firstAttackAt == null) n.firstAttackAt = time;
        }
        n.windup = 0;
        n.cooldown = n.attack.cooldown;
        transition(n, "chase");
      }
      break;
    }
    case "search": {
      if (n.lastSeen) moveToward(n, n.lastSeen.x, n.lastSeen.y, n.speed * 0.8, obstacles, dt, W, H);
      if (see) transition(n, "chase");
      else if (n.memoryT <= 0) transition(n, "patrol");
      break;
    }
    default: transition(n, "patrol");
  }
  n.stateTime[n.state] = (n.stateTime[n.state] || 0) + dt;
  // stuck detection: one-second window, ignore stationary attack states
  n.windowT += dt; n.elapsed += dt;
  n.movedWindow += Math.hypot(n.x - n.lastX, n.y - n.lastY);
  n.lastX = n.x; n.lastY = n.y;
  if (n.windowT >= 1) {
    const wp = n.waypoints[n.patrolI % n.waypoints.length];
    const atPost = n.state === "patrol" && Math.hypot(n.x - wp[0], n.y - wp[1]) < 10;
    if (!atPost && n.state !== "windup" && n.state !== "attack" && n.movedWindow < 3) n.stuck++;
    n.windowT = 0; n.movedWindow = 0;
  }
}

function transition(n, state) {
  if (n.state === state) return;
  n.prevState = n.state;
  n.state = state;
  n.stateT = 0;
  n.transitions++;
  if (state !== "windup") n.windup = 0;
}

function moveToward(n, tx, ty, speed, obstacles, dt, W, H) {
  const dx = tx - n.x, dy = ty - n.y;
  const d = Math.hypot(dx, dy) || 1;
  const step = speed * dt;
  n.facing = Math.atan2(dy, dx);
  const nx = n.x + (dx / d) * step;
  const ny = n.y + (dy / d) * step;
  // axis-separated collision gives sliding instead of sticking
  if (!collides(nx, n.y, n.r, obstacles)) n.x = nx;
  if (!collides(n.x, ny, n.r, obstacles)) n.y = ny;
  n.x = clamp(n.x, n.r, (W || 960) - n.r);
  n.y = clamp(n.y, n.r, (H || 540) - n.r);
}

function movePlayer(p, dt) {
  const a = p.path[p.seg % p.path.length];
  const b = p.path[(p.seg + 1) % p.path.length];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  p.pathT += (p.speed * dt) / d;
  if (p.pathT >= 1) {
    p.pathT = 0;
    p.seg = (p.seg + 1) % p.path.length;
    return;
  }
  p.x = a[0] + (b[0] - a[0]) * p.pathT;
  p.y = a[1] + (b[1] - a[1]) * p.pathT;
}

function canSee(n, player, obstacles) {
  const dx = player.x - n.x, dy = player.y - n.y;
  const d = Math.hypot(dx, dy);
  if (d > n.perception.range) return false;
  const facing = Math.atan2(dy, dx);
  // NPC has no explicit facing; use movement/patrol direction as forward, fall back to player direction.
  const f = n.facing == null ? facing : n.facing;
  const diff = Math.abs(angleDiff(facing, f));
  if (diff > (n.perception.fov * Math.PI / 180) / 2) return false;
  return !obstacles.some((o) => segmentRect(n.x, n.y, player.x, player.y, o));
}

function collides(x, y, r, obstacles) {
  return obstacles.some((o) => {
    const cx = clamp(x, o.x, o.x + o.w);
    const cy = clamp(y, o.y, o.y + o.h);
    return Math.hypot(x - cx, y - cy) < r;
  });
}

function segmentRect(x1, y1, x2, y2, o) {
  // Liang-Barsky segment/rect intersection
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - o.x, o.x + o.w - x1, y1 - o.y, o.y + o.h - y1];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; }
    else {
      const r = q[i] / p[i];
      if (p[i] < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
  }
  return true;
}

function defaultPath(W, H) {
  return [[80, H - 70], [W * 0.3, H * 0.35], [W * 0.55, H - 80], [W * 0.75, H * 0.3], [W - 80, H * 0.6], [W * 0.5, H - 60]];
}

function defaultNpcs(W, H) {
  return [
    { id: "guard-01", role: "guard", x: W * 0.2, y: H * 0.5, speed: 92, perception: { range: 280, fov: 170, memory: 2.8 }, attack: { range: 46, damage: 7, cooldown: 1.15, telegraph: 0.45 } },
    { id: "ambusher-01", role: "ambusher", x: W * 0.72, y: H * 0.25, speed: 125, perception: { range: 220, fov: 120, memory: 1.6 }, attack: { range: 52, damage: 12, cooldown: 1.8, telegraph: 0.32 } },
    { id: "support-01", role: "support", x: W * 0.55, y: H * 0.75, speed: 78, perception: { range: 320, fov: 220, memory: 4 }, attack: { range: 38, damage: 4, cooldown: 2.2, telegraph: 0.7 } },
  ];
}

function patrolPoints(n, W, H) {
  if (n.role === "ambusher") return [[W * 0.72, H * 0.25], [W * 0.82, H * 0.55], [W * 0.6, H * 0.4]];
  if (n.role === "support") return [[W * 0.55, H * 0.75], [W * 0.4, H * 0.82], [W * 0.72, H * 0.78]];
  return [[W * 0.2, H * 0.5], [W * 0.3, H * 0.25], [W * 0.12, H * 0.7]];
}

function diagnose(m) {
  const issues = [];
  const agg = m.npcs.reduce((a, n) => {
    a.stuck += n.stuckRatio; a.flips += n.stateFlipsPerMin; a.coverage += n.coverage; a.unfair += n.unfairAttacks;
    if (n.firstAttackAt != null) a.first.push(n.firstAttackAt);
    return a;
  }, { stuck: 0, flips: 0, coverage: 0, unfair: 0, first: [] });
  const n = m.npcs.length || 1;
  const worstStuck = Math.max(0, ...m.npcs.map((x) => x.stuckRatio));
  const worstFlips = Math.max(0, ...m.npcs.map((x) => x.stateFlipsPerMin));
  const minCoverage = Math.min(1, ...m.npcs.map((x) => x.coverage));
  if (worstStuck > 0.12) issues.push({ code: "NPC_STUCK", severity: "P0", message: `有 NPC 每秒位移不足 3px 的窗口达到 ${(worstStuck * 100).toFixed(1)}%。先查碰撞、路径点和阻挡，不要先调速度。` });
  if (worstFlips > 100) issues.push({ code: "NPC_OSCILLATION", severity: "P1", message: `有 NPC 状态切换达到 ${worstFlips.toFixed(0)} 次/分钟。增加滞回、冷却或感知记忆，不要让状态在边界抖动。` });
  if (minCoverage < 0.5) issues.push({ code: "STATE_COLLAPSE", severity: "P1", message: `有 NPC 只覆盖 ${(minCoverage * 100).toFixed(0)}% 的状态。检查转换条件是否不可达。` });
  if (agg.unfair > 0) issues.push({ code: "NO_TELEGRAPH", severity: "P0", message: `${agg.unfair} 次攻击的前摇低于 0.25s。玩家没有反应窗口，不是难度，是不公平。` });
  if (m.playerDamage === 0 && m.duration >= 20) issues.push({ code: "PASSIVE_NPC", severity: "P0", message: "整局没有造成伤害。NPC 不是活着，只是站着。" });
  if (m.playerDamage > 80) issues.push({ code: "DPS_UNFAIR", severity: "P1", message: "玩家在 60s 内掉了 80+ 血。先校准伤害/冷却，不要靠玩家变强解决。" });
  return {
    issues,
    verdict: issues.some((x) => x.severity === "P0") ? "FAIL" : issues.length ? "WARN" : "PASS",
    summary: { stuckRatio: round(agg.stuck / n, 3), flipsPerMin: round(agg.flips / n, 1), coverage: round(agg.coverage / n, 2), unfair: agg.unfair, firstAttack: agg.first.length ? round(Math.min(...agg.first), 2) : null },
  };
}

function hashTrace(trace) {
  let h = 2166136261;
  const s = JSON.stringify(trace);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function round(v, d) { const p = 10 ** d; return Math.round(v * p) / p; }

export function summarize(m) {
  return {
    verdict: m.diagnosis.verdict,
    playerDamage: m.playerDamage,
    issues: m.diagnosis.issues,
    npcs: m.npcs.map((n) => ({ id: n.id, role: n.role, attacks: n.attacks, stuck: n.stuckRatio, flips: n.stateFlipsPerMin, coverage: n.coverage })),
  };
}
