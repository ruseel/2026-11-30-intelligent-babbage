// A buy page serves a whole product group (S26, S26+ and S26 FE share groupId 580878). Fixtures captured live 2026-11-25.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SamsungService } from "../src/index.ts";
import { fakeFetch } from "./fake-samsung.ts";

const svc = () => new SamsungService({ fetch: fakeFetch, now: () => new Date("2026-11-25T00:00:00Z") });

test("get_product returns only the requested family's variants and lists the siblings as related families", async () => {
  const s = svc();
  const base = await s.getProduct({ family: "galaxy-s26" });
  assert.equal(base.name, "Galaxy S26");
  assert.equal(base.defaultSku, "SM-S942ULBEXAA");
  assert.ok(base.variants.length > 0 && base.variants.every((v) => v.sku.startsWith("SM-S942U")), "only S26 SKUs");
  assert.ok(!("Device" in base.options), "Device axis is dropped");
  assert.deepEqual(base.relatedFamilies?.map((r) => r.family).sort(), ["galaxy-s26-fe", "galaxy-s26-plus"]);
  const plus = base.relatedFamilies!.find((r) => r.family === "galaxy-s26-plus")!;
  assert.equal(plus.name, "Galaxy S26+");
  assert.equal(plus.priceFrom, 949.99);
  const fe = base.relatedFamilies!.find((r) => r.family === "galaxy-s26-fe")!;
  assert.ok(fe.priceFrom !== undefined && fe.priceFrom < base.variants[0]!.price!, "FE is cheaper than the S26 and is not mixed into its variants");
  assert.equal(base.rating?.count, 2152, "page reviews belong to the default S26 SKU");
});

test("S26 FE and S26+ resolve to their own SKUs, defaults, reviews and URLs", async () => {
  const s = svc();
  const fe = await s.getProduct({ family: "galaxy-s26-fe" });
  assert.equal(fe.name, "Galaxy S26 FE");
  assert.ok(fe.variants.every((v) => v.sku.startsWith("SM-S741U")));
  assert.equal(fe.defaultSku, "SM-S741ULGAXAA");
  assert.equal(fe.url, "https://www.samsung.com/us/smartphones/galaxy-s26-fe/buy/");
  assert.equal(fe.rating, undefined, "the page's S26 statistics must not be shown as FE's rating (FE has no reviews)");
  assert.deepEqual(fe.relatedFamilies?.map((r) => r.family).sort(), ["galaxy-s26", "galaxy-s26-plus"]);
  const plus = await s.getProduct({ family: "galaxy-s26-plus" });
  assert.equal(plus.name, "Galaxy S26+");
  assert.ok(plus.variants.every((v) => v.sku.startsWith("SM-S947U")));
  assert.equal(plus.defaultSku, "SM-S947ULBAXAA");
  assert.equal(plus.rating?.count, 1749);
});

test("get_specs uses the family's own default SKU (S26 FE has an 8 MP third camera, the S26 a 10 MP one)", async () => {
  const s = svc();
  const rear = async (family: string) => (await s.getSpecs({ family })).groups.find((g) => g.group === "Camera")!.specs.find((x) => x.name === "Rear Camera - Resolution (Multiple)")?.value;
  assert.equal(await rear("galaxy-s26-fe"), "50.0 MP + 12.0 MP + 8.0 MP");
  assert.equal(await rear("galaxy-s26"), "50.0 MP + 10.0 MP + 12.0 MP");
  assert.equal((await s.getSpecs({ family: "galaxy-s26-fe" })).sku, "SM-S741ULGAXAA");
});

test("a SKU of another family on the shared page is an error, not a silent fallback", async () => {
  const s = svc();
  await assert.rejects(() => s.getSpecs({ family: "galaxy-s26-fe", sku: "SM-S942ULBEXAA" }), /belongs to galaxy-s26, not galaxy-s26-fe/);
  await assert.rejects(() => s.getProduct({ family: "galaxy-s26", sku: "SM-NOPE" }).then((p) => s.getSpecs({ family: p.family, sku: "SM-NOPE" })), /not in galaxy-s26/);
});

test("an unknown slug is an error with candidates, never another family's page", async () => {
  const s = svc();
  await assert.rejects(() => s.getProduct({ family: "galaxy-s99-foo" }), /Unknown family 'galaxy-s99-foo'/);
  await assert.rejects(() => s.getProduct({ family: "galaxy-s26-edge" }), /Unknown family 'galaxy-s26-edge'.*Did you mean: galaxy-s26/);
});

test("search returns distinct slugs for S26 / S26+ / S26 FE / Ultra, and understands plus, + and Korean model words", async () => {
  const s = svc();
  const fams = async (q: string) => (await s.search(q)).map((h) => h.family);
  const all = await fams("galaxy s26");
  assert.ok(all.includes("galaxy-s26") && all.includes("galaxy-s26-fe") && all.includes("galaxy-s26-plus") && all.includes("galaxy-s26-ultra"), all.join());
  assert.equal(new Set(all).size, all.length);
  assert.equal((await fams("galaxy s26+"))[0], "galaxy-s26-plus");
  assert.equal((await fams("s26 plus"))[0], "galaxy-s26-plus");
  assert.equal((await fams("galaxy s26 fe"))[0], "galaxy-s26-fe");
  assert.equal((await fams("갤럭시 S26 플러스"))[0], "galaxy-s26-plus");
  assert.equal((await fams("갤럭시 S26 에프이"))[0], "galaxy-s26-fe");
  assert.equal((await fams("갤럭시 S26 울트라"))[0], "galaxy-s26-ultra");
  const plusHit = (await s.search("s26 plus"))[0]!;
  assert.equal(plusHit.name, "Galaxy S26+");
  assert.equal(plusHit.buyUrl, "https://www.samsung.com/us/smartphones/galaxy-s26-plus/buy/");
});

test("compare mixes families of one page without mixing their values", async () => {
  const c = await svc().compare([{ family: "galaxy-s26-fe" }, { family: "galaxy-s26" }], { specGroups: ["Camera"] });
  assert.deepEqual(c.skus, ["SM-S741ULGAXAA", "SM-S942ULBEXAA"]);
  const row = c.rows.find((r) => r.field === "Camera / Rear Camera - Resolution (Multiple)")!;
  assert.deepEqual(row.values, ["50.0 MP + 12.0 MP + 8.0 MP", "50.0 MP + 10.0 MP + 12.0 MP"]);
});
