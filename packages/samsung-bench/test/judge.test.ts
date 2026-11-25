// The judge against a local fake OpenAI-compatible server: request shape, JSON parsing, weighting, error handling.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { judge, parseJudgeJson } from "../src/judge.ts";
import { loadTasks } from "../src/tasks.ts";

const task = loadTasks(new URL("../tasks", import.meta.url).pathname, ["q02"])[0]!;

test("parses fenced / prose-wrapped JSON", () => {
  assert.equal(parseJudgeJson('Sure!\n```json\n{"criteria":[{"id":"a","score":2,"reason":"r"}]}\n```').criteria[0]!.score, 2);
  assert.equal(parseJudgeJson('x {"criteria":[]} y').criteria.length, 0);
});

test("calls /chat/completions and weights criteria", async () => {
  let seen: any;
  const srv = createServer((req, res) => {
    let b = ""; req.on("data", (d) => (b += d)).on("end", () => {
      seen = { auth: req.headers.authorization, url: req.url, body: JSON.parse(b) };
      const criteria = task.rubric.map((r) => ({ id: r.id, score: r.id === "grounded" ? 2 : 1, reason: "ok" }));
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ choices: [{ message: { content: "```json\n" + JSON.stringify({ criteria, comment: "fine" }) + "\n```" } }] }));
    });
  });
  await new Promise<void>((r) => srv.listen(0, r));
  const port = (srv.address() as any).port;
  const r = await judge(task, "The S26 256GB is $849.99.", { apiKey: "k", baseUrl: `http://127.0.0.1:${port}/v1`, model: "fake-judge", timeoutMs: 5000, temperature: 0 });
  srv.close();
  assert.equal(r.status, "ok");
  assert.equal(seen.url, "/v1/chat/completions");
  assert.equal(seen.auth, "Bearer k");
  assert.equal(seen.body.model, "fake-judge");
  assert.match(seen.body.messages[1].content, /849\.99/);
  const w = task.rubric.reduce((s, x) => s + (x.weight ?? 1), 0);
  const g = task.rubric.find((x) => x.id === "grounded")!.weight ?? 1;
  assert.ok(Math.abs(r.score! - (2 * g + (w - g)) / (2 * w)) < 1e-9);
});

test("no key -> skipped; HTTP error -> error", async () => {
  assert.equal((await judge(task, "x", { baseUrl: "http://127.0.0.1:1", model: "m", timeoutMs: 1000, temperature: 0 })).status, "skipped");
  const r = await judge(task, "x", { apiKey: "k", baseUrl: "http://127.0.0.1:1/v1", model: "m", timeoutMs: 2000, temperature: 0 });
  assert.equal(r.status, "error");
});
