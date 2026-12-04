# Game Contract · tower-defense

> 三人小队守一波波怪，波次间选升级

- **engine**: three
- **scope**: adapter-required
- **status**: needs-engine-adapter

## Loop

1. 读路线
2. 放塔/升级
3. 撑过一波
4. 用收入补下一波

## Verbs

- 放置
- 升级
- 出售
- 加速/暂停

## Non-goals

- 不做无限波
- 不做联机
- 不做 3D 地形

## Numbers to lock before code

| metric | target | why |
|---|---|---|
| 首座塔 | < 10s | 先让循环转起来 |
| 波次间隔 | 8–15s | 给决策留时间 |
| 失败可归因 | 漏怪/经济/布局 | 输要输得明白 |

## Probe contract

```js
window.__PS_PROBE__ = { version, reset(seed), step(action), snapshot(), metrics() }
```

- seeds: 3
- steps: 1800 at 1/60
- required: no pageerror; no NaN; same seed => same trace; at least one score/progress signal

## Acceptance gates

- [ ] P0: 可启动、可操作、无未捕获异常
- [ ] P0: 3 seeds × 1800 steps 无 NaN，同 seed 轨迹哈希一致
- [ ] P0: 没有 2 秒以上的完全静止（除非设计为等待状态）
- [ ] P1: NPC 至少覆盖 3 个状态；攻击前摇 ≥ 0.25s
- [ ] P1: 玩家在首 30 秒内至少能做 3 次有意义的决策
- [ ] P1: 单局 60–180 秒；首 10 秒内出现核心动词

## Questions the model must answer before coding

- [ ] 谁在什么时候失败？失败是否可归因？
- [ ] 玩家的第一分钟具体在重复哪个动作？
- [ ] NPC 的哪个状态最难测试？先为它写一个 probe。
