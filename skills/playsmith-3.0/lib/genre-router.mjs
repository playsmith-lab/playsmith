/**
 * genre-router.mjs — brief 品类路由（PLAYSMITH 3.1）
 *
 * 为什么要有这一层：
 *   3.0 的 `briefToSpec` 只会产竞技场规格，任何 brief 都被"翻译"成 arena。
 *   实测一句「跑酷 + 加速带 + 落地冲击」被编译成 arena 波次射击，genre 还写成 puzzle。
 *   这不是 bug 能补的，是缺一层"先判品类，再选链路"。
 *
 * 本层只做判定，不生成规格：
 *   - platformer  → parkour-runtime（本版已实现）
 *   - arena       → arena-runtime（沿用 3.0）
 *   - tower-defense → 有专属闸门与模板，但编译器未接；明确报 adapter-required
 *   - unsupported → 明确拒绝，并说清缺哪个适配器，绝不静默塞进 arena
 *
 * 纯函数、零依赖，可被 CLI 与页面同时引用。
 */

/** 每个品类的信号词。strong 记 3 分，weak 记 1 分。 */
const RULES = [
  {
    genre: "platformer",
    label: "平台跳跃 / 跑酷",
    strong: [
      "跑酷", "平台跳跃", "横版", "跳台", "跳跃", "二段跳", "攀爬", "跳一跳",
      "加速带", "落地", "起跳", "蹬墙", "马里奥", "像素跑酷", "重力反转", "钩爪",
    ],
    weak: ["收集", "光点", "金币", "障碍", "关卡", "冲刺", "躲避", "终点", "检查点"],
  },
  {
    genre: "tower-defense",
    label: "塔防",
    strong: ["塔防", "炮塔", "防守", "漏怪", "守家", "防线", "基地防守", "建塔", "出怪口"],
    weak: ["波次", "升级", "经济", "路线", "怪物"],
  },
  {
    genre: "bullet-hell",
    label: "弹幕生存 / 弹幕地狱",
    strong: [
      "弹幕地狱", "弹幕生存", "弹幕", "扇形弹幕", "环形弹幕", "敌弹",
      "bullet hell", "bullet-hell", "orbit bullet", "弹幕 boss",
    ],
    weak: ["闪避", "弹幕密度", "冲刺无敌", "弹幕墙"],
  },
  {
    genre: "arena",
    label: "单局竞技场",
    strong: [
      "竞技场", "割草", "生存", "肉鸽", "roguelike", "一命", "射击",
      "双摇杆", "wave", "清怪", "boss", "刷怪",
    ],
    weak: ["敌人", "波次", "升级", "血量", "闪避", "武器"],
  },
  {
    genre: "unsupported",
    label: "本包尚未实现",
    strong: [
      "开放世界", "剧情", "rpg", "恋爱", "模拟经营", "联机", "多人", "卡牌",
      "自走棋", "音游", "赛车", "解谜关卡", "银河城", "meta",
    ],
    weak: ["任务", "对话", "存档", "分支"],
  },
];

const PRIORITY = { platformer: 3, "bullet-hell": 3, "tower-defense": 2, arena: 1, unsupported: 0 };

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[，。；、,.!?！？:：\s]+/g, " ")
    .trim();
}

function scoreOne(rule, text) {
  const strong = rule.strong.filter((w) => text.includes(w.toLowerCase()));
  const weak = rule.weak.filter((w) => text.includes(w.toLowerCase()) && !strong.includes(w));
  const score = strong.length * 3 + weak.length;
  return { genre: rule.genre, label: rule.label, score, strong, weak };
}

/**
 * 判定一句 brief 的品类。
 * @param {string} brief
 * @returns {{
 *   genre: "platformer"|"tower-defense"|"arena"|"unsupported",
 *   label: string, confidence: number, adapterRequired: boolean,
 *   adapter: string, reason: string, scores: Array, ambiguous: boolean
 * }}
 */
export function routeBrief(brief) {
  const text = normalize(brief);
  const scores = RULES.map((r) => scoreOne(r, text)).sort(
    (a, b) => b.score - a.score || PRIORITY[b.genre] - PRIORITY[a.genre],
  );
  const top = scores[0];
  const second = scores[1];
  const total = scores.reduce((s, r) => s + r.score, 0);

  // 一个信号都没有：不猜，明确要一句更具体的话。
  if (!top || top.score === 0) {
    return {
      genre: "unsupported",
      label: "未识别品类",
      confidence: 0,
      adapterRequired: true,
      adapter: "needs-genre-signal",
      reason: "没有识别到任何品类信号（跑酷／塔防／竞技场…）。先补一句「是什么玩法」，不要替用户猜。",
      scores,
      ambiguous: false,
    };
  }

  // 命中"本包尚未实现"的强信号，且没有压过它的已实现品类：直接拒绝。
  const unsupported = scores.find((s) => s.genre === "unsupported");
  if (unsupported && unsupported.score >= top.score && unsupported.strong.length) {
    return {
      genre: "unsupported",
      label: "本包尚未实现",
      confidence: total ? +(unsupported.score / total).toFixed(2) : 0,
      adapterRequired: true,
      adapter: "adapter-required",
      reason: `brief 命中「${unsupported.strong.slice(0, 3).join(" / ")}」，属于本包未实现的品类（当前平台跳跃 / 弹幕生存 / 竞技场可编译，塔防有闸门无编译器）。`,
      scores,
      ambiguous: false,
    };
  }

  // 塔防：有闸门和模板，但本轮编译器没接——如实报缺编译器，不拿 arena 冒充。
  if (top.genre === "tower-defense") {
    return {
      genre: "tower-defense",
      label: top.label,
      confidence: total ? +(top.score / total).toFixed(2) : 0,
      adapterRequired: true,
      adapter: "towerline-template",
      reason: "塔防有专属 4 条闸门与 towerline 模板，但 brief→塔防规格的编译器尚未接通；请走模板，不要用 arena 全绿冒充。",
      scores,
      ambiguous: false,
    };
  }

  const ambiguous = !!second && second.score === top.score && PRIORITY[second.genre] === PRIORITY[top.genre];
  return {
    genre: top.genre,
    label: top.label,
    confidence: total ? +(top.score / total).toFixed(2) : 0,
    adapterRequired: false,
    adapter:
      top.genre === "platformer"
        ? "parkour-runtime"
        : top.genre === "bullet-hell"
          ? "bullet-hell-runtime"
          : "arena-runtime",
    reason: `命中 ${top.strong.length} 个强信号（${top.strong.slice(0, 4).join(" / ") || "无"}）${top.weak.length ? `、${top.weak.length} 个弱信号` : ""}。`,
    scores,
    ambiguous,
  };
}

/** CLI 打印用的一行人话。 */
export function describeRoute(route) {
  const top = (route.scores || [])
    .filter((s) => s.score > 0)
    .map((s) => `${s.genre}:${s.score}`)
    .join("  ");
  const head = `${route.genre}（${route.label}，置信 ${route.confidence}）`;
  const tail = route.adapterRequired ? ` → 拒绝：${route.reason}` : ` → 走 ${route.adapter}`;
  return `${head}${tail}${top ? `\n  信号分：${top}` : ""}`;
}
