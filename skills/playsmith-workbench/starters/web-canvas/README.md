# Web Canvas Starter

A minimal game that already exposes `window.__PS_PROBE__`.

Keep the five functions and replace the game inside `step()`:

```js
window.__PS_PROBE__ = {
  version: "playsmith.probe/1",
  reset(seed) {},
  step(action) {},
  snapshot() {},
  metrics() {},
};
```

The starter opens from `file://` with no server. It is deliberately small: one player, two enemies, a score, a seed, and a deterministic loop. Copy it, then run:

```bash
node ../../scripts/probe.mjs --html index.html --out probe-report.json
```
