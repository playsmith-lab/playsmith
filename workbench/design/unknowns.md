# Unknowns / 这一轮没有被解决的事

| # | 类型 | 内容 | 下一步 |
|---|---|---|---|
| 1 | unknown | GX10 没有实机；所有性能数字是 pre-flight estimate。 | 实机到位后测 load、prefill、decode、热降频；把 TARGET 改成 MEASURED。 |
| 2 | unknown | 探针依赖 playwright-core + Chromium；不是零依赖。 | 在 README 与 Skill 里标注可选依赖；无浏览器时仍跑 NPC / 契约 / 预算。 |
| 3 | assumption | “好玩”可以由人看截图判断。 | 不把乐趣写成自动 gate；探针只证明可运行、可复现、有信号。 |
| 4 | unknown | Godot / Unity 只有五函数桥接规范，没有完整插件。 | 先做最小测试场景；不要把“规范”写成“已实现”。 |
| 5 | assumption | 32B INT4 / 64k 是 GX10 上的构建位。 | 实机验证 8 tok/s 与 100 GB headroom；否则降到 8B 或缩短上下文。 |
