/**
 * Scans `runs/pi-us-eval/<model>/summary.json` and writes:
 *   - `runs/index.html` (top-level leaderboard linking to every model's index.html + per-task matrix)
 *   - `runs/pi-us-eval/index.html` (same leaderboard with relative paths inside pi-us-eval/)
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const RUNS_DIR = resolve(process.cwd(), "runs");
const EVAL_DIR = join(RUNS_DIR, "pi-us-eval");

const dirs = readdirSync(EVAL_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(EVAL_DIR, d.name, "summary.json")))
  .map((d) => d.name)
  .sort();

const entries = dirs.map((dir) => {
  const s = JSON.parse(readFileSync(join(EVAL_DIR, dir, "summary.json"), "utf8"));
  const tasks = s.tasks ?? [];
  const avgSec = tasks.length ? tasks.reduce((a, t) => a + (t.latencyMs ?? 0), 0) / tasks.length / 1000 : 0;
  const avgTools = tasks.length ? tasks.reduce((a, t) => a + (t.tools?.length ?? 0), 0) / tasks.length : 0;
  return { dir, summary: s, avgSec, avgTools };
});

// Sort by passed desc, then meanScore desc, then avgSec asc
entries.sort((a, b) => b.summary.passed - a.summary.passed || b.summary.meanScore - a.summary.meanScore || a.avgSec - b.avgSec);

const taskIds = entries[0]?.summary.tasks.map((t) => t.taskId) ?? [];

function renderHtml(prefix) {
  const leaderboardRows = entries
    .map(({ dir, summary, avgSec, avgTools }) => {
      const pct = (summary.meanScore * 100).toFixed(1);
      const passRate = `${summary.passed} / ${summary.total}`;
      const fails = summary.tasks.filter((t) => !t.pass).map((t) => t.taskId.split("-")[0]).join(", ") || "—";
      return `<tr>
        <td><a href="${prefix}${dir}/index.html"><strong>${dir}</strong></a><div class="sub">${summary.model}</div></td>
        <td><strong>${passRate}</strong> (${((summary.passed / summary.total) * 100).toFixed(0)}%)</td>
        <td><strong>${pct}%</strong></td>
        <td>${avgSec.toFixed(1)}s</td>
        <td>${avgTools.toFixed(1)}</td>
        <td class="sub">${fails}</td>
      </tr>`;
    })
    .join("\n");

  const matrixHead = entries.map((e) => `<th><a href="${prefix}${e.dir}/index.html">${e.dir}</a></th>`).join("");
  const matrixRows = taskIds
    .map((tid) => {
      const cells = entries
        .map(({ dir, summary }) => {
          const t = summary.tasks.find((x) => x.taskId === tid);
          if (!t) return "<td>—</td>";
          const cls = t.pass ? "pass" : "fail";
          const label = `${(t.score * 100).toFixed(0)}%`;
          return `<td class="${cls}"><a href="${prefix}${dir}/html/${tid}.html" title="${(t.failReasons ?? []).join("; ")}">${t.pass ? "✓" : "✗"} ${label}</a></td>`;
        })
        .join("");
      return `<tr><td><code>${tid}</code></td>${cells}</tr>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Samsung Bench — pi RPC Model Leaderboard</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; margin: 28px auto; max-width: 1280px; padding: 0 16px; color: #111; }
  h1 { margin-bottom: 4px; }
  h2 { margin-top: 32px; }
  .meta { color: #555; font-size: 14px; margin-bottom: 20px; }
  table { border-collapse: collapse; width: 100%; margin-top: 8px; }
  th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; font-size: 14px; }
  th { background: #f6f7f9; }
  .sub { color: #666; font-size: 12px; }
  td.pass { background: #ecfdf5; }
  td.pass a { color: #15803d; text-decoration: none; font-weight: 600; }
  td.fail { background: #fef2f2; }
  td.fail a { color: #b91c1c; text-decoration: none; font-weight: 600; }
  a { color: #1d4ed8; }
</style>
</head><body>
<h1>Samsung Bench — pi RPC US Eval Leaderboard</h1>
<div class="meta">Models: <strong>${entries.length}</strong> | Tasks per model: <strong>${taskIds.length}</strong> | Updated: ${new Date().toISOString()}</div>

<table>
  <thead>
    <tr>
      <th>Model (Index)</th>
      <th>Pass Rate</th>
      <th>Mean Score</th>
      <th>Avg Time</th>
      <th>Avg Tool Calls</th>
      <th>Failed Tasks</th>
    </tr>
  </thead>
  <tbody>
    ${leaderboardRows}
  </tbody>
</table>

<h2>Per-Task Matrix (click any cell to open exported pi session HTML)</h2>
<table>
  <thead><tr><th>Task</th>${matrixHead}</tr></thead>
  <tbody>
    ${matrixRows}
  </tbody>
</table>
</body></html>`;
}

writeFileSync(join(RUNS_DIR, "index.html"), renderHtml("pi-us-eval/"));
writeFileSync(join(EVAL_DIR, "index.html"), renderHtml(""));
console.log(`Wrote runs/index.html and runs/pi-us-eval/index.html (${entries.length} models).`);
