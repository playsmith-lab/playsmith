# PLAYSMITH WORKBENCH · 一键验收

Generated: 2026-12-04T06:46:46.904Z
Environment: Node v22.23.2 · win32/x64 · probe=fixture

| # | 验收项 | 结果 | 耗时 | 摘要 |
|---:|---|---:|---:|---|
| 1 | contract/arena | PASS | 122ms | genre=action-arena scope=single-session |
| 2 | contract/adapter | PASS | 124ms | genre=tower-defense scope=adapter-required (no silent remap) |
| 3 | npc/60s | PASS | 147ms | verdict=PASS damage=56 trace=9bfb06f7 |
| 4 | npc/gate | PASS | 116ms | 6/6 PASS |
| 5 | probe/fixture | PASS | 0ms | mode=fixture (no playwright-core/Chromium) seeds=3 hash=91e1989a |
| 6 | probe/gate | PASS | 118ms | 8/8 PASS |
| 7 | budget/gx10 | PASS | 119ms | 32B/INT4/64k FIT total=27.9GB headroom=100.1GB decode≈8.4tok/s |
| 8 | cards/npc | PASS | 120ms | query "npc" → 6 cards, includes npc.telegraph |
| 9 | repair/bounded | PASS | 219ms | -216.6 → 100, 3 accepted / 3 rolled back, verdict=PASS |

**9/9 PASS · 0 FAIL**

> 探针是 fixture 时会在 JSON 里写明 `probeMode: "fixture"`；不会把存档当成新跑。
