import assert from "node:assert/strict";
import { test } from "node:test";
import { FIREWORKS_BASE_URL, FIREWORKS_MODEL, UPSTAGE_BASE_URL, maxTurnsFromEnv, resolveModelSettings } from "../src/provider.ts";
import { gitSha, httpCacheConfig, recordableEnv } from "../src/meta.ts";

test("with no PI_* set, the adapter talks to Fireworks DeepSeek V4.1 Flash on the standard Inference API", () => {
  const s = resolveModelSettings({});
  assert.equal(s.provider, "fireworks");
  assert.equal(s.modelId, FIREWORKS_MODEL);
  assert.equal(s.baseUrl, FIREWORKS_BASE_URL);
  assert.equal(s.apiKeyEnv, "FIREWORKS_API_KEY");
  assert.equal(s.modelId, "accounts/fireworks/models/deepseek-v4p1-flash-1017");
  assert.doesNotMatch(s.modelId, /spot|flex|ultrafast/i);
});

test("explicit PI_* values override the Fireworks defaults", () => {
  const s = resolveModelSettings({
    PI_PROVIDER: "fireworks",
    PI_MODEL_ID: "accounts/fireworks/models/other",
    PI_BASE_URL: "https://api.fireworks.ai/inference/v1/",
    PI_API_KEY_ENV: "MY_KEY",
  });
  assert.equal(s.modelId, "accounts/fireworks/models/other");
  assert.equal(s.baseUrl, FIREWORKS_BASE_URL, "trailing slashes are stripped");
  assert.equal(s.apiKeyEnv, "MY_KEY");
});

test("PI_PROVIDER=upstage still uses the Upstage endpoint and UPSTAGE_API_KEY", () => {
  const s = resolveModelSettings({ PI_PROVIDER: "upstage", PI_MODEL_ID: "solar-mini-4-5-preview" });
  assert.equal(s.provider, "upstage");
  assert.equal(s.modelId, "solar-mini-4-5-preview");
  assert.equal(s.baseUrl, UPSTAGE_BASE_URL);
  assert.equal(s.apiKeyEnv, "UPSTAGE_API_KEY");
});

test("upstage without PI_MODEL_ID is refused; other named providers need a model id too", () => {
  assert.throws(() => resolveModelSettings({ PI_PROVIDER: "upstage" }), /PI_MODEL_ID/);
  assert.throws(() => resolveModelSettings({ PI_PROVIDER: "openai" }), /PI_MODEL_ID/);
});

test("a built-in pi-ai provider has no custom base URL unless PI_BASE_URL is set", () => {
  const s = resolveModelSettings({ PI_PROVIDER: "openai", PI_MODEL_ID: "gpt-4.1" });
  assert.equal(s.baseUrl, undefined);
  assert.equal(s.apiKeyEnv, "OPENAI_API_KEY");
  const custom = resolveModelSettings({ PI_PROVIDER: "openai", PI_MODEL_ID: "gpt-4.1", PI_BASE_URL: "https://example.test/v1" });
  assert.equal(custom.baseUrl, "https://example.test/v1");
});

test("faux does not require a key or a model id", () => {
  const s = resolveModelSettings({ PI_PROVIDER: "faux" });
  assert.deepEqual(s, { provider: "faux", modelId: "faux-1", apiKeyEnv: "" });
});

test("maxTurnsFromEnv reads PI_MAX_TURNS, defaults to 12, and rejects values below 1", () => {
  assert.equal(maxTurnsFromEnv({}), 12);
  assert.equal(maxTurnsFromEnv({ PI_MAX_TURNS: "8" }), 8);
  assert.throws(() => maxTurnsFromEnv({ PI_MAX_TURNS: "0" }), /PI_MAX_TURNS/);
  assert.throws(() => maxTurnsFromEnv({ PI_MAX_TURNS: "nope" }), /PI_MAX_TURNS/);
});

test("httpCacheConfig records store and TTL without secrets, and recordableEnv never keeps a key", () => {
  assert.deepEqual(httpCacheConfig({}), { ttlSec: 86400, store: "memory" });
  assert.deepEqual(httpCacheConfig({ SAMSUNG_HTTP_CACHE: "/tmp/c.sqlite", SAMSUNG_HTTP_CACHE_TTL: "120" }), { ttlSec: 120, store: "sqlite", path: "/tmp/c.sqlite" });
  const env = recordableEnv({ PI_PROVIDER: "fireworks", PI_MODEL_ID: "m", FIREWORKS_API_KEY: "secret-must-not-appear", UPSTAGE_API_KEY: "also-secret" });
  assert.equal(env.PI_PROVIDER, "fireworks");
  assert.equal(env.PI_MODEL_ID, "m");
  assert.equal(JSON.stringify(env).includes("secret"), false);
  assert.equal("FIREWORKS_API_KEY" in env, false);
});

test("gitSha returns a hex commit from this checkout", () => {
  const sha = gitSha(new URL("..", import.meta.url).pathname);
  assert.match(sha ?? "", /^[0-9a-f]{7,40}$/);
});
