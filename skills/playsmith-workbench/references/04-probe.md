# The Five-Function Probe Contract

A game is testable when it can answer five questions without a screenshot.

```js
window.__PS_PROBE__ = {
  version: "playsmith.probe/1",
  reset(seed) {},    // deterministic initial state, returns snapshot
  step(action) {},   // advance exactly 1/60s, returns snapshot
  snapshot() {},     // plain JSON: t, x, y, hp, score, entities
  metrics() {},      // plain JSON: score, hp, deaths, progress
};
```

## Rules

- `step` must advance the simulation, not the render clock.
- `reset` must reset all state, including timers, cooldowns, spawn counters and RNG.
- `snapshot` must contain only JSON-safe primitives.
- `metrics` must include at least one progress signal; a game where every number is constant is untested.
- No `Math.random`, `Date.now`, `performance.now` inside the simulation. Seed it.
- The render loop may use `requestAnimationFrame`; the probe drives `step` directly.

## What the probe checks

1. API present.
2. Pageerror and console.error.
3. NaN / Infinity in position, HP, score, counts.
4. 120 consecutive frames with < 0.05px movement under the default policy.
5. Same seed → same trace hash.
6. All seeds complete the requested steps.
7. A progress signal exists.

## What it does not check

Fun, art direction, audio mix, accessibility, or narrative. Those need human review and separate tests. Do not let a green probe become a false claim of quality.

## Adapter examples

- **Canvas2D**: keep a `state` object; `step` calls `update(1/60, action)`, then `draw`.
- **Three.js**: `step` updates transforms and physics; `snapshot` reads vectors, not pixels.
- **Phaser**: wrap `scene.update(time, delta)` in a fixed-step accumulator; expose `reset`/`step`.
- **Godot/Unity**: expose a local HTTP/WS bridge in a test scene with the same JSON shape.

If the engine cannot expose state, the first task is the adapter, not a screenshot test.
