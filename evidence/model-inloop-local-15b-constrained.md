# 本地模型 · N=5 constrained 在环实测

> local 1.5B control

- 模型：Qwen2.5-1.5B-Instruct Q4_K_M，1,117,320,736 B，SHA256 `6a1a2eb6d15622bf…`（全量见 JSON）
- 运行时：node-llama-cpp 3.14.2，本机 CPU，context 2048
- 约束方式：JSON-Schema 语法约束（`llama.createGrammarForJsonSchema`），repair 重试 1 次
- 采样：temperature 0.4，topK 40，topP 0.9，maxTokens 520
- Brief：做一个三条路线的塔防：5 波，两种塔，漏怪扣命，单局 3 分钟
- 结果：**0/5 PASS**，判定 **FAIL**；解析成功 5/5；触发 repair 5/5，repair 救回 0/5；总耗时 298331ms

| # | Seed | 解析 | 校验 | pass | 耗时 | repair | 失败分类 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 11 | ok | 1 项 | ❌ | 76044ms | 是 | title_invalid |
| 2 | 42 | ok | 1 项 | ❌ | 62784ms | 是 | title_invalid |
| 3 | 77 | ok | 4 项 | ❌ | 55017ms | 是 | title_invalid, metric_invalid |
| 4 | 104 | ok | 8 项 | ❌ | 60320ms | 是 | title_invalid, verb_invalid, metric_invalid |
| 5 | 135 | ok | 3 项 | ❌ | 44166ms | 是 | title_invalid, metric_invalid |

## 失败分类计数（最终轮）

- `metric_invalid` × 8
- `title_invalid` × 5
- `verb_invalid` × 4

## 诚实结论

Qwen2.5-1.5B-Instruct 本地 5 次里 0/5 通过合同；触发 repair 5 次，其中 0 次被重试救回。判定标准与其他组一致，未把失败样本算通过。
