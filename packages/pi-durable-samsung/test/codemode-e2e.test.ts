// Real pi-durable Harness + real codemode tool (QuickJS) + this library on offline fixtures + scripted (faux) model.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/chord/context";
import { CodemodeSandbox } from "@earendil-works/pi-codemode";
import { createModels, fauxAssistantMessage, fauxProvider, fauxText, fauxToolCall } from "@earendil-works/pi-ai";
import { createRegistry, Harness, MemoryStorage, ToolResultEntry } from "@earendil-works/pi-durable";
import { createCodemodeExtension } from "@earendil-works/pi-durable/codemode";
import { createSamsungExtension } from "../src/index.ts";
import { fakeFetch } from "./fake-samsung.ts";

/** Runs `code` as a codemode tool call from a scripted model and returns the tool result text. */
async function runCodemode(code: string, question: string): Promise<string> {
  const faux = fauxProvider();
  const models = createModels();
  models.setProvider(faux.provider);
  const registry = createRegistry();
  const sandbox = new CodemodeSandbox({ memoryLimitBytes: 64 * 1024 * 1024 });
  registry.install(createCodemodeExtension({ sandbox, models: false }));
  registry.install(createSamsungExtension({ fetch: fakeFetch, now: () => new Date("2026-11-25T00:00:00Z") }));
  faux.setResponses([
    fauxAssistantMessage([fauxToolCall("codemode", { code }, { id: "s1" })], { stopReason: "toolUse" }),
    fauxAssistantMessage([fauxText("done")]),
  ]);
  const harness = await Harness.open(new MemoryStorage(), { models, registry }, context);
  const root = await harness.root(context, { agent: { model: { provider: "faux", modelId: "faux-1" } } });
  const sub = await root.submit({ type: "input", content: question }, context);
  assert.equal((await sub.wait(context)).status, "done");
  const page = await root.entries({}, 100, undefined, context);
  const msg = page.items.find((e) => ToolResultEntry.is(e))!.model![0]!;
  const out = msg.role === "toolResult" ? msg.content.map((c) => (c.type === "text" ? c.text : "")).join("") : "";
  console.log(out);
  assert.ok(msg.role === "toolResult" && !msg.isError, out);
  await harness.close(context);
  await sandbox.close();
  return out;
}

test("a codemode script uses tools.samsung_* to answer a comparison question", async () => {
  const out = await runCodemode(
    `
    const [hit] = await tools.samsung_search({ query: "galaxy s26 ultra" });
    const p = await tools.samsung_get_product({ family: hit.family });
    const unlocked = p.variants.filter(v => v.carrier === "Unlocked").sort((a, b) => a.price - b.price)[0];
    const cmp = await tools.samsung_compare({ products: [{ family: hit.family, sku: unlocked.sku }, { family: "galaxy-z-flip8" }], specGroups: ["Battery"] });
    return { cheapestUnlocked: unlocked.title, price: unlocked.price, rows: cmp.rows.length, battery: cmp.rows.find(r => /Battery \\/ .*Capacity/.test(r.field)) };`,
    "cheapest unlocked S26 Ultra vs Flip8 battery?",
  );
  assert.match(out, /"cheapestUnlocked":"Galaxy S26 Ultra/);
  assert.match(out, /mAh/);
});

test("codemode: the new tools answer the facts the spec table lacks (S Pen, exclusive color, IP rating, trade-in, Galaxy Card)", async () => {
  const out = await runCodemode(
    `
    const fold = await tools.samsung_get_product({ family: "galaxy-z-fold8-ultra" });
    const faq = await tools.samsung_get_faq({ family: "galaxy-z-fold8-ultra", query: "s pen" });
    const facts = await tools.samsung_get_device_facts({ family: "galaxy-a57-5g" });
    const a57 = await tools.samsung_get_product({ family: "galaxy-a57-5g", live: false });
    const ti = await tools.samsung_get_trade_in({});
    const card = await tools.samsung_get_galaxy_card({});
    const tv = await tools.samsung_get_specs({ family: "qled-tv", category: "tvs", sku: "QN65QN1EHAFXZA" });
    const ret = await tools.samsung_get_policy({ topic: "returns", query: "restocking fee" });
    return {
      vesa: tv.groups.find((g) => g.group === "Dimensions").specs.find((x) => x.name === "VESA Spec").value,
      noFee: ret.sections.some((x) => x.text.includes("S Series and A Series phones | No restocking fee")),
      exclusive: fold.exclusiveColors,
      storages: fold.options.Storage,
      sPen: faq.faq[0].answer,
      ip: facts.ipRating,
      depth: a57.waterResistance.depthMeters,
      maxInstant: ti.promos[0].maxInstantCredit,
      shipBackDays: ti.shipBackWindowDays,
      cardRates: card.rewards.map((r) => r.ratePct),
      cardBonus: card.welcomeBonus,
    };`,
    "Fold8 Ultra exclusive color / S Pen, A57 water resistance, trade-in?",
  );
  assert.match(out, /"cardRates":\[5,3,2,1\]/);
  assert.match(out, /"vesa":"400 x 300 mm"/);
  assert.match(out, /"noFee":true/);
  assert.match(out, /"cardBonus":\{"amount":200,"minSpend":2000,"days":90\}/);
  assert.match(out, /"exclusive":\["Green Shadow"\]/);
  assert.match(out, /does not support S Pen/);
  assert.match(out, /"ip":"IP68"/);
  assert.match(out, /"depth":1\.5/);
  assert.match(out, /"maxInstant":800/);
  assert.match(out, /"shipBackDays":15/);
});

test("codemode: samsung_get_offers returns the curated guide (summary + ranked groups) the tips tell the model to print", async () => {
  const out = await runCodemode(
    `
    const o = await tools.samsung_get_offers({ family: "galaxy-s26" });
    console.log(o.summary, o.groups.map((g) => ({ kind: g.kind, items: g.items.map((i) => i.headline) })));
    return { kinds: o.groups.map((g) => g.kind), n: o.groups.reduce((a, g) => a + g.items.length, 0), size: JSON.stringify(o).length };`,
    "S26 offers?",
  );
  assert.match(out, /"kinds":\["instant_discount","trade_in","addon_deals","app_perks","conditional"\]/);
  assert.match(out, /"n":19/);
  assert.match(out, /Galaxy Buds4 Pro: \$175 with the phone vs \$179\.99 current standalone/);
});

test("codemode: a failing tool returns an error value, and the sibling call in the same Promise.all keeps its result", async () => {
  const out = await runCodemode(
    `
    const [specs, bad] = await Promise.all([tools.samsung_get_specs({ family: "galaxy-s26-ultra" }), tools.samsung_get_product({ family: "galaxy-s26-ultra-5g" })]);
    return { sku: specs.sku, error: bad.error };`,
    "S26 Ultra specs?",
  );
  assert.match(out, /"sku":"SM-S948UZVEXAA"/);
  assert.match(out, /"code":"unknown_family"/);
  assert.match(out, /"didYouMean":\["galaxy-s26-ultra"/);
});

test("codemode: samsung_lookup_sku, samsung_get_group_skus and samsung_get_delivery_options chain from a bare SKU", async () => {
  const out = await runCodemode(
    `
    const skuInfo = await tools.samsung_lookup_sku({ sku: "SM-S948UZVEXAA" });
    const [group, delivery, specs] = await Promise.all([
      tools.samsung_get_group_skus({ groupId: skuInfo.groupId }),
      tools.samsung_get_delivery_options({ zipCode: "90001", sku: skuInfo.sku }),
      tools.samsung_get_specs({ family: skuInfo.family, category: skuInfo.category, sku: skuInfo.sku }),
    ]);
    return {
      family: skuInfo.family,
      groupId: skuInfo.groupId,
      sharedBuyPage: group.sharedBuyPage,
      groupSkuCount: group.skuCount,
      delivery: delivery.items[0].deliveryMessage,
      pickupStore: delivery.items[0].pickupStore,
      inStorePickup: delivery.items[0].inStorePickup,
      specsSku: specs.sku,
    };`,
    "What product is SM-S948UZVEXAA, what SKUs are in its group, and when can it be delivered?",
  );
  assert.match(out, /"family":"galaxy-s26-ultra"/);
  assert.match(out, /"groupId":"579584"/);
  assert.match(out, /"sharedBuyPage":false/);
  assert.match(out, /"groupSkuCount":3/);
  assert.match(out, /"pickupStore":"Samsung Experience Store - Americana"/);
  assert.match(out, /"inStorePickup":true/);
  assert.match(out, /"specsSku":"SM-S948UZVEXAA"/);
});
