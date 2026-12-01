/**
 * Ask the live pi-durable agent one free-form question N times and print where each answer's time went.
 *
 *   source /workspace/up-env.sh   # PI_PROVIDER, PI_MODEL_ID, PI_BASE_URL, PI_API_KEY_ENV (the key itself stays in the env)
 *   npm run ask -- "갤럭시는 방수가 돼?"                      # answer + profile; writes only runs/ask-<time>/profile.json
 *   PI_MAX_TURNS=<n>                                          # tool-round cap (default 12, same as the bench)
 *   npm run ask -- "갤럭시 S26 지금 혜택 뭐야?" --n 3 --out runs/ask-s26-offers   # also saves answer-<i>.json (answer + trace)
 *
 * profile.json holds numbers, tool names and samsung.com URLs only (src/profile.ts); the answer text is saved only with --out.
 * Runs one after another (not parallel) so the shared samsung.com limiter and the model API see a gentle load, and so the profile's
 * request count can be checked against the client's own counters.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createPiDurableAdapter } from "../src/adapters/pi-durable.ts";
import { aggregate, formatQuestion, formatRun, profileFile, uniqueAskDir, type QuestionProfile } from "../src/profile.ts";
import { maxTurnsFromEnv } from "../src/provider.ts";

const args = process.argv.slice(2);
const flag = (name: string, d: string) => (args.includes(name) ? args[args.indexOf(name) + 1]! : d);
const question = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1]!.startsWith("--")));
if (!question) throw new Error('usage: ask.ts "<question>" [--n 3] [--out <dir>]');
const n = Math.max(1, Number(flag("--n", "1")));
const saveAnswers = args.includes("--out");
const out = saveAnswers ? flag("--out", `runs/ask-${new Date().toISOString().replace(/[:.]/g, "").slice(0, 20)}`) : uniqueAskDir(new Date(), existsSync);
mkdirSync(out, { recursive: true });

const adapter = await createPiDurableAdapter({ profile: true, maxTurns: maxTurnsFromEnv() });
/** samsung.com requests by the client counters (every service of the scope plus the shared catalog). */
const clientRequests = () => {
  const s: any = adapter.summary?.().samsung ?? {};
  return (s.requests ?? 0) + (s.catalogRequests ?? 0);
};
const profiles: QuestionProfile[] = [];
for (let i = 1; i <= n; i++) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(new Error("timeout")), 180_000);
  const before = clientRequests();
  try {
    const res = await adapter.ask({ taskId: `ask-${i}`, question, persona: { summary: "", age: 0, occupation: "", location: "" }, site: "us" }, { signal: ac.signal, timeoutMs: 180_000 });
    if (saveAnswers) writeFileSync(join(out, `answer-${i}.json`), JSON.stringify({ question, ...res }, null, 2));
    console.log(`#${i} finish ${res.finishReason ?? "?"}\n${res.answer}\n`);
    if (res.profile) {
      profiles.push(res.profile);
      console.log(formatQuestion(res.profile));
      const counted = clientRequests() - before;
      console.log(counted === res.profile.samsung.requests ? `  check    the client counted the same ${counted} requests\n` : `  check    MISMATCH: the client counted ${counted} requests, the profile ${res.profile.samsung.requests}\n`);
    }
  } catch (e) {
    console.log(`#${i} error: ${String(e)}`);
  } finally {
    clearTimeout(timer);
  }
}
writeFileSync(join(out, "profile.json"), JSON.stringify(profileFile(out.split("/").pop()!, profiles), null, 2));
if (profiles.length > 1) console.log(formatRun(profiles, aggregate(profiles)));
console.log(`profile: ${join(out, "profile.json")}`);
