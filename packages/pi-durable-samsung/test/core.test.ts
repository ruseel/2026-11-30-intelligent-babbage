import { test } from "node:test";
import assert from "node:assert/strict";
import { SamsungHttpClient } from "../src/core/http.ts";
import { isLiveData } from "../src/core/http-cache.ts";
import { endpoints } from "../src/api/endpoints.ts";

const TOKO_JP = "https://api.shop.samsung.com/tokocommercewebservices/v2/jp/";

test("core client: fetches only under its allow-list and sends its accept-language", async () => {
  const seen: { url: string; lang: string | null }[] = [];
  const http = new SamsungHttpClient({
    allow: [TOKO_JP],
    acceptLanguage: "ja-JP,ja;q=0.9",
    retry: { retries: 0 },
    fetch: async (input, init) => {
      seen.push({ url: String(input), lang: new Headers(init?.headers).get("accept-language") });
      return new Response('[{"code":"SM-F776QLGASJP"}]', { status: 200 });
    },
  });
  const got = await http.json<{ code: string }[]>(`${TOKO_JP}products/stockinfo?productCodes=SM-F776QLGASJP`);
  assert.equal(got.value[0]?.code, "SM-F776QLGASJP");
  assert.deepEqual(seen, [{ url: `${TOKO_JP}products/stockinfo?productCodes=SM-F776QLGASJP`, lang: "ja-JP,ja;q=0.9" }]);
  await assert.rejects(http.text("https://api.shop.samsung.com/tokocommercewebservices/v2/uk/products"), /allowed/);
  await assert.rejects(http.text("https://www.samsung.com/jp/"), /allowed/);
  assert.equal(seen.length, 1, "a refused URL never reaches fetch");
});

test("isLiveData: Toko products and stockinfo are live on any host and site code", () => {
  for (const url of [
    `${TOKO_JP}products?productCodes=SM-F776QLGASJP,SM-F776QLGESJP&fields=SIMPLE_INFO`,
    `${TOKO_JP}products/stockinfo?productCodes=SM-F776QLGASJP`,
    "https://p1-smz-api-cdn.shop.samsung.com.cn/tokocommercewebservices/v2/cn/products?productCodes=SM-F7760LIACHC&fields=SIMPLE_INFO",
    "/tokocommercewebservices/v2/cn/products/stockinfo?productCodes=SM-F7760LIACHC",
  ])
    assert.equal(isLiveData(url), true, url);
  assert.equal(isLiveData(`${TOKO_JP}basesite?fields=preselectedPaymentMode`), false);
});

test("isLiveData: US classification is unchanged", () => {
  assert.equal(isLiveData(endpoints.ecomData("580878")), true);
  assert.equal(isLiveData(endpoints.bridgeData("Offer,ExchangeDevices", "580878")), true);
  assert.equal(isLiveData(endpoints.pricingPromotion("580878")), true);
  assert.equal(isLiveData(endpoints.bvReviews("SM-S948UZKAXAA")), true);
  assert.equal(isLiveData(endpoints.deliveryModes(["SM-S948UZKAXAA"], "90001")), true);
  assert.equal(isLiveData(endpoints.bridgeData("Specs", "580878", "SM-S948UZKAXAA")), false);
  assert.equal(isLiveData(endpoints.buySpaIds()), false);
  assert.equal(isLiveData(endpoints.buyPage("smartphones", "galaxy-s26-ultra")), false);
});
