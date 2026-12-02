/**
 * Batch runner for OpenRouter models released >= 2026-09-01 with input price < $0.20/1M (tools=Y, in pi catalog),
 * skipping any model already evaluated in runs/pi-us-eval/.
 * Rebuilds runs/index.html after each model and stops safely if OpenRouter remaining credit < $0.20.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const MODELS = [
  // Highlight / popular recent models first
  "anthropic/claude-haiku-5.5",
  "openai/gpt-6-luna-pro",
  "openai/gpt-6-luna",
  "minimax/minimax-m3.1-flash",
  "tencent/hy4-flash",
  "meta/muse-ember",
  "thinkingmachines/inkling-2-small",
  "thinkingmachines/inkling-2-mini",
  "xiaomi/mimo-v2.6-flash",
  "qwen/qwen3.8-omni-flash",
  "nvidia/nemotron-3.5-super-vl",
  "kt/midm-k-3.0-pro",
  "upstage/solar-pro-4-contributor",
  "upstage/solar-mini4",
  "inclusionai/lingsante-3.1-air-vl",
  "inclusionai/ling-3.1-flash",
  "inclusionai/ling-3.0-flash-vl",
  "radixark/daisyrose-27b",
  "ricursiveai/ripple-65b-preview",
  "particle-ai/particle-1",
  "perceptron/perceptron-mk1.5",
  "liquid/lfm-2.5-24b-a2b",
  "liquid/lfm-3-1.7b",
  "prism-ml/ternary-bonsai-2-27b",
  "prism-ml/ternary-bonsai-2-9b",
];

async function remainingCredit() {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return Infinity;
  try {
    const r = await fetch("https://openrouter.ai/api/v1/auth/key", { headers: { authorization: `Bearer ${key}` } });
    const j = await r.json();
    return Number(j.data?.limit_remaining ?? Infinity);
  } catch {
    return Infinity;
  }
}

let completed = 0;
let skipped = 0;
for (let i = 0; i < MODELS.length; i++) {
  const id = MODELS[i];
  const slug = id.split("/").pop();
  const outDir = join("runs/pi-us-eval", slug);
  if (existsSync(join(outDir, "summary.json"))) {
    console.log(`[SKIP ${i + 1}/${MODELS.length}] ${id} (already in ${outDir})`);
    skipped++;
    continue;
  }
  const rem = await remainingCredit();
  if (rem < 0.2) {
    console.log(`[STOP] OpenRouter remaining credit $${rem.toFixed(2)} < $0.20; stopping before ${id}.`);
    break;
  }
  console.log(`\n========== [${i + 1}/${MODELS.length}] ${id} (OpenRouter remaining: $${rem.toFixed(2)}) ==========`);
  try {
    execFileSync(
      process.execPath,
      [
        "--experimental-strip-types",
        "scripts/pi-rpc-bench-us.mjs",
        "--provider", "openrouter",
        "--model", id,
        "--out", outDir,
        "--concurrency", "3",
        "--timeout-ms", "120000",
      ],
      { stdio: "inherit" },
    );
    completed++;
  } catch (e) {
    console.error(`[ERROR] ${id}:`, e?.message ?? String(e));
  }
  try {
    execFileSync(process.execPath, ["scripts/build-runs-index.mjs"], { stdio: "inherit" });
  } catch {}
}

console.log(`\nSweep finished: completed=${completed}, skipped=${skipped}, total=${MODELS.length}`);
