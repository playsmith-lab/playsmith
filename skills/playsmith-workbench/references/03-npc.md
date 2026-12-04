# NPC Behavior: make it testable before it is cute

## The four questions

1. **Can it perceive?** Range, FOV, line of sight, memory. If it always knows, it is not an NPC; it is a global variable.
2. **Can it move?** Path, collision, sliding, stuck. A state machine that cannot reach the player is a decoration.
3. **Can it telegraph?** Every damage event needs a warning longer than human reaction time. 250ms is the floor; 400–700ms is a readable attack.
4. **Can it recover?** Losing sight must lead to search, then patrol. Instant amnesia is as fake as omniscience.

## State contract

Use a small explicit set:

- `patrol` — move between posts; wait at a post is allowed.
- `chase` — move to last seen; attack range check.
- `windup` — stop, show telegraph, commit.
- `attack` — apply damage once, start cooldown.
- `search` — go to last seen, wait for memory, then patrol.
- `stunned` / `dead` — optional, but if present they must be reachable.

Every transition needs a condition and a timestamp in the trace.

## Metrics

| metric | pass | why |
|---|---|---|
| `stuckRatio` | < 12% | A full second below 3px outside a designed wait is a bug. |
| `stateFlipsPerMin` | < 100 | More is oscillation, not intelligence. |
| `coverage` | ≥ 0.5 (3/6 states) | Unreachable states are dead code. |
| `telegraphMin` | ≥ 0.25s | No warning is unfair, not hard. |
| `firstAttackAt` | 1–20s | A close guard may strike early if telegraphed; after 20s is a statue. |
| `playerDamage` | 20–70 / 60s | 0 is passive; 80+ is a damage bug. |

## What to repair first

1. **Stuck** → collision, path point, obstacle, radius. Do not raise speed.
2. **No attack** → perception, range, state transition. Do not lower player HP.
3. **Oscillation** → hysteresis, cooldown, memory. Do not add a new state.
4. **Unfair** → windup, audio/visual cue. Do not reduce damage to zero.
5. **State collapse** → delete the dead state or fix the condition. Do not add a random transition.

## Export

`npc-spec.json` is engine-agnostic. The same spec can drive a Canvas sim, a Three.js enemy, a Phaser sprite, or a Godot state machine. The spec is the source of truth; the engine is an adapter.
