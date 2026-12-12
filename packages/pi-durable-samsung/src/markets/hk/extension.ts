/**
 * pi-durable integration for Samsung Hong Kong: tools.samsung_hk_* in a `samsung_hk` namespace. Family buy pages through the
 * shared AEM + Toko tools, plus per-SKU pages for models with no family buy page (Galaxy A17 5G) and for the Galaxy A57 5G's
 * per-SKU variants. No trade-in tool: HK trade-in values are not on a public endpoint.
 */
import { defineExtension, section, type Extension, type ToolRegistration } from "@earendil-works/pi-durable";
import { AEM_TOKO_GUIDANCE, aemSkuPageTools, aemTokoTools } from "../../platforms/aem-toko/tools.ts";
import { HkSamsungService, type HkSamsungServiceOptions } from "./service.ts";

export const SAMSUNG_HK_NAMESPACE = {
  name: "samsung_hk",
  description: "Samsung Hong Kong (samsung.com/hk) products: family buy pages and per-SKU pages with live HKD prices (no sales tax in Hong Kong), stock and shipping notes. The site is in Traditional Chinese; option names are Traditional Chinese (English names in parentheses).",
  instructions: [
    "Flow: samsung_hk_search({ query }) -> samsung_hk_get_product({ family }). Flagships have family buy pages; Galaxy A families sit under /galaxy-a/ (h.series), h.buyUrl is the page.",
    "The Galaxy A57 5G buy page sits under /smartphones/galaxy-a57-5g/buy/ and is listed in im-sitemap.xml, so samsung_hk_search finds it; its per-SKU pages are an alternative route. The Galaxy A17 5G has no family buy page at all.",
    "Unlike Germany, Italy and Australia, the A17 5G does have an online price in Hong Kong: 128 GB HK$2,498 and 256 GB HK$3,398, all three colours in stock. A SKU page without live has no Samsung.com live price: Toko does not list the code (say so; do not take a price from elsewhere).",
    "The Galaxy Z Flip8 Graphite (霧岩灰) and Cream (雪絨白) have no online price in Hong Kong: their SKUs carry no page price and Toko answers skeleton entries for them. Mint (晶瑛綠) and Pink (櫻花粉) are HK$9,498 at 256 GB and HK$11,098 at 512 GB; Mint 512 GB is out of stock and Pink 512 GB is in stock. The Galaxy S26 512 GB Sky Blue (星澄藍), Cobalt Violet (星暮紫) and White (星霜白), the Galaxy S26+ 512 GB Black (星曜黑), Sky Blue and White, and the Galaxy S26 Ultra 1 TB Black and Cobalt Violet likewise have no online price.",
    "get_product products[] keeps every SKU of the page; a SKU without price has no Samsung.com price on the page (keep it, report it as unpriced). The Galaxy S26 256 GB comes in Black, Sky Blue and Cobalt Violet only; the Galaxy A57 5G 512 GB is priced for Awesome Navy (軍藍) only, and Hong Kong sells no 128 GB A57.",
    "Option axes are in buyingOptions by typeCode: OPT-015 model (型號), OPT-007 storage (容量), colour (顏色) OPT-031. products[].optionMappings[].displayName names a SKU's options; get_product's color filter takes the store's colour name (晶瑛綠, 櫻花粉, 霧岩灰, 雪絨白, 星瑰金, 星月銀, 星暮紫, 星曜黑, 星澄藍, 星霜白, 軍藍, 亮灰, 霧紫, 冰藍 …) or its English name.",
    "A model may be sold as an OPT-015 option of another family's page (Galaxy S26+ on galaxy-s26): when search has no hit, its note and didYouMean name that family. There is no Galaxy S26 FE in Hong Kong: no buy page, no sitemap entry, and it is not a model option of the galaxy-s26 page (say so; do not take a price from elsewhere).",
    "live.price.value is the list price in HKD; Hong Kong levies no sales tax (live.taxInfos hk-gst-tax 0). live.promotionPrice.value, when below it, is what the store charges during a running promotion: give that price and name the list price as the regular one. live.stock.stockLevelStatus is inStock / lowStock / outOfStock / preOrder; live.shippingETA is the store's shipping note as written.",
    "There is no trade-in tool for Hong Kong: trade-in values are only shown in the buy page's interactive flow. The Flip8 page's general notice is a price guarantee of up to HK$3,000 plus an extra HK$400 rebate (tradeInNoTitle), and the A57 page's is up to HK$1,950; neither is a quote for a device. BC_GROUP tradeInDiscountPrice is 0 on the Hong Kong pages.",
    AEM_TOKO_GUIDANCE,
  ].join("\n"),
} as const;

export const SAMSUNG_HK_CODEMODE_TIPS = [
  "Samsung Hong Kong: take family slugs from samsung_hk_search (r.hits[].family; r.note says why hits is empty) and model codes from samsung_hk_search_sku_pages; never guess. Print only the fields the question needs, with fetchedAt and the url.",
  "  const p = await tools.samsung_hk_get_product({ family: \"galaxy-z-flip8\" });",
  "  console.log(p.url, p.liveFetchedAt, p.deliveryMsg, p.products.map((s) => ({ sku: s.modelCode, options: s.optionMappings.map((m) => m.displayName), price: s.live?.price?.value, promo: s.live?.promotionPrice?.value, stock: s.live?.stock?.stockLevelStatus, ship: s.live?.shippingETA })));",
  "A failed call resolves to { error: { code, message, didYouMean } }; check r.error.",
].join("\n");

export function createHkSamsungTools(service: HkSamsungService) {
  return [...aemTokoTools(service, "samsung_hk", "Samsung Hong Kong"), ...aemSkuPageTools(service, "samsung_hk", "Samsung Hong Kong", { query: "galaxy a17", modelCode: "SM-A1760ZKBTGY" })] as const;
}

export type HkSamsungExtensionOptions = HkSamsungServiceOptions & { service?: HkSamsungService };

/** `registry.install(createHkSamsungExtension())` */
export function createHkSamsungExtension(options: HkSamsungExtensionOptions = {}): Extension {
  const service = options.service ?? new HkSamsungService(options);
  return defineExtension({
    name: "samsung_hk",
    namespace: SAMSUNG_HK_NAMESPACE,
    tools: createHkSamsungTools(service) as unknown as readonly ToolRegistration[],
    sections: [section("samsung_hk", () => SAMSUNG_HK_CODEMODE_TIPS)],
  });
}
