/** Grades every transcript of one run directory. Never drops a task: a missing transcript or task file becomes a failed result. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { profileMetricsOf } from "./evalReport.ts";
import { gradeTranscript, type GradeOptions } from "./grader.ts";
import { readMeta, type RunMeta } from "./meta.ts";
import { transcriptFile } from "./runner.ts";
import type { Task, TaskResult, Transcript } from "./types.ts";

const readTranscript = (f: string): Transcript | undefined => {
  try {
    return JSON.parse(readFileSync(f, "utf8")) as Transcript;
  } catch {
    return undefined;
  }
};

/** Suite name from the task ids when there is no meta.json: q* = us, k* = kr, j* = jp, c* = cn, ca_fr* = ca_fr, ca* = ca, de* = de, eg* = eg, fr* = fr, il* = il, in* = in, it* = it, mx* = mx, es* = es, au* = au, tr* = tr, ph* = ph, vn* = vn, my* = my, sg* = sg, no* = no, ae_ar* = ae_ar, ae* = ae, ch* = ch, ch_fr* = ch_fr, sa_en* = sa_en, sa* = sa, uk* = uk, br* = br, cl* = cl, pt* = pt, kz* = kz, lv* = lv, ee* = ee, nz* = nz, sk* = sk, si* = si, levant* = levant, latin* = latin, gr* = gr, hu* = hu, ua* = ua, hr* = hr, lt* = lt, levant_ar* = levant_ar, nl* = nl, th* = th, co* = co, tw* = tw, ar* = ar, dk* = dk, fi* = fi, cz* = cz, pe* = pe, pk* = pk, ro* = ro, za* = za, hk* = hk, hk_en* = hk_en, at* = at, pl* = pl, be* = be, be_fr* = be_fr, n_africa* = n_africa, iq_ar* = iq_ar, iq_ku* = iq_ku, bg* = bg, py* = py; us + kr alone = "all". */
export const inferSuite = (ids: string[]): string => {
  const has = (p: RegExp) => ids.some((i) => p.test(i));
  const names = [["us", /^q\d/], ["kr", /^k\d/], ["jp", /^j\d/], ["cn", /^c\d/], ["ca_fr", /^ca_fr\d/], ["ca", /^ca\d/], ["de", /^de\d/], ["eg", /^eg\d/], ["fr", /^fr\d/], ["il", /^il\d/], ["in", /^in\d/], ["it", /^it\d/], ["mx", /^mx\d/], ["es", /^es\d/], ["au", /^au\d/], ["tr", /^tr\d/], ["ph", /^ph\d/], ["vn", /^vn\d/], ["my", /^my\d/], ["sg", /^sg\d/], ["no", /^no\d/], ["ae_ar", /^ae_ar\d/], ["ae", /^ae\d/], ["ch_fr", /^ch_fr\d/], ["ch", /^ch\d/], ["sa_en", /^sa_en\d/], ["sa", /^sa\d/], ["uk", /^uk\d/], ["br", /^br\d/], ["id", /^id\d/], ["cl", /^cl\d/], ["pt", /^pt\d/], ["kz", /^kz\d/], ["lv", /^lv\d/], ["ee", /^ee\d/], ["nz", /^nz\d/], ["sk", /^sk\d/], ["bg", /^bg\d/], ["py", /^py\d/], ["si", /^si\d/], ["levant", /^levant\d/], ["latin", /^latin\d/], ["gr", /^gr\d/], ["hu", /^hu\d/], ["ua", /^ua\d/], ["hr", /^hr\d/], ["lt", /^lt\d/], ["levant_ar", /^levant_ar\d/], ["nl", /^nl\d/], ["th", /^th\d/], ["co", /^co\d/], ["tw", /^tw\d/], ["ar", /^ar\d/], ["dk", /^dk\d/], ["fi", /^fi\d/], ["cz", /^cz\d/], ["pe", /^pe\d/], ["pk", /^pk\d/], ["ro", /^ro\d/], ["za", /^za\d/], ["hk", /^hk\d/], ["hk_en", /^hk_en\d/], ["at", /^at\d/], ["pl", /^pl\d/], ["be_fr", /^be_fr\d/], ["be", /^be\d/], ["se", /^se\d/], ["ie", /^ie\d/], ["n_africa", /^n_africa\d/], ["iq_ar", /^iq_ar\d/], ["iq_ku", /^iq_ku\d/], ["spec", /^spec\d/]].filter(([, p]) => has(p as RegExp)).map(([n]) => n as string);
  if (names.length === 0) return "us";
  if (names.join(",") === "us,kr") return "all";
  return names.join(",");
};

export type GradedRun = { results: TaskResult[]; meta: RunMeta; ignored: string[] };

const stubTranscript = (runId: string, taskId: string, repeat: number, error: string): Transcript => ({
  runId, taskId, adapter: "?", request: { taskId, question: "", persona: { summary: "", age: 0, occupation: "", location: "" }, site: "us" },
  startedAt: "", finishedAt: "", latencyMs: 0, status: "error", error, repeat,
});

export async function gradeRun(runsDir: string, runId: string, tasks: Task[], opts: GradeOptions, log: (s: string) => void = console.log): Promise<GradedRun> {
  const dir = join(runsDir, runId, "transcripts");
  if (!existsSync(dir)) throw new Error(`no transcripts in ${dir}`);
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const onDisk = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  let meta = readMeta(runsDir, runId);

  // What this run was supposed to contain: meta.json when present, else whatever the transcripts say.
  const wanted: { taskId: string; repeat: number; file: string }[] = [];
  if (meta?.tasks?.length) {
    const repeats = meta.repeats ?? 1;
    for (let r = 1; r <= repeats; r++) for (const taskId of meta.tasks) wanted.push({ taskId, repeat: r, file: transcriptFile(taskId, r, repeats) });
  } else {
    const seen = onDisk.map((file) => ({ file, t: readTranscript(join(dir, file)) }));
    for (const { file, t } of seen) {
      const m = /^(.+?)(?:\.r(\d+))?\.json$/.exec(file)!;
      wanted.push({ taskId: t?.taskId ?? m[1]!, repeat: t?.repeat ?? (m[2] ? Number(m[2]) : 1), file });
    }
    const ids = [...new Set(wanted.map((w) => w.taskId))];
    meta = { runId, adapter: "?", suite: inferSuite(ids), tasks: ids, repeats: Math.max(1, ...wanted.map((w) => w.repeat)), createdAt: "" };
  }
  const wantedFiles = new Set(wanted.map((w) => w.file));
  const ignored = onDisk.filter((f) => !wantedFiles.has(f));
  if (ignored.length) log(`  note: ignoring ${ignored.length} transcript file(s) not listed in meta.json (${ignored.slice(0, 3).join(", ")}${ignored.length > 3 ? ", …" : ""})`);

  const results: TaskResult[] = [];
  for (const w of wanted.sort((a, b) => a.repeat - b.repeat || a.taskId.localeCompare(b.taskId))) {
    const file = join(dir, w.file);
    const t = existsSync(file) ? readTranscript(file) : undefined;
    const tr = t ?? stubTranscript(runId, w.taskId, w.repeat, existsSync(file) ? "transcript is not valid JSON" : "no transcript was written (run incomplete)");
    if (t && t.runId && t.runId !== runId) log(`  warn: ${w.file} says runId "${t.runId}", not "${runId}"`);
    const task = byId.get(w.taskId);
    let r: TaskResult;
    if (!task) {
      log(`  warn: ${w.taskId}: task file missing, recorded as a failed result`);
      r = { taskId: w.taskId, category: "unknown" as TaskResult["category"], status: tr.status, latencyMs: tr.latencyMs, deterministic: { score: null, passed: 0, graded: 0, facts: [] }, citation: { required: false, found: [], ok: true }, judge: { status: "skipped", comment: "task file missing" }, score: 0, pass: false, failReasons: ["task file missing: cannot grade"] };
    } else r = await gradeTranscript(task, tr, opts);
    if ((meta.repeats ?? 1) > 1 || w.repeat > 1) r.repeat = w.repeat;
    const profile = profileMetricsOf(tr);
    if (profile) r.profile = profile;
    log(`  ${r.pass ? "PASS" : "FAIL"} ${r.taskId}${r.repeat ? ` r${r.repeat}` : ""} score=${r.score.toFixed(2)} det=${r.deterministic.score?.toFixed(2) ?? "n/a"} (${r.deterministic.passed}/${r.deterministic.graded}) judge=${r.judge.status === "ok" ? r.judge.score!.toFixed(2) : r.judge.status}${r.codemode ? ` codemode=${r.codemode.status}` : ""}${r.status !== "ok" ? ` [${r.status}]` : ""}${profile?.turnLimitReached ? " [turn_limit]" : ""}`);
    results.push(r);
  }
  return { results, meta, ignored };
}
