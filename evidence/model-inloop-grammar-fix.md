# Grammar 口径修复说明（0.5B constrained v1 → v2）

## 现象

0.5B constrained v1 用 JSON-Schema grammar 锁输出结构，但 grammar 的长度/条数常量比 validator **更严**，会把 validator 本应接受的样本挡在 grammar 层，导致口径错位。v1 结果已作废，不参与任何结论；快照见：

- `model-inloop-local-05b-constrained.v1-deprecated.json`
- `model-inloop-local-05b-constrained.v1-deprecated.md`

## 根因

1. validator 数的是 **CJK 汉字个数 / Unicode 码元个数**（`[...x].length`、`cjk()`），而 node-llama-cpp 的 GBNF JSON-Schema `minLength/maxLength` 数的是 **UTF-16 码元**；v1 作者把校验边界误当成“字节预算”放大/收紧。
2. v1 在若干字段上直接把上界/下界收紧到了 validator 边界之外：`title` 写成 12–36（应为 4–12）、`firstMinute` 写成 90–240（应为 30–80）、`loop` 单项上限 90（应为 ≤30）、`verbs` 单项 3–12（应为 1–4）。
3. 本 schema 方言不支持 `pattern` 正则，“`metrics.target` 必须含数字”无法在 grammar 层表达，保留由 validator 判定。

## 修法

grammar 必须是 validator 的**等价或更宽超集**，绝不能更严：结构、枚举、数组条数、长度上下界一律对齐 validator 边界；grammar 不收紧 validator 已接受的取值。脚本启动时跑自检（`selfCheck`），把 grammar 常量与 validator 常量并列打印，任一不一致直接抛错，避免再次错位。

## grammar 常量 vs validator 常量对照

| 字段 | validator 口径（判定标准，不改） | v1 grammar（错误，作废） | v2 grammar（修正后） |
| --- | --- | --- | --- |
| `genre` | enum：`tower-defense` / `action-arena` / `shooter` / `platformer` / `survival` | 同左 ✅ | 同左 ✅ |
| `title` | CJK 汉字 4–12 | minLength 12 / maxLength 36 ❌ | minLength 4 / maxLength 12 ✅ |
| `loop` | 数组 3–4 条；每项 ≤30 字 | 条数 3–4 ✅；单项 maxLength 90 ❌ | 条数 3–4；单项 maxLength 30 ✅ |
| `verbs` | 数组 3–5 个；每项 CJK 1–4 | 条数 3–5 ✅；单项 minLength 3 / maxLength 12 ❌ | 条数 3–5；单项 minLength 1 / maxLength 4 ✅ |
| `metrics` | 数组 2–4 条；`name` 字符串、`target` 字符串**必须含数字**、`why` 非空字符串 | 条数 2–4 ✅；target 数字未约束 | 条数 2–4；`why` minLength 1；target 含数字仍由 validator 判定（schema 方言无 pattern） |
| `nonGoals` | 数组 2–4 条 | 同左 ✅ | 同左 ✅ |
| `firstMinute` | 30–80 字 | minLength 90 / maxLength 240 ❌ | minLength 30 / maxLength 80 ✅ |

## 修复前后对照（0.5B，同一模型 / brief / seeds [11,42,77,104,135] / temperature 0.4 / 1 次 repair）

| 指标 | v1（作废，不参与结论） | v2（修正后） |
| --- | --- | --- |
| 通过数 | 0/5 | **0/5** |
| 解析成功 | 4/5 | 5/5 |
| repair 触发 / 救回 | 5/5 / 0 | 5/5 / 0 |
| 总耗时 | 531,906 ms | 395,278 ms |
| 失败分类 | `json_parse_error`×1、`genre_mismatch`×2、`title_invalid`×2、`loop_step_invalid`×4、`verb_invalid`×5、`first_minute_invalid`×4、`metric_invalid`×4 | `metric_invalid`×12、`verb_invalid`×6、`genre_mismatch`×4、`title_invalid`×4 |

## 备注

- v2 仍为 0/5：grammar 只解决结构/形状类问题，内容级错误（genre 取值、标题汉字数、动词形态、metric target 缺数字）仍由 validator 判出。
- 0.5B raw 组（无 grammar、无 repair）的 0/5 原样保留，未被 v1/v2 结果覆盖或冒充。
- 1.5B 实验在模型文件与 SHA 确认可用后，套用同一份 v2 grammar 与 validator 口径。
