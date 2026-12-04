#!/usr/bin/env node
/**
 * PLAYSMITH NPC simulator CLI.
 *   node npc-sim.mjs --spec ../fixtures/npc-spec.json --seconds 60
 *   node npc-sim.mjs --spec ... --json --out ../../evidence/npc-report.json
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { simulate, summarize } from "./npc-core.mjs";

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const defaultSpec = path.join(path.dirname(fileURLToPath(import.meta.url)), "../fixtures/npc-spec.json");
const specPath = get("spec", defaultSpec);
const seconds = Number(get("seconds", "60"));
const out = get("out", "");
const json = args.includes("--json");
const quiet = args.includes("--quiet");
if (!fs.existsSync(specPath)) { console.error(`spec not found: ${specPath}`); process.exit(2); }
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
spec.duration = seconds;
const m = simulate(spec);
const summary = summarize(m);
m.trace = undefined; // keep report small; trace is for the browser lab
if (out) { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, JSON.stringify(m, null, 2)); if (!quiet) console.log(`wrote ${out}`); }
if (json) { console.log(JSON.stringify(m, null, 2)); }
else if (!quiet) {
  console.log(`\nPLAYSMITH NPC SIM · ${seconds}s · ${m.ticks} ticks`);
  console.log(`verdict: ${summary.verdict} | player damage ${m.playerDamage} | trace ${m.traceHash}`);
  for (const n of summary.npcs) console.log(`  ${n.id.padEnd(14)} ${String(n.role).padEnd(9)} attacks=${String(n.attacks).padEnd(2)} stuck=${n.stuck} flips=${n.flips}/min coverage=${n.coverage}`);
  if (summary.issues.length) { console.log("\nissues:"); for (const i of summary.issues) console.log(`  [${i.severity}] ${i.code}: ${i.message}`); }
  else console.log("\nno P0/P1 issues. Still not proof of fun — it is proof the NPC is not lying.");
}
