# 本地模型 · 四列对照（0.5B raw / 0.5B constrained v2 / 1.5B constrained v1 / 1.5B constrained v2，各 N=5）

- Brief：做一个三条路线的塔防：5 波，两种塔，漏怪扣命，单局 3 分钟（四组同一 brief）
- Seeds：[11, 42, 77, 104, 135]（四组同一组 seed）
- 采样：temperature 0.4，topK 40，topP 0.9，maxTokens 520；constrained 组 JSON-Schema 语法约束 + 1 次 repair
- 判定标准四组一致，未删失败样本，未把失败算通过；未使用任何 hosted 端点结果
- 口径修复：0.5B constrained v1 因 grammar 比 validator 更严（firstMinute 90–240 / title 12–36）作废，v2 已按 validator 边界修正；详见 [`model-inloop-grammar-fix.md`](./model-inloop-grammar-fix.md)，v1 快照 `*.v1-deprecated.*` 不参与结论

## 模型身份体检（1.5B 两组）

| 项 | 记录值 | 磁盘复核 | 结论 |
| --- | --- | --- | --- |
| 模型名 | Qwen2.5-1.5B-Instruct | — | ✅ 一致 |
| 量化 | Q4_K_M | — | ✅ 一致 |
| 字节数 | 1,117,320,736 | 1,117,320,736 | ✅ 一致 |
| SHA256 | `6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e` | 同左（磁盘重算） | ✅ 一致 |
| `arm` / `grammar` / `repairRetries` | constrained / json-schema / 1（v2 组 arm 记 constrained-v2） | — | ✅ 齐全 |
| 记录条数 / raw 原文 | 各 5 条，raw 均在 | — | ✅ 齐全 |
| v2 grammar 常量口径 | title 4–12、loop 每项 ≤30、verbs 每项 1–4、firstMinute 30–80、genre enum 五选一、nonGoals 2–4 | 与 validator 边界一致 | ✅ 一致 |
| 复算校验 | 独立 validator 重跑 10 条，错误码集合与 `pass` 标记与存盘值全部吻合 | — | ✅ 通过 |

> 1.5B v1→v2 **只改了 prompt，grammar 未改**：两份 `grammarSchema` 常量逐项一致（均为修后口径）。1.5B v2 的 1/5 属于 prompt 迭代后的结果，**不是同 prompt 下的对比**；历史单次 1.5B 样本（`model-inloop-local-15b.json`）未计入本对照。

## 总览对照

| 指标 | 0.5B raw | 0.5B constrained v2 | 1.5B constrained v1 | 1.5B constrained v2 |
| --- | --- | --- | --- | --- |
| 通过数 | **0/5** | **0/5** | **0/5** | **1/5** |
| 判定 | FAIL | FAIL | FAIL | FAIL |
| 解析成功率 | 3/5（60%） | 5/5（100%） | 5/5（100%） | 5/5（100%） |
| repair 触发 / 救回 | — | 5/5 / 0 | 5/5 / 0 | 4/5 / 0 |
| 总耗时 | 18,507 ms | 395,278 ms | 298,331 ms | 237,853 ms |
| 失败分类 Top3（计数） | metric_invalid×9；title_invalid×3；verb_invalid×3 | metric_invalid×12；verb_invalid×6；genre_mismatch×4（title_invalid×4 并列） | metric_invalid×8；title_invalid×5；verb_invalid×4 | metric_invalid×8；title_invalid×1 |

## 逐 seed 对照

| Seed | 0.5B raw | 0.5B constrained v2 | 1.5B constrained v1 | 1.5B constrained v2 |
| --- | --- | --- | --- | --- |
| 11 | ❌ parse_error，13,070 ms | ❌ genre_mismatch/title_invalid/metric_invalid，79,075 ms | ❌ title_invalid，76,044 ms | ❌ title_invalid，56,643 ms |
| 42 | ❌ ok，721 ms | ❌ genre_mismatch/title_invalid/metric_invalid，68,851 ms | ❌ title_invalid，62,784 ms | ❌ metric_invalid×3，55,485 ms |
| 77 | ❌ ok，747 ms | ❌ genre_mismatch/title_invalid/verb_invalid，71,947 ms | ❌ title_invalid/metric_invalid×3，55,017 ms | ❌ metric_invalid×2，49,050 ms |
| 104 | ❌ parse_error，2,338 ms | ❌ genre_mismatch/title_invalid/metric_invalid，68,313 ms | ❌ title_invalid/verb_invalid×4/metric_invalid×3，60,320 ms | ✅ **PASS**，28,590 ms，未触发 repair |
| 135 | ❌ ok，1,631 ms | ❌ verb_invalid×2，107,092 ms | ❌ title_invalid/metric_invalid×2，44,166 ms | ❌ metric_invalid×3，48,085 ms |

明细证据：
- 0.5B raw：[`model-inloop-local-05b-n5.json`](./model-inloop-local-05b-n5.json) / [`.md`](./model-inloop-local-05b-n5.md)
- 0.5B constrained v2：[`model-inloop-local-05b-constrained.json`](./model-inloop-local-05b-constrained.json) / [`.md`](./model-inloop-local-05b-constrained.md)
- 1.5B constrained v1：[`model-inloop-local-15b-constrained.json`](./model-inloop-local-15b-constrained.json) / [`.md`](./model-inloop-local-15b-constrained.md)
- 1.5B constrained v2：[`model-inloop-local-15b-v2.json`](./model-inloop-local-15b-v2.json) / [`.md`](./model-inloop-local-15b-v2.md)

## 结论

**更大模型（1.5B）+ 同一 grammar + 1 次 repair，本地 N=5 仍只有 1/5（seed 104），不能算“本地小模型在环跑通”。** 1.5B ≠ 0.5B，这 1/5 不能拿来替 0.5B 的 0/5；0.5B raw 0/5 原样保留，未被任何 1.5B 结果冒充或覆盖。
