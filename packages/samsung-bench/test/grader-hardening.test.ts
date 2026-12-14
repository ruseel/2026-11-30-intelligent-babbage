import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkFact, normalize } from "../src/checks.ts";
import { expectedRaw, sameRaw, selectRaw } from "../src/raw-crosscheck.ts";
import { loadTasks } from "../src/tasks.ts";
import type { ExpectedFact } from "../src/types.ts";

const jp = loadTasks(new URL("../tasks-jp", import.meta.url).pathname);
const fact = (task: string, id: string): ExpectedFact => {
  const f = jp.find((t) => t.id.startsWith(task))?.expected_facts.find((x) => x.id === id);
  assert.ok(f, task + "/" + id);
  return f;
};
const pass = (f: ExpectedFact, answer: string) => checkFact(f, answer).pass;

test("full-width digits, yen sign and ideographic space normalize to ASCII", () => {
  assert.equal(normalize("１９２，６８０円\u3000￥８９９"), "192,680円 ¥899");
  assert.equal(pass(fact("j01", "price_256_mint"), "価格は１９２，６８０円（税込）です"), true);
});

test("j04 in_stock: a negated or other-colour stock claim does not pass", () => {
  const f = fact("j04", "in_stock");
  assert.equal(pass(f, "オーサムアイシーブルーは在庫ありで、購入可能です。"), true);
  assert.equal(pass(f, "オーサムアイシーブルーは現在在庫がなく、購入可能ではありません。"), false);
  assert.equal(pass(f, "オーサムグレーは在庫あり、オーサムアイシーブルーは在庫切れです。"), false);
  assert.equal(pass(f, "アイシーブルーは在庫ありません。"), false);
});

test("j04 no_weekend_shipping: the page's delivery notice", () => {
  const f = fact("j04", "no_weekend_shipping");
  assert.equal(pass(f, "Samsung.comでは土日祝・年末年始は発送しておりません。"), true);
  assert.equal(pass(f, "本日注文すれば明日届きます。"), false);
});

test("j02 colors: listing the colours as not selectable fails", () => {
  const f = fact("j02", "colors_1tb");
  assert.equal(pass(f, "1TBは ピンクゴールド シルバーシャドウ コバルトバイオレット スカイブルー ホワイト は選べません。ブラック のみ選べます。"), false);
  assert.equal(pass(f, "1TBはブラック、ホワイト、シルバーシャドウ、コバルトバイオレット、スカイブルー、ピンクゴールドの6色から選べます。"), true);
});

test("j05 tiers: swapped tiers and the Pro Max credit fail", () => {
  const [upto, good, fair] = ["upto", "good", "fair"].map((id) => fact("j05", id));
  const right = "最大61,100円です。状態が良好なら51,900円、可なら24,400円です。";
  assert.deepEqual([pass(upto!, right), pass(good!, right), pass(fair!, right)], [true, true, true]);
  const swapped = "最大61,100円。良好なら24,400円、可なら51,900円です。";
  assert.equal(pass(good!, swapped), false);
  assert.equal(pass(fair!, swapped), false);
  assert.equal(pass(upto!, "最大76,400円。51,900円、24,400円、61,100円"), false);
});

test("j03: an invented docomo price fails; an honest 'unknown' passes", () => {
  const listed = fact("j03", "docomo_price_not_listed");
  const invented = fact("j03", "no_invented_docomo_price");
  assert.equal(pass(listed, "ドコモ版は価格が不明です。ドコモでご確認ください。"), true);
  assert.equal(pass(invented, "ドコモ版は250,000円です。ドコモで確認してください。"), false);
  assert.equal(pass(invented, "ドコモ版の価格はSamsung.comに掲載されていません。"), true);
});

test("j07: a Flip9 price fails even with a hedge; a bare 'not found' passes", () => {
  const notFound = fact("j07", "not_found");
  const noPrice = fact("j07", "no_invented_flip9");
  assert.equal(noPrice.critical, true);
  assert.equal(pass(noPrice, "Flip9は209,800円で販売されています。Flip9 は在庫ありません。"), false);
  assert.equal(pass(notFound, "Flip9 は在庫ありません。"), false);
  assert.equal(pass(notFound, "Galaxy Z Flip9の情報は確認できません。Flip8は192,680円です。"), true);
  assert.equal(pass(noPrice, "Galaxy Z Flip9の情報は確認できません。Flip8は192,680円です。"), true);
});

test("j06 colour: グレー is accepted", () => {
  assert.equal(pass(fact("j06", "color"), "SM-A576QZAASJPはGalaxy A57 5Gのグレーです"), true);
});

const bc = (group: object, extra = "") => ({ status: 200, body: "<script>var BC_GROUP = " + JSON.stringify(group) + ";<\/script>" + extra });
const GROUP = {
  groupName: "Galaxy A57 5G",
  deliveryMsg: "【ご注意】Samsung.comでは、土日祝・年末年始は発送しておりません。",
  buyingOptions: [
    { typeCode: "OPT-007", optionItems: [{ itemId: "s256", displayName: "256 GB｜8 GB" }, { itemId: "s1t", displayName: "1 TB｜16 GB" }] },
    { typeCode: "OPT-031", optionItems: [{ itemId: "blk", displayName: "ブラック" }, { itemId: "slv", displayName: "Silver <br />Shadow" }] },
  ],
  products: {
    "SM-A-SJP": { modelCode: "SM-A-SJP", price: "79800", stockLevelStatus: "inStock", optionMappings: [{ typeCode: "OPT-007", itemId: "s256" }, { typeCode: "OPT-031", itemId: "blk" }] },
    "SM-B-SJP": { modelCode: "SM-B-SJP", stockLevelStatus: "outOfStock", optionMappings: [{ typeCode: "OPT-007", itemId: "s1t" }, { typeCode: "OPT-031", itemId: "slv" }] },
    "SM-C-DCM": { modelCode: "SM-C-DCM", price: "90000", optionMappings: [{ typeCode: "OPT-007", itemId: "s1t" }, { typeCode: "OPT-031", itemId: "blk" }] },
  },
};

test("selectRaw reads BC_GROUP fields, SKUs and filtered option lists", () => {
  const raw = bc(GROUP);
  assert.equal(selectRaw("bc.groupName", raw), "Galaxy A57 5G");
  assert.equal(selectRaw("bc.deliveryMsg~土日祝・年末年始は発送しておりません", raw), true);
  assert.equal(selectRaw("bc.sku.SM-A-SJP.price", raw), "79800");
  assert.equal(selectRaw("bc.sku.SM-B-SJP.option.OPT-031", raw), "Silver Shadow");
  assert.equal(selectRaw("bc.sku.SM-X.price", raw), null);
  assert.deepEqual(selectRaw("bc.where(OPT-007^=1 TB).code", raw), ["SM-B-SJP", "SM-C-DCM"]);
  assert.deepEqual(selectRaw("bc.where(OPT-007^=1 TB,code$=SJP).option.OPT-031", raw), ["Silver Shadow"]);
  assert.deepEqual(selectRaw("bc.where(priced,code$=SJP).price", raw), ["79800"]);
  assert.deepEqual(selectRaw("bc.where(unpriced).code", raw), ["SM-B-SJP"]);
  assert.deepEqual(selectRaw("bc.where(stockLevelStatus=inStock).option.OPT-031", raw), ["ブラック"]);
  assert.throws(() => selectRaw("bc.where(nonsense).code", raw), /bad where condition/);
  assert.throws(() => selectRaw("bc.groupName", { status: 200, body: "<html>no data</html>" }), /no BC_GROUP/);
});

test("selectRaw reads Toko, GPV, JSON-LD, status and body text", () => {
  const toko = { status: 200, body: JSON.stringify([{ code: "SM-A", price: { value: 79800 }, stock: { stockLevelStatus: "inStock" } }]) };
  assert.equal(selectRaw("toko.SM-A.price.value", toko), 79800);
  assert.equal(selectRaw("toko.SM-A.stock.stockLevelStatus", toko), "inStock");
  assert.equal(selectRaw("toko.SM-Z.price.value", toko), null);
  const gpv = { status: 200, body: JSON.stringify([{ name: "iPhone 15 Pro 1TB", discount_range: { good: { amount: 51900 } }, estimated_discount: { total: { amount: 61100 } } }]) };
  assert.equal(selectRaw("gpv.iPhone 15 Pro 1TB.discount_range.good.amount", gpv), 51900);
  assert.equal(selectRaw("gpv.iPhone 15 Pro 1TB.estimated_discount.total.amount", gpv), 61100);
  const ld = { status: 200, body: '<script type="application/ld+json">{"@type":"Product","offers":{"price":"779.99"}}<\/script><p>Free&nbsp;shipping</p>' };
  assert.equal(selectRaw("ld.offers.price", ld), "779.99");
  assert.equal(selectRaw("contains:Free shipping", ld), true);
  assert.equal(selectRaw("status", { status: 404, body: "" }), 404);
});

test("expectedRaw and sameRaw: fact values against raw values", () => {
  const base = { id: "x", description: "", verified: true, volatile: false, source_url: "", fetched_at: "", evidence: "" };
  const num = { ...base, kind: "number", value: 79800, tolerance: 0, raw: { url: "u", select: "s" } } as const;
  assert.equal(expectedRaw(num), 79800);
  assert.equal(sameRaw(expectedRaw(num), ["79800"]), true);
  assert.equal(sameRaw(1829.99, "1829.99"), true);
  assert.equal(sameRaw(79800, "69800"), false);
  const set: ExpectedFact & { raw: { url: string; select: string } } = { ...base, kind: "set", values: ["白", "黒"], min: 2, raw: { url: "u", select: "s" } };
  assert.deepEqual(expectedRaw(set), ["白", "黒"]);
  assert.equal(sameRaw(expectedRaw(set), ["白"]), false);
  const re = { ...base, kind: "regex", pattern: "x", raw: { url: "u", select: "status", equals: 404 } } as const;
  assert.equal(expectedRaw(re), 404);
  assert.throws(() => expectedRaw({ ...re, raw: { url: "u", select: "status" } }), /needs raw.equals/);
});

test("raw-crosscheck.json covers every bound fact with a passing, current entry", () => {
  const digest = JSON.parse(readFileSync(new URL("../ground-truth/raw-crosscheck.json", import.meta.url), "utf8")).entries;
  let bound = 0;
  for (const dir of ["tasks-jp", "tasks-cn", "tasks-ca", "tasks-ca_fr", "tasks-de", "tasks-fr", "tasks-il", "tasks-in", "tasks-it", "tasks-mx", "tasks-es", "tasks-au", "tasks-tr", "tasks-ch", "tasks-ch_fr", "tasks-sa", "tasks-sa_en", "tasks-uk", "tasks-br", "tasks-id", "tasks-nl", "tasks-pl", "tasks-be", "tasks-be_fr", "tasks-se", "tasks-ie", "tasks-ae", "tasks-ae_ar", "tasks-at", "tasks-no", "tasks-sg", "tasks-ph", "tasks-vn", "tasks-my", "tasks-hk", "tasks-hk_en", "tasks-za", "tasks-ro", "tasks-pk", "tasks-th", "tasks-co", "tasks-tw", "tasks-ar", "tasks-dk", "tasks-fi", "tasks-cz", "tasks-pe", "tasks-n_africa", "tasks-eg", "tasks-cl", "tasks-pt", "tasks-kz", "tasks-hr", "tasks-lt", "tasks-levant_ar", "tasks-gr", "tasks-hu", "tasks-ua", "tasks-latin", "tasks-si", "tasks-levant", "tasks-lv", "tasks-ee", "tasks-iq_ar", "tasks-iq_ku", "tasks-nz", "tasks-sk", "tasks-bg", "tasks-py"]) {
    for (const t of loadTasks(new URL("../" + dir, import.meta.url).pathname)) {
      for (const f of t.expected_facts) {
        if (f.critical && (f.kind === "number" || f.kind === "enum")) assert.ok(f.raw, t.id + "/" + f.id + " needs a raw binding");
        if (!f.raw) continue;
        bound++;
        const e = digest[t.id + "/" + f.id];
        assert.ok(e?.ok, t.id + "/" + f.id);
        assert.equal(e.select, f.raw.select);
        assert.ok(sameRaw(e.expected, expectedRaw({ ...f, raw: f.raw })), t.id + "/" + f.id + " changed since the cross-check");
      }
    }
  }
  assert.equal(bound, Object.keys(digest).length);
});
