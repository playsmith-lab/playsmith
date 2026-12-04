#!/usr/bin/env node
/**
 * PLAYSMITH GX10 budget probe.
 *
 * The GX10 has 128 GB unified memory and ~273 GB/s memory bandwidth.
 * Token generation is bandwidth-bound, not FP4-compute-bound. This script
 * gives a *pre-flight* estimate: weights + KV cache + runtime overhead, then
 * a conservative decode estimate. It never claims to be a hardware benchmark.
 *
 *   node gx10-budget.mjs
 *   node gx10-budget.mjs --model qwen3-32b --quant int4 --context 65536 --kv int8
 *   node gx10-budget.mjs --all
 *   node gx10-budget.mjs --json
 */
import process from "node:process";
import { pathToFileURL } from "node:url";

export const GX10 = {
  id: "asus-ascent-gx10",
  memoryGB: 128,
  bandwidthGBs: 273,
  fp4Tflops: 1000,
  cpuCores: 20,
  systemPowerW: 240,
  socPowerW: 140,
  priceUsd: 2999,
  note: "128 GB LPDDR5x coherent unified memory; 1 PFLOP FP4; 20-core Arm; 240 W system / 140 W GB10 SoC.",
};

export const MODELS = [
  { id: "qwen3-8b", label: "Qwen3 8B", params: 8.2, layers: 36, kvHeads: 8, headDim: 128, tier: "draft" },
  { id: "qwen3-14b", label: "Qwen3 14B", params: 14.8, layers: 48, kvHeads: 8, headDim: 128, tier: "draft" },
  { id: "qwen3-32b", label: "Qwen3 32B", params: 32.8, layers: 64, kvHeads: 8, headDim: 128, tier: "build" },
  { id: "qwen3-30b-a3b", label: "Qwen3 30B-A3B", params: 30.5, layers: 48, kvHeads: 4, headDim: 128, tier: "build-fast" },
  { id: "llama3.3-70b", label: "Llama 3.3 70B", params: 70.6, layers: 80, kvHeads: 8, headDim: 128, tier: "audit" },
  { id: "qwen3-235b-a22b", label: "Qwen3 235B-A22B", params: 235, layers: 94, kvHeads: 4, headDim: 128, tier: "audit-max" },
  { id: "dense-200b", label: "Dense 200B (reference)", params: 200, layers: 96, kvHeads: 8, headDim: 128, tier: "audit-max" },
];

export const QUANTS = {
  int4: { bytes: 0.5, label: "INT4" },
  int8: { bytes: 1.0, label: "INT8" },
  fp8: { bytes: 1.0, label: "FP8" },
  fp16: { bytes: 2.0, label: "FP16" },
};

const KV_BYTES = { fp16: 2, int8: 1 };
const WEIGHT_OVERHEAD = 1.08;
const RUNTIME_OVERHEAD_GB = 1.6;
const DECODE_EFFICIENCY = 0.58;
const PREFILL_EFFICIENCY = 0.12;

export function estimate({ model, quant = "int4", context = 65536, kv = "int8" }) {
  const m = typeof model === "string" ? MODELS.find((x) => x.id === model) : model;
  if (!m) throw new Error(`unknown model: ${model}`);
  const q = QUANTS[quant];
  const kvBytes = KV_BYTES[kv];
  if (!q) throw new Error(`unknown quant: ${quant}`);
  if (!kvBytes) throw new Error(`unknown kv precision: ${kv}`);

  const weightsGB = m.params * q.bytes * WEIGHT_OVERHEAD;
  const kvPerTokenBytes = 2 * m.layers * m.kvHeads * m.headDim * kvBytes;
  const kvGB = (kvPerTokenBytes * context) / 1e9;
  const totalGB = weightsGB + kvGB + RUNTIME_OVERHEAD_GB;
  const headroomGB = GX10.memoryGB - totalGB;
  const decodeTokS = (GX10.bandwidthGBs * DECODE_EFFICIENCY) / (weightsGB + kvGB * 0.12);
  const prefillTokS = (GX10.fp4Tflops * 1000 * PREFILL_EFFICIENCY) / (2 * m.params);
  const fit = totalGB <= GX10.memoryGB - 8 ? "FIT" : totalGB <= GX10.memoryGB - 2 ? "TIGHT" : "OVER";
  return {
    profile: GX10.id,
    model: m,
    quant,
    kv,
    context,
    weightsGB: round(weightsGB, 2),
    kvPerTokenKB: round(kvPerTokenBytes / 1024, 2),
    kvGB: round(kvGB, 2),
    runtimeGB: RUNTIME_OVERHEAD_GB,
    totalGB: round(totalGB, 2),
    headroomGB: round(headroomGB, 2),
    decodeTokS: round(decodeTokS, 1),
    prefillTokS: round(prefillTokS, 0),
    fit,
    warning: "Pre-flight estimate, not a hardware benchmark. Verify on the target GX10 with the exact runtime, model revision and KV precision.",
  };
}

export function sweep() {
  return [
    estimate({ model: "qwen3-8b", quant: "int4", context: 32768, kv: "int8" }),
    estimate({ model: "qwen3-32b", quant: "int4", context: 65536, kv: "int8" }),
    estimate({ model: "qwen3-32b", quant: "int8", context: 65536, kv: "int8" }),
    estimate({ model: "llama3.3-70b", quant: "int4", context: 32768, kv: "int8" }),
    estimate({ model: "dense-200b", quant: "int4", context: 8192, kv: "int8" }),
  ];
}

function round(n, d) {
  const p = 10 ** d;
  return Math.round(n * p) / p;
}

function fmt(n, d = 1) {
  return Number(n).toFixed(d);
}

function printRows(rows) {
  console.log("");
  console.log("PLAYSMITH GX10 BUDGET PROBE");
  console.log(`target: ${GX10.memoryGB} GB unified / ${GX10.bandwidthGBs} GB/s / ${GX10.fp4Tflops} TFLOP FP4`);
  console.log("");
  console.log("model                 quant  ctx     weights   KV     total   headroom  decode   fit");
  console.log("--------------------  -----  ------  -------  -----  ------  --------  ------  -----");
  for (const r of rows) {
    console.log(
      `${r.model.label.padEnd(20)}  ${String(r.quant).padEnd(5)}  ${String(r.context / 1024 + "k").padEnd(6)}  ${fmt(r.weightsGB).padStart(7)}  ${fmt(r.kvGB).padStart(5)}  ${fmt(r.totalGB).padStart(6)}  ${fmt(r.headroomGB).padStart(8)}  ${fmt(r.decodeTokS).padStart(6)}  ${r.fit}`
    );
  }
  console.log("");
  console.log("decode is a conservative bandwidth-bound estimate, not a tokens/s promise.");
  console.log("rule: keep >= 8 GB headroom; use 27B/INT4/64k for build, 70B+ for audit only.");
}

function main() {
  const args = process.argv.slice(2);
  const get = (key, fallback) => {
    const i = args.indexOf(`--${key}`);
    return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : fallback;
  };
  if (args.includes("--help") || args.includes("-h")) {
    console.log("usage: gx10-budget.mjs [--model id] [--quant int4|int8|fp8|fp16] [--context n] [--kv int8|fp16] [--json] [--all] [--list]");
    process.exit(0);
  }
  if (args.includes("--list")) {
    for (const m of MODELS) console.log(`${m.id.padEnd(20)} ${m.label.padEnd(22)} ${m.params}B  ${m.tier}`);
    return;
  }
  if (args.includes("--all")) {
    const rows = sweep();
    if (args.includes("--json")) console.log(JSON.stringify({ profile: GX10, rows }, null, 2));
    else printRows(rows);
    return;
  }
  const model = get("model", "qwen3-32b");
  const quant = get("quant", "int4");
  const context = Number(get("context", "65536"));
  const kv = get("kv", "int8");
  const r = estimate({ model, quant, context, kv });
  if (args.includes("--json")) console.log(JSON.stringify(r, null, 2));
  else {
    printRows([r]);
    console.log(`\nverdict: ${r.fit}  |  headroom ${fmt(r.headroomGB)} GB  |  decode ~${fmt(r.decodeTokS)} tok/s`);
    console.log(`note: ${r.warning}`);
  }
}

// Windows 下 `file://C:\...` 与 `file:///C:/...` 不相等，直接比较会让 CLI 静默空跑。
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main();
