# 本地 0.5B · N=5 在环实测

- 对照实验：[model-inloop-local-05b-compare.md](./model-inloop-local-05b-compare.md)（raw vs constrained，N=5）

- 模型：Qwen2.5-0.5B-Instruct Q4_K_M，491,400,032 B，SHA256 `74a4da8c9fdbcd15…`
- 运行时：node-llama-cpp 3.14.2，本机 CPU，context 2048
- Brief：做一个三条路线的塔防：5 波，两种塔，漏怪扣命，单局 3 分钟
- 结果：**0/5 PASS**，判定 **FAIL**

| # | Seed | 状态 | 耗时 | 失败分类 |
| --- | --- | --- | --- | --- |
| 1 | 11 | parse_error | 13070ms | json_parse_error |
| 2 | 42 | ok | 721ms | title_invalid, loop_shape, verb_invalid, metric_invalid, first_minute_invalid |
| 3 | 77 | ok | 747ms | genre_mismatch, title_invalid, loop_shape, verbs_shape, metric_invalid, first_minute_invalid |
| 4 | 104 | parse_error | 2338ms | json_parse_error |
| 5 | 135 | ok | 1631ms | genre_mismatch, title_invalid, verb_invalid, metric_invalid, first_minute_invalid |

## 失败分类计数

- `metric_invalid` × 9
- `title_invalid` × 3
- `verb_invalid` × 3
- `first_minute_invalid` × 3
- `json_parse_error` × 2
- `loop_shape` × 2
- `genre_mismatch` × 2
- `verbs_shape` × 1

## 诚实结论

这不是“在环跑通”。0.5B 在本机 5 次里 0/5 通过合同；失败集中在 json_parse_error / title_invalid / loop_shape / verb_invalid。
4.1 的模型成绩仍按 0/5 量级计，不拿 hosted 端点结果冒充本地 0.5B。
