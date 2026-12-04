# 本地模型 · N=5 constrained 在环实测

> v1 因 grammar 与 validator 口径不一致作废（firstMinute 90–240 / title 12–36），v2 已修正；v1 结果见 *.v1-deprecated.*，不参与结论。

- 模型：Qwen2.5-0.5B-Instruct Q4_K_M，491,400,032 B，SHA256 `74a4da8c9fdbcd15…`（全量见 JSON）
- 运行时：node-llama-cpp 3.14.2，本机 CPU，context 2048
- 约束方式：JSON-Schema 语法约束（`llama.createGrammarForJsonSchema`），repair 重试 1 次
- 采样：temperature 0.4，topK 40，topP 0.9，maxTokens 520
- Brief：做一个三条路线的塔防：5 波，两种塔，漏怪扣命，单局 3 分钟
- 结果：**0/5 PASS**，判定 **FAIL**；解析成功 5/5；触发 repair 5/5，repair 救回 0/5；总耗时 395278ms

| # | Seed | 解析 | 校验 | pass | 耗时 | repair | 失败分类 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 11 | ok | 6 项 | ❌ | 79075ms | 是 | genre_mismatch, title_invalid, metric_invalid |
| 2 | 42 | ok | 6 项 | ❌ | 68851ms | 是 | genre_mismatch, title_invalid, metric_invalid |
| 3 | 77 | ok | 6 项 | ❌ | 71947ms | 是 | genre_mismatch, title_invalid, verb_invalid |
| 4 | 104 | ok | 6 项 | ❌ | 68313ms | 是 | genre_mismatch, title_invalid, metric_invalid |
| 5 | 135 | ok | 2 项 | ❌ | 107092ms | 是 | verb_invalid |

## 失败分类计数（最终轮）

- `metric_invalid` × 12
- `verb_invalid` × 6
- `genre_mismatch` × 4
- `title_invalid` × 4

## 诚实结论

Qwen2.5-0.5B-Instruct 本地 5 次里 0/5 通过合同；触发 repair 5 次，其中 0 次被重试救回。判定标准与其他组一致，未把失败样本算通过。
