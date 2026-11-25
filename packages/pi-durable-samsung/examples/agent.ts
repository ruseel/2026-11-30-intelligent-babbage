/**
 * Composition for a Cloudflare Durable Object agent, modeled on earendil-works/pi-durable-cloudflare `src/chat.ts`
 * (createChatHarnessOptions) plus codemode from pi-codemode's examples/cloudflare README.
 */
import type { CodemodeSandboxDurableObject } from "@earendil-works/pi-codemode/cloudflare";
import { RemoteCodemodeSandbox } from "@earendil-works/pi-codemode/portable";
import { createModels } from "@earendil-works/pi-ai/models";
import { openaiProvider } from "@earendil-works/pi-ai/providers/openai";
import { configure, createRegistry, section, defineExtension, type HarnessOptions } from "@earendil-works/pi-durable";
import { createCodemodeExtension } from "@earendil-works/pi-durable/codemode";
import { createSamsungExtension } from "pi-durable-samsung";

export interface Env {
  /** Bound with `script_name`: the sandbox class lives in a separately deployed Worker. */
  CODEMODE_SANDBOX: DurableObjectNamespace<CodemodeSandboxDurableObject>;
}

const models = createModels();
models.setProvider(openaiProvider());

export function createHarnessOptions(env: Env, sessionId: string): HarnessOptions {
  const sandbox = new RemoteCodemodeSandbox({
    timeoutMs: 60_000,
    remote: () => env.CODEMODE_SANDBOX.getByName(sessionId),
  });
  const registry = createRegistry();
  registry.install(createCodemodeExtension({ sandbox, models: false }));
  registry.install(createSamsungExtension()); // samsung.com/us
  registry.install(
    defineExtension({
      name: "persona",
      sections: [section("preamble", () => "You answer questions about Samsung products. Use code mode; cite URLs and fetchedAt for prices.", { tag: false })],
    }),
  );
  return {
    models,
    registry,
    conversationCreated: (tx, conversation) =>
      conversation.owner === undefined && conversation.parent === undefined
        ? configure(tx, conversation.id, { model: { provider: "openai", modelId: "gpt-6-luna" }, thinkingLevel: "off" })
        : undefined,
  };
}
