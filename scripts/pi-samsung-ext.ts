/**
 * pi-coding-agent extension that registers all `pi-durable-samsung` tools in the `samsung` namespace
 * so `pi`'s built-in `codemode` extension can call `await tools.samsung_*(...)` with typed structured outputs.
 *
 * Usage with pi RPC (using pi's logged-in OpenAI OAuth subscription):
 *   env -u OPENAI_API_KEY pi --mode rpc --no-session --no-builtin-tools --no-extensions \
 *     -e builtin:codemode -e ./scripts/pi-samsung-ext.ts --tools codemode,samsung_* \
 *     --provider openai --model gpt-5.3-codex
 */
import { writeFileSync } from "node:fs";
import {
  BuySpaCatalog,
  Catalog,
  createSamsungTools,
  RequestLimiter,
  SAMSUNG_CODEMODE_TIPS,
  SAMSUNG_NAMESPACE,
  SamsungService,
  SamsungUsApi,
} from "../packages/pi-durable-samsung/src/index.ts";

export default function samsungExtension(pi: any) {
  const limiter = new RequestLimiter({ ratePerSec: 4, burst: 12, maxConcurrent: 4 });
  const api = new SamsungUsApi({ limiter, retry: { retries: 2 } });
  const catalog = new Catalog(api);
  const buySpa = new BuySpaCatalog(api);
  const service = new SamsungService({ api, catalog, buySpa });

  for (const t of createSamsungTools(service)) {
    pi.registerTool({
      name: t.name,
      label: t.name,
      description: t.description,
      namespace: SAMSUNG_NAMESPACE.name,
      parameters: t.parameters,
      outputSchema: t.structuredOutputSchema,
      promptGuidelines: t.name === "samsung_search" ? [SAMSUNG_CODEMODE_TIPS] : undefined,
      async execute(_toolCallId: string, params: unknown, signal?: AbortSignal) {
        const res = await (t.execute as any)(params, {}, { abortSignal: signal });
        const text = (res.output ?? []).map((c: any) => (c.type === "text" ? c.text : "")).join("");
        return {
          content: [{ type: "text", text }],
          details: undefined,
          structuredContent: res.structuredOutput,
        };
      },
    });
  }

  // The bb eval runner (bb/) sets SAMSUNG_STATS_FILE to count samsung.com requests per question. Unset = no file.
  const statsFile = process.env.SAMSUNG_STATS_FILE;
  if (statsFile) pi.on("agent_end", () => writeFileSync(statsFile, JSON.stringify({ ...api.stats })));

  pi.on("before_agent_start", (event: any) => ({
    systemPrompt: `${event.systemPrompt ?? ""}\n\nYou answer shopping questions about Samsung products on samsung.com/us. Use codemode and tools.samsung_* to look up live facts; never guess prices or specs. Cite samsung.com URLs and fetchedAt.\n\n${SAMSUNG_CODEMODE_TIPS}`,
  }));

  // Cap huge default max_tokens (e.g. 943K on Gemini 4 Hydrogen) so OpenRouter credit pre-auth does not 402.
  pi.on("before_provider_request", (event: any) => {
    const p = event.payload;
    if (p && typeof p === "object") {
      if (typeof p.max_tokens === "number" && p.max_tokens > 16384) return { ...p, max_tokens: 16384 };
      if (typeof p.max_completion_tokens === "number" && p.max_completion_tokens > 16384) return { ...p, max_completion_tokens: 16384 };
    }
    return undefined;
  });
}
