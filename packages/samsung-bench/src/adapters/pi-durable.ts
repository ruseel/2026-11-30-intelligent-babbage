/**
 * The real agent: a pi-durable Harness with the codemode extension (QuickJS sandbox) and pi-durable-samsung's
 * Samsung extension, driven by a real model. One fresh in-memory harness per question.
 *
 *   PI_PROVIDER=openai PI_MODEL_ID=<model id> OPENAI_API_KEY=... npm run bench -- --adapter pi-durable
 *   PI_PROVIDER=faux  (offline wiring check: the model just replies PI_FAUX_TEXT, no tools)
 *
 * Env: PI_SAMSUNG_DIR (default packages/pi-durable-samsung in the workspace), PI_PROVIDER, PI_MODEL_ID, PI_SYSTEM (preamble override).
 * Provider modules come from @earendil-works/pi-ai/providers/<PI_PROVIDER> (export `<name>Provider`); API keys are
 * read by pi-ai from the provider's usual env var (e.g. OPENAI_API_KEY, ANTHROPIC_API_KEY).
 */
import type { Adapter } from "../types.ts";
import { importSamsungLib, piImport } from "./pi-import.ts";

const PREAMBLE =
  "You answer shopping questions about Samsung products on samsung.com/us. Use code mode and the samsung_* tools to look things up; never guess prices or specs. Prices live on /buy/ pages. Quote prices in USD with the fetchedAt time, cite the samsung.com URLs you used, and say when something could not be verified.";

export async function createPiDurableAdapter(): Promise<Adapter> {
  const provider = process.env.PI_PROVIDER;
  const modelId = process.env.PI_MODEL_ID ?? (provider === "faux" ? "faux-1" : undefined);
  if (!provider || !modelId) throw new Error("pi-durable adapter needs PI_PROVIDER and PI_MODEL_ID (or PI_PROVIDER=faux)");
  const durable = await piImport("@earendil-works/pi-durable");
  const { createCodemodeExtension } = await piImport("@earendil-works/pi-durable", "./codemode");
  const { CodemodeSandbox } = await piImport("@earendil-works/pi-codemode");
  const ai = await piImport("@earendil-works/pi-ai");
  const { BACKGROUND_CONTEXT: context } = await piImport("@earendil-works/chord", "./context");
  const { createSamsungExtension } = await importSamsungLib();

  return {
    name: `pi-durable:${provider}/${modelId}`,
    async ask(req, { signal }) {
      const models = ai.createModels();
      if (provider === "faux") {
        const faux = ai.fauxProvider();
        models.setProvider(faux.provider);
        faux.setResponses([ai.fauxAssistantMessage([ai.fauxText(process.env.PI_FAUX_TEXT ?? `faux answer to: ${req.question}`)])]);
      } else {
        const mod = await piImport("@earendil-works/pi-ai", `./providers/${provider}`);
        const factory = mod[`${provider.replace(/-([a-z])/g, (_: string, c: string) => c.toUpperCase())}Provider`];
        if (typeof factory !== "function") throw new Error(`no ${provider}Provider export in pi-ai/providers/${provider}`);
        models.setProvider(factory());
      }
      const sandbox = new CodemodeSandbox({ memoryLimitBytes: 64 * 1024 * 1024 });
      const registry = durable.createRegistry();
      registry.install(createCodemodeExtension({ sandbox, models: false }));
      registry.install(createSamsungExtension({}));
      registry.install(durable.defineExtension({ name: "bench-persona", sections: [durable.section("preamble", () => process.env.PI_SYSTEM ?? PREAMBLE, { tag: false })] }));
      const harness = await durable.Harness.open(new durable.MemoryStorage(), { models, registry }, context);
      try {
        const root = await harness.root(context, { agent: { model: { provider, modelId } } });
        const submission = await root.submit({ type: "input", content: req.question }, context);
        const done = submission.wait(context);
        const aborted = new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason ?? new Error("aborted")), { once: true }));
        const outcome: any = await Promise.race([done, aborted]);
        const page = await root.entries({}, 500, undefined, context);
        const messages = page.items.flatMap((e: any) => e.model ?? []);
        // entries() pages newest-first in pi-durable 1.6 (observed); detect the order from where the user turn sits.
        const textOf = (m: any) => (Array.isArray(m?.content) ? m.content : []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n").trim();
        const userIdx = messages.findIndex((m: any) => m.role === "user");
        const newestFirst = userIdx > 0 && messages.slice(0, userIdx).some((m: any) => m.role === "assistant");
        const assistant = messages.filter((m: any) => m.role === "assistant" && textOf(m));
        const answer = textOf(newestFirst ? assistant[0] : assistant[assistant.length - 1]);
        const trace = messages.map((m: any) => ({ role: m.role, content: JSON.stringify(m.content).slice(0, 4000) }));
        if (outcome?.status && outcome.status !== "done") trace.push({ submissionStatus: outcome.status });
        return { answer, trace };
      } finally {
        await harness.close(context).catch(() => {});
        await sandbox.close().catch(() => {});
      }
    },
  };
}
