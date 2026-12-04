# 本地 0.5B · N=5 约束解码（constrained）在环实测

- 模型：Qwen2.5-0.5B-Instruct Q4_K_M，491,400,032 B，SHA256 `74a4da8c9fdbcd15…`
- 运行时：node-llama-cpp 3.14.2，本机 CPU，context 2048
- 约束方式：JSON-Schema 语法约束（`llama.createGrammarForJsonSchema`），repair 重试 1 次
- 采样：temperature 0.4，topK 40，topP 0.9，maxTokens 520
- Brief：做一个三条路线的塔防：5 波，两种塔，漏怪扣命，单局 3 分钟
- 结果：**0/5 PASS**，判定 **FAIL**；触发 repair 5/5，repair 救回 0/5；总耗时 531906ms

| # | Seed | 解析 | 校验 | pass | 耗时 | repair | 失败分类 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 11 | ok | 12 项 | ❌ | 94871ms | 是 | genre_mismatch, title_invalid, loop_step_invalid, verb_invalid, first_minute_invalid |
| 2 | 42 | ok | 1 项 | ❌ | 103279ms | 是 | first_minute_invalid |
| 3 | 77 | ok | 2 项 | ❌ | 117062ms | 是 | title_invalid, first_minute_invalid |
| 4 | 104 | ok | 6 项 | ❌ | 80429ms | 是 | genre_mismatch, metric_invalid, first_minute_invalid |
| 5 | 135 | fail | 1 项 | ❌ | 136265ms | 是 | json_parse_error |

## 失败分类计数（最终轮）

- `verb_invalid` × 5
- `loop_step_invalid` × 4
- `first_minute_invalid` × 4
- `metric_invalid` × 4
- `genre_mismatch` × 2
- `title_invalid` × 2
- `json_parse_error` × 1

## 诚实结论

约束解码组 5 次里 0/5 通过合同；触发 repair 5 次，其中 0 次被重试救回。判定标准与 raw 组一致，未把失败样本算通过。
