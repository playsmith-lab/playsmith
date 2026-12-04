# The Game Contract

A contract is a small, falsifiable document. It is not a pitch deck.

## Required fields

- `brief` — the creator's sentence, verbatim.
- `engine` — canvas, three, phaser, godot, unity, other.
- `genre` — action-arena, shooter, survival, platformer, puzzle, rpg, tower-defense, racing, rhythm, sandbox.
- `scope` — `single-session` or `adapter-required`.
- `loop` — 4 steps, each with a player decision.
- `verbs` — 3–5, each with an input and a feedback.
- `nonGoals` — exactly 3 things this build will not do.
- `metrics` — at least 3 numbers with a target and a reason.
- `probe` — the five-function contract, seeds, steps, fixed dt.
- `acceptance` — P0/P1 gates, not adjectives.
- `openQuestions` — the assumptions that could kill the build.

## Contract tests

1. Can a stranger read the loop and predict the first 10 seconds?
2. Does every non-goal remove a feature, not a quality bar?
3. Is every metric a number with a unit and a range?
4. Is every acceptance gate executable by a script?
5. Does the engine adapter exist before the content?

## Scope honesty

If the request is a genre the reference runtime cannot support, output `adapter-required` and name the missing adapter. Do not silently map tower-defense into an arena. A smaller true build beats a larger false one.
