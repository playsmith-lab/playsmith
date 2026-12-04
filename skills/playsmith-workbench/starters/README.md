# Starters

`web-canvas/index.html` is a working five-function game. It is a starting point, not a framework.

When replacing the game:

1. Keep `reset(seed)` deterministic; reset all timers, cooldowns, spawn counters and RNG.
2. Keep `step(action)` fixed at `1/60s`; do not use `requestAnimationFrame` delta inside it.
3. Keep `snapshot()` JSON-safe.
4. Keep `metrics()` returning at least one progress signal.
5. Run `node scripts/probe.mjs --html index.html` before adding art.
