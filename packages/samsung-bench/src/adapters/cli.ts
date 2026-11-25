/**
 * Run any agent as a subprocess. The request JSON (AgentRequest) is written to stdin, and also passed as env
 * BENCH_QUESTION / BENCH_TASK_ID / BENCH_REQUEST for shell one-liners. Stdout is the answer: either a JSON
 * AgentResponse ({"answer": "...", "citations": [...]}) or plain text. Non-zero exit = error. Killed on timeout.
 */
import { spawn } from "node:child_process";
import type { Adapter, AgentResponse } from "../types.ts";

export function createCliAdapter(cmd: string, cwd?: string): Adapter {
  return {
    name: `cli:${cmd}`,
    ask(req, { signal }) {
      return new Promise<AgentResponse>((resolve, reject) => {
        const body = JSON.stringify(req);
        // detached = its own process group, so a timeout can kill the whole tree (`sh -c "sleep 5"` leaves `sleep` holding our pipes open otherwise)
        const child = spawn(cmd, { shell: true, cwd, detached: true, env: { ...process.env, BENCH_QUESTION: req.question, BENCH_TASK_ID: req.taskId, BENCH_REQUEST: body }, stdio: ["pipe", "pipe", "pipe"] });
        const killTree = () => { try { process.kill(-child.pid!, "SIGKILL"); } catch { child.kill("SIGKILL"); } };
        let out = "", err = "";
        child.stdout.on("data", (d) => (out += d));
        child.stderr.on("data", (d) => (err += d));
        const onAbort = () => { killTree(); child.stdout.destroy(); child.stderr.destroy(); reject(signal.reason ?? new Error("aborted")); };
        signal.addEventListener("abort", onAbort, { once: true });
        child.on("error", (e) => { signal.removeEventListener("abort", onAbort); reject(e); });
        child.on("close", (code) => {
          signal.removeEventListener("abort", onAbort);
          if (signal.aborted) return;
          if (code !== 0) return reject(new Error(`exit ${code}: ${err.slice(-500)}`));
          const text = out.trim();
          try {
            const j = JSON.parse(text);
            if (j && typeof j.answer === "string") return resolve({ ...j, trace: [...(j.trace ?? []), { stderr: err.slice(-4000) }] });
          } catch { /* plain text */ }
          resolve({ answer: text, trace: [{ stderr: err.slice(-4000) }] });
        });
        child.stdin.on("error", () => { /* agent did not read stdin (EPIPE): fine */ });
        child.stdin.end(body);
      });
    },
  };
}
