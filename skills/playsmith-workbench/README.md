# PLAYSMITH WORKBENCH / Skill

This folder is the portable Skill. Its commands are relative to this directory.

```bash
node scripts/gx10-budget.mjs --all
node scripts/game-contract.mjs --brief "..." --engine three --out design/game-contract.md
node scripts/npc-sim.mjs --spec fixtures/npc-spec.json --seconds 60 --out evidence/npc-report.json
node scripts/probe.mjs --html starters/web-canvas/index.html --out evidence/probe-report.json
node scripts/gate.mjs --report evidence/probe-report.json
node scripts/cards.mjs "telegraph"
```

Read `SKILL.md` first. The 16 gates, 32 cards and four ledgers are the product; the scripts are the enforcement.

The probe needs `playwright-core` and a Chromium binary. The other scripts have zero dependencies beyond Node.js.
