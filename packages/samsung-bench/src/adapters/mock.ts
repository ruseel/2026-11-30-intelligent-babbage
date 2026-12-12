/**
 * Mock adapters, so the pipeline runs with no agent, network or keys.
 *  - mock:oracle  answers from the task's verified ground truth (ceiling check: should score ~100% deterministic)
 *  - mock:reference  hand-written natural-prose answers (test/fixtures/reference-answers.json): checks accept normal phrasing
 *  - mock:wrong   plausible but wrong answers (test/fixtures/wrong-answers.json)
 *  - mock:naive   plausible but generic/wrong answer (floor check: should fail most facts)
 *  - mock:error   throws (exercises error handling)
 *  - mock:slow    never answers before the timeout (exercises timeouts)
 * The oracle reads tasks/<taskId>.json directly: it is a grader self-test, not an agent.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { taskFile } from "../tasks.ts";
import type { Adapter, AgentResponse, Task } from "../types.ts";

export function createMockAdapter(mode: string, tasksDir: string): Adapter {
  return {
    name: `mock:${mode}`,
    async ask(req, { signal }) {
      if (mode === "error") throw new Error("mock adapter failure (by design)");
      if (mode === "slow") {
        await new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason ?? new Error("aborted")), { once: true }));
      }
      if (mode === "reference" || mode === "wrong") {
        // US fixtures in <mode>-answers.json, the other suites in <mode>-answers-<suite>.json.
        const fx: Record<string, unknown> = {};
        for (const name of [`${mode}-answers.json`, `${mode}-answers-kr.json`, `${mode}-answers-jp.json`, `${mode}-answers-cn.json`, `${mode}-answers-ca.json`, `${mode}-answers-de.json`, `${mode}-answers-uk.json`]) {
          const file = join(tasksDir, "..", "test", "fixtures", name);
          if (existsSync(file)) Object.assign(fx, JSON.parse(readFileSync(file, "utf8")));
        }
        const answer = fx[req.taskId];
        if (typeof answer !== "string") throw new Error(`no ${mode} fixture for ${req.taskId}`);
        return { answer, trace: [{ type: "mock", mode }] };
      }
      if (mode === "naive") {
        return {
          answer: `Great question! The Samsung Galaxy lineup is excellent. Most models start around $799 and come in several colors like black and silver, with 128GB or 256GB of storage. They have great cameras (around 108 MP), all-day batteries, and IP67 water resistance. Ratings are generally around 4.5 stars. Check Samsung's website for the latest details.`,
          trace: [{ type: "mock", mode }],
        };
      }
      if (mode === "oracle") {
        const file = taskFile(join(tasksDir, ".."), req.taskId);
        if (!file) throw new Error(`no task file for ${req.taskId}`);
        const task = JSON.parse(readFileSync(file, "utf8")) as Task;
        const lines = task.expected_facts
          .filter((f) => f.verified && !(f.kind === "regex" && f.negate))
          .map((f) => `- ${f.description}. Samsung.com says: "${f.evidence.replace(/\n/g, " ")}" (${f.source_url}, as of ${f.fetched_at})`);
        const answer = [`Here is what samsung.com/us shows for: ${task.products.join(", ")}.`, ...lines, `Prices and promotions change; confirm on the page before buying.`].join("\n");
        const res: AgentResponse = { answer, citations: task.sources, trace: [{ type: "mock", mode }] };
        return res;
      }
      throw new Error(`unknown mock mode "${mode}" (use oracle, reference, wrong, naive, error, slow)`);
    },
  };
}
