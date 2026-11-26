/**
 * Ask the live pi-durable agent one free-form question N times and save every answer with its trace (the model's scripts and the
 * tool output it saw), e.g. to check that a benefit answer's dates and amounts trace to the data.
 *
 *   source /workspace/up-env.sh   # PI_PROVIDER, PI_MODEL_ID, PI_BASE_URL, PI_API_KEY_ENV (the key itself stays in the env)
 *   node --experimental-strip-types scripts/ask.ts "갤럭시 S26 지금 혜택 뭐야?" --n 3 --out runs/ask-s26-offers
 *
 * Runs one after another (not parallel) so the shared samsung.com limiter and the model API see a gentle load.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createPiDurableAdapter } from "../src/adapters/pi-durable.ts";

const args = process.argv.slice(2);
const flag = (name: string, d: string) => (args.includes(name) ? args[args.indexOf(name) + 1]! : d);
const question = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1]!.startsWith("--")));
if (!question) throw new Error('usage: ask.ts "<question>" [--n 3] [--out <dir>]');
const n = Math.max(1, Number(flag("--n", "1")));
const out = flag("--out", `runs/ask-${new Date().toISOString().replace(/[:.]/g, "").slice(0, 15)}`);
mkdirSync(out, { recursive: true });

const adapter = await createPiDurableAdapter();
for (let i = 1; i <= n; i++) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(new Error("timeout")), 180_000);
  const started = Date.now();
  try {
    const res: any = await adapter.ask({ taskId: `ask-${i}`, question, persona: { summary: "", age: 0, occupation: "", location: "" }, site: "us" }, { signal: ac.signal } as any);
    writeFileSync(join(out, `answer-${i}.json`), JSON.stringify({ question, wallMs: Date.now() - started, ...res }, null, 2));
    console.log(`#${i} ${Date.now() - started} ms, ${res.usage?.inputTokens} in / ${res.usage?.outputTokens} out tokens, finish ${res.finishReason ?? "?"}\n${res.answer}\n`);
  } catch (e) {
    writeFileSync(join(out, `answer-${i}.json`), JSON.stringify({ question, error: String(e) }, null, 2));
    console.log(`#${i} error: ${String(e)}`);
  } finally {
    clearTimeout(timer);
  }
}
console.log(JSON.stringify(adapter.summary?.()));
