# 弹幕生存成品浏览器闸门 · 04-bullet-hell

- 引擎：Chromium headless + SwiftShader｜视口：1280x720
- 成品：`playables/04-bullet-hell.html`｜截图：`playables/screenshots/04-bullet-hell.png`
- 同种子：42（三个全新 page）｜不同种子：104

| 闸门 | 结果 |
| --- | --- |
| 45s 生存完成（phase=won, t≥44.9） | PASS |
| 击杀 ≥ 30 | PASS |
| 存活 HP > 0 | PASS |
| 坐标/血量/分数有限 | PASS |
| 探针字段齐全 | PASS |
| 无 console / page error | PASS |
| 截图非空 | PASS |
| 同种子两 page hash 相等（A=B） | PASS |
| 同种子三次 hash 一致（A=B=C） | PASS |
| 不同种子 hash 不一致（A≠D） | PASS |

## 逐 page 终态

| page | seed | phase | t(s) | HP | kills | shots | hits | enemies | score | hash |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 42 | won | 45.017 | 94 | 44 | 271 | 111 | 10 | 21760 | 649f1b0a |
| B | 42 | won | 45.017 | 94 | 44 | 271 | 111 | 10 | 21760 | 649f1b0a |
| C | 42 | won | 45.017 | 94 | 44 | 271 | 111 | 10 | 21760 | 649f1b0a |
| D | 104 | won | 45.017 | 98 | 46 | 271 | 109 | 10 | 20520 | 3a13c6c0 |

## 哈希复现

- 同种子 42 三次：649f1b0a / 649f1b0a / 649f1b0a（一致：true）
- 不同种子 104：3a13c6c0（与同种子不同：true）

合计：10 PASS / 0 FAIL
