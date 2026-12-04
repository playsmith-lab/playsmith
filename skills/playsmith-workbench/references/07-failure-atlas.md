# Failure Atlas (24 codes)

Use these codes in probe reports and repair ledgers. A shared vocabulary makes the next run cheaper.

## Boot / runtime
- `BOOT_BLANK` — page loads, nothing renders.
- `BOOT_CORS` — asset blocked by file:// origin.
- `BOOT_KEY` — build requires a model/API key.
- `BOOT_404` — missing asset or route.
- `BOOT_INPUT` — input never reaches the game.
- `BOOT_RESET` — reset leaves stale state.
- `BOOT_HASH` — same seed gives a different trace.

## Simulation
- `SIM_NAN` — position/HP/score becomes NaN.
- `SIM_FREEZE` — no movement for 2s under input.
- `SIM_TELEPORT` — position jumps outside the world.
- `SIM_COLLISION` — actor passes through a blocker.
- `SIM_RNG` — wall-clock or unseeded randomness.
- `SIM_DT` — frame-rate-dependent movement.

## NPC
- `NPC_OMNISCIENT` — sees through walls/range.
- `NPC_STUCK` — cannot reach a path point.
- `NPC_OSCILLATION` — state flips at a boundary.
- `NPC_NO_TELEGRAPH` — damage without warning.
- `NPC_PASSIVE` — never attacks.
- `NPC_COLLAPSE` — most states unreachable.
- `NPC_MEMORY_LEAK` — never forgets, or forgets instantly.

## Delivery
- `SHIP_KEY` — shipped path needs a secret.
- `SHIP_EXTERNAL` — depends on a CDN or server.
- `SHIP_CLAIM` — README claim has no evidence.
- `SHIP_ORIGINALITY` — copied source/copy/asset without provenance.
