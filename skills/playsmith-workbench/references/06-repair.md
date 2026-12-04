# Bounded Repair

## The loop

1. **Observe** — one failing gate, one metric, one trace.
2. **Hypothesize** — one sentence that predicts the direction and size of change.
3. **Patch** — one parameter or one declared knob; no structure.
4. **Re-run** — same seeds + one fresh seed.
5. **Decide** — accept only if score gain > noise floor and no P0 regresses.
6. **Record** — row in `design/repair-ledger.md`; reject and rollback if not.
7. **Stop** — max 4 rounds; then write the contradiction.

## Noise floor

Use 2 points on a 100-point scale or 5% relative, whichever is larger. A 1-point gain after 4 runs is noise. Do not ship a patch because it makes the chart look busier.

## Allowed knobs (examples)

- enemy HP / damage / speed / spawn interval
- player HP / speed / dash cooldown / fire rate
- wave count / rest duration / drop rate
- NPC perception / memory / telegraph / cooldown
- camera distance / FOV (if not structural)

## Forbidden during repair

- Changing the scoring function.
- Deleting a failing seed.
- Rewriting the level to hide a spawn bug.
- Adding a new system to distract from a P0.
- Calling a 1-point change "significant".

## Contradiction report

If four rounds fail, write:

> We believed ___ would move ___ by ___. Four bounded patches did not. The evidence suggests the cause is ___ (structural), not ___. The next decision is ___, not another patch.

That report is a deliverable, not a failure.
