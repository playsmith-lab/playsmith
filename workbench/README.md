# PLAYSMITH WORKBENCH

**A general AI game-creation workbench, not another game.**

Most "AI game" demos stop at a generated screenshot. This workbench gives a creator four things that survive after the chat closes:

1. a **Game Contract** that turns a brief into a testable design;
2. an **NPC behavior simulator** that runs before art;
3. a **five-function probe** that drives any HTML/canvas/Three.js/Phaser game;
4. a **GX10 memory budget** that chooses the model before the model chooses the frame rate.

It is designed as a Skill: 16 gates, 32 executable cards, 4 ledgers, 6 local CLIs. No cloud key, no mandatory server, and every claim has an evidence file.

## Why this is not a single game

The workbench does not ship a shooter, a tower-defense map, or a platformer. It ships the layer between a creator's sentence and an engine:

```text
brief
  → game-contract.md
  → smallest playable slice
  → npc-spec.json + npc-report.json
  → probe-report.json
  → gate-report.json
  → repair-ledger.md
  → shipped game + evidence/
```

Any genre can use the same layer. The contract names the genre and the missing adapter instead of silently turning a tower-defense request into an arena.

## Quick start

```bash
npm install
# optional, only for the headless probe:
npx playwright-core install chromium

# 1. frame a game
node skill/scripts/game-contract.mjs \
  --brief "三人小队守一波波怪，波次间选升级" \
  --engine three --out design/game-contract.md

# 2. choose a local model
node skill/scripts/gx10-budget.mjs --all
node skill/scripts/gx10-budget.mjs \
  --model qwen3-32b --quant int4 --context 65536 --kv int8

# 3. test an NPC before art
node skill/scripts/npc-sim.mjs \
  --spec skill/fixtures/npc-spec.json --seconds 60 \
  --out evidence/npc-report.json

# 4. probe any game that exposes the five-function adapter
CHROMIUM_PATH=/path/to/chromium \
node skill/scripts/probe.mjs \
  --html skill/fixtures/probe-game.html \
  --out evidence/probe-report.json --shot evidence/probe.png

# 5. evaluate explicit gates
node skill/scripts/gate.mjs --report evidence/probe-report.json
node skill/scripts/gate.mjs --report evidence/npc-report.json
```

The NPC and budget tools have no browser dependency. The probe needs `playwright-core` and a Chromium binary; `CHROMIUM_PATH` is optional when a standard binary exists.

## Evidence (local dry-run, 2026-12-01)

### Generic probe

Fixture: `skill/fixtures/probe-game.html`, 3 seeds × 1800 steps at 1/60.

| seed | score | hp | trace hash |
|---:|---:|---:|---|
| 1 | 440 | 100 | `91e1989a` |
| 2 | 440 | 100 | `70d4b696` |
| 3 | 430 | 100 | `8dee5776` |
| 1 (repeat) | 440 | 100 | `91e1989a` |

Zero pageerror, zero console.error, zero NaN, zero stuck. Gates: **8/8 PASS**.

### NPC behavior

Fixture: 3 NPCs, 3 obstacles, 60 seconds, fixed `dt=1/60`.

| NPC | role | attacks | stuck | flips/min | coverage | telegraph min |
|---|---|---:|---:|---:|---:|---:|
| `guard-01` | guard | 4 | 5.0% | 28 | 67% | 0.45s |
| `ambusher-01` | ambusher | 2 | 1.7% | 23 | 67% | 0.32s |
| `support-01` | support | 1 | 10.0% | 13 | 67% | 0.70s |

`playerDamage = 56`, `traceHash = 9bfb06f7`, verdict **PASS**. Gates: **6/6 PASS**.

### GX10 budget

Pre-flight estimate, not a physical benchmark.

| model | quant | ctx | total | headroom | decode est. | fit |
|---|---|---:|---:|---:|---:|---|
| Qwen3 8B | INT4 | 32k | 8.4 GB | 119.6 GB | 33.6 tok/s | FIT |
| Qwen3 32B | INT4 | 64k | 27.9 GB | 100.1 GB | 8.4 tok/s | FIT |
| Llama 3.3 70B | INT4 | 32k | 45.1 GB | 82.9 GB | 4.1 tok/s | FIT |
| Dense 200B | INT4 | 8k | 111.2 GB | 16.8 GB | 1.5 tok/s | FIT |
| Qwen3 235B-A22B | INT4 | 32k | 131.7 GB | -3.6 GB | 1.2 tok/s | **OVER** |

The 32B / INT4 / 64k row is the recommended build seat. The 235B row is why "128 GB" is not "run anything".

## The 16 gates

- **A / Frame:** INTENT, SCOPE, EVIDENCE, BUDGET
- **B / Build:** RETRIEVE, CONTRACT, SKELETON, SLICE
- **C / Verify:** PROBE, NPC, COUNTERFACTUAL, GATE
- **D / Ship:** REPAIR, REPLAY, CLAIM, HANDOFF

A gate is a floor, not a proof of fun. P0 stops the line. P1 goes into `evidence/known-issues.md`; it does not disappear because the next screenshot looks nice.

## The 32 cards

`skill/references/cards.json` contains 32 checks. Each has a question, an anti-pattern, a probe, and a repair direction. Query them:

```bash
node skill/scripts/cards.mjs "telegraph"
node skill/scripts/cards.mjs "npc"
```

Cards are prompts for a test, not trivia.

## GX10 target

- ASUS Ascent GX10 / NVIDIA GB10 Grace Blackwell
- 128 GB LPDDR5x unified memory
- 273 GB/s memory bandwidth
- 1 PFLOP FP4 AI performance
- 20-core Arm CPU
- 240 W system peak / 140 W GB10 SoC
- 128 GB version supports up to 200B-parameter local inference

Public references:

- <https://www.asus.com.cn/networking-iot-servers/desktop-ai-supercomputer/ultra-small-ai-supercomputers/asus-ascent-gx10/>
- <https://rog.asus.com/us/support/faq/1056142/>

All decode numbers are bandwidth-bound estimates. The workbench labels them `TARGET` until a physical GX10 measurement exists.

## Layout

```text
index.html                         # this page, single file, no external CDN
web/page-template.html             # editable source
web/build.mjs                      # injects real evidence into index.html
skill/SKILL.md                     # the Skill entry point
skill/references/                  # constitution, gates, GX10, NPC, probe, repair, cards
skill/scripts/game-contract.mjs    # brief → contract
skill/scripts/gx10-budget.mjs      # model / KV / headroom
skill/scripts/npc-core.mjs         # deterministic NPC core
skill/scripts/npc-sim.mjs          # NPC CLI
skill/scripts/probe.mjs            # engine-agnostic headless probe
skill/scripts/gate.mjs             # explicit gates
skill/scripts/cards.mjs            # 32-card query
skill/fixtures/                    # reproducible fixtures
evidence/                          # probe, NPC, gates, screenshots
playsmith-workbench.skill.zip      # packaged Skill
```

## Known limits

- There is no physical GX10 in this run. Every performance number is a pre-flight estimate, not a measured benchmark.
- The probe needs `playwright-core` and Chromium. The NPC, contract, cards and budget scripts do not.
- "Fun" is not automated. The probe checks crashes, NaN, stuck states, determinism and progress signals. A human still has to decide whether the loop is worth playing.
- Godot and Unity adapters are specified as a five-function bridge, not shipped as complete engine plugins. The browser path is implemented and tested.
- The reference runtime supports action-arena, shooter and survival as `single-session`; other genres return `adapter-required` instead of being silently mapped.

## Originality

This is an independent implementation for this entry. It contains no competitor source code, copy, cards, assets, or prompt text. Public competitor pages were read only to understand the problem boundary; the implementation, page copy, names and tests were written from first principles. Third-party dependencies and public specifications are listed in `THIRD-PARTY.md`.

## License

MIT. See `LICENSE`.
