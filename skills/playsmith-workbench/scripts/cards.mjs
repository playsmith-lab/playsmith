#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const cards = JSON.parse(fs.readFileSync(path.join(here, "../references/cards.json"), "utf8"));
const q = process.argv.slice(2).join(" ").toLowerCase().trim();
const hits = q ? cards.filter((c) => JSON.stringify(c).toLowerCase().includes(q)) : cards;
if (!hits.length) { console.log(`no cards for "${q}"`); process.exit(1); }
for (const c of hits) {
  console.log(`\n[${c.layer}] ${c.id}`);
  console.log(`Q: ${c.question}`);
  console.log(`ANTI: ${c.anti}`);
  console.log(`PROBE: ${c.probe}`);
  console.log(`REPAIR: ${c.repair}`);
}
