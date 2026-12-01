/**
 * Which model API the pi-durable adapter talks to.
 *
 * Defaults to Fireworks (`accounts/fireworks/models/deepseek-v4p1-flash-1017`, the DeepSeek V4.1 Flash 1017 snapshot)
 * over the standard OpenAI-compatible Inference API. Upstage and other OpenAI-compatible or built-in pi-ai providers
 * still work when `PI_PROVIDER` names them. Spot / flex / ultrafast routers are never selected here.
 */
export const FIREWORKS_BASE_URL = "https://api.fireworks.ai/inference/v1";
/** Standard serverless snapshot, not a spot/flex/ultrafast router. */
export const FIREWORKS_MODEL = "accounts/fireworks/models/deepseek-v4p1-flash-1017";
export const UPSTAGE_BASE_URL = "https://api.upstage.ai/v1";

export type ModelSettings = {
  provider: string;
  modelId: string;
  /** Set for OpenAI-compatible custom endpoints (Fireworks, Upstage, …). Absent for built-in pi-ai providers. */
  baseUrl?: string;
  apiKeyEnv: string;
};

export function resolveModelSettings(env: NodeJS.ProcessEnv = process.env): ModelSettings {
  const provider = env.PI_PROVIDER ?? "fireworks";
  if (provider === "faux") return { provider, modelId: env.PI_MODEL_ID ?? "faux-1", apiKeyEnv: "" };
  if (provider === "fireworks") {
    return {
      provider,
      modelId: env.PI_MODEL_ID ?? FIREWORKS_MODEL,
      baseUrl: (env.PI_BASE_URL ?? FIREWORKS_BASE_URL).replace(/\/+$/, ""),
      apiKeyEnv: env.PI_API_KEY_ENV ?? "FIREWORKS_API_KEY",
    };
  }
  if (provider === "upstage") {
    if (!env.PI_MODEL_ID) throw new Error("pi-durable adapter needs PI_MODEL_ID when PI_PROVIDER=upstage");
    return {
      provider,
      modelId: env.PI_MODEL_ID,
      baseUrl: (env.PI_BASE_URL ?? UPSTAGE_BASE_URL).replace(/\/+$/, ""),
      apiKeyEnv: env.PI_API_KEY_ENV ?? "UPSTAGE_API_KEY",
    };
  }
  if (!env.PI_MODEL_ID) throw new Error("pi-durable adapter needs PI_PROVIDER and PI_MODEL_ID (or PI_PROVIDER=faux)");
  const baseUrl = env.PI_BASE_URL?.replace(/\/+$/, "");
  return {
    provider,
    modelId: env.PI_MODEL_ID,
    ...(baseUrl ? { baseUrl } : {}),
    apiKeyEnv: env.PI_API_KEY_ENV ?? `${provider.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_API_KEY`,
  };
}

/** Tool rounds one question may take (bench `--max-turns` and `ask`). Default 12. */
export function maxTurnsFromEnv(env: NodeJS.ProcessEnv = process.env, fallback = 12): number {
  const n = Number(env.PI_MAX_TURNS ?? fallback);
  if (!Number.isFinite(n) || n < 1) throw new Error("PI_MAX_TURNS must be a number 1 or more");
  return Math.floor(n);
}
