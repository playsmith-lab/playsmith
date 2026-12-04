# The 16-Gate Cognitive Ladder

The unit of progress is not a longer chain of thought. It is an artifact that makes the next claim cheaper to falsify.

## Layer A — Frame

### 1. INTENT
**Question:** what does the player do under what pressure, and when does the session end?
**Artifact:** one sentence in `design/game-contract.md`.
**Failure signal:** the sentence contains three verbs and no pressure.
**Gate:** a stranger can repeat it back without reading the feature list.

### 2. SCOPE
**Question:** which genre, engine, session length, and three non-goals?
**Artifact:** scope block + non-goals.
**Failure signal:** "we'll add multiplayer later" appears before the first verb.
**Gate:** every non-goal is testable by absence.

### 3. EVIDENCE
**Question:** what will prove "done" before code exists?
**Artifact:** a probe target, an NPC metric, a screenshot, one number.
**Failure signal:** "looks good" is the only acceptance criterion.
**Gate:** every claim has a path in `evidence/`.

### 4. BUDGET
**Question:** which model, context, weights, KV, wall-clock and repair rounds?
**Artifact:** `design/budget.json` from `gx10-budget.mjs`.
**Failure signal:** a 200B model for a 20-line change; 8GB headroom ignored.
**Gate:** `fit != OVER` and `headroom >= 8 GB`.

## Layer B — Build

### 5. RETRIEVE
**Question:** what already exists that solves this?
**Artifact:** a short reuse list: engine, physics, font, probe, card.
**Failure signal:** hand-rolled 3D math, bitmap font, or collision from zero.
**Gate:** every hand-rolled layer has a written reason no proven option works.

### 6. CONTRACT
**Question:** are loop, verbs, numbers, module ownership and probe hooks locked?
**Artifact:** `design/game-contract.md`.
**Failure signal:** code invents a new metric after the test fails.
**Gate:** the contract has numbers, not adjectives.

### 7. SKELETON
**Question:** can the engine boot, reset, step at 1/60, and expose a snapshot?
**Artifact:** a running skeleton with `__PS_PROBE__`.
**Failure signal:** a menu with no state; a screenshot-only test.
**Gate:** `probe.mjs` can reset and step before content exists.

### 8. SLICE
**Question:** what is the smallest end-to-end playable verb?
**Artifact:** one verb, one fail state, one success state.
**Failure signal:** three menus and no interaction.
**Gate:** a cold start reaches the core verb in <10s.

## Layer C — Verify

### 9. PROBE
**Question:** does the game survive 3 seeds × 1800 steps?
**Artifact:** `evidence/probe-report.json`.
**Failure signal:** one happy path; no NaN check; no same-seed replay.
**Gate:** no pageerror, no console error, no NaN, no 2s freeze, deterministic same seed.

### 10. NPC
**Question:** can every NPC see, chase, telegraph, attack, lose sight, and recover?
**Artifact:** `evidence/npc-report.json` + state timeline.
**Failure signal:** permanent chase, contact damage, state collapse.
**Gate:** no P0; coverage ≥ 3; telegraph ≥ 0.25s; stuck < 12%.

### 11. COUNTERFACTUAL
**Question:** does the repair actually beat no repair?
**Artifact:** baseline / no-repair / random-repair / oracle table.
**Failure signal:** "we changed something and it feels better".
**Gate:** accepted repair > baseline + noise floor (2 points or 5%).

### 12. GATE
**Question:** which P0/P1 gates fail, and what is the repair?
**Artifact:** `evidence/gate-report.json`.
**Failure signal:** P1 warnings vanish from the README.
**Gate:** P0 zero; every P1 has an owner and an issue row.

## Layer D — Ship

### 13. REPAIR
**Question:** is the patch bounded and reversible?
**Artifact:** `design/repair-ledger.md`.
**Failure signal:** a structural rewrite disguised as tuning.
**Gate:** one hypothesis, one patch, max 4 rounds, rollback on no gain.

### 14. REPLAY
**Question:** does the exact player entry still work after repair?
**Artifact:** screenshot + same-seed hash + fresh seed.
**Failure signal:** only the harness works.
**Gate:** file:// or the shipped URL opens with zero flags and zero keys.

### 15. CLAIM
**Question:** does every sentence in the README map to evidence?
**Artifact:** claim table: sentence → file → hash.
**Failure signal:** "revolutionary", "seamless", "fun" without a probe.
**Gate:** unsupported adjectives deleted.

### 16. HANDOFF
**Question:** can a new agent continue without this chat?
**Artifact:** README, contract, evidence, known issues, next budget.
**Failure signal:** a zip with no probe and no known issues.
**Gate:** a fresh agent can run the first command in under 5 minutes.

## Stop rule

Four repair rounds without a gate pass is a contradiction, not a motivation problem. Stop, write the contradiction, and ask a design question.
