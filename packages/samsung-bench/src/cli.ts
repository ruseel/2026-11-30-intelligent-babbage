/**
 * samsung-bench CLI.
 *   node --experimental-strip-types src/cli.ts <run|grade|report|all|eval> [options]
 * Options:
 *   --adapter <spec>      mock:oracle (default) | mock:naive | cli:<cmd> | module:<file>#<fn> | pi-retrieval | pi-durable
 *   --run-id <id>         default: <adapter>-<timestamp>. An id is used once: reusing one is refused unless --overwrite
 *   --suite us|kr|jp|cn|ca|ca_fr|de|fr|il|in|it|es|au|tr|ch|sa|uk|br|pl|nl|be|be_fr|ae|ae_ar|at|no|sg|ph|vn|my|mx|hk|hk_en|za|ro|pk|th|co|tw|ar|dk|fi|cz|pe|n_africa|eg|cl|pt|kz|hr|lt|levant_ar|gr|hu|ua|latin|si|levant|lv|ee|iq_ar|iq_ku|nz|sk|bg|py|spec|all  task suite: us = tasks/ (default), kr = tasks-kr/, jp = tasks-jp/ (samsung.com/jp), cn = tasks-cn/
 *                         (samsung.com.cn), ca = tasks-ca/ (samsung.com/ca), ca_fr = tasks-ca_fr/ (samsung.com/ca_fr), de = tasks-de/ (samsung.com/de), fr = tasks-fr/ (samsung.com/fr), il = tasks-il/ (samsung.com/il), in = tasks-in/ (samsung.com/in), it = tasks-it/ (samsung.com/it), mx = tasks-mx/ (samsung.com/mx), au = tasks-au/ (samsung.com/au), tr = tasks-tr/ (samsung.com/tr), sg = tasks-sg/ (samsung.com/sg), no = tasks-no/ (samsung.com/no), ae = tasks-ae/ (samsung.com/ae), ae_ar = tasks-ae_ar/ (samsung.com/ae_ar), ch = tasks-ch/ (samsung.com/ch), ch_fr = tasks-ch_fr/ (samsung.com/ch_fr), sa = tasks-sa/ (samsung.com/sa), sa_en = tasks-sa_en/ (samsung.com/sa_en), uk = tasks-uk/ (samsung.com/uk), br = tasks-br/ (shop.samsung.com/br), pl = tasks-pl/ (samsung.com/pl), nl = tasks-nl/ (samsung.com/nl), ph = tasks-ph/ (samsung.com/ph), vn = tasks-vn/ (samsung.com/vn), my = tasks-my/ (samsung.com/my), hk = tasks-hk/ (samsung.com/hk), hk_en = tasks-hk_en/ (samsung.com/hk_en), za = tasks-za/ (samsung.com/za), ro = tasks-ro/ (samsung.com/ro), pk = tasks-pk/ (samsung.com/pk), th = tasks-th/ (samsung.com/th), at = tasks-at/ (samsung.com/at), be = tasks-be/ (samsung.com/be), be_fr = tasks-be_fr/ (samsung.com/be_fr), lt = tasks-lt/ (samsung.com/lt), levant_ar = tasks-levant_ar/ (samsung.com/levant_ar), gr = tasks-gr/ (samsung.com/gr), hu = tasks-hu/ (samsung.com/hu), ua = tasks-ua/ (samsung.com/ua), latin = tasks-latin/ (shop.samsung.com/latin/ecu/ec), si = tasks-si/ (samsung.com/si), levant = tasks-levant/ (samsung.com/levant), lv = tasks-lv/ (samsung.com/lv), ee = tasks-ee/ (samsung.com/ee), iq_ar = tasks-iq_ar/ (samsung.com/iq_ar), iq_ku = tasks-iq_ku/ (samsung.com/iq_ku), nz = tasks-nz/ (samsung.com/nz), sk = tasks-sk/ (samsung.com/sk), bg = tasks-bg/ (samsung.com/bg), py = tasks-py/ (shop.samsung.com/latin/py), all = us + kr; a comma list (us,jp) runs several
 *   --tasks q01,q05       task id prefixes (default all in the suite)
 *   --repeats <n>         ask every task n times (default 1); grading reports mean, sd, 95% interval, per-task pass rate
 *   --timeout-ms <n>      per task (default 180000)
 *   --concurrency <n>     tasks in flight (default 4, max 8)
 *   --cache-scope task|repeat|run   where the Samsung page/doc caches live (default task = cold per task); recorded in meta.json
 *   --max-turns <n>       tool rounds one task may take before it is cut off as an error (default 12, env PI_MAX_TURNS)
 *   --samsung-rps <n> --samsung-burst <n> --samsung-concurrency <n> --samsung-retries <n>
 *                         shared samsung.com limits (defaults 4 req/s, burst 12, 4 in flight, 2 retries with backoff)
 *   --no-profile          skip the per-question time profile (pi-durable adapter; on by default, written to runs/<id>/profile.json)
 *   --overwrite           wipe an existing run id's transcripts/meta/grades instead of refusing
 *   --no-judge            skip the LLM judge even if a key is set
 *   --max-age-days <n>    volatile facts older than this are skipped (default 3, env GT_MAX_AGE_DAYS)
 *   --strict-stale        grade volatile facts even when stale
 *   --now <iso>           grading clock (tests / replays)
 * eval: one-command baseline. Defaults to --suite all --adapter pi-durable (Fireworks DeepSeek V4.1 Flash unless PI_* is set).
 *   Writes runs/<id>/eval.json (commit SHA, provider, model, cache, per-task and overall metrics) and prints the report.
 * profile [--run-id <id>]: print a run's per-question time profile and aggregate. profile --a <runId> --b <runId>: before/after.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createAdapter } from "./adapters/index.ts";
import { CACHE_SCOPES } from "./adapters/samsung-scope.ts";
import { gradeRun } from "./gradeRun.ts";
import { typeCoverage, formatCoverage } from "./coverage.ts";
import { buildEvalReport, formatEval, type EvalReport } from "./evalReport.ts";
import { judgeConfigFromEnv, type JudgeConfig } from "./judge.ts";
import { gitSha, httpCacheConfig, readMeta, recordableEnv, writeMeta, type RunMeta } from "./meta.ts";
import { formatCompare, formatRun, profileFile, profileHeading, profileTaskId, type ProfileFile, type QuestionProfile } from "./profile.ts";
import { FIREWORKS_BASE_URL, FIREWORKS_MODEL, maxTurnsFromEnv, resolveModelSettings } from "./provider.ts";
import { summarize, writeReports, type RunSummary } from "./report.ts";
import { prepareRunDir, runTasks } from "./runner.ts";
import { loadSuite, SUITE_NAMES } from "./tasks.ts";
import type { CacheScope, Transcript } from "./types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TASKS = join(ROOT, "tasks"), RUNS = join(ROOT, "runs"), RESULTS = join(ROOT, "results");

const argv = process.argv.slice(2);
const cmd = argv[0] ?? "all";
const flag = (k: string) => argv.includes(k);
const opt = (k: string, d?: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const num = (k: string, d: number) => { const v = Number(opt(k, String(d))); if (!Number.isFinite(v)) throw new Error(`${k} needs a number`); return v; };

const isEval = cmd === "eval";
const adapterSpec = opt("--adapter", process.env.BENCH_ADAPTER ?? (isEval ? "pi-durable" : "mock:oracle"))!;
const runId = opt("--run-id") ?? `${adapterSpec.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40)}-${new Date().toISOString().replace(/[:.]/g, "").slice(0, 15)}`;
const suite = opt("--suite", process.env.BENCH_SUITE ?? (isEval ? "all" : "us"))!;

async function doRun() {
  const tasks = loadSuite(ROOT, suite, opt("--tasks")?.split(","));
  const repeats = Math.max(1, Math.floor(num("--repeats", 1)));
  const requested = Math.max(1, Math.floor(num("--concurrency", 4)));
  const concurrency = Math.min(requested, 8); // samsung.com is behind Akamai: more parallel tasks only queue on the shared limiter
  if (requested > 8) console.warn(`  note: --concurrency ${requested} capped at 8`);
  const cacheScope = opt("--cache-scope", "task") as CacheScope;
  if (!CACHE_SCOPES.includes(cacheScope)) throw new Error(`--cache-scope must be one of ${CACHE_SCOPES.join(", ")}`);
  if (cacheScope === "run" && concurrency > 1) console.warn("  note: --cache-scope run with concurrency > 1: which task hits the warm cache depends on timing, so tasks are not independent");
  const timeoutMs = num("--timeout-ms", 180000);
  const config: NonNullable<RunMeta["config"]> = {
    concurrency, timeoutMs, cacheScope, maxTurns: num("--max-turns", maxTurnsFromEnv()),
    samsung: { ratePerSec: num("--samsung-rps", 4), burst: num("--samsung-burst", 12), maxConcurrent: num("--samsung-concurrency", 4), retries: num("--samsung-retries", 2) },
    httpCache: httpCacheConfig(),
    env: recordableEnv(),
  };
  const settings = resolveModelSettings();
  const sha = gitSha(ROOT);
  console.log(`run ${runId}: ${tasks.length} tasks x ${repeats} repeat(s) (suite ${suite}) via ${adapterSpec}; concurrency ${concurrency}, cache ${cacheScope}, maxTurns ${config.maxTurns}${sha ? `, sha ${sha.slice(0, 7)}` : ""}${adapterSpec.includes("pi-durable") ? `, model ${settings.provider}/${settings.modelId}` : ""}`);
  prepareRunDir(RUNS, runId, flag("--overwrite")); // refuse a reused id before anything is created or called
  const adapter = await createAdapter(adapterSpec, TASKS, { cacheScope, maxTurns: config.maxTurns, samsung: config.samsung, profile: !flag("--no-profile") });
  const meta: RunMeta = {
    runId, adapter: adapter.name, suite, tasks: tasks.map((t) => t.id), repeats, createdAt: new Date().toISOString(), status: "running", config,
    ...(sha ? { gitSha: sha } : {}),
    ...(adapterSpec.includes("pi-durable") || adapter.name.startsWith("pi-durable") ? { provider: settings.provider, model: settings.modelId } : {}),
  };
  writeMeta(RUNS, meta); // written first: a run that dies still leaves its plan behind, so grading cannot lose tasks
  const t0 = Date.now();
  try {
    const transcripts = await runTasks(tasks, adapter, { runId, runsDir: RUNS, timeoutMs, concurrency, repeats, prepared: true });
    const profiles = transcripts.flatMap((t) => (t.response?.profile ? [{ ...t.response.profile, taskId: profileTaskId(t.taskId, t.status, t.repeat) }] : []));
    if (profiles.length) {
      writeFileSync(join(RUNS, runId, "profile.json"), JSON.stringify(profileFile(runId, profiles), null, 2));
      console.log(`\n${profileHeading(profiles.length, transcripts.length)}\n${formatRun(profiles)}`);
    }
  } finally {
    const summary = adapter.summary?.();
    await adapter.close?.();
    writeMeta(RUNS, { ...meta, status: "complete", finishedAt: new Date().toISOString(), wallMs: Date.now() - t0, ...(summary ? { adapterSummary: summary } : {}) });
  }
}

/** Use a configured judge key, or Fireworks (same default model) when only FIREWORKS_API_KEY is set. Never logs the key. */
function judgeConfigForRun(): JudgeConfig {
  const jc = judgeConfigFromEnv();
  if (jc.apiKey || !process.env.FIREWORKS_API_KEY) return jc;
  return { ...jc, apiKey: process.env.FIREWORKS_API_KEY, baseUrl: process.env.JUDGE_BASE_URL ?? FIREWORKS_BASE_URL, model: process.env.JUDGE_MODEL ?? FIREWORKS_MODEL };
}

async function doGrade(id: string) {
  const jc = judgeConfigForRun();
  const useJudge = !flag("--no-judge") && !!jc.apiKey;
  const { results, meta } = await gradeRun(RUNS, id, loadSuite(ROOT, SUITE_NAMES.join(",")), {
    judge: useJudge ? jc : null,
    maxAgeDays: Number(opt("--max-age-days", process.env.GT_MAX_AGE_DAYS ?? "3")),
    strictStale: flag("--strict-stale"),
    now: new Date(opt("--now") ?? Date.now()),
    detWeight: Number(process.env.BENCH_DET_WEIGHT ?? 0.6),
    passThreshold: Number(process.env.BENCH_PASS_THRESHOLD ?? 0.7),
    maxAnswerChars: Number(process.env.BENCH_MAX_ANSWER_CHARS ?? 6000),
  });
  const usage = { inputTokens: 0, outputTokens: 0, costUsd: 0 };
  const tdir = join(RUNS, id, "transcripts");
  for (const f of readdirSync(tdir).filter((x) => x.endsWith(".json"))) {
    try {
      const u = (JSON.parse(readFileSync(join(tdir, f), "utf8")) as Transcript).response?.usage;
      usage.inputTokens += u?.inputTokens ?? 0; usage.outputTokens += u?.outputTokens ?? 0; usage.costUsd += u?.costUsd ?? 0;
    } catch { /* unreadable transcripts already became failed results */ }
  }
  const s = {
    ...summarize(id, meta.adapter, useJudge ? `${jc.model}` : "off", results, {
      usage, ...(meta.wallMs ? { wallMs: meta.wallMs } : {}), ...(meta.config ? { cacheScope: meta.config.cacheScope, concurrency: meta.config.concurrency, maxTurns: meta.config.maxTurns } : {}),
    }),
    suite: meta.suite ?? "us",
  };
  mkdirSync(join(RUNS, id), { recursive: true });
  writeFileSync(join(RUNS, id, "grades.json"), JSON.stringify(s, null, 2));
  console.log(`graded ${id}: pass ${s.passed}/${s.tasks}, mean score ${(s.meanScore * 100).toFixed(1)}%${s.stats ? ` (${s.stats.repeats} repeats; ${describe(s)})` : ""}`);
}

const describe = (s: RunSummary) => {
  const st = s.stats!;
  const p = st.passedPerRepeat, m = st.scorePerRepeat;
  return `passed/repeat ${p ? `${p.mean.toFixed(2)} ± ${p.sd.toFixed(2)} (95% ${p.low.toFixed(1)}–${p.high.toFixed(1)})` : "n/a"}, score ${m ? `${(m.mean * 100).toFixed(1)}% ± ${(m.sd * 100).toFixed(1)} (95% ${(m.low * 100).toFixed(1)}–${(m.high * 100).toFixed(1)})` : "n/a"}, flaky tasks ${st.stable.flaky}`;
};

function writeEval(id: string): EvalReport {
  const f = join(RUNS, id, "grades.json");
  if (!existsSync(f)) throw new Error(`${id} is not graded yet`);
  const meta = readMeta(RUNS, id);
  // A jp / cn / ca / ca_fr / de / fr / au / uk / se / ie / il / ae / ae_ar / at / no / sg / ph / vn / my / hk / hk_en / za / ro / pk / th / co / tw / ar / dk / fi / cz / pe / n_africa / eg / cl / pt / kz / hr / sa_en / ch_fr / lt / levant_ar / gr / hu / ua / latin / si / levant / lv / ee / iq_ar / iq_ku / nz / sk / bg / py / spec run is reported against its own suite; us and kr runs keep the us + kr task set.
  const reportSuite = meta?.suite && /\b(?:jp|cn|ca_fr|ca|de|fr|in|it|es|au|tr|ch_fr|ch|sa_en|sa|uk|br|pl|id|nl|be_fr|be|se|ie|il|ae_ar|ae|at|no|sg|ph|vn|my|mx|hk_en|hk|za|ro|pk|th|co|tw|ar|dk|fi|cz|pe|n_africa|eg|cl|pt|kz|hr|lt|levant_ar|gr|hu|ua|latin|si|levant|lv|ee|iq_ar|iq_ku|nz|sk|bg|py|spec)\b/.test(meta.suite) ? meta.suite : "all";
  const report = buildEvalReport({ summary: JSON.parse(readFileSync(f, "utf8")) as RunSummary, ...(meta ? { meta } : {}), tasks: loadSuite(ROOT, reportSuite) });
  mkdirSync(join(RUNS, id), { recursive: true });
  writeFileSync(join(RUNS, id, "eval.json"), JSON.stringify(report, null, 2));
  return report;
}

async function doEval() {
  await doRun();
  await doGrade(runId);
  writeReports(RUNS, RESULTS, loadSuite(ROOT, "all"));
  const report = writeEval(runId);
  console.log(`
${formatEval(report)}
`);
  console.log(`wrote ${join(RUNS, runId, "eval.json")} and ${join(RESULTS, "report.md")}`);
}

function doProfile() {
  const load = (id: string): ProfileFile => {
    const f = join(RUNS, id, "profile.json");
    if (!existsSync(f)) throw new Error(`${id} has no profile.json (run it with the pi-durable adapter, without --no-profile)`);
    return JSON.parse(readFileSync(f, "utf8")) as ProfileFile;
  };
  if (opt("--a") || opt("--b")) {
    if (!opt("--a") || !opt("--b")) throw new Error("profile compare needs --a <runId> and --b <runId>");
    console.log(formatCompare(load(opt("--a")!), load(opt("--b")!)));
  } else {
    const p = load(opt("--run-id") ?? latestRun());
    console.log(`${p.runId}\n${formatRun(p.questions as QuestionProfile[], p.aggregate)}`);
  }
}

async function main() {
  if (cmd === "run") await doRun();
  else if (cmd === "grade") await doGrade(opt("--run-id") ?? latestRun());
  else if (cmd === "report") {
    writeReports(RUNS, RESULTS, loadSuite(ROOT, "all"));
    console.log(formatCoverage(typeCoverage(loadSuite(ROOT, "all"))));
    console.log(`wrote ${join(RESULTS, "report.md")}`);
  }
  else if (cmd === "profile") doProfile();
  else if (cmd === "eval") await doEval();
  else if (cmd === "all") { await doRun(); await doGrade(runId); writeReports(RUNS, RESULTS, loadSuite(ROOT, "all")); if (existsSync(join(RUNS, runId, "grades.json"))) console.log(`
${formatEval(writeEval(runId))}
`); console.log(`wrote ${join(RESULTS, "report.md")}`); }
  else { console.error(`unknown command ${cmd}`); process.exit(2); }
}

function latestRun(): string {
  const ids = existsSync(RUNS) ? readdirSync(RUNS).filter((d) => existsSync(join(RUNS, d, "meta.json"))) : [];
  const sorted = ids.map((d) => ({ d, t: readMeta(RUNS, d)?.createdAt ?? "" })).sort((a, b) => a.t.localeCompare(b.t));
  if (!sorted.length) throw new Error("no runs yet");
  return sorted[sorted.length - 1]!.d;
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
