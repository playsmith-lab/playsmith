# Repair Ledger · bounded numeric repair

Target: `skills/playsmith-workbench/fixtures/npc-spec.json`
Initial score: **-216.6** · Final score: **100** · Verdict: **PASS**

| round | hypothesis | before | after | accepted |
|---:|---|---:|---:|:---:|
| 1 | guard 的 0.10s 前摇没有反应窗口；把前摇抬到 0.26s，先消掉 P0。 | -216.6 | 78.4 | YES |
| 2 | support 的移动速度 20 会制造卡住；恢复到 fixture 的 78。 | 78.4 | 78.4 | NO · rollback |
| 3 | ambusher 的视距 70 让它整局看不到玩家；恢复到 220，恢复状态覆盖。 | 78.4 | 78.4 | NO · rollback |
| 4 | guard 的伤害 14 把 60 秒 DPS 推得太高；恢复到 7。 | 78.4 | 84.8 | YES |
| 5 | 反例：把 support 伤害从 4 抬到 20，看“更刺激”是不是真的更好。 | 84.8 | 78.4 | NO · rollback |
| 6 | 0.26s 只够消掉 P0；恢复到 fixture 的 0.45s，把 60 秒承伤拉回 56 的基线带。 | 84.8 | 100 | YES |

Rule: one hypothesis, one numeric patch, one re-run. A patch that does not improve the score is rolled back; it is not kept because it sounds plausible.

Evidence: `../../../../../AppData/Local/Temp/playsmith-wb-ZWzUB9/repair.json`
